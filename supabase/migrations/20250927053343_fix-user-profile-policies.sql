-- Add missing RLS policies for user profiles

-- Allow doctors to view patient profiles when they have access
CREATE POLICY "Doctors can view patient profiles with access"
  ON user_profiles FOR SELECT
  USING (
    role = 'patient' AND
    EXISTS (
      SELECT 1 FROM doctor_access da
      WHERE da.doctor_id = auth.uid()
      AND da.patient_id = user_profiles.id
      AND da.granted = true
    )
  );

-- Allow patients to view doctor profiles for access requests
CREATE POLICY "Patients can view doctor profiles for access requests"
  ON user_profiles FOR SELECT
  USING (role = 'doctor');
