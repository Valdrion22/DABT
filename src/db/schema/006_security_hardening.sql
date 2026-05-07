-- Security hardening after advisor review.

create policy "profile_roles_read_same_school" on public.profile_roles
  for select using (
    exists (
      select 1
      from public.profiles p
      where p.id = profile_roles.profile_id
        and p.school_id = public.current_school_id()
    )
  );

create policy "profile_roles_manage_leadership" on public.profile_roles
  for all using (
    exists (
      select 1
      from public.profiles p
      where p.id = profile_roles.profile_id
        and p.school_id = public.current_school_id()
    )
    and public.has_role(array['admin','principal','vice_principal']::public.user_role[])
  )
  with check (
    exists (
      select 1
      from public.profiles p
      where p.id = profile_roles.profile_id
        and p.school_id = public.current_school_id()
    )
    and public.has_role(array['admin','principal','vice_principal']::public.user_role[])
  );

alter function public.refresh_attendance_counts(uuid) set search_path = public;
alter function public.refresh_daily_attendance_summary(uuid, date) set search_path = public;
alter function public.after_attendance_record_change() set search_path = public;
alter function public.mark_student_present(uuid, uuid, uuid) set search_path = public;
alter function public.current_profile_id() set search_path = public;
alter function public.audit_row_change() set search_path = public;
alter function public.current_school_id() set search_path = public;
alter function public.current_roles() set search_path = public;
alter function public.has_role(public.user_role[]) set search_path = public;
alter function public.set_updated_at() set search_path = public;

revoke execute on function public.profile_in_school(uuid) from anon;
revoke execute on function public.profile_in_school(uuid) from authenticated;
revoke execute on function public.profile_in_school(uuid) from public;
