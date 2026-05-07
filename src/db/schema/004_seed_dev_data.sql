insert into public.schools (id, name_ar, name_en, code, timezone)
values ('00000000-0000-0000-0000-000000000001', 'مدرسة الضبط التجريبية', 'DABT Demo School', 'DABT-DEMO', 'Asia/Dubai')
on conflict (code) do nothing;

insert into public.academic_years (id, school_id, year_label, starts_on, ends_on, is_current)
values ('00000000-0000-0000-0000-000000000101', '00000000-0000-0000-0000-000000000001', '2025-2026', '2025-08-24', '2026-06-30', true)
on conflict (school_id, year_label) do nothing;

insert into public.grades (id, school_id, name, sort_order)
values ('00000000-0000-0000-0000-000000000201', '00000000-0000-0000-0000-000000000001', 'Grade 10', 10)
on conflict (school_id, name) do nothing;

insert into public.classes (id, school_id, grade_id, name, sort_order)
values ('00000000-0000-0000-0000-000000000301', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000201', '10', 10)
on conflict (school_id, grade_id, name) do nothing;

insert into public.sections (id, school_id, class_id, name, sort_order)
values ('00000000-0000-0000-0000-000000000401', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000301', 'A', 1)
on conflict (school_id, class_id, name) do nothing;

insert into public.day_templates (id, school_id, name, day_of_week, is_default)
values ('00000000-0000-0000-0000-000000000501', '00000000-0000-0000-0000-000000000001', 'Default School Day', null, true)
on conflict do nothing;

insert into public.periods (id, school_id, day_template_id, period_number, name, starts_at, ends_at, is_attendance_period)
values
  ('00000000-0000-0000-0000-000000000601', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000501', 1, 'Period 1', '07:30', '08:15', true),
  ('00000000-0000-0000-0000-000000000602', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000501', 2, 'Period 2', '08:20', '09:05', true)
on conflict (day_template_id, period_number) do nothing;
