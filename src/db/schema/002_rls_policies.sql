alter table public.schools enable row level security;
alter table public.profiles enable row level security;
alter table public.profile_roles enable row level security;
alter table public.academic_years enable row level security;
alter table public.grades enable row level security;
alter table public.classes enable row level security;
alter table public.sections enable row level security;
alter table public.students enable row level security;
alter table public.student_cards enable row level security;
alter table public.day_templates enable row level security;
alter table public.periods enable row level security;
alter table public.teacher_schedules enable row level security;
alter table public.school_day_overrides enable row level security;
alter table public.attendance_sessions enable row level security;
alter table public.attendance_records enable row level security;
alter table public.attendance_daily_summary enable row level security;
alter table public.exit_destinations enable row level security;
alter table public.exit_requests enable row level security;
alter table public.exit_scan_logs enable row level security;
alter table public.behavior_records enable row level security;
alter table public.audit_logs enable row level security;

create or replace function public.current_profile_id()
returns uuid
language sql
stable
as $$
  select id from public.profiles where auth_user_id = auth.uid() and is_active = true limit 1
$$;

create or replace function public.current_school_id()
returns uuid
language sql
stable
as $$
  select school_id from public.profiles where auth_user_id = auth.uid() and is_active = true limit 1
$$;

create or replace function public.current_roles()
returns public.user_role[]
language sql
stable
as $$
  select coalesce(array_agg(role), array[]::public.user_role[])
  from public.profile_roles
  where profile_id = public.current_profile_id()
$$;

create or replace function public.has_role(required_roles public.user_role[])
returns boolean
language sql
stable
as $$
  select public.current_roles() && required_roles
$$;

create policy "profiles_select_same_school" on public.profiles
  for select using (school_id = public.current_school_id());

create policy "schools_select_own" on public.schools
  for select using (id = public.current_school_id());

create policy "school_scoped_read_academic_years" on public.academic_years
  for select using (school_id = public.current_school_id());
create policy "school_scoped_read_grades" on public.grades
  for select using (school_id = public.current_school_id());
create policy "school_scoped_read_classes" on public.classes
  for select using (school_id = public.current_school_id());
create policy "school_scoped_read_sections" on public.sections
  for select using (school_id = public.current_school_id());
create policy "school_scoped_read_students" on public.students
  for select using (school_id = public.current_school_id());
create policy "school_scoped_read_cards" on public.student_cards
  for select using (school_id = public.current_school_id());
create policy "school_scoped_read_day_templates" on public.day_templates
  for select using (school_id = public.current_school_id());
create policy "school_scoped_read_periods" on public.periods
  for select using (school_id = public.current_school_id());
create policy "school_scoped_read_teacher_schedules" on public.teacher_schedules
  for select using (school_id = public.current_school_id());
create policy "school_scoped_read_day_overrides" on public.school_day_overrides
  for select using (school_id = public.current_school_id());
create policy "school_scoped_read_attendance_sessions" on public.attendance_sessions
  for select using (school_id = public.current_school_id());
create policy "school_scoped_read_attendance_records" on public.attendance_records
  for select using (school_id = public.current_school_id());
create policy "school_scoped_read_attendance_summary" on public.attendance_daily_summary
  for select using (school_id = public.current_school_id());
create policy "school_scoped_read_exit_destinations" on public.exit_destinations
  for select using (school_id = public.current_school_id());
create policy "school_scoped_read_exit_requests" on public.exit_requests
  for select using (school_id = public.current_school_id());
create policy "school_scoped_read_exit_logs" on public.exit_scan_logs
  for select using (school_id = public.current_school_id());
create policy "school_scoped_read_behavior" on public.behavior_records
  for select using (school_id = public.current_school_id());

create policy "manage_students" on public.students
  for all using (school_id = public.current_school_id() and public.has_role(array['admin','principal','vice_principal','student_affairs']::public.user_role[]))
  with check (school_id = public.current_school_id() and public.has_role(array['admin','principal','vice_principal','student_affairs']::public.user_role[]));

create policy "manage_cards" on public.student_cards
  for all using (school_id = public.current_school_id() and public.has_role(array['admin','principal','vice_principal','student_affairs']::public.user_role[]))
  with check (school_id = public.current_school_id() and public.has_role(array['admin','principal','vice_principal','student_affairs']::public.user_role[]));

create policy "write_attendance" on public.attendance_sessions
  for all using (school_id = public.current_school_id() and public.has_role(array['admin','principal','vice_principal','teacher','attendance_officer']::public.user_role[]))
  with check (school_id = public.current_school_id() and public.has_role(array['admin','principal','vice_principal','teacher','attendance_officer']::public.user_role[]));

create policy "write_attendance_records" on public.attendance_records
  for all using (school_id = public.current_school_id() and public.has_role(array['admin','principal','vice_principal','teacher','attendance_officer']::public.user_role[]))
  with check (school_id = public.current_school_id() and public.has_role(array['admin','principal','vice_principal','teacher','attendance_officer']::public.user_role[]));

create policy "manage_exit_destinations" on public.exit_destinations
  for all using (school_id = public.current_school_id() and public.has_role(array['admin','principal','vice_principal','student_affairs']::public.user_role[]))
  with check (school_id = public.current_school_id() and public.has_role(array['admin','principal','vice_principal','student_affairs']::public.user_role[]));

create policy "write_exits" on public.exit_requests
  for all using (school_id = public.current_school_id() and public.has_role(array['admin','principal','vice_principal','teacher','student_affairs','attendance_officer']::public.user_role[]))
  with check (school_id = public.current_school_id() and public.has_role(array['admin','principal','vice_principal','teacher','student_affairs','attendance_officer']::public.user_role[]));

create policy "write_exit_logs" on public.exit_scan_logs
  for insert with check (school_id = public.current_school_id() and public.has_role(array['admin','principal','vice_principal','teacher','student_affairs','attendance_officer']::public.user_role[]));

create policy "write_behavior" on public.behavior_records
  for all using (school_id = public.current_school_id() and public.has_role(array['admin','principal','vice_principal','teacher','student_affairs','counselor']::public.user_role[]))
  with check (school_id = public.current_school_id() and public.has_role(array['admin','principal','vice_principal','teacher','student_affairs','counselor']::public.user_role[]));

create policy "audit_read_leadership" on public.audit_logs
  for select using (school_id = public.current_school_id() and public.has_role(array['admin','principal','vice_principal']::public.user_role[]));
