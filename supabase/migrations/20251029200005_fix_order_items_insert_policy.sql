/*
  # Fix Order Items RLS Policy

  1. Changes
    - Add INSERT policy for order_items to allow users to create order items for their own orders
    - This enables users to complete checkout and place orders

  2. Security
    - Users can only insert order items for orders they own
    - Validates user_id matches through orders table relationship
*/

-- Drop existing policy if it exists
DO $$ 
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'order_items' 
    AND policyname = 'Users can create own order items'
  ) THEN
    DROP POLICY "Users can create own order items" ON order_items;
  END IF;
END $$;

-- Add INSERT policy for order_items
CREATE POLICY "Users can create own order items"
  ON order_items
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 
      FROM orders 
      WHERE orders.id = order_items.order_id 
      AND orders.user_id = auth.uid()
    )
  );
