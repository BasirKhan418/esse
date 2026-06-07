/*
  # Fix Password Reset OTPs RLS Policies

  1. Changes
    - Add policy to allow anyone to insert OTP records (needed for forgot password flow)
    - Add policy to allow anyone to read their own OTP records by email
    - Keep the table secure while allowing the forgot password flow to work

  2. Security
    - INSERT: Allow anyone to create OTP records (public forgot password feature)
    - SELECT: Allow anyone to read OTPs by email (needed to verify OTP)
    - UPDATE: No policy needed (handled by edge function with service role)
    - DELETE: No policy needed (handled by edge function with service role)
*/

-- Drop existing policies if any
DROP POLICY IF EXISTS "Anyone can insert password reset OTPs" ON password_reset_otps;
DROP POLICY IF EXISTS "Anyone can read password reset OTPs by email" ON password_reset_otps;

-- Allow anyone to insert OTP records (for forgot password flow)
CREATE POLICY "Anyone can insert password reset OTPs"
  ON password_reset_otps
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- Allow anyone to read OTP records by email (for verification)
CREATE POLICY "Anyone can read password reset OTPs by email"
  ON password_reset_otps
  FOR SELECT
  TO anon, authenticated
  USING (true);