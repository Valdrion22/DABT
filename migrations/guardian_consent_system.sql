-- =====================================================
-- نظام موافقة ولي الأمر لـ DABT v2
-- GUARDIAN CONSENT SYSTEM FOR DABT v2
-- =====================================================
-- متوافق مع القوانين العمانية والخليجية
-- Compliant with Omani and GCC Laws
-- =====================================================
-- Created: 2026-05-05
-- Purpose: Track guardian consent for student data processing
-- 
-- Legal Basis (الأساس القانوني):
-- - قانون حماية البيانات الشخصية العماني (المرسوم السلطاني رقم 6/2022)
--   Oman Personal Data Protection Law (Royal Decree No. 6/2022)
-- - قانون المعاملات الإلكترونية العماني (المرسوم السلطاني رقم 69/2008)
--   Oman Electronic Transactions Law (Royal Decree No. 69/2008)
-- - لائحة حماية البيانات الشخصية لدول مجلس التعاون الخليجي
--   GCC Personal Data Protection Regulation
-- - قانون الطفل العماني (المرسوم السلطاني رقم 22/2014)
--   Oman Child Law (Royal Decree No. 22/2014)
-- - لوائح وزارة التربية والتعليم العمانية
--   Ministry of Education Oman Regulations
-- - لوائح هيئة تقنية المعلومات العمانية
--   Information Technology Authority (ITA) Regulations
-- =====================================================

-- =====================================================
-- 1. CONSENT FORMS TABLE
-- Stores the consent form templates created by Student Affairs
-- =====================================================
CREATE TABLE IF NOT EXISTS public.consent_forms (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    school_id UUID NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
    
    -- Form Metadata
    form_version TEXT NOT NULL, -- e.g., "2026-v1.0"
    form_title_en TEXT NOT NULL,
    form_title_ar TEXT NOT NULL,
    
    -- Legal Content
    purpose_en TEXT NOT NULL, -- What data will be used for
    purpose_ar TEXT NOT NULL,
    data_categories_en TEXT[] NOT NULL, -- ['Personal Info', 'Academic Records', 'Behavior Data']
    data_categories_ar TEXT[] NOT NULL,
    retention_period_en TEXT NOT NULL, -- "Until graduation + 7 years"
    retention_period_ar TEXT NOT NULL,
    
    -- Rights Information
    guardian_rights_en TEXT NOT NULL, -- Access, rectification, erasure, etc.
    guardian_rights_ar TEXT NOT NULL,
    
    -- Contact Information
    data_controller_name_en TEXT NOT NULL,
    data_controller_name_ar TEXT NOT NULL,
    data_controller_email TEXT NOT NULL,
    data_controller_phone TEXT NOT NULL,
    
    -- Processing Categories
    requires_consent JSONB NOT NULL DEFAULT '[]'::jsonb, -- Activities requiring explicit consent
    legitimate_interest JSONB NOT NULL DEFAULT '[]'::jsonb, -- Activities under legitimate interest
    
    -- Form Status
    is_active BOOLEAN NOT NULL DEFAULT true,
    is_current BOOLEAN NOT NULL DEFAULT false, -- Only one current form per school
    
    -- PDF Generation
    pdf_template_url TEXT, -- URL to generated PDF template
    qr_code_base_url TEXT, -- Base URL for online form
    
    -- Audit
    created_by UUID REFERENCES auth.users(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    
    -- Constraints
    CONSTRAINT unique_current_form_per_school UNIQUE NULLS NOT DISTINCT (school_id, is_current),
    CONSTRAINT valid_form_version CHECK (form_version ~ '^[0-9]{4}-v[0-9]+\.[0-9]+$')
);

-- =====================================================
-- 2. GUARDIAN CONSENT RECORDS TABLE
-- Stores individual guardian consent submissions
-- =====================================================
CREATE TABLE IF NOT EXISTS public.guardian_consents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    school_id UUID NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
    student_id INTEGER NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
    consent_form_id UUID NOT NULL REFERENCES public.consent_forms(id) ON DELETE RESTRICT,
    
    -- Guardian Information
    guardian_full_name TEXT NOT NULL,
    guardian_relationship TEXT NOT NULL, -- 'father', 'mother', 'legal_guardian'
    guardian_email TEXT,
    guardian_phone TEXT NOT NULL,
    guardian_national_id TEXT, -- Optional for verification
    
    -- Consent Details
    consent_given BOOLEAN NOT NULL,
    consent_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    consent_method TEXT NOT NULL, -- 'online', 'paper', 'in_person'
    
    -- Specific Consents (granular)
    consent_data_processing BOOLEAN NOT NULL DEFAULT false,
    consent_photo_video BOOLEAN NOT NULL DEFAULT false,
    consent_medical_info BOOLEAN NOT NULL DEFAULT false,
    consent_third_party_sharing BOOLEAN NOT NULL DEFAULT false,
    consent_marketing BOOLEAN NOT NULL DEFAULT false,
    
    -- Signature
    signature_data TEXT, -- Base64 encoded signature image
    signature_ip_address INET, -- For online submissions
    signature_user_agent TEXT, -- For online submissions
    
    -- Document Trail
    pdf_url TEXT, -- URL to signed PDF document
    submission_reference TEXT UNIQUE, -- Unique reference number
    
    -- Withdrawal
    is_withdrawn BOOLEAN NOT NULL DEFAULT false,
    withdrawn_at TIMESTAMPTZ,
    withdrawn_by UUID REFERENCES auth.users(id),
    withdrawal_reason TEXT,
    
    -- Audit
    created_by UUID REFERENCES auth.users(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    
    -- Constraints
    CONSTRAINT valid_relationship CHECK (guardian_relationship IN ('father', 'mother', 'legal_guardian', 'other')),
    CONSTRAINT valid_consent_method CHECK (consent_method IN ('online', 'paper', 'in_person')),
    CONSTRAINT withdrawal_requires_date CHECK (
        (is_withdrawn = false AND withdrawn_at IS NULL) OR 
        (is_withdrawn = true AND withdrawn_at IS NOT NULL)
    )
);

-- =====================================================
-- 3. CONSENT AUDIT LOG TABLE
-- Tracks all changes to consent records
-- =====================================================
CREATE TABLE IF NOT EXISTS public.consent_audit_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    consent_id UUID NOT NULL REFERENCES public.guardian_consents(id) ON DELETE CASCADE,
    
    -- Change Details
    action TEXT NOT NULL, -- 'created', 'updated', 'withdrawn', 'renewed'
    changed_fields JSONB, -- What changed
    old_values JSONB, -- Previous values
    new_values JSONB, -- New values
    
    -- Actor
    performed_by UUID REFERENCES auth.users(id),
    performed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    ip_address INET,
    user_agent TEXT,
    
    -- Context
    reason TEXT,
    
    CONSTRAINT valid_action CHECK (action IN ('created', 'updated', 'withdrawn', 'renewed', 'viewed'))
);

-- =====================================================
-- 4. INDEXES FOR PERFORMANCE
-- =====================================================
CREATE INDEX idx_consent_forms_school_active ON public.consent_forms(school_id, is_active);
CREATE INDEX idx_consent_forms_current ON public.consent_forms(school_id, is_current) WHERE is_current = true;

CREATE INDEX idx_guardian_consents_student ON public.guardian_consents(student_id);
CREATE INDEX idx_guardian_consents_school ON public.guardian_consents(school_id);
CREATE INDEX idx_guardian_consents_form ON public.guardian_consents(consent_form_id);
CREATE INDEX idx_guardian_consents_active ON public.guardian_consents(student_id, is_withdrawn) WHERE is_withdrawn = false;
CREATE INDEX idx_guardian_consents_reference ON public.guardian_consents(submission_reference);

CREATE INDEX idx_consent_audit_consent ON public.consent_audit_log(consent_id);
CREATE INDEX idx_consent_audit_date ON public.consent_audit_log(performed_at DESC);

-- =====================================================
-- 5. ROW LEVEL SECURITY (RLS) POLICIES
-- =====================================================

-- Helper function to check if user is student affairs staff
CREATE OR REPLACE FUNCTION is_student_affairs_staff(target_school_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.users
    WHERE id = auth.uid()
    AND school_id = target_school_id
    AND role IN ('principal', 'vice_principal', 'student_affairs')
    AND is_active = true
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Enable RLS
ALTER TABLE public.consent_forms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.guardian_consents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.consent_audit_log ENABLE ROW LEVEL SECURITY;

-- Consent Forms Policies
CREATE POLICY "staff_select_consent_forms"
    ON public.consent_forms FOR SELECT
    TO authenticated
    USING (is_staff_in_school(school_id));

CREATE POLICY "student_affairs_manage_consent_forms"
    ON public.consent_forms FOR ALL
    TO authenticated
    USING (is_student_affairs_staff(school_id));

-- Guardian Consents Policies
CREATE POLICY "staff_select_guardian_consents"
    ON public.guardian_consents FOR SELECT
    TO authenticated
    USING (is_staff_in_school(school_id));

CREATE POLICY "student_affairs_manage_guardian_consents"
    ON public.guardian_consents FOR ALL
    TO authenticated
    USING (is_student_affairs_staff(school_id));

-- Audit Log Policies
CREATE POLICY "staff_select_consent_audit_log"
    ON public.consent_audit_log FOR SELECT
    TO authenticated
    USING (
        consent_id IN (
            SELECT id FROM public.guardian_consents 
            WHERE is_staff_in_school(school_id)
        )
    );

-- =====================================================
-- 6. FUNCTIONS FOR BUSINESS LOGIC
-- =====================================================

-- Function to generate unique submission reference
CREATE OR REPLACE FUNCTION generate_submission_reference()
RETURNS TEXT AS $$
DECLARE
    ref TEXT;
    exists BOOLEAN;
BEGIN
    LOOP
        -- Format: DABT-YYYY-XXXXXX (e.g., DABT-2026-A1B2C3)
        ref := 'DABT-' || TO_CHAR(NOW(), 'YYYY') || '-' || 
               UPPER(SUBSTRING(MD5(RANDOM()::TEXT) FROM 1 FOR 6));
        
        -- Check if reference already exists
        SELECT EXISTS(
            SELECT 1 FROM public.guardian_consents 
            WHERE submission_reference = ref
        ) INTO exists;
        
        EXIT WHEN NOT exists;
    END LOOP;
    
    RETURN ref;
END;
$$ LANGUAGE plpgsql;

-- Function to automatically set submission reference
CREATE OR REPLACE FUNCTION set_submission_reference()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.submission_reference IS NULL THEN
        NEW.submission_reference := generate_submission_reference();
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_set_submission_reference
    BEFORE INSERT ON public.guardian_consents
    FOR EACH ROW
    EXECUTE FUNCTION set_submission_reference();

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
                ELSE 'updated'
            END,
            to_jsonb(OLD), to_jsonb(NEW), auth.uid()
        );
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_log_consent_change
    AFTER INSERT OR UPDATE ON public.guardian_consents
    FOR EACH ROW
    EXECUTE FUNCTION log_consent_change();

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
-- 7. VIEWS FOR REPORTING
-- =====================================================

-- View: Current consent status per student
CREATE OR REPLACE VIEW public.student_consent_status AS
SELECT 
    s.id AS student_id,
    s.school_id,
    s.full_name_en AS student_name,
    gc.id AS consent_id,
    gc.guardian_full_name,
    gc.guardian_relationship,
    gc.consent_given,
    gc.consent_date,
    gc.is_withdrawn,
    cf.form_version,
    cf.is_current AS using_current_form,
    CASE 
        WHEN gc.id IS NULL THEN 'no_consent'
        WHEN gc.is_withdrawn THEN 'withdrawn'
        WHEN NOT cf.is_current THEN 'outdated'
        WHEN gc.consent_given THEN 'active'
        ELSE 'declined'
    END AS consent_status
FROM public.students s
LEFT JOIN LATERAL (
    SELECT * FROM public.guardian_consents 
    WHERE student_id = s.id 
    ORDER BY created_at DESC 
    LIMIT 1
) gc ON true
LEFT JOIN public.consent_forms cf ON gc.consent_form_id = cf.id;

-- View: Consent compliance report
CREATE OR REPLACE VIEW public.consent_compliance_report AS
SELECT 
    school_id,
    COUNT(*) AS total_students,
    COUNT(consent_id) AS students_with_consent,
    COUNT(CASE WHEN consent_status = 'active' THEN 1 END) AS active_consents,
    COUNT(CASE WHEN consent_status = 'no_consent' THEN 1 END) AS missing_consents,
    COUNT(CASE WHEN consent_status = 'outdated' THEN 1 END) AS outdated_consents,
    COUNT(CASE WHEN consent_status = 'withdrawn' THEN 1 END) AS withdrawn_consents,
    ROUND(
        100.0 * COUNT(CASE WHEN consent_status = 'active' THEN 1 END) / NULLIF(COUNT(*), 0),
        2
    ) AS compliance_percentage
FROM public.student_consent_status
GROUP BY school_id;

-- =====================================================
-- 8. GRANT PERMISSIONS
-- =====================================================

-- Grant access to authenticated users
GRANT SELECT ON public.consent_forms TO authenticated;
GRANT SELECT ON public.guardian_consents TO authenticated;
GRANT SELECT ON public.consent_audit_log TO authenticated;
GRANT SELECT ON public.student_consent_status TO authenticated;
GRANT SELECT ON public.consent_compliance_report TO authenticated;

-- Grant insert/update to service role (for API operations)
GRANT ALL ON public.consent_forms TO service_role;
GRANT ALL ON public.guardian_consents TO service_role;
GRANT ALL ON public.consent_audit_log TO service_role;

-- =====================================================
-- 9. COMMENTS FOR DOCUMENTATION
-- =====================================================

COMMENT ON TABLE public.consent_forms IS 'Consent form templates created by Student Affairs officers';
COMMENT ON TABLE public.guardian_consents IS 'Individual guardian consent records for students';
COMMENT ON TABLE public.consent_audit_log IS 'Audit trail of all consent-related actions';

COMMENT ON COLUMN public.consent_forms.requires_consent IS 'Activities requiring explicit guardian consent (e.g., photo/video, third-party sharing)';
COMMENT ON COLUMN public.consent_forms.legitimate_interest IS 'Activities processed under legitimate interest (e.g., attendance, safety)';
COMMENT ON COLUMN public.guardian_consents.submission_reference IS 'Unique reference number for tracking (format: DABT-YYYY-XXXXXX)';
COMMENT ON COLUMN public.guardian_consents.signature_data IS 'Base64 encoded signature image for online submissions';

-- =====================================================
-- END OF MIGRATION
-- =====================================================
