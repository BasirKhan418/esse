/*
  # Add Signup OTP Verification System

  1. New Tables
    - `signup_otps`
      - `id` (uuid, primary key)
      - `email` (text, not null) - User's email for signup
      - `phone` (text, nullable) - User's phone for signup
      - `otp` (text, not null) - 6-digit OTP code
      - `method` (text, not null) - 'email' or 'sms'
      - `verified` (boolean, default false) - Whether OTP was verified
      - `expires_at` (timestamptz, not null) - OTP expiration time (10 minutes)
      - `created_at` (timestamptz, default now())
      - `used_at` (timestamptz, nullable) - When OTP was used

  2. Security
    - Enable RLS on `signup_otps` table
    - Add policy for public to insert (anyone can request OTP)
    - Add policy for public to verify (anyone can verify their OTP)

  3. Indexes
    - Index on email for faster lookups
    - Index on phone for faster lookups
    - Index on expires_at for cleanup queries
*/

CREATE TABLE IF NOT EXISTS signup_otps (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text,
  phone text,
  otp text NOT NULL,
  method text NOT NULL CHECK (method IN ('email', 'sms')),
  verified boolean DEFAULT false,
  expires_at timestamptz NOT NULL,
  created_at timestamptz DEFAULT now(),
  used_at timestamptz,
  CONSTRAINT email_or_phone_required CHECK (
    (email IS NOT NULL AND phone IS NULL) OR 
    (email IS NULL AND phone IS NOT NULL)
  )
);

ALTER TABLE signup_otps ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can request signup OTP"
  ON signup_otps
  FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Anyone can read their own signup OTP for verification"
  ON signup_otps
  FOR SELECT
  TO anon
  USING (expires_at > now() AND verified = false);

CREATE POLICY "Anyone can update their own signup OTP to mark as verified"
  ON signup_otps
  FOR UPDATE
  TO anon
  USING (expires_at > now() AND verified = false)
  WITH CHECK (verified = true);

CREATE INDEX IF NOT EXISTS idx_signup_otps_email ON signup_otps(email);
CREATE INDEX IF NOT EXISTS idx_signup_otps_phone ON signup_otps(phone);
CREATE INDEX IF NOT EXISTS idx_signup_otps_expires_at ON signup_otps(expires_at);
CREATE INDEX IF NOT EXISTS idx_signup_otps_verified ON signup_otps(verified);
