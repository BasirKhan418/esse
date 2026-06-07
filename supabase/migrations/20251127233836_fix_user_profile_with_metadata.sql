/*
  # Fix User Profile Creation to Include Metadata
  
  This migration updates the user profile creation trigger to pull user data
  from the auth.users raw_user_meta_data field, which contains the full_name,
  phone, company_name, and role that were set during signup.
  
  1. Changes
    - Update create_user_profile() function to extract metadata
    - Populate full_name, phone, company_name, and role from user metadata
    - Handle cases where metadata fields might be missing
*/

-- Drop and recreate the function with metadata support
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS create_user_profile();

CREATE OR REPLACE FUNCTION create_user_profile()
RETURNS TRIGGER AS $$
DECLARE
  user_role text;
  user_full_name text;
  user_phone text;
  user_company_name text;
BEGIN
  -- Extract metadata from the new user
  user_role := COALESCE(NEW.raw_user_meta_data->>'role', 'b2c_client');
  user_full_name := NEW.raw_user_meta_data->>'full_name';
  user_phone := NEW.raw_user_meta_data->>'phone';
  user_company_name := NEW.raw_user_meta_data->>'company_name';

  -- Insert the user profile with all available data
  INSERT INTO public.user_profiles (
    id,
    email,
    full_name,
    phone,
    company_name,
    role,
    status
  )
  VALUES (
    NEW.id,
    NEW.email,
    user_full_name,
    user_phone,
    user_company_name,
    user_role::public.user_role,
    'active'
  )
  ON CONFLICT (id) DO UPDATE SET
    full_name = COALESCE(EXCLUDED.full_name, user_profiles.full_name),
    phone = COALESCE(EXCLUDED.phone, user_profiles.phone),
    company_name = COALESCE(EXCLUDED.company_name, user_profiles.company_name),
    role = EXCLUDED.role;

  RETURN NEW;
EXCEPTION
  WHEN OTHERS THEN
    RAISE LOG 'Error creating user profile for %: %', NEW.id, SQLERRM;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Recreate trigger
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION create_user_profile();
