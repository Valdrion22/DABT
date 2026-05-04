-- ============================================================================
-- DABT QR Attendance System Rebuild
-- ============================================================================
-- Creates clean student card system with proper lifecycle management
-- Canonical QR format: DABT:CARD:{card_id}
-- Single-scan attendance flow only
-- ============================================================================

-- ─── 1. Student Cards Table ─────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.student_cards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID NOT NULL REFERENCES public.schools(id),
  student_id INTEGER NOT NULL REFERENCES public.students(id),
  
  -- Card identity
  card_number TEXT UNIQUE, -- Human-readable: SC-2024-001
  
  -- Status tracking
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'revoked', 'lost', 'expired')),
  
  -- Issuance
  issued_by UUID REFERENCES public.users(id),
  issued_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- Revocation
  revoked_at TIMESTAMPTZ,
  revoked_by UUID REFERENCES public.users(id),
  revoke_reason TEXT,
  
  -- Expiration
  expires_at TIMESTAMPTZ,
  
  -- Print tracking
  print_count INTEGER DEFAULT 0,
  last_printed_at TIMESTAMPTZ,
  last_printed_by UUID REFERENCES public.users(id),
  
  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- Constraints
  CONSTRAINT student_cards_school_student_unique UNIQUE (school_id, student_id, status)
    DEFERRABLE INITIALLY DEFERRED
);

-- Indexes
CREATE INDEX idx_student_cards_student ON public.student_cards(student_id) WHERE status = 'active';
CREATE INDEX idx_student_cards_school ON public.student_cards(school_id);
CREATE INDEX idx_student_cards_status ON public.student_cards(status);
CREATE INDEX idx_student_cards_card_number ON public.student_cards(card_number) WHERE card_number IS NOT NULL;

-- RLS
ALTER TABLE public.student_cards ENABLE ROW LEVEL SECURITY;

CREATE POLICY student_cards_school_isolation ON public.student_cards
  FOR ALL
  USING (school_id IN (
    SELECT school_id FROM public.users WHERE id = auth.uid()
  ));

-- ─── 2. Attendance Scan Logs ────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.attendance_scan_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID REFERENCES public.schools(id),
  session_id UUID REFERENCES public.scan_sessions(id),
  teacher_id UUID REFERENCES public.users(id),
  
  -- Card info
  card_id UUID REFERENCES public.student_cards(id),
  raw_payload TEXT, -- Original QR content
  
  -- Result
  result TEXT NOT NULL CHECK (result IN (
    'success',
    'duplicate',
    'invalid_qr',
    'card_not_found',
    'card_inactive',
    'card_expired',
    'wrong_class',
    'wrong_school',
    'error'
  )),
  message TEXT,
  
  -- Timestamp
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_attendance_scan_logs_session ON public.attendance_scan_logs(session_id);
CREATE INDEX idx_attendance_scan_logs_card ON public.attendance_scan_logs(card_id);
CREATE INDEX idx_attendance_scan_logs_result ON public.attendance_scan_logs(result);
CREATE INDEX idx_attendance_scan_logs_created ON public.attendance_scan_logs(created_at DESC);

ALTER TABLE public.attendance_scan_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY attendance_scan_logs_school_isolation ON public.attendance_scan_logs
  FOR ALL
  USING (school_id IN (
    SELECT school_id FROM public.users WHERE id = auth.uid()
  ));

-- ─── 3. Update attendance_logs to reference cards ───────────────────────────

ALTER TABLE public.attendance_logs
  ADD COLUMN IF NOT EXISTS card_id UUID REFERENCES public.student_cards(id);

CREATE INDEX IF NOT EXISTS idx_attendance_logs_card ON public.attendance_logs(card_id);

-- ─── 4. Helper Functions ────────────────────────────────────────────────────

-- Generate card number
CREATE OR REPLACE FUNCTION generate_card_number(p_school_id UUID, p_year INTEGER)
RETURNS TEXT
LANGUAGE plpgsql
AS $$
DECLARE
  v_count INTEGER;
  v_number TEXT;
BEGIN
  -- Count existing cards for this school/year
  SELECT COUNT(*) INTO v_count
  FROM public.student_cards
  WHERE school_id = p_school_id
    AND EXTRACT(YEAR FROM created_at) = p_year;
  
  -- Format: SC-2024-001
  v_number := 'SC-' || p_year || '-' || LPAD((v_count + 1)::TEXT, 3, '0');
  
  RETURN v_number;
END;
$$;

-- Revoke old cards when issuing new one
CREATE OR REPLACE FUNCTION revoke_old_student_cards()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  -- When new active card is created, revoke old active cards for same student
  IF NEW.status = 'active' THEN
    UPDATE public.student_cards
    SET 
      status = 'revoked',
      revoked_at = NOW(),
      revoke_reason = 'New card issued',
      updated_at = NOW()
    WHERE student_id = NEW.student_id
      AND school_id = NEW.school_id
      AND status = 'active'
      AND id != NEW.id;
  END IF;
  
  RETURN NEW;
END;
$$;

CREATE TRIGGER trigger_revoke_old_cards
  AFTER INSERT ON public.student_cards
  FOR EACH ROW
  EXECUTE FUNCTION revoke_old_student_cards();

-- Update timestamp
CREATE OR REPLACE FUNCTION update_student_cards_timestamp()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

CREATE TRIGGER trigger_update_student_cards_timestamp
  BEFORE UPDATE ON public.student_cards
  FOR EACH ROW
  EXECUTE FUNCTION update_student_cards_timestamp();

-- ─── 5. Migrate existing card_token data ────────────────────────────────────

DO $$
DECLARE
  v_student RECORD;
  v_card_id UUID;
  v_card_number TEXT;
  v_year INTEGER := EXTRACT(YEAR FROM NOW());
BEGIN
  RAISE NOTICE 'Migrating existing card_token data to student_cards table...';
  
  FOR v_student IN
    SELECT 
      id,
      school_id,
      card_token,
      card_issued_at,
      card_printed_at,
      card_printed_by
    FROM public.students
    WHERE card_token IS NOT NULL
      AND is_active = TRUE
      AND is_deleted = FALSE
    ORDER BY id
  LOOP
    -- Generate card number
    v_card_number := generate_card_number(v_student.school_id, v_year);
    
    -- Create card record (skip if card_number exists)
    INSERT INTO public.student_cards (
      school_id,
      student_id,
      card_number,
      status,
      issued_at,
      last_printed_at,
      last_printed_by,
      print_count
    ) VALUES (
      v_student.school_id,
      v_student.id,
      v_card_number,
      'active',
      COALESCE(v_student.card_issued_at, NOW()),
      v_student.card_printed_at,
      v_student.card_printed_by,
      CASE WHEN v_student.card_printed_at IS NOT NULL THEN 1 ELSE 0 END
    )
    ON CONFLICT (card_number) DO UPDATE
      SET last_printed_at = EXCLUDED.last_printed_at,
          last_printed_by = EXCLUDED.last_printed_by,
          print_count = EXCLUDED.print_count,
          updated_at = NOW()
    RETURNING id INTO v_card_id;
    
    RAISE NOTICE 'Created card % for student %', v_card_number, v_student.id;
  END LOOP;
  
  RAISE NOTICE 'Migration complete!';
END $$;

-- ─── 6. Comments ────────────────────────────────────────────────────────────

COMMENT ON TABLE public.student_cards IS 'Student identification cards with lifecycle management';
COMMENT ON COLUMN public.student_cards.status IS 'Card status: active, revoked, lost, expired';
COMMENT ON COLUMN public.student_cards.card_number IS 'Human-readable card number (SC-2024-001)';

COMMENT ON TABLE public.attendance_scan_logs IS 'Logs every QR scan attempt (success and failure)';
COMMENT ON COLUMN public.attendance_scan_logs.result IS 'Scan result: success, duplicate, invalid_qr, card_not_found, card_inactive, wrong_class, error';
COMMENT ON COLUMN public.attendance_scan_logs.raw_payload IS 'Original QR code content for debugging';

-- ─── 7. Grant Permissions ───────────────────────────────────────────────────

GRANT SELECT, INSERT, UPDATE ON public.student_cards TO authenticated;
GRANT SELECT, INSERT ON public.attendance_scan_logs TO authenticated;
GRANT USAGE ON ALL SEQUENCES IN SCHEMA public TO authenticated;

-- ============================================================================
-- END OF MIGRATION
-- ============================================================================
