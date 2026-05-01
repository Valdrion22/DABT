-- Check student_affairs user status

SELECT 
  id,
  email,
  role,
  school_id,
  is_active,
  created_at
FROM users
WHERE email = 'maryam.balushi@school.om';

-- If is_active is NULL or false, fix it:
-- UPDATE users 
-- SET is_active = true 
-- WHERE email = 'maryam.balushi@school.om';
