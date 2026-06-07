/*
  # Add Order Tracking Fields

  1. New Columns
    - `tracking_number` - Shipping tracking number (optional)
    - `estimated_delivery` - Estimated delivery date (optional)
    - `razorpay_payment_id` - Razorpay payment ID for successful transactions
    - `razorpay_order_id` - Razorpay order ID
    - `razorpay_signature` - Razorpay payment signature for verification

  2. Purpose
    - Enable order tracking functionality for customers
    - Store Razorpay payment details for reference and verification
*/

-- Add tracking and delivery fields
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'orders' AND column_name = 'tracking_number'
  ) THEN
    ALTER TABLE orders ADD COLUMN tracking_number TEXT;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'orders' AND column_name = 'estimated_delivery'
  ) THEN
    ALTER TABLE orders ADD COLUMN estimated_delivery TIMESTAMPTZ;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'orders' AND column_name = 'razorpay_payment_id'
  ) THEN
    ALTER TABLE orders ADD COLUMN razorpay_payment_id TEXT;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'orders' AND column_name = 'razorpay_order_id'
  ) THEN
    ALTER TABLE orders ADD COLUMN razorpay_order_id TEXT;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'orders' AND column_name = 'razorpay_signature'
  ) THEN
    ALTER TABLE orders ADD COLUMN razorpay_signature TEXT;
  END IF;
END $$;
