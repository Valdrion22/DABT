-- ============================================================================
-- DABT Universal QR System Rebuild
-- ============================================================================
-- Version: 3.0
-- Date: 2026-05-04
-- ============================================================================

-- ─── 1. Drop Old Tables ─────────────────────────────
DROP TABLE IF EXISTS public.attendance_scan_logs CASCADE;
DROP TABLE IF EXISTS public.student_cards CASCADE;
DROP TABLE IF EXISTS public.attendance_records CASCADE;
DROP TABLE IF EXISTS public.attendance_sessions CASCADE;
DROP TABLE IF EXISTS public.health_cards CASCADE;
DROP TABLE IF EXISTS public.qr_credentials CASCADE;
DROP TABLE IF EXISTS public.scan_events CASCADE;
DROP TABLE IF EXISTS public.student_movement_passes CASCADE;

-- ─── 2. QR Credentials Table ─────────────────────────────────────────────────
CREATE TABLE public.qr_credentials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  student_id INTEGER REFERENCES public.students(id) ON DELETE CASCADE,
  staff_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  credential_type TEXT NOT NULL CHECK (credential_type IN ('student_identity', 'health_card', 'permission_card', 'temporary_pass', 'staff_card')),
  public_token TEXT NOT NULL UNIQUE,
  signature TEXT NOT NULL,
  qr_payload TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'revoked', 'lost', 'expired', 'suspended')),
  issued_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
  issued_at TIMESTAMPTZ DEFAULT NOW(),
  expires_at TIMESTAMPTZ,
  revoked_at TIMESTAMPTZ,
  revoked_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
  revoke_reason TEXT,
  last_printed_at TIMESTAMPTZ,
  print_count INTEGER DEFAULT 0,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_qr_credentials_public_token ON public.qr_credentials(public_token);
CREATE INDEX idx_qr_credentials_qr_payload ON public.qr_credentials(qr_payload);
CREATE INDEX idx_qr_credentials_student ON public.qr_credentials(student_id);
CREATE INDEX idx_qr_credentials_school ON public.qr_credentials(school_id);
CREATE INDEX idx_qr_credentials_type ON public.qr_credentials(credential_type);
CREATE INDEX idx_qr_credentials_status ON public.qr_credentials(status);

ALTER TABLE public.qr_credentials ENABLE ROW LEVEL SECURITY;
CREATE POLICY qr_credentials_school_isolation ON public.qr_credentials FOR ALL USING (school_id IN (SELECT school_id FROM public.users WHERE id = auth.uid()));

-- ─── 3. Student Cards Table ─────────────────────────────────────────────────
CREATE TABLE public.student_cards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  student_id INTEGER NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  qr_credential_id UUID NOT NULL REFERENCES public.qr_credentials(id) ON DELETE CASCADE,
  card_number TEXT UNIQUE,
  card_template TEXT DEFAULT 'default_student_card',
  language TEXT DEFAULT 'ar',
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'revoked', 'lost', 'expired')),
  issued_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
  issued_at TIMESTAMPTZ DEFAULT NOW(),
  expires_at TIMESTAMPTZ,
  revoked_at TIMESTAMPTZ,
  print_count INTEGER DEFAULT 0,
  last_printed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.student_cards ENABLE ROW LEVEL SECURITY;
CREATE POLICY student_cards_school_isolation ON public.student_cards FOR ALL USING (school_id IN (SELECT school_id FROM public.users WHERE id = auth.uid()));

-- ─── 4. Health Cards Table ─────────────────────────────────────────────────
CREATE TABLE public.health_cards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  student_id INTEGER NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  qr_credential_id UUID NOT NULL REFERENCES public.qr_credentials(id) ON DELETE CASCADE,
  card_type TEXT NOT NULL CHECK (card_type IN ('permanent', 'temporary', 'annual')),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'expired', 'revoked', 'suspended')),
  start_date DATE,
  end_date DATE,
  issued_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
  issued_at TIMESTAMPTZ DEFAULT NOW(),
  visibility_rules JSONB DEFAULT '{}',
  privileges JSONB NOT NULL DEFAULT '{}',
  private_notes TEXT,
  public_operational_note TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.health_cards ENABLE ROW LEVEL SECURITY;
CREATE POLICY health_cards_school_isolation ON public.health_cards FOR ALL USING (school_id IN (SELECT school_id FROM public.users WHERE id = auth.uid()));

-- ─── 5. Attendance Sessions Table ──────────────────────────────────────────
CREATE TABLE public.attendance_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  teacher_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  class_id UUID,
  section_id UUID,
  subject_id UUID,
  schedule_id UUID,
  period_id UUID,
  grade TEXT, -- Added for compat if class_id is missing
  section TEXT, -- Added for compat if section_id is missing
  session_date DATE NOT NULL,
  starts_at TIMESTAMPTZ,
  ends_at TIMESTAMPTZ,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'closed')),
  created_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_attendance_sessions_school ON public.attendance_sessions(school_id);
CREATE INDEX idx_attendance_sessions_teacher_date ON public.attendance_sessions(teacher_id, session_date);
CREATE INDEX idx_attendance_sessions_class_section_date ON public.attendance_sessions(class_id, section_id, session_date);
CREATE INDEX idx_attendance_sessions_schedule ON public.attendance_sessions(schedule_id);
CREATE INDEX idx_attendance_sessions_period ON public.attendance_sessions(period_id);

ALTER TABLE public.attendance_sessions ENABLE ROW LEVEL SECURITY;
CREATE POLICY attendance_sessions_school_isolation ON public.attendance_sessions FOR ALL USING (school_id IN (SELECT school_id FROM public.users WHERE id = auth.uid()));

-- ─── 6. Attendance Records Table ──────────────────────────────────────────
CREATE TABLE public.attendance_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  session_id UUID NOT NULL REFERENCES public.attendance_sessions(id) ON DELETE CASCADE,
  student_id INTEGER NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  qr_credential_id UUID REFERENCES public.qr_credentials(id) ON DELETE SET NULL,
  student_card_id UUID REFERENCES public.student_cards(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'present' CHECK (status IN ('present', 'absent', 'late', 'excused')),
  source TEXT NOT NULL DEFAULT 'qr_scan' CHECK (source IN ('qr_scan', 'manual', 'import')),
  scanned_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
  scanned_at TIMESTAMPTZ DEFAULT NOW(),
  note TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(session_id, student_id)
);

ALTER TABLE public.attendance_records ENABLE ROW LEVEL SECURITY;
CREATE POLICY attendance_records_school_isolation ON public.attendance_records FOR ALL USING (school_id IN (SELECT school_id FROM public.users WHERE id = auth.uid()));

-- ─── 7. Student Movement Passes ──────────────────────────────────────────
CREATE TABLE public.student_movement_passes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  student_id INTEGER NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  class_id UUID,
  section_id UUID,
  grade TEXT,
  section TEXT,
  teacher_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  opened_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
  closed_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
  destination_id UUID,
  destination_name TEXT NOT NULL,
  reason TEXT,
  status TEXT NOT NULL DEFAULT 'outside' CHECK (status IN ('outside', 'returned', 'overdue', 'cancelled')),
  source TEXT NOT NULL DEFAULT 'teacher_permission' CHECK (source IN ('teacher_permission', 'health_privilege', 'student_affairs', 'admin', 'system')),
  opened_at TIMESTAMPTZ DEFAULT NOW(),
  expected_return_at TIMESTAMPTZ,
  returned_at TIMESTAMPTZ,
  qr_credential_id UUID REFERENCES public.qr_credentials(id) ON DELETE SET NULL,
  related_health_card_id UUID REFERENCES public.health_cards(id) ON DELETE SET NULL,
  note TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.student_movement_passes ENABLE ROW LEVEL SECURITY;
CREATE POLICY student_movement_passes_school_isolation ON public.student_movement_passes FOR ALL USING (school_id IN (SELECT school_id FROM public.users WHERE id = auth.uid()));

-- ─── 8. Scan Events Table ──────────────────────────────────────────
CREATE TABLE public.scan_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID REFERENCES public.schools(id) ON DELETE CASCADE,
  actor_user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  actor_role TEXT,
  scan_context TEXT NOT NULL,
  raw_payload TEXT,
  qr_credential_id UUID REFERENCES public.qr_credentials(id) ON DELETE SET NULL,
  student_id INTEGER REFERENCES public.students(id) ON DELETE CASCADE,
  session_id UUID REFERENCES public.attendance_sessions(id) ON DELETE CASCADE,
  movement_pass_id UUID REFERENCES public.student_movement_passes(id) ON DELETE CASCADE,
  health_card_id UUID REFERENCES public.health_cards(id) ON DELETE CASCADE,
  result TEXT NOT NULL,
  message TEXT,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.scan_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY scan_events_school_isolation ON public.scan_events FOR ALL USING (school_id IN (SELECT school_id FROM public.users WHERE id = auth.uid()));
