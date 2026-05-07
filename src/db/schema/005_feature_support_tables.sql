-- DABT feature support tables required by the existing dashboards.
-- These extend the clean core schema without reintroducing the old attendance/session tables.

create or replace function public.profile_in_school(target_school_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select target_school_id = public.current_school_id()
$$;

create table if not exists public.health_cards (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  student_id uuid not null references public.students(id) on delete cascade,
  condition_type text not null,
  condition_title text,
  condition_description text,
  severity text not null default 'medium' check (severity in ('low', 'medium', 'high', 'critical')),
  status text not null default 'active' check (status in ('active', 'inactive', 'revoked', 'expired')),
  start_date date not null default current_date,
  end_date date,
  expires_at timestamptz,
  allow_early_dismissal boolean not null default false,
  allow_assembly_entry boolean not null default false,
  allow_recess_entry boolean not null default false,
  allow_elevator boolean not null default false,
  extra_time_minutes integer not null default 0 check (extra_time_minutes >= 0),
  teacher_visible_note text,
  internal_notes text,
  qr_credential_id uuid,
  issued_by uuid references public.profiles(id) on delete set null,
  issued_at timestamptz not null default now(),
  revoked_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.consent_forms (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  form_version text not null,
  form_title_en text not null,
  form_title_ar text not null,
  purpose_en text not null,
  purpose_ar text not null,
  data_categories_en text not null,
  data_categories_ar text not null,
  retention_period_en text not null,
  retention_period_ar text not null,
  guardian_rights_en text not null,
  guardian_rights_ar text not null,
  data_controller_name_en text not null,
  data_controller_name_ar text not null,
  data_controller_email text not null,
  data_controller_phone text not null,
  requires_consent jsonb not null default '[]'::jsonb,
  legitimate_interest jsonb not null default '[]'::jsonb,
  is_active boolean not null default true,
  is_current boolean not null default false,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (school_id, form_version)
);

create table if not exists public.guardian_consents (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  student_id uuid not null references public.students(id) on delete cascade,
  consent_form_id uuid not null references public.consent_forms(id) on delete restrict,
  submission_reference text not null default ('CONS-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10))),
  guardian_full_name_ar text not null,
  guardian_full_name_en text,
  guardian_relationship text not null,
  guardian_email text,
  guardian_phone text not null,
  guardian_national_id text,
  guardian_civil_id text,
  consent_given boolean not null,
  consent_method text not null check (consent_method in ('online', 'paper', 'phone')),
  consent_language text not null default 'ar' check (consent_language in ('ar', 'en')),
  consent_data_processing boolean not null default false,
  consent_photo_video boolean not null default false,
  consent_medical_info boolean not null default false,
  consent_third_party_sharing boolean not null default false,
  consent_marketing boolean not null default false,
  consent_emergency_contact boolean not null default true,
  signature_data text,
  signature_ip_address text,
  signature_user_agent text,
  consent_date timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create table if not exists public.student_affairs_referrals (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  student_id uuid not null references public.students(id) on delete cascade,
  referred_by_user_id uuid references public.profiles(id) on delete set null,
  received_by_user_id uuid references public.profiles(id) on delete set null,
  reason text not null,
  reason_details text,
  location text,
  priority text not null default 'medium' check (priority in ('low', 'medium', 'high', 'urgent')),
  status text not null default 'pending_arrival',
  referred_at timestamptz not null default now(),
  expected_arrival_at timestamptz,
  arrived_at timestamptz,
  delay_minutes integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.administrative_referrals (
  id uuid primary key default gen_random_uuid(),
  behavior_record_id uuid references public.behavior_records(id) on delete set null,
  school_id uuid not null references public.schools(id) on delete cascade,
  student_id uuid not null references public.students(id) on delete cascade,
  teacher_id uuid references public.profiles(id) on delete set null,
  class_session_id uuid,
  period_id uuid references public.periods(id) on delete set null,
  reason text,
  referred_at timestamptz not null default now(),
  expected_arrival_at timestamptz,
  arrival_status text not null default 'pending',
  arrived_at timestamptz,
  received_by uuid references public.profiles(id) on delete set null,
  decision text,
  decision_notes text,
  decided_by uuid references public.profiles(id) on delete set null,
  decided_at timestamptz,
  severity_level text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.alert_log (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  alert_type text not null,
  severity text not null default 'medium' check (severity in ('low', 'medium', 'high', 'critical')),
  title text not null,
  title_ar text,
  message text not null,
  message_ar text,
  student_id uuid references public.students(id) on delete set null,
  teacher_id uuid references public.profiles(id) on delete set null,
  related_entity_type text,
  related_entity_id uuid,
  is_read boolean not null default false,
  read_at timestamptz,
  read_by uuid references public.profiles(id) on delete set null,
  is_resolved boolean not null default false,
  resolved_at timestamptz,
  resolved_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.printer_profiles (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  name text not null,
  type text not null default 'card',
  settings jsonb not null default '{}'::jsonb,
  is_default boolean not null default false,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.card_print_logs (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  student_id uuid references public.students(id) on delete set null,
  card_id uuid references public.student_cards(id) on delete set null,
  printed_by uuid references public.profiles(id) on delete set null,
  printer_profile_id uuid references public.printer_profiles(id) on delete set null,
  print_status text not null default 'printed',
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.certificates (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  student_id uuid references public.students(id) on delete set null,
  certificate_type text not null,
  title text not null,
  title_ar text,
  payload jsonb not null default '{}'::jsonb,
  status text not null default 'issued',
  issued_by uuid references public.profiles(id) on delete set null,
  issued_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.schedule_overrides (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  override_date date not null,
  class_id uuid references public.classes(id) on delete cascade,
  section_id uuid references public.sections(id) on delete cascade,
  teacher_id uuid references public.profiles(id) on delete set null,
  period_id uuid references public.periods(id) on delete set null,
  override_type text not null,
  reason text,
  payload jsonb not null default '{}'::jsonb,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists health_cards_school_student_idx on public.health_cards(school_id, student_id);
create index if not exists health_cards_active_idx on public.health_cards(school_id, status) where status = 'active';
create index if not exists consent_forms_school_current_idx on public.consent_forms(school_id, is_current, is_active);
create index if not exists guardian_consents_student_idx on public.guardian_consents(student_id, consent_date desc);
create index if not exists student_affairs_referrals_school_status_idx on public.student_affairs_referrals(school_id, status, referred_at desc);
create index if not exists administrative_referrals_school_status_idx on public.administrative_referrals(school_id, arrival_status, referred_at desc);
create index if not exists alert_log_school_unread_idx on public.alert_log(school_id, is_read, created_at desc);
create index if not exists alert_log_related_idx on public.alert_log(related_entity_type, related_entity_id);
create index if not exists card_print_logs_school_created_idx on public.card_print_logs(school_id, created_at desc);
create index if not exists certificates_school_student_idx on public.certificates(school_id, student_id, issued_at desc);
create index if not exists schedule_overrides_school_date_idx on public.schedule_overrides(school_id, override_date);

alter table public.health_cards enable row level security;
alter table public.consent_forms enable row level security;
alter table public.guardian_consents enable row level security;
alter table public.student_affairs_referrals enable row level security;
alter table public.administrative_referrals enable row level security;
alter table public.alert_log enable row level security;
alter table public.printer_profiles enable row level security;
alter table public.card_print_logs enable row level security;
alter table public.certificates enable row level security;
alter table public.schedule_overrides enable row level security;

do $$
declare
  t text;
begin
  foreach t in array array[
    'health_cards',
    'consent_forms',
    'guardian_consents',
    'student_affairs_referrals',
    'administrative_referrals',
    'alert_log',
    'printer_profiles',
    'card_print_logs',
    'certificates',
    'schedule_overrides'
  ]
  loop
    execute format(
      'create policy "%1$s school read" on public.%1$I for select using (public.profile_in_school(school_id))',
      t
    );
    execute format(
      'create policy "%1$s school write" on public.%1$I for all using (public.profile_in_school(school_id)) with check (public.profile_in_school(school_id))',
      t
    );
  end loop;
end $$;

create trigger health_cards_updated_at before update on public.health_cards
  for each row execute function public.set_updated_at();
create trigger consent_forms_updated_at before update on public.consent_forms
  for each row execute function public.set_updated_at();
create trigger student_affairs_referrals_updated_at before update on public.student_affairs_referrals
  for each row execute function public.set_updated_at();
create trigger administrative_referrals_updated_at before update on public.administrative_referrals
  for each row execute function public.set_updated_at();
create trigger printer_profiles_updated_at before update on public.printer_profiles
  for each row execute function public.set_updated_at();
create trigger certificates_updated_at before update on public.certificates
  for each row execute function public.set_updated_at();
create trigger schedule_overrides_updated_at before update on public.schedule_overrides
  for each row execute function public.set_updated_at();
