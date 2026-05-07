create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create or replace function public.audit_row_change()
returns trigger
language plpgsql
as $$
begin
  insert into public.audit_logs (
    school_id,
    actor_profile_id,
    action,
    entity_table,
    entity_id,
    old_values,
    new_values
  )
  values (
    coalesce(new.school_id, old.school_id),
    public.current_profile_id(),
    tg_op,
    tg_table_name,
    coalesce(new.id, old.id),
    case when tg_op in ('UPDATE', 'DELETE') then to_jsonb(old) else null end,
    case when tg_op in ('INSERT', 'UPDATE') then to_jsonb(new) else null end
  );
  return coalesce(new, old);
end;
$$;

create or replace function public.refresh_attendance_counts(p_session_id uuid)
returns void
language plpgsql
as $$
begin
  update public.attendance_sessions s
  set
    present_count = (
      select count(*)
      from public.attendance_records r
      where r.session_id = p_session_id and r.status in ('present', 'late', 'excused')
    ),
    expected_count = (
      select count(*)
      from public.students st
      where st.school_id = s.school_id
        and st.section_id = s.section_id
        and st.is_active = true
    ),
    updated_at = now()
  where s.id = p_session_id;
end;
$$;

create or replace function public.refresh_daily_attendance_summary(p_student_id uuid, p_date date)
returns void
language plpgsql
as $$
declare
  v_school_id uuid;
  v_present integer;
  v_absent integer;
  v_late integer;
  v_excused integer;
  v_status public.attendance_status;
begin
  select school_id into v_school_id from public.students where id = p_student_id;

  select
    count(*) filter (where r.status = 'present'),
    count(*) filter (where r.status = 'absent'),
    count(*) filter (where r.status = 'late'),
    count(*) filter (where r.status = 'excused')
  into v_present, v_absent, v_late, v_excused
  from public.attendance_records r
  join public.attendance_sessions s on s.id = r.session_id
  where r.student_id = p_student_id
    and s.attendance_date = p_date;

  v_status := case
    when coalesce(v_absent, 0) > coalesce(v_present, 0) + coalesce(v_late, 0) + coalesce(v_excused, 0) then 'absent'::public.attendance_status
    when coalesce(v_late, 0) > 0 then 'late'::public.attendance_status
    when coalesce(v_excused, 0) > 0 and coalesce(v_present, 0) = 0 then 'excused'::public.attendance_status
    else 'present'::public.attendance_status
  end;

  insert into public.attendance_daily_summary (
    school_id,
    student_id,
    attendance_date,
    status,
    present_periods,
    absent_periods,
    late_periods,
    excused_periods,
    updated_at
  )
  values (
    v_school_id,
    p_student_id,
    p_date,
    v_status,
    coalesce(v_present, 0),
    coalesce(v_absent, 0),
    coalesce(v_late, 0),
    coalesce(v_excused, 0),
    now()
  )
  on conflict (student_id, attendance_date)
  do update set
    status = excluded.status,
    present_periods = excluded.present_periods,
    absent_periods = excluded.absent_periods,
    late_periods = excluded.late_periods,
    excused_periods = excluded.excused_periods,
    updated_at = now();
end;
$$;

create or replace function public.after_attendance_record_change()
returns trigger
language plpgsql
as $$
declare
  v_date date;
begin
  select attendance_date into v_date
  from public.attendance_sessions
  where id = coalesce(new.session_id, old.session_id);

  perform public.refresh_attendance_counts(coalesce(new.session_id, old.session_id));
  perform public.refresh_daily_attendance_summary(coalesce(new.student_id, old.student_id), v_date);
  return coalesce(new, old);
end;
$$;

create or replace function public.mark_student_present(
  p_session_id uuid,
  p_card_id uuid,
  p_marked_by uuid
)
returns public.attendance_records
language plpgsql
as $$
declare
  v_card public.student_cards;
  v_session public.attendance_sessions;
  v_record public.attendance_records;
begin
  select * into v_session
  from public.attendance_sessions
  where id = p_session_id and status = 'open';

  if not found then
    raise exception 'Attendance session is not open';
  end if;

  select * into v_card
  from public.student_cards
  where id = p_card_id and status = 'active';

  if not found then
    raise exception 'Active student card not found';
  end if;

  if v_card.school_id <> v_session.school_id then
    raise exception 'Card and session are not in the same school';
  end if;

  insert into public.attendance_records (
    school_id,
    session_id,
    student_id,
    status,
    source,
    scanned_card_id,
    marked_by,
    marked_at
  )
  values (
    v_session.school_id,
    p_session_id,
    v_card.student_id,
    'present',
    'scanner',
    p_card_id,
    p_marked_by,
    now()
  )
  on conflict (session_id, student_id)
  do update set
    status = 'present',
    source = 'scanner',
    scanned_card_id = excluded.scanned_card_id,
    marked_by = excluded.marked_by,
    marked_at = now(),
    updated_at = now()
  returning * into v_record;

  return v_record;
end;
$$;

create trigger set_updated_at_schools before update on public.schools for each row execute function public.set_updated_at();
create trigger set_updated_at_profiles before update on public.profiles for each row execute function public.set_updated_at();
create trigger set_updated_at_students before update on public.students for each row execute function public.set_updated_at();
create trigger set_updated_at_student_cards before update on public.student_cards for each row execute function public.set_updated_at();
create trigger set_updated_at_attendance_sessions before update on public.attendance_sessions for each row execute function public.set_updated_at();
create trigger set_updated_at_attendance_records before update on public.attendance_records for each row execute function public.set_updated_at();
create trigger set_updated_at_exit_requests before update on public.exit_requests for each row execute function public.set_updated_at();
create trigger set_updated_at_behavior_records before update on public.behavior_records for each row execute function public.set_updated_at();

create trigger after_attendance_record_change
after insert or update or delete on public.attendance_records
for each row execute function public.after_attendance_record_change();

create trigger audit_attendance_records after insert or update or delete on public.attendance_records for each row execute function public.audit_row_change();
create trigger audit_exit_requests after insert or update or delete on public.exit_requests for each row execute function public.audit_row_change();
create trigger audit_behavior_records after insert or update or delete on public.behavior_records for each row execute function public.audit_row_change();
create trigger audit_student_cards after insert or update or delete on public.student_cards for each row execute function public.audit_row_change();
