/*
  # Add QR Payment System

  1. New Tables
    - `qr_payment_settings`
      - `id` (uuid, primary key)
      - `qr_code_image_url` (text) - URL of the QR code image to display to customers
      - `upi_id` (text) - UPI ID displayed alongside QR code
      - `bank_name` (text) - Bank name for reference
      - `account_holder` (text) - Account holder name
      - `account_number` (text) - Account number
      - `ifsc_code` (text) - IFSC code
      - `instructions` (text) - Payment instructions for customers
      - `is_active` (boolean) - Whether QR payment is currently enabled
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

  2. Modified Tables
    - `orders`
      - Add `payment_reference` (text) - Transaction/reference number from customer after QR payment
      - Add `payment_screenshot_url` (text) - Screenshot URL of payment proof
      - Add `admin_payment_note` (text) - Note from admin when confirming/rejecting payment

  3. Security
    - Enable RLS on `qr_payment_settings` table
    - Add policy for admins to manage QR settings
    - Add policy for authenticated users to read active QR settings
*/

-- Create QR payment settings table
CREATE TABLE IF NOT EXISTS qr_payment_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  qr_code_image_url text NOT NULL DEFAULT '',
  upi_id text DEFAULT '',
  bank_name text DEFAULT '',
  account_holder text DEFAULT '',
  account_number text DEFAULT '',
  ifsc_code text DEFAULT '',
  instructions text DEFAULT '',
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE qr_payment_settings ENABLE ROW LEVEL SECURITY;

-- Admins can manage QR settings
CREATE POLICY "Admins can manage QR payment settings"
  ON qr_payment_settings FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role IN ('admin', 'super_admin')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role IN ('admin', 'super_admin')
    )
  );

-- Authenticated users can read active QR settings
CREATE POLICY "Authenticated users can read active QR settings"
  ON qr_payment_settings FOR SELECT
  TO authenticated
  USING (is_active = true);

-- Add QR payment fields to orders table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'payment_reference'
  ) THEN
    ALTER TABLE orders ADD COLUMN payment_reference text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'payment_screenshot_url'
  ) THEN
    ALTER TABLE orders ADD COLUMN payment_screenshot_url text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'admin_payment_note'
  ) THEN
    ALTER TABLE orders ADD COLUMN admin_payment_note text;
  END IF;
END $$;

-- Insert default QR payment settings row
INSERT INTO qr_payment_settings (qr_code_image_url, upi_id, bank_name, account_holder, instructions, is_active)
VALUES ('', '', '', '', 'Scan the QR code and pay the exact amount. Enter the transaction reference number below.', true)
ON CONFLICT DO NOTHING;
