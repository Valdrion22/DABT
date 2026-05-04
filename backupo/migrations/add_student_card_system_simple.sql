-- Add student card token and print tracking
-- Run this in Supabase SQL Editor

-- Add card fields to students table
ALTER TABLE students
ADD COLUMN IF NOT EXISTS card_token TEXT UNIQUE,
ADD COLUMN IF NOT EXISTS card_issued_at TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS card_printed_at TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS card_printed_by UUID REFERENCES users(id);

-- Create index on card_token
CREATE INDEX IF NOT EXISTS idx_students_card_token ON students(card_token) WHERE card_token IS NOT NULL;

-- Backfill existing students with simple tokens
UPDATE students
SET 
  card_token = 'STUDENT:' || id::TEXT,
  card_issued_at = NOW()
WHERE card_token IS NULL;
