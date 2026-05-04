-- ============================================================================
-- DABT QR Attendance System - Clean Rebuild
-- ============================================================================
-- Version: 2.0
-- Date: 2026-05-04
-- 
-- CANONICAL QR FORMAT: DABT:CARD:{card_id}
-- Single-scan attendance flow only
-- ============================================================================

-- ─── 1. Drop old tables if exist (clean slate) ─────────────────────────────

DROP TABLE IF EXISTS public.attendance_scan_logs CASCADE;
DROP TABLE IF EXISTS public.student_cards CASCADE;

-- ─── 2. Student Cards Table ─────────────────────────────────────────────────

CREATE TABLE public.student_cards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  student_id INTEGER NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  
  -- Card identity
  card_number TEXT UNIQUE, -- Human-readable: SC-2024-001
  
  -- Status tracking
  status TEXT NOT NULL DEFAULT 'active' 
    CHECK (status IN ('active', 'revoked', 'lost', 'expired')),
  
  -- Issuance
  issued_by UUID REFERENCES auth.users(id),
  issued_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- Revocation
  revoked_at TIMESTAMPTZ,
  revoked_by UUID REFERENCES auth.users(id),
  revoke_reason TEXT,
  
  -- Expiration
  expires_at TIMESTAMPTZ,
  
  -- Print tracking
  print_count INTEGER DEFAULT 0,
  last_printed_at TIMESTAMPTZ,
  last_printed_by UUID REFERENCES auth.users(id),
  
  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Only one active card per student
CREATE UNIQUE INDEX idx_student_cards_active_unique 
  ON public.student_cards(school_id, student_id) 
  WHERE status = 'active';

-- Performance indexes
CREATE INDEX idx_student_cards_student ON public.student_cards(student_id);
CREATE INDEX idx_student_cards_school ON public.student_cards(school_id);
CREATE INDEX idx_student_cards_status ON public.student_cards(status);
CREATE INDEX idx_student_cards_card_number ON public.student_cards(card_number) 
  WHERE card_number IS NOT NULL;

-- RLS
ALTER TABLE public.student_cards ENABLE ROW LEVEL SECURITY;

CREATE POLICY student_cards_school_isolation ON public.student_cards
  FOR ALL
  USING (school_id IN (
    SELECT school_id FROM public.users WHERE id = auth.uid()
  ));

-- ─── 3. Attendance Sessions Table ──────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.attendance_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  teacher_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  
  -- Class context
  grade TEXT NOT NULL,
  section TEXT NOT NULL,
  subject TEXT,
  period_number INTEGER,
  
  -- Session timing
  session_date DATE NOT NULL DEFAULT CURRENT_DATE,
  starts_at TIMESTAMPTZ,
  ends_at TIMESTAMPTZ,
  
  -- Status
  status TEXT NOT NULL DEFAULT 'open' 
    CHECK (status IN ('open', 'closed')),
  
  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Only one open session per teacher/class/period/date
CREATE UNIQUE INDEX idx_attendance_sessions_unique_open
  ON public.attendance_sessions(school_id, teacher_id, grade, section, session_date, period_number)
  WHERE status = 'open';

CREATE INDEX idx_attendance_sessions_teacher ON public.attendance_sessions(teacher_id);
CREATE INDEX idx_attendance_sessions_school ON public.attendance_sessions(school_id);
CREATE INDEX idx_attendance_sessions_date ON public.attendance_sessions(session_date DESC);
CREATE INDEX idx_attendance_sessions_status ON public.attendance_sessions(status);

ALTER TABLE public.attendance_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY attendance_sessions_school_isolation ON public.attendance_sessions
  FOR ALL
  USING (school_id IN (
    SELECT school_id FROM public.users WHERE id = auth.uid()
  ));

-- ─── 4. Attendance Records Table ───────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.attendance_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  session_id UUID NOT NULL REFERENCES public.attendance_sessions(id) ON DELETE CASCADE,
  student_id INTEGER NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  card_id UUID REFERENCES public.student_cards(id) ON DELETE SET NULL,
  
  -- Status
  status TEXT NOT NULL DEFAULT 'present'
    CHECK (status IN ('present', 'absent', 'late', 'excused')),
  
  -- Source
  source TEXT NOT NULL DEFAULT 'qr_scan'
    CHECK (source IN ('qr_scan', 'manual')),
  
  -- Scan details
  scanned_by UUID REFERENCES auth.users(id),
  scanned_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- Notes
  note TEXT,
  
  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- One record per student per session
CREATE UNIQUE INDEX idx_attendance_records_unique
  ON public.attendance_records(session_id, student_id);

CREATE INDEX idx_attendance_records_session ON public.attendance_records(session_id);
CREATE INDEX idx_attendance_records_student ON public.attendance_records(student_id);
CREATE INDEX idx_attendance_records_school ON public.attendance_records(school_id);
CREATE INDEX idx_attendance_records_card ON public.attendance_records(card_id);
CREATE INDEX idx_attendance_records_status ON public.attendance_records(status);

ALTER TABLE public.attendance_records ENABLE ROW LEVEL SECURITY;

CREATE POLICY attendance_records_school_isolation ON public.attendance_records
  FOR ALL
  USING (school_id IN (
    SELECT school_id FROM public.users WHERE id = auth.uid()
  ));

-- ─── 5. Attendance Scan Logs ────────────────────────────────────────────────

CREATE TABLE public.attendance_scan_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID REFERENCES public.schools(id) ON DELETE CASCADE,
  session_id UUID REFERENCES public.attendance_sessions(id) ON DELETE CASCADE,
  teacher_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  
  -- Card info
  card_id UUID REFERENCES public.student_cards(id) ON DELETE SET NULL,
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
    'student_not_found',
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
CREATE INDEX idx_attendance_scan_logs_school ON public.attendance_scan_logs(school_id);

ALTER TABLE public.attendance_scan_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY attendance_scan_logs_school_isolation ON public.attendance_scan_logs
  FOR ALL
  USING (school_id IN (
    SELECT school_id FROM public.users WHERE id = auth.uid()
  ));

-- ─── 6. Helper Functions ────────────────────────────────────────────────────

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

DROP TRIGGER IF EXISTS trigger_revoke_old_cards ON public.student_cards;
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

DROP TRIGGER IF EXISTS trigger_update_student_cards_timestamp ON public.student_cards;
CREATE TRIGGER trigger_update_student_cards_timestamp
  BEFORE UPDATE ON public.student_cards
  FOR EACH ROW
  EXECUTE FUNCTION update_student_cards_timestamp();

-- ─── 7. Comments ────────────────────────────────────────────────────────────

COMMENT ON TABLE public.student_cards IS 'Student identification cards with lifecycle management. QR format: DABT:CARD:{id}';
COMMENT ON COLUMN public.student_cards.status IS 'Card status: active, revoked, lost, expired';
COMMENT ON COLUMN public.student_cards.card_number IS 'Human-readable card number (SC-2024-001)';

COMMENT ON TABLE public.attendance_sessions IS 'Teacher attendance sessions for class periods';
COMMENT ON COLUMN public.attendance_sessions.status IS 'Session status: open, closed';

COMMENT ON TABLE public.attendance_records IS 'Individual student attendance records per session';
COMMENT ON COLUMN public.attendance_records.status IS 'Attendance status: present, absent, late, excused';
COMMENT ON COLUMN public.attendance_records.source IS 'How attendance was recorded: qr_scan, manual';

COMMENT ON TABLE public.attendance_scan_logs IS 'Logs every QR scan attempt (success and failure)';
COMMENT ON COLUMN public.attendance_scan_logs.result IS 'Scan result: success, duplicate, invalid_qr, card_not_found, card_inactive, wrong_class, error';
COMMENT ON COLUMN public.attendance_scan_logs.raw_payload IS 'Original QR code content for debugging';

-- ─── 8. Grant Permissions ───────────────────────────────────────────────────

GRANT SELECT, INSERT, UPDATE ON public.student_cards TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.attendance_sessions TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.attendance_records TO authenticated;
GRANT SELECT, INSERT ON public.attendance_scan_logs TO authenticated;
GRANT USAGE ON ALL SEQUENCES IN SCHEMA public TO authenticated;

-- ============================================================================
-- END OF MIGRATION
-- ============================================================================
