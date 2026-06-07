/*
  # Fix create_user_profile trigger function

  1. Problem
    - The trigger function casts role to `public.user_role` enum type
    - But `user_role` enum doesn't exist (role column is just `text`)
    - This causes the trigger to fail silently, no profile row is created
    - Admin creation then fails because it can't find the profile to update

  2. Solution
    - Recreate the function without the invalid type cast
*/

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
  user_role := COALESCE(NEW.raw_user_meta_data->>'role', 'b2c_client');
  user_full_name := NEW.raw_user_meta_data->>'full_name';
  user_phone := NEW.raw_user_meta_data->>'phone';
  user_company_name := NEW.raw_user_meta_data->>'company_name';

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
    user_role,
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

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION create_user_profile();
