-- Insert or update Imam Muhanna School as a male (boys) school
insert into public.schools (
  id,
  name_ar,
  name_en,
  code,
  timezone,
  gender,
  is_active
)
values (
  '00000000-0000-0000-0000-000000000002',
  'مدرسة الإمام محنا',
  'Imam Muhanna School',
  'IMAM-MUHANNA',
  'Asia/Muscat',
  'male',
  true
)
on conflict (code) do update
set
  gender = 'male',
  name_ar = excluded.name_ar,
  name_en = excluded.name_en,
  timezone = excluded.timezone,
  updated_at = now();

-- Add comment
comment on table public.schools is 'Schools table with gender designation support. Imam Muhanna School is configured as a male (boys only) school.';
