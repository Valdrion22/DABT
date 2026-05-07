-- Student affairs notification and timeline support used by student profile dashboards.

create table if not exists public.student_events (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  student_id uuid not null references public.students(id) on delete cascade,
  event_type text not null,
  event_subtype text,
  title text not null,
  title_ar text,
  description text,
  description_ar text,
  severity text not null default 'medium' check (severity in ('low', 'medium', 'high', 'critical')),
  status text not null default 'open',
  actor_id uuid references public.profiles(id) on delete set null,
  related_entity_type text,
  related_entity_id uuid,
  event_timestamp timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.student_affairs_notifications (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  student_id uuid references public.students(id) on delete set null,
  notification_type text not null,
  severity text not null default 'medium' check (severity in ('low', 'medium', 'high', 'critical')),
  title text not null,
  title_ar text,
  message text not null,
  message_ar text,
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

create table if not exists public.student_profile_cache (
  student_id uuid primary key references public.students(id) on delete cascade,
  school_id uuid not null references public.schools(id) on delete cascade,
  total_absences integer not null default 0,
  total_lates integer not null default 0,
  total_behavior_incidents integer not null default 0,
  total_exits integer not null default 0,
  has_active_health_card boolean not null default false,
  has_active_exit_card boolean not null default false,
  risk_level text,
  risk_score integer not null default 0,
  updated_at timestamptz not null default now()
);

create index if not exists student_events_student_time_idx on public.student_events(student_id, event_timestamp desc);
create index if not exists student_events_school_type_idx on public.student_events(school_id, event_type, event_timestamp desc);
create index if not exists student_affairs_notifications_school_unread_idx on public.student_affairs_notifications(school_id, is_read, created_at desc);
create index if not exists student_affairs_notifications_related_idx on public.student_affairs_notifications(related_entity_type, related_entity_id);
create index if not exists student_profile_cache_school_idx on public.student_profile_cache(school_id);

alter table public.student_events enable row level security;
alter table public.student_affairs_notifications enable row level security;
alter table public.student_profile_cache enable row level security;

create policy "student_events school read" on public.student_events
  for select using (public.profile_in_school(school_id));
create policy "student_events school write" on public.student_events
  for all using (public.profile_in_school(school_id)) with check (public.profile_in_school(school_id));

create policy "student_affairs_notifications school read" on public.student_affairs_notifications
  for select using (public.profile_in_school(school_id));
create policy "student_affairs_notifications school write" on public.student_affairs_notifications
  for all using (public.profile_in_school(school_id)) with check (public.profile_in_school(school_id));

create policy "student_profile_cache school read" on public.student_profile_cache
  for select using (public.profile_in_school(school_id));
create policy "student_profile_cache school write" on public.student_profile_cache
  for all using (public.profile_in_school(school_id)) with check (public.profile_in_school(school_id));

create trigger student_events_updated_at before update on public.student_events
  for each row execute function public.set_updated_at();
