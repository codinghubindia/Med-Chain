-- Fix RLS policy to allow doctors to search for patients
-- This allows doctors to view basic patient profiles for search purposes

-- Drop the existing restrictive policy
DROP POLICY IF EXISTS "Doctors can view patient profiles with access" ON user_profiles;

-- Create a new policy that allows doctors to view basic patient info for search
CREATE POLICY "Doctors can view patient profiles for search and access"
  ON user_profiles FOR SELECT
  USING (
    role = 'patient' OR 
    (role = 'patient' AND EXISTS (
      SELECT 1 FROM doctor_access da
      WHERE da.doctor_id = auth.uid()
      AND da.patient_id = user_profiles.id
      AND da.granted = true
    ))
  );

-- Alternative: Allow all doctors to view basic patient profiles
-- (More permissive but necessary for search functionality)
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