-- Fix RLS policies to allow proper doctor-patient interaction
-- Drop existing policies first to avoid conflicts

-- Drop and recreate policies to ensure they work correctly
DROP POLICY IF EXISTS "Doctors can search all patients" ON user_profiles;
DROP POLICY IF EXISTS "Doctors can create access requests" ON doctor_access;
DROP POLICY IF EXISTS "Doctors can update their own access requests" ON doctor_access;

-- 1. Allow doctors to view patient profiles for search purposes
CREATE POLICY "Doctors can search all patients"
  ON user_profiles FOR SELECT
  USING (
    role = 'patient' AND 
    EXISTS (
      SELECT 1 FROM user_profiles doc 
      WHERE doc.id = auth.uid() 
      AND doc.role = 'doctor'
    )
  );

-- 2. Allow doctors to create access requests
CREATE POLICY "Doctors can create access requests"
  ON doctor_access FOR INSERT
  WITH CHECK (
    auth.uid() = doctor_id AND
    EXISTS (
      SELECT 1 FROM user_profiles 
      WHERE id = auth.uid() AND role = 'doctor'
    )
  );

-- 3. Allow doctors to update their own access requests
CREATE POLICY "Doctors can update their own access requests" 
  ON doctor_access FOR UPDATE
  USING (auth.uid() = doctor_id)
  WITH CHECK (auth.uid() = doctor_id);