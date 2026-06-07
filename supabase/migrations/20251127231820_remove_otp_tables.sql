/*
  # Remove Custom OTP Tables
  
  This migration removes the custom OTP verification tables that are no longer needed
  since we're now using Supabase's built-in authentication features.
  
  1. Changes
    - Drop `signup_otps` table
    - Drop `password_reset_otps` table
*/

DROP TABLE IF EXISTS signup_otps;
DROP TABLE IF EXISTS password_reset_otps;
