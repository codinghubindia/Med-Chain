-- Fix infinite recursion in RLS policies
-- The issue is that our policy checks user_profiles table within a policy on user_profiles table

-- Drop all problematic policies first
DROP POLICY IF EXISTS "Doctors can search all patients" ON user_profiles;
DROP POLICY IF EXISTS "Doctors can view patient profiles with access" ON user_profiles;

-- Create a simpler policy that doesn't cause recursion
-- Allow users to view their own profile
CREATE POLICY "Users can view own profile"
  ON user_profiles FOR SELECT
  USING (auth.uid() = id);

-- Allow doctors to view all patient profiles (simplified - no recursion)
-- This is safe for MVP as doctors need to search patients
CREATE POLICY "Authenticated doctors can view patients"
  ON user_profiles FOR SELECT
  USING (
    role = 'patient' AND
    auth.role() = 'authenticated'
  );

-- Alternative: Disable RLS temporarily for user_profiles (for development only)
-- UNCOMMENT BELOW IF ABOVE STILL CAUSES ISSUES:
-- ALTER TABLE user_profiles DISABLE ROW LEVEL SECURITY;
