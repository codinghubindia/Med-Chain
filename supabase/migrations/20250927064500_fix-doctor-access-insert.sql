-- Fix RLS policy to allow doctors to create access requests
-- This allows doctors to INSERT into doctor_access table when requesting patient access

-- Add policy for doctors to create access requests
CREATE POLICY "Doctors can create access requests"
  ON doctor_access FOR INSERT
  WITH CHECK (
    auth.uid() = doctor_id AND
    EXISTS (
      SELECT 1 FROM user_profiles 
      WHERE id = auth.uid() AND role = 'doctor'
    )
  );

-- Also ensure doctors can update their own access requests (for status changes)
CREATE POLICY "Doctors can update their own access requests" 
  ON doctor_access FOR UPDATE
  USING (auth.uid() = doctor_id)
  WITH CHECK (auth.uid() = doctor_id);