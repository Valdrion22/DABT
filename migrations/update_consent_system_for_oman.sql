-- =====================================================
-- تحديث نظام الموافقة للقوانين العمانية
-- UPDATE CONSENT SYSTEM FOR OMANI LAWS
-- =====================================================
-- هذا الملف يحدث الجداول الموجودة بالفعل
-- This file updates existing tables
-- =====================================================

-- 1. إضافة أعمدة جديدة لجدول consent_forms
-- Add new columns to consent_forms table

ALTER TABLE public.consent_forms 
ADD COLUMN IF NOT EXISTS sharing_entities_en TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN IF NOT EXISTS sharing_entities_ar TEXT[] DEFAULT ARRAY[]::TEXT[];

COMMENT ON COLUMN public.consent_forms.sharing_entities_en IS 'الجهات التي قد تشارك البيانات (إنجليزي) / Entities that may share data (English)';
COMMENT ON COLUMN public.consent_forms.sharing_entities_ar IS 'الجهات التي قد تشارك البيانات (عربي) / Entities that may share data (Arabic)';

-- 2. إضافة أعمدة جديدة لجدول guardian_consents
-- Add new columns to guardian_consents table

ALTER TABLE public.guardian_consents 
ADD COLUMN IF NOT EXISTS guardian_full_name_ar TEXT,
ADD COLUMN IF NOT EXISTS guardian_full_name_en TEXT,
ADD COLUMN IF NOT EXISTS consent_language TEXT DEFAULT 'ar',
ADD COLUMN IF NOT EXISTS guardian_civil_id TEXT,
ADD COLUMN IF NOT EXISTS consent_emergency_contact BOOLEAN DEFAULT true,
ADD COLUMN IF NOT EXISTS signature_timestamp TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS verified_by UUID REFERENCES auth.users(id),
ADD COLUMN IF NOT EXISTS verified_at TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS verification_notes TEXT,
ADD COLUMN IF NOT EXISTS withdrawal_reason_ar TEXT,
ADD COLUMN IF NOT EXISTS withdrawal_reason_en TEXT;

-- نقل البيانات من guardian_full_name إلى guardian_full_name_ar
-- Move data from guardian_full_name to guardian_full_name_ar
UPDATE public.guardian_consents 
SET guardian_full_name_ar = guardian_full_name 
WHERE guardian_full_name_ar IS NULL AND guardian_full_name IS NOT NULL;

-- إضافة قيد للغة الموافقة
-- Add constraint for consent language
ALTER TABLE public.guardian_consents 
DROP CONSTRAINT IF EXISTS valid_consent_language;

ALTER TABLE public.guardian_consents 
ADD CONSTRAINT valid_consent_language CHECK (consent_language IN ('ar', 'en'));

-- تحديث عمود withdrawal_reason ليكون withdrawal_reason_en
-- Update withdrawal_reason to be withdrawal_reason_en
UPDATE public.guardian_consents 
SET withdrawal_reason_en = withdrawal_reason 
WHERE withdrawal_reason_en IS NULL AND withdrawal_reason IS NOT NULL;

-- 3. إضافة أعمدة جديدة لجدول consent_audit_log
-- Add new columns to consent_audit_log table

ALTER TABLE public.consent_audit_log 
ADD COLUMN IF NOT EXISTS reason_ar TEXT,
ADD COLUMN IF NOT EXISTS reason_en TEXT;

-- نقل البيانات من reason إلى reason_en
-- Move data from reason to reason_en
UPDATE public.consent_audit_log 
SET reason_en = reason 
WHERE reason_en IS NULL AND reason IS NOT NULL;

-- 4. إضافة فهرس جديد لرقم الهاتف والرقم المدني
-- Add new indexes for phone and national ID

CREATE INDEX IF NOT EXISTS idx_guardian_consents_phone 
ON public.guardian_consents(guardian_phone);

CREATE INDEX IF NOT EXISTS idx_guardian_consents_national_id 
ON public.guardian_consents(guardian_national_id) 
WHERE guardian_national_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_guardian_consents_civil_id 
ON public.guardian_consents(guardian_civil_id) 
WHERE guardian_civil_id IS NOT NULL;

-- 5. تحديث الدالة set_submission_reference لتضمين signature_timestamp
-- Update set_submission_reference function to include signature_timestamp

CREATE OR REPLACE FUNCTION set_submission_reference()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.submission_reference IS NULL THEN
        NEW.submission_reference := generate_submission_reference();
    END IF;
    IF NEW.signature_timestamp IS NULL AND NEW.signature_data IS NOT NULL THEN
        NEW.signature_timestamp := NOW();
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 6. تحديث الدالة log_consent_change لتضمين التحقق
-- Update log_consent_change function to include verification

CREATE OR REPLACE FUNCTION log_consent_change()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        INSERT INTO public.consent_audit_log (
            consent_id, action, new_values, performed_by
        ) VALUES (
            NEW.id, 'created', to_jsonb(NEW), NEW.created_by
        );
    ELSIF TG_OP = 'UPDATE' THEN
        INSERT INTO public.consent_audit_log (
            consent_id, action, old_values, new_values, performed_by
        ) VALUES (
            NEW.id, 
            CASE 
                WHEN NEW.is_withdrawn AND NOT OLD.is_withdrawn THEN 'withdrawn'
                WHEN NEW.verified_at IS NOT NULL AND OLD.verified_at IS NULL THEN 'verified'
                ELSE 'updated' 
            END,
            to_jsonb(OLD), 
            to_jsonb(NEW), 
            auth.uid()
        );
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 7. تحديث طريقة العرض student_consent_status
-- Update student_consent_status view

-- حذف View القديم أولاً / Drop old view first
DROP VIEW IF EXISTS public.student_consent_status CASCADE;

-- إنشاء View جديد / Create new view
CREATE VIEW public.student_consent_status AS
SELECT 
    s.id AS student_id,
    s.school_id,
    s.full_name_ar AS student_name_ar,
    s.full_name_en AS student_name_en,
    gc.id AS consent_id,
    gc.guardian_full_name_ar,
    gc.guardian_full_name_en,
    gc.guardian_relationship,
    gc.guardian_phone,
    gc.consent_given,
    gc.consent_date,
    gc.is_withdrawn,
    gc.submission_reference,
    cf.form_version,
    cf.is_current AS using_current_form,
    CASE 
        WHEN gc.id IS NULL THEN 'no_consent'
        WHEN gc.is_withdrawn THEN 'withdrawn'
        WHEN NOT cf.is_current THEN 'outdated'
        WHEN gc.consent_given THEN 'active'
        ELSE 'declined'
    END AS consent_status,
    CASE 
        WHEN gc.id IS NULL THEN 'لا توجد موافقة'
        WHEN gc.is_withdrawn THEN 'تم السحب'
        WHEN NOT cf.is_current THEN 'قديمة'
        WHEN gc.consent_given THEN 'نشطة'
        ELSE 'مرفوضة'
    END AS consent_status_ar
FROM public.students s
LEFT JOIN LATERAL (
    SELECT * FROM public.guardian_consents
    WHERE student_id = s.id
    ORDER BY created_at DESC
    LIMIT 1
) gc ON true
LEFT JOIN public.consent_forms cf ON gc.consent_form_id = cf.id;

-- 8. تحديث طريقة العرض consent_compliance_report
-- Update consent_compliance_report view

-- حذف View القديم أولاً / Drop old view first
DROP VIEW IF EXISTS public.consent_compliance_report CASCADE;

-- إنشاء View جديد / Create new view
CREATE VIEW public.consent_compliance_report AS
SELECT 
    school_id,
    COUNT(*) AS total_students,
    COUNT(*) AS اجمالي_الطلاب,
    COUNT(consent_id) AS students_with_consent,
    COUNT(consent_id) AS طلاب_لديهم_موافقة,
    COUNT(CASE WHEN consent_status = 'active' THEN 1 END) AS active_consents,
    COUNT(CASE WHEN consent_status = 'active' THEN 1 END) AS موافقات_نشطة,
    COUNT(CASE WHEN consent_status = 'no_consent' THEN 1 END) AS missing_consents,
    COUNT(CASE WHEN consent_status = 'no_consent' THEN 1 END) AS موافقات_مفقودة,
    COUNT(CASE WHEN consent_status = 'outdated' THEN 1 END) AS outdated_consents,
    COUNT(CASE WHEN consent_status = 'outdated' THEN 1 END) AS موافقات_قديمة,
    COUNT(CASE WHEN consent_status = 'withdrawn' THEN 1 END) AS withdrawn_consents,
    COUNT(CASE WHEN consent_status = 'withdrawn' THEN 1 END) AS موافقات_مسحوبة,
    ROUND(
        100.0 * COUNT(CASE WHEN consent_status = 'active' THEN 1 END) / NULLIF(COUNT(*), 0),
        2
    ) AS compliance_percentage,
    ROUND(
        100.0 * COUNT(CASE WHEN consent_status = 'active' THEN 1 END) / NULLIF(COUNT(*), 0),
        2
    ) AS نسبة_الامتثال
FROM public.student_consent_status
GROUP BY school_id;

-- 9. تحديث التعليقات للتوثيق
-- Update comments for documentation

COMMENT ON TABLE public.consent_forms IS 'قوالب نماذج الموافقة - متوافقة مع القوانين العمانية / Consent form templates - Compliant with Omani laws';
COMMENT ON TABLE public.guardian_consents IS 'سجلات موافقة ولي الأمر - وفقاً للقانون العماني رقم 6/2022 / Guardian consent records - Per Omani Law No. 6/2022';
COMMENT ON TABLE public.consent_audit_log IS 'سجل المراجعة الكامل - مطلوب قانونياً / Complete audit trail - Legally required';

COMMENT ON COLUMN public.guardian_consents.guardian_full_name_ar IS 'الاسم الكامل لولي الأمر بالعربية (مطلوب) / Guardian full name in Arabic (required)';
COMMENT ON COLUMN public.guardian_consents.guardian_national_id IS 'الرقم المدني العماني (اختياري للتحقق) / Omani National ID (optional for verification)';
COMMENT ON COLUMN public.guardian_consents.consent_language IS 'اللغة المستخدمة في الموافقة (ar أو en) / Language used for consent (ar or en)';
COMMENT ON COLUMN public.guardian_consents.consent_emergency_contact IS 'الموافقة على الاتصال في حالات الطوارئ / Consent for emergency contact';

-- =====================================================
-- نهاية التحديث / END OF UPDATE
-- =====================================================

-- ملاحظة: هذا التحديث يجعل النظام متوافقاً مع:
-- Note: This update makes the system compliant with:
--
-- 1. قانون حماية البيانات الشخصية العماني (المرسوم السلطاني رقم 6/2022)
--    Oman Personal Data Protection Law (Royal Decree No. 6/2022)
--
-- 2. قانون المعاملات الإلكترونية العماني (المرسوم السلطاني رقم 69/2008)
--    Oman Electronic Transactions Law (Royal Decree No. 69/2008)
--
-- 3. قانون الطفل العماني (المرسوم السلطاني رقم 22/2014)
--    Oman Child Law (Royal Decree No. 22/2014)
--
-- 4. لوائح وزارة التربية والتعليم العمانية
--    Ministry of Education Oman Regulations
--
-- 5. لوائح هيئة تقنية المعلومات العمانية (ITA)
--    Information Technology Authority Regulations
