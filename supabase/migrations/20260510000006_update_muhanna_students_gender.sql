-- Update all students in Imam Muhanna School to be male
-- This fixes the issue where students were incorrectly showing as female

update public.students
set gender = 'male'
where school_id = (
  select id 
  from public.schools 
  where code = 'IMAM-MUHANNA'
)
and (gender is null or gender = 'female');

-- Add a comment to document this change
comment on column public.students.gender is 'Gender of the student: male or female. All students in Imam Muhanna School (boys school) are male.';
