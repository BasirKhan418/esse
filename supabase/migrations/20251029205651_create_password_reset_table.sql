/*
  # Create Password Reset OTP Table

  1. New Tables
    - `password_reset_otps`
      - `id` (uuid, primary key)
      - `email` (text, not null)
      - `otp` (text, not null) - 6-digit OTP code
      - `expires_at` (timestamptz, not null) - OTP expiry time (10 minutes)
      - `used` (boolean, default false) - Whether OTP has been used
      - `created_at` (timestamptz, default now())

  2. Security
    - Enable RLS on password_reset_otps table
    - No select policies needed (backend only)
    - Users cannot directly access this table
    
  3. Notes
    - OTPs expire after 10 minutes
    - Each OTP can only be used once
    - Old OTPs are automatically cleaned up
*/

CREATE TABLE IF NOT EXISTS password_reset_otps (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL,
  otp text NOT NULL,
  expires_at timestamptz NOT NULL,
  used boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE password_reset_otps ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS idx_password_reset_otps_email ON password_reset_otps(email);
CREATE INDEX IF NOT EXISTS idx_password_reset_otps_expires_at ON password_reset_otps(expires_at);
