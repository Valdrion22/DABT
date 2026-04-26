-- Fix RLS policy for exit_requests table
-- Run this in Supabase SQL Editor

-- Drop existing restrictive policies if any
DROP POLICY IF EXISTS "Teachers can insert exit requests" ON exit_requests;
DROP POLICY IF EXISTS "Users can insert exit requests for their school" ON exit_requests;

-- Allow teachers to create exit requests for students in their school
CREATE POLICY "Teachers can create exit requests"
ON exit_requests
FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM users
    WHERE users.id = auth.uid()
    AND users.school_id = exit_requests.school_id
    AND users.role IN ('teacher', 'principal', 'admin')
    AND users.is_active = true
  )
);

-- Allow teachers to view exit requests from their school
CREATE POLICY "Teachers can view school exit requests"
ON exit_requests
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM users
    WHERE users.id = auth.uid()
    AND users.school_id = exit_requests.school_id
    AND users.is_active = true
  )
);

-- Allow teachers to update exit requests they created or approve/reject
CREATE POLICY "Teachers can update exit requests"
ON exit_requests
FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM users
    WHERE users.id = auth.uid()
    AND users.school_id = exit_requests.school_id
    AND users.is_active = true
    AND (
      users.role IN ('principal', 'admin')
      OR exit_requests.requested_by = auth.uid()
    )
  )
);
