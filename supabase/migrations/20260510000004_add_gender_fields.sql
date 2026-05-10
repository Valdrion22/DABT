-- Add gender enum type
create type public.gender as enum ('male', 'female', 'mixed');

-- Add gender column to schools table
alter table public.schools
add column gender public.gender not null default 'mixed';

-- Add gender column to students table (optional but recommended)
alter table public.students
add column gender public.gender;

-- Add comment to explain the fields
comment on column public.schools.gender is 'Gender designation for the school: male (boys only), female (girls only), or mixed (co-educational)';
comment on column public.students.gender is 'Gender of the student: male or female';

-- Create index for filtering students by gender
create index idx_students_gender on public.students(gender) where gender is not null;
