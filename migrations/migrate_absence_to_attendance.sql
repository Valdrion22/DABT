-- Simple migration: absence_officer → attendance_officer
-- Just update user data, leave enum alone

BEGIN;

-- Migrate all absence_officer users to attendance_officer
UPDATE users
SET role = 'attendance_officer'
WHERE role = 'absence_officer';

-- Verify
SELECT 'Migration complete' as status;
SELECT role, COUNT(*) as count 
FROM users 
GROUP BY role 
ORDER BY role;

COMMIT;
