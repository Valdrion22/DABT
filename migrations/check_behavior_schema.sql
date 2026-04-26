-- Check behavior_incidents table columns
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'behavior_incidents' 
ORDER BY ordinal_position;
