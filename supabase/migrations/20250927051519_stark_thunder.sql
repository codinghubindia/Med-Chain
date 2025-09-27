/*
  # MedChain Database Schema Setup

  1. New Tables
    - `user_profiles`
      - `id` (uuid, references auth.users)
      - `email` (text, unique)
      - `role` (text, patient/doctor)
      - `full_name` (text)
      - `phone` (text, optional)
      - `date_of_birth` (date, optional)
      - `address` (text, optional)
      - `medical_license` (text, for doctors)
      - `specialization` (text, for doctors)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
    
    - `medical_records`
      - `id` (uuid, primary key)
      - `patient_id` (uuid, references user_profiles)
      - `doctor_id` (uuid, references user_profiles, optional)
      - `title` (text)
      - `description` (text)
      - `record_type` (text, enum)
      - `file_url` (text, optional)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
    
    - `doctor_access`
      - `id` (uuid, primary key)
      - `patient_id` (uuid, references user_profiles)
      - `doctor_id` (uuid, references user_profiles)
      - `granted` (boolean)
      - `granted_at` (timestamptz, optional)
      - `revoked_at` (timestamptz, optional)

  2. Security
    - Enable RLS on all tables
    - Add policies for user data access control
    - Patients can manage their own data
    - Doctors can access patient data only with consent

  3. Storage
    - Create medical-files bucket with appropriate policies
    - Allow authenticated users to upload/access their files
    - Allow doctors to access patient files with consent
*/

-- Create user_profiles table
CREATE TABLE IF NOT EXISTS user_profiles (
  id uuid REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  email text UNIQUE NOT NULL,
  role text NOT NULL CHECK (role IN ('patient', 'doctor')),
  full_name text NOT NULL,
  phone text,
  date_of_birth date,
  address text,
  medical_license text,
  specialization text,
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);

-- Enable RLS on user_profiles
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

-- User profiles policies
CREATE POLICY "Users can view their own profile"
  ON user_profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can create their own profile"
  ON user_profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update their own profile"
  ON user_profiles FOR UPDATE
  USING (auth.uid() = id);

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

CREATE POLICY "Patients can view doctor profiles for access requests"
  ON user_profiles FOR SELECT
  USING (role = 'doctor');

-- Create medical_records table
CREATE TABLE IF NOT EXISTS medical_records (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  patient_id uuid REFERENCES user_profiles(id) ON DELETE CASCADE NOT NULL,
  doctor_id uuid REFERENCES user_profiles(id) ON DELETE SET NULL,
  title text NOT NULL,
  description text NOT NULL,
  record_type text NOT NULL CHECK (record_type IN ('prescription', 'diagnosis', 'lab_result', 'visit_note')),
  file_url text,
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);

-- Enable RLS on medical_records
ALTER TABLE medical_records ENABLE ROW LEVEL SECURITY;

-- Create doctor_access table first (needed for medical_records policies)
CREATE TABLE IF NOT EXISTS doctor_access (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  patient_id uuid REFERENCES user_profiles(id) ON DELETE CASCADE NOT NULL,
  doctor_id uuid REFERENCES user_profiles(id) ON DELETE CASCADE NOT NULL,
  granted boolean DEFAULT false NOT NULL,
  granted_at timestamptz,
  revoked_at timestamptz,
  UNIQUE (patient_id, doctor_id)
);

-- Enable RLS on doctor_access
ALTER TABLE doctor_access ENABLE ROW LEVEL SECURITY;

-- Doctor access policies
CREATE POLICY "Patients can view their own doctor access grants"
  ON doctor_access FOR SELECT
  USING (auth.uid() = patient_id);

CREATE POLICY "Patients can manage their own doctor access grants"
  ON doctor_access FOR ALL
  USING (auth.uid() = patient_id)
  WITH CHECK (auth.uid() = patient_id);

CREATE POLICY "Doctors can view access grants for themselves"
  ON doctor_access FOR SELECT
  USING (auth.uid() = doctor_id);

-- Medical records policies (now that doctor_access table exists)
CREATE POLICY "Patients can view their own medical records"
  ON medical_records FOR SELECT
  USING (auth.uid() = patient_id);

CREATE POLICY "Patients can create their own medical records"
  ON medical_records FOR INSERT
  WITH CHECK (auth.uid() = patient_id);

CREATE POLICY "Patients can update their own medical records"
  ON medical_records FOR UPDATE
  USING (auth.uid() = patient_id);

CREATE POLICY "Patients can delete their own medical records"
  ON medical_records FOR DELETE
  USING (auth.uid() = patient_id);

CREATE POLICY "Doctors can view patient records with consent"
  ON medical_records FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM doctor_access da
      WHERE da.doctor_id = auth.uid()
      AND da.patient_id = medical_records.patient_id
      AND da.granted = true
    )
  );

CREATE POLICY "Doctors can add records to consenting patients"
  ON medical_records FOR INSERT
  WITH CHECK (
    auth.uid() = doctor_id AND
    EXISTS (
      SELECT 1 FROM doctor_access da
      WHERE da.doctor_id = auth.uid()
      AND da.patient_id = medical_records.patient_id
      AND da.granted = true
    )
  );

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for updated_at columns
CREATE TRIGGER update_user_profiles_updated_at
  BEFORE UPDATE ON user_profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_medical_records_updated_at
  BEFORE UPDATE ON medical_records
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Create storage bucket for medical files  
-- Note: This may need to be created manually in the Supabase dashboard
-- INSERT INTO storage.buckets (id, name, public)
-- VALUES ('medical-files', 'medical-files', false)
-- ON CONFLICT (id) DO NOTHING;

-- Storage policies for medical files
CREATE POLICY "Allow authenticated uploads for medical files"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'medical-files' AND
    (storage.foldername(name))[1] = 'medical-records' AND
    (storage.foldername(name))[2] = auth.uid()::text
  );

CREATE POLICY "Allow authenticated reads for own medical files"
  ON storage.objects FOR SELECT TO authenticated
  USING (
    bucket_id = 'medical-files' AND
    (storage.foldername(name))[1] = 'medical-records' AND
    (storage.foldername(name))[2] = auth.uid()::text
  );

CREATE POLICY "Allow doctors to read patient files with consent"
  ON storage.objects FOR SELECT TO authenticated
  USING (
    bucket_id = 'medical-files' AND
    (storage.foldername(name))[1] = 'medical-records' AND
    EXISTS (
      SELECT 1 FROM doctor_access da
      WHERE da.doctor_id = auth.uid()
      AND da.patient_id::text = (storage.foldername(name))[2]
      AND da.granted = true
    )
  );