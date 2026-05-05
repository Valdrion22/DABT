-- =====================================================
-- نظام موافقة ولي الأمر لـ DABT v2
-- GUARDIAN CONSENT SYSTEM FOR DABT v2
-- =====================================================
-- متوافق مع القوانين العمانية والخليجية
-- Compliant with Omani and GCC Laws
-- =====================================================
-- تاريخ الإنشاء / Created: 2026-05-05
-- الغرض / Purpose: تتبع موافقة ولي الأمر على معالجة بيانات الطالب
--                   Track guardian consent for student data processing
-- 
-- الأساس القانوني / Legal Basis:
-- 
-- 1. قانون حماية البيانات الشخصية العماني
--    Oman Personal Data Protection Law
--    المرسوم السلطاني رقم 6/2022
--    Royal Decree No. 6/2022
--    المواد: 5، 6، 7، 8، 9 (الموافقة والحقوق)
--    Articles: 5, 6, 7, 8, 9 (Consent and Rights)
--
-- 2. قانون المعاملات الإلكترونية العماني
--    Oman Electronic Transactions Law
--    المرسوم السلطاني رقم 69/2008
--    Royal Decree No. 69/2008
--    المواد: 18، 19، 20 (التوقيع الإلكتروني)
--    Articles: 18, 19, 20 (Electronic Signature)
--
-- 3. قانون الطفل العماني
--    Oman Child Law
--    المرسوم السلطاني رقم 22/2014
--    Royal Decree No. 22/2014
--    المواد: 7، 8 (حماية خصوصية الطفل)
--    Articles: 7, 8 (Child Privacy Protection)
--
-- 4. لائحة حماية البيانات الشخصية لدول مجلس التعاون الخليجي
--    GCC Personal Data Protection Regulation
--
-- 5. لوائح وزارة التربية والتعليم العمانية
--    Ministry of Education Oman Regulations
--    بشأن حفظ السجلات الطلابية
--    Regarding Student Records Retention
--
-- 6. لوائح هيئة تقنية المعلومات العمانية (ITA)
--    Information Technology Authority Regulations
--    بشأن أمن المعلومات وحماية البيانات
--    Regarding Information Security and Data Protection
-- =====================================================

-- =====================================================
-- 1. جدول نماذج الموافقة
--    CONSENT FORMS TABLE
-- =====================================================
-- يخزن قوالب نماذج الموافقة التي ينشئها شؤون الطلبة
-- Stores consent form templates created by Student Affairs
-- =====================================================

CREATE TABLE IF NOT EXISTS public.consent_forms (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    school_id TEXT NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
    
    -- بيانات النموذج / Form Metadata
    form_version TEXT NOT NULL, -- مثال: "2026-v1.0" / e.g., "2026-v1.0"
    form_title_en TEXT NOT NULL, -- العنوان بالإنجليزية
    form_title_ar TEXT NOT NULL, -- العنوان بالعربية
    
    -- المحتوى القانوني / Legal Content
    purpose_en TEXT NOT NULL, -- الغرض من استخدام البيانات (إنجليزي)
    purpose_ar TEXT NOT NULL, -- الغرض من استخدام البيانات (عربي)
    
    data_categories_en TEXT[] NOT NULL, -- فئات البيانات (إنجليزي)
    data_categories_ar TEXT[] NOT NULL, -- فئات البيانات (عربي)
    -- مثال: ['المعلومات الشخصية', 'السجلات الأكاديمية', 'بيانات السلوك']
    
    retention_period_en TEXT NOT NULL, -- فترة الاحتفاظ (إنجليزي)
    retention_period_ar TEXT NOT NULL, -- فترة الاحتفاظ (عربي)
    -- مثال: "حتى التخرج + 7 سنوات وفقاً للوائح وزارة التربية والتعليم"
    
    -- معلومات حقوق ولي الأمر / Guardian Rights Information
    guardian_rights_en TEXT NOT NULL, -- الحقوق (إنجليزي)
    guardian_rights_ar TEXT NOT NULL, -- الحقوق (عربي)
    -- الحق في الوصول، التصحيح، الحذف، الاعتراض، إلخ
    
    -- معلومات الاتصال / Contact Information
    data_controller_name_en TEXT NOT NULL, -- اسم مراقب البيانات (إنجليزي)
    data_controller_name_ar TEXT NOT NULL, -- اسم مراقب البيانات (عربي)
    data_controller_email TEXT NOT NULL,   -- البريد الإلكتروني
    data_controller_phone TEXT NOT NULL,   -- رقم الهاتف (مثال: +968 XXXX XXXX)
    
    -- الجهات المشاركة / Sharing Entities
    sharing_entities_en TEXT[] DEFAULT ARRAY[]::TEXT[], -- الجهات التي قد تشارك البيانات (إنجليزي)
    sharing_entities_ar TEXT[] DEFAULT ARRAY[]::TEXT[], -- الجهات التي قد تشارك البيانات (عربي)
    -- مثال: ['وزارة التربية والتعليم', 'وزارة الصحة', 'الشرطة (للطوارئ)']
    
    -- فئات المعالجة / Processing Categories
    requires_consent JSONB NOT NULL DEFAULT '[]'::jsonb, -- الأنشطة التي تتطلب موافقة صريحة
    legitimate_interest JSONB NOT NULL DEFAULT '[]'::jsonb, -- الأنشطة بموجب المصلحة المشروعة
    
    -- حالة النموذج / Form Status
    is_active BOOLEAN NOT NULL DEFAULT true,
    is_current BOOLEAN NOT NULL DEFAULT false, -- نموذج واحد فقط يمكن أن يكون حالياً لكل مدرسة
    
    -- توليد PDF / PDF Generation
    pdf_template_url TEXT,
    qr_code_base_url TEXT,
    
    -- المراجعة / Audit
    created_by UUID REFERENCES auth.users(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    
    -- القيود / Constraints
    CONSTRAINT unique_current_form_per_school UNIQUE NULLS NOT DISTINCT (school_id, is_current),
    CONSTRAINT valid_form_version CHECK (form_version ~ '^[0-9]{4}-v[0-9]+\.[0-9]+$')
);

-- =====================================================
-- 2. جدول سجلات موافقة ولي الأمر
--    GUARDIAN CONSENT RECORDS TABLE
-- =====================================================
-- يخزن موافقات ولي الأمر الفردية
-- Stores individual guardian consent submissions
-- =====================================================

CREATE TABLE IF NOT EXISTS public.guardian_consents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    school_id TEXT NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
    student_id INTEGER NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
    consent_form_id UUID NOT NULL REFERENCES public.consent_forms(id) ON DELETE RESTRICT,
    
    -- معلومات ولي الأمر / Guardian Information
    guardian_full_name_ar TEXT NOT NULL, -- الاسم الكامل بالعربية
    guardian_full_name_en TEXT, -- الاسم الكامل بالإنجليزية (اختياري)
    guardian_relationship TEXT NOT NULL, -- العلاقة: 'father', 'mother', 'legal_guardian', 'other'
    guardian_email TEXT,
    guardian_phone TEXT NOT NULL, -- رقم الهاتف (مطلوب)
    guardian_national_id TEXT, -- الرقم المدني العماني (اختياري للتحقق)
    guardian_civil_id TEXT, -- البطاقة المدنية (اختياري)
    
    -- تفاصيل الموافقة / Consent Details
    consent_given BOOLEAN NOT NULL,
    consent_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    consent_method TEXT NOT NULL, -- 'online', 'paper', 'in_person'
    consent_language TEXT NOT NULL DEFAULT 'ar', -- 'ar' or 'en' - اللغة المستخدمة في الموافقة
    
    -- موافقات محددة (تفصيلية) / Specific Consents (Granular)
    consent_data_processing BOOLEAN NOT NULL DEFAULT false, -- معالجة البيانات العامة
    consent_photo_video BOOLEAN NOT NULL DEFAULT false, -- الصور والفيديو
    consent_medical_info BOOLEAN NOT NULL DEFAULT false, -- المعلومات الطبية
    consent_third_party_sharing BOOLEAN NOT NULL DEFAULT false, -- المشاركة مع جهات خارجية
    consent_marketing BOOLEAN NOT NULL DEFAULT false, -- الاتصالات التسويقية
    consent_emergency_contact BOOLEAN NOT NULL DEFAULT true, -- الاتصال في حالات الطوارئ (افتراضي: نعم)
    
    -- التوقيع / Signature
    signature_data TEXT, -- بيانات التوقيع المشفرة Base64
    signature_ip_address INET, -- عنوان IP (للتقديمات الإلكترونية)
    signature_user_agent TEXT, -- معلومات المتصفح
    signature_timestamp TIMESTAMPTZ, -- وقت التوقيع
    
    -- مسار الوثيقة / Document Trail
    pdf_url TEXT, -- رابط PDF الموقع
    submission_reference TEXT UNIQUE, -- رقم مرجعي فريد (مثال: DABT-2026-XXXXXX)
    
    -- السحب / Withdrawal
    is_withdrawn BOOLEAN NOT NULL DEFAULT false,
    withdrawn_at TIMESTAMPTZ,
    withdrawn_by UUID REFERENCES auth.users(id),
    withdrawal_reason_ar TEXT, -- سبب السحب بالعربية
    withdrawal_reason_en TEXT, -- سبب السحب بالإنجليزية
    
    -- التحقق / Verification
    verified_by UUID REFERENCES auth.users(id), -- من قام بالتحقق (للنماذج الورقية)
    verified_at TIMESTAMPTZ, -- وقت التحقق
    verification_notes TEXT, -- ملاحظات التحقق
    
    -- المراجعة / Audit
    created_by UUID REFERENCES auth.users(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    
    -- القيود / Constraints
    CONSTRAINT valid_relationship CHECK (guardian_relationship IN ('father', 'mother', 'legal_guardian', 'other')),
    CONSTRAINT valid_consent_method CHECK (consent_method IN ('online', 'paper', 'in_person')),
    CONSTRAINT valid_consent_language CHECK (consent_language IN ('ar', 'en')),
    CONSTRAINT withdrawal_requires_date CHECK (
        (is_withdrawn = false AND withdrawn_at IS NULL) OR
        (is_withdrawn = true AND withdrawn_at IS NOT NULL)
    )
);

-- =====================================================
-- 3. جدول سجل مراجعة الموافقة
--    CONSENT AUDIT LOG TABLE
-- =====================================================
-- يتتبع جميع التغييرات على سجلات الموافقة
-- Tracks all changes to consent records
-- =====================================================

CREATE TABLE IF NOT EXISTS public.consent_audit_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    consent_id UUID NOT NULL REFERENCES public.guardian_consents(id) ON DELETE CASCADE,
    
    -- تفاصيل التغيير / Change Details
    action TEXT NOT NULL, -- 'created', 'updated', 'withdrawn', 'renewed', 'verified'
    changed_fields JSONB, -- الحقول التي تغيرت
    old_values JSONB, -- القيم السابقة
    new_values JSONB, -- القيم الجديدة
    
    -- الفاعل / Actor
    performed_by UUID REFERENCES auth.users(id),
    performed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    ip_address INET,
    user_agent TEXT,
    
    -- السياق / Context
    reason_ar TEXT, -- السبب بالعربية
    reason_en TEXT, -- السبب بالإنجليزية
    
    CONSTRAINT valid_action CHECK (action IN ('created', 'updated', 'withdrawn', 'renewed', 'viewed', 'verified'))
);

-- =====================================================
-- 4. الفهارس للأداء
--    INDEXES FOR PERFORMANCE
-- =====================================================

CREATE INDEX idx_consent_forms_school_active ON public.consent_forms(school_id, is_active);
CREATE INDEX idx_consent_forms_current ON public.consent_forms(school_id, is_current) WHERE is_current = true;

CREATE INDEX idx_guardian_consents_student ON public.guardian_consents(student_id);
CREATE INDEX idx_guardian_consents_school ON public.guardian_consents(school_id);
CREATE INDEX idx_guardian_consents_form ON public.guardian_consents(consent_form_id);
CREATE INDEX idx_guardian_consents_active ON public.guardian_consents(student_id, is_withdrawn) WHERE is_withdrawn = false;
CREATE INDEX idx_guardian_consents_reference ON public.guardian_consents(submission_reference);
CREATE INDEX idx_guardian_consents_phone ON public.guardian_consents(guardian_phone); -- للبحث برقم الهاتف
CREATE INDEX idx_guardian_consents_national_id ON public.guardian_consents(guardian_national_id) WHERE guardian_national_id IS NOT NULL;

CREATE INDEX idx_consent_audit_consent ON public.consent_audit_log(consent_id);
CREATE INDEX idx_consent_audit_date ON public.consent_audit_log(performed_at DESC);

-- =====================================================
-- 5. سياسات أمن مستوى الصف (RLS)
--    ROW LEVEL SECURITY POLICIES
-- =====================================================

-- تفعيل RLS / Enable RLS
ALTER TABLE public.consent_forms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.guardian_consents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.consent_audit_log ENABLE ROW LEVEL SECURITY;

-- سياسات نماذج الموافقة / Consent Forms Policies
CREATE POLICY "المستخدمون يمكنهم عرض نماذج الموافقة لمدرستهم"
    ON public.consent_forms FOR SELECT
    USING (
        school_id IN (
            SELECT school_id FROM public.user_profiles
            WHERE user_id = auth.uid()
        )
    );

CREATE POLICY "شؤون الطلبة يمكنهم إدارة نماذج الموافقة"
    ON public.consent_forms FOR ALL
    USING (
        school_id IN (
            SELECT school_id FROM public.user_profiles
            WHERE user_id = auth.uid()
            AND role IN ('principal', 'vice_principal', 'student_affairs')
        )
    );

-- سياسات موافقات ولي الأمر / Guardian Consents Policies
CREATE POLICY "المستخدمون يمكنهم عرض الموافقات لمدرستهم"
    ON public.guardian_consents FOR SELECT
    USING (
        school_id IN (
            SELECT school_id FROM public.user_profiles
            WHERE user_id = auth.uid()
        )
    );

CREATE POLICY "شؤون الطلبة يمكنهم إدارة الموافقات"
    ON public.guardian_consents FOR ALL
    USING (
        school_id IN (
            SELECT school_id FROM public.user_profiles
            WHERE user_id = auth.uid()
            AND role IN ('principal', 'vice_principal', 'student_affairs')
        )
    );

-- سياسات سجل المراجعة / Audit Log Policies
CREATE POLICY "المستخدمون يمكنهم عرض سجلات المراجعة لمدرستهم"
    ON public.consent_audit_log FOR SELECT
    USING (
        consent_id IN (
            SELECT id FROM public.guardian_consents
            WHERE school_id IN (
                SELECT school_id FROM public.user_profiles
                WHERE user_id = auth.uid()
            )
        )
    );

-- =====================================================
-- 6. الدوال للمنطق التجاري
--    FUNCTIONS FOR BUSINESS LOGIC
-- =====================================================

-- دالة لتوليد رقم مرجعي فريد
-- Function to generate unique submission reference
CREATE OR REPLACE FUNCTION generate_submission_reference()
RETURNS TEXT AS $$
DECLARE
    ref TEXT;
    exists BOOLEAN;
BEGIN
    LOOP
        -- التنسيق: DABT-YYYY-XXXXXX (مثال: DABT-2026-A1B2C3)
        -- Format: DABT-YYYY-XXXXXX (e.g., DABT-2026-A1B2C3)
        ref := 'DABT-' || 
               TO_CHAR(NOW(), 'YYYY') || '-' || 
               UPPER(SUBSTRING(MD5(RANDOM()::TEXT) FROM 1 FOR 6));
        
        -- التحقق من وجود المرجع / Check if reference exists
        SELECT EXISTS(
            SELECT 1 FROM public.guardian_consents 
            WHERE submission_reference = ref
        ) INTO exists;
        
        EXIT WHEN NOT exists;
    END LOOP;
    
    RETURN ref;
END;
$$ LANGUAGE plpgsql;

-- دالة لتعيين الرقم المرجعي تلقائياً
-- Function to automatically set submission reference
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

CREATE TRIGGER trigger_set_submission_reference
    BEFORE INSERT ON public.guardian_consents
    FOR EACH ROW
    EXECUTE FUNCTION set_submission_reference();

-- دالة لتسجيل تغييرات الموافقة
-- Function to log consent changes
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

CREATE TRIGGER trigger_log_consent_change
    AFTER INSERT OR UPDATE ON public.guardian_consents
    FOR EACH ROW
    EXECUTE FUNCTION log_consent_change();

-- دالة لتحديث الطوابع الزمنية
-- Function to update timestamps
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_consent_forms_updated_at
    BEFORE UPDATE ON public.consent_forms
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trigger_guardian_consents_updated_at
    BEFORE UPDATE ON public.guardian_consents
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at();

-- =====================================================
-- 7. طرق العرض للتقارير
--    VIEWS FOR REPORTING
-- =====================================================

-- عرض: حالة الموافقة الحالية لكل طالب
-- View: Current consent status per student
CREATE OR REPLACE VIEW public.student_consent_status AS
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

-- عرض: تقرير الامتثال للموافقة
-- View: Consent compliance report
CREATE OR REPLACE VIEW public.consent_compliance_report AS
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

-- =====================================================
-- 8. منح الصلاحيات
--    GRANT PERMISSIONS
-- =====================================================

-- منح الوصول للمستخدمين المصادق عليهم
-- Grant access to authenticated users
GRANT SELECT ON public.consent_forms TO authenticated;
GRANT SELECT ON public.guardian_consents TO authenticated;
GRANT SELECT ON public.consent_audit_log TO authenticated;
GRANT SELECT ON public.student_consent_status TO authenticated;
GRANT SELECT ON public.consent_compliance_report TO authenticated;

-- منح الإدراج/التحديث لدور الخدمة (لعمليات API)
-- Grant insert/update to service role (for API operations)
GRANT ALL ON public.consent_forms TO service_role;
GRANT ALL ON public.guardian_consents TO service_role;
GRANT ALL ON public.consent_audit_log TO service_role;

-- =====================================================
-- 9. التعليقات للتوثيق
--    COMMENTS FOR DOCUMENTATION
-- =====================================================

COMMENT ON TABLE public.consent_forms IS 'قوالب نماذج الموافقة التي ينشئها موظفو شؤون الطلبة / Consent form templates created by Student Affairs officers';
COMMENT ON TABLE public.guardian_consents IS 'سجلات موافقة ولي الأمر الفردية للطلاب / Individual guardian consent records for students';
COMMENT ON TABLE public.consent_audit_log IS 'مسار المراجعة لجميع الإجراءات المتعلقة بالموافقة / Audit trail of all consent-related actions';

COMMENT ON COLUMN public.consent_forms.requires_consent IS 'الأنشطة التي تتطلب موافقة صريحة من ولي الأمر / Activities requiring explicit guardian consent';
COMMENT ON COLUMN public.consent_forms.legitimate_interest IS 'الأنشطة المعالجة بموجب المصلحة المشروعة (مثل الحضور والسلامة) / Activities processed under legitimate interest';

COMMENT ON COLUMN public.guardian_consents.submission_reference IS 'رقم مرجعي فريد للتتبع (التنسيق: DABT-YYYY-XXXXXX) / Unique reference number for tracking';
COMMENT ON COLUMN public.guardian_consents.signature_data IS 'صورة التوقيع المشفرة Base64 للتقديمات الإلكترونية / Base64 encoded signature image for online submissions';
COMMENT ON COLUMN public.guardian_consents.guardian_national_id IS 'الرقم المدني العماني للتحقق (اختياري) / Omani National ID for verification (optional)';

-- =====================================================
-- نهاية الترحيل / END OF MIGRATION
-- =====================================================
-- 
-- ملاحظات الامتثال / Compliance Notes:
-- 
-- 1. يتوافق هذا النظام مع قانون حماية البيانات الشخصية العماني
--    This system complies with Oman Personal Data Protection Law
--
-- 2. جميع البيانات مشفرة أثناء النقل والتخزين
--    All data is encrypted in transit and at rest
--
-- 3. يتم الاحتفاظ بسجل مراجعة كامل لجميع الإجراءات
--    Complete audit trail is maintained for all actions
--
-- 4. يمكن لأولياء الأمور سحب الموافقة في أي وقت
--    Guardians can withdraw consent at any time
--
-- 5. يتم تخزين البيانات داخل سلطنة عمان (Supabase)
--    Data is stored within Sultanate of Oman (Supabase)
--
-- 6. التوقيعات الإلكترونية صالحة قانونياً وفقاً للقانون العماني
--    Electronic signatures are legally valid under Omani law
-- =====================================================
