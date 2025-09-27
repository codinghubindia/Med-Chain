-- Emergency RLS Disable Script (Only if infinite recursion persists)
-- This should NOT be needed if the previous migration worked

-- ONLY UNCOMMENT IF YOU STILL GET INFINITE RECURSION ERRORS
-- ALTER TABLE user_profiles DISABLE ROW LEVEL SECURITY;

-- Instead, let's create even more specific policies
DO $$ 
BEGIN
    -- Drop all user_profiles policies if they exist
    DROP POLICY IF EXISTS "Users can view their own profile" ON user_profiles;
    DROP POLICY IF EXISTS "Users can update their own profile" ON user_profiles;
    DROP POLICY IF EXISTS "Public profiles for doctors" ON user_profiles;
    DROP POLICY IF EXISTS "Simple profile access" ON user_profiles;
    
    -- Create the simplest possible policies
    CREATE POLICY "Simple own profile view" ON user_profiles
        FOR SELECT USING (auth.uid()::text = id::text);
        
    CREATE POLICY "Simple own profile update" ON user_profiles
        FOR UPDATE USING (auth.uid()::text = id::text);
        
    CREATE POLICY "Simple doctor profile view" ON user_profiles
        FOR SELECT USING (user_type = 'doctor');
        
    -- Also ensure access_requests has simple policies
    DROP POLICY IF EXISTS "Users can view their own access requests" ON access_requests;
    CREATE POLICY "Simple access requests view" ON access_requests
        FOR ALL USING (
            auth.uid()::text = doctor_id::text OR 
            auth.uid()::text = patient_id::text
        );
    
EXCEPTION WHEN OTHERS THEN
    NULL; -- Ignore errors if policies don't exist
END $$;
