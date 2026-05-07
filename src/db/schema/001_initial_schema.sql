create extension if not exists "pgcrypto";

create type public.user_role as enum (
  'admin',
  'principal',
  'vice_principal',
  'teacher',
  'student_affairs',
  'attendance_officer',
  'counselor',
  'guardian'
);

create type public.attendance_session_status as enum ('open', 'finalized', 'cancelled');
create type public.attendance_status as enum ('present', 'absent', 'late', 'excused');
create type public.attendance_source as enum ('scanner', 'manual', 'bulk', 'system');
create type public.exit_status as enum ('open', 'returned', 'cancelled', 'overdue');
create type public.exit_scan_action as enum ('created', 'departed', 'returned', 'checked');
create type public.behavior_type as enum ('positive', 'negative');
create type public.behavior_severity as enum ('low', 'medium', 'high', 'urgent');
create type public.student_card_status as enum ('active', 'inactive', 'lost', 'replaced');
create type public.school_day_override_kind as enum ('holiday', 'short_day', 'custom');

create table public.schools (
  id uuid primary key default gen_random_uuid(),
  name_ar text not null,
  name_en text,
  code text not null unique,
  timezone text not null default 'Asia/Dubai',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.profiles (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid not null unique references auth.users(id) on delete cascade,
  school_id uuid not null references public.schools(id) on delete restrict,
  full_name_ar text not null,
  full_name_en text,
  username text,
  email text,
  phone text,
  preferred_language text not null default 'ar',
  active_role public.user_role,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index profiles_school_username_unique
  on public.profiles(school_id, lower(username))
  where username is not null;

create table public.profile_roles (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  school_id uuid not null references public.schools(id) on delete cascade,
  role public.user_role not null,
  is_primary boolean not null default false,
  created_at timestamptz not null default now(),
  unique (profile_id, school_id, role)
);

create table public.academic_years (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  year_label text not null,
  starts_on date not null,
  ends_on date not null,
  is_current boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (school_id, year_label),
  check (starts_on <= ends_on)
);

create table public.grades (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  name text not null,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (school_id, name)
);

create table public.classes (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  grade_id uuid not null references public.grades(id) on delete restrict,
  name text not null,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (school_id, grade_id, name)
);

create table public.sections (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  class_id uuid not null references public.classes(id) on delete restrict,
  name text not null,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (school_id, class_id, name)
);

create table public.students (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  student_number text not null,
  full_name_ar text not null,
  full_name_en text,
  grade_id uuid not null references public.grades(id) on delete restrict,
  class_id uuid not null references public.classes(id) on delete restrict,
  section_id uuid not null references public.sections(id) on delete restrict,
  guardian_name text,
  guardian_phone text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (school_id, student_number)
);

create table public.student_cards (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  student_id uuid not null references public.students(id) on delete cascade,
  qr_token text not null unique,
  status public.student_card_status not null default 'active',
  issued_at timestamptz not null default now(),
  expires_at timestamptz,
  printed_at timestamptz,
  printed_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.day_templates (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  name text not null,
  day_of_week integer check (day_of_week between 0 and 6),
  is_default boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.periods (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  day_template_id uuid not null references public.day_templates(id) on delete cascade,
  period_number integer not null,
  name text not null,
  starts_at time not null,
  ends_at time not null,
  is_attendance_period boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (day_template_id, period_number),
  check (starts_at < ends_at)
);

create table public.teacher_schedules (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  teacher_profile_id uuid not null references public.profiles(id) on delete cascade,
  class_id uuid not null references public.classes(id) on delete restrict,
  section_id uuid not null references public.sections(id) on delete restrict,
  period_id uuid not null references public.periods(id) on delete restrict,
  academic_year_id uuid not null references public.academic_years(id) on delete restrict,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (teacher_profile_id, section_id, period_id, academic_year_id)
);

create table public.school_day_overrides (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  date date not null,
  kind public.school_day_override_kind not null,
  day_template_id uuid references public.day_templates(id) on delete set null,
  note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (school_id, date)
);

create table public.attendance_sessions (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  academic_year_id uuid not null references public.academic_years(id) on delete restrict,
  class_id uuid not null references public.classes(id) on delete restrict,
  section_id uuid not null references public.sections(id) on delete restrict,
  period_id uuid not null references public.periods(id) on delete restrict,
  attendance_date date not null,
  started_by uuid not null references public.profiles(id) on delete restrict,
  finalized_by uuid references public.profiles(id) on delete set null,
  status public.attendance_session_status not null default 'open',
  present_count integer not null default 0,
  expected_count integer not null default 0,
  started_at timestamptz not null default now(),
  finalized_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (school_id, section_id, period_id, attendance_date)
);

create table public.attendance_records (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  session_id uuid not null references public.attendance_sessions(id) on delete cascade,
  student_id uuid not null references public.students(id) on delete cascade,
  status public.attendance_status not null,
  source public.attendance_source not null default 'manual',
  scanned_card_id uuid references public.student_cards(id) on delete set null,
  marked_by uuid references public.profiles(id) on delete set null,
  marked_at timestamptz not null default now(),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (session_id, student_id)
);

create table public.attendance_daily_summary (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  student_id uuid not null references public.students(id) on delete cascade,
  attendance_date date not null,
  status public.attendance_status not null,
  present_periods integer not null default 0,
  absent_periods integer not null default 0,
  late_periods integer not null default 0,
  excused_periods integer not null default 0,
  updated_at timestamptz not null default now(),
  unique (student_id, attendance_date)
);

create table public.exit_destinations (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  name_ar text not null,
  name_en text,
  default_duration_minutes integer not null default 30,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (school_id, name_ar)
);

create table public.exit_requests (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  student_id uuid not null references public.students(id) on delete cascade,
  destination_id uuid references public.exit_destinations(id) on delete set null,
  destination text not null,
  reason text,
  status public.exit_status not null default 'open',
  requested_by uuid not null references public.profiles(id) on delete restrict,
  approved_by uuid references public.profiles(id) on delete set null,
  returned_by uuid references public.profiles(id) on delete set null,
  requested_at timestamptz not null default now(),
  expected_return_at timestamptz,
  returned_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.exit_scan_logs (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  exit_request_id uuid not null references public.exit_requests(id) on delete cascade,
  student_id uuid not null references public.students(id) on delete cascade,
  card_id uuid references public.student_cards(id) on delete set null,
  action public.exit_scan_action not null,
  scanned_by uuid references public.profiles(id) on delete set null,
  scanned_at timestamptz not null default now()
);

create table public.behavior_records (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  student_id uuid not null references public.students(id) on delete cascade,
  recorded_by uuid not null references public.profiles(id) on delete restrict,
  behavior_type public.behavior_type not null,
  category text not null,
  severity public.behavior_severity not null,
  title text not null,
  description text,
  occurred_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  school_id uuid references public.schools(id) on delete set null,
  actor_profile_id uuid references public.profiles(id) on delete set null,
  action text not null,
  entity_table text not null,
  entity_id uuid,
  old_values jsonb,
  new_values jsonb,
  request_id text,
  created_at timestamptz not null default now()
);

create index idx_profiles_school_id on public.profiles(school_id);
create index idx_profile_roles_profile_id on public.profile_roles(profile_id);
create index idx_students_school_section_active on public.students(school_id, section_id, is_active);
create index idx_student_cards_token_active on public.student_cards(qr_token) where status = 'active';
create index idx_attendance_sessions_lookup on public.attendance_sessions(school_id, attendance_date, section_id, period_id);
create index idx_attendance_records_session_status on public.attendance_records(session_id, status);
create index idx_attendance_records_student_date on public.attendance_records(student_id, marked_at);
create index idx_attendance_daily_summary_date on public.attendance_daily_summary(school_id, attendance_date, status);
create index idx_exit_destinations_school on public.exit_destinations(school_id, is_active);
create index idx_exit_requests_status on public.exit_requests(school_id, status, requested_at desc);
create index idx_exit_requests_student on public.exit_requests(student_id, status);
create index idx_behavior_records_student on public.behavior_records(student_id, occurred_at desc);
create index idx_teacher_schedules_teacher on public.teacher_schedules(teacher_profile_id, academic_year_id, is_active);
create index idx_audit_logs_entity on public.audit_logs(entity_table, entity_id, created_at desc);
