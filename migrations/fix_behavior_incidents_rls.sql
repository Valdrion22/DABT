-- Fix RLS policies for behavior_incidents table
-- Run this in Supabase SQL Editor

-- Drop existing restrictive policies if any
DROP POLICY IF EXISTS "Teachers can insert behavior incidents" ON behavior_incidents;
DROP POLICY IF EXISTS "Users can insert behavior incidents for their school" ON behavior_incidents;

-- Allow teachers to create behavior incidents for students in their school
CREATE POLICY "Teachers can create behavior incidents"
ON behavior_incidents
FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM users
    WHERE users.id = auth.uid()
    AND users.school_id = behavior_incidents.school_id
    AND users.role IN ('teacher', 'principal', 'admin')
    AND users.is_active = true
  )
);

-- Allow teachers to view behavior incidents from their school
CREATE POLICY "Teachers can view school behavior incidents"
ON behavior_incidents
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM users
    WHERE users.id = auth.uid()
    AND users.school_id = behavior_incidents.school_id
    AND users.is_active = true
  )
);

-- Allow teachers to update behavior incidents they created or have permission for
CREATE POLICY "Teachers can update behavior incidents"
ON behavior_incidents
FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM users
    WHERE users.id = auth.uid()
    AND users.school_id = behavior_incidents.school_id
    AND users.is_active = true
    AND (
      users.role IN ('principal', 'admin')
      OR behavior_incidents.created_by = auth.uid()
    )
  )
);
