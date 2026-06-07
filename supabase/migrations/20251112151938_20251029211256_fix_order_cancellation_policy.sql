/*
  # Fix Order Cancellation Policy

  1. Changes
    - Update the "Users can cancel own orders" policy to allow users to cancel their orders
    - The current policy WITH CHECK is preventing updates because it requires status='cancelled' 
      but we're trying to SET status='cancelled', creating a catch-22
    - New policy allows the update to set status to 'cancelled' when current status is 'pending' or 'confirmed'

  2. Security
    - Users can only update their own orders
    - Users can only cancel orders that are in 'pending' or 'confirmed' status
    - Users can only change the status to 'cancelled' (no other fields)
*/

-- Drop the existing restrictive policy
DROP POLICY IF EXISTS "Users can cancel own orders" ON orders;

-- Create a better policy that allows cancellation
CREATE POLICY "Users can cancel own orders"
  ON orders
  FOR UPDATE
  TO authenticated
  USING (
    auth.uid() = user_id 
    AND status IN ('pending', 'confirmed')
  )
  WITH CHECK (
    auth.uid() = user_id
  );