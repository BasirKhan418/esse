/*
  # Add Foreign Key Relationship for Orders and User Profiles
  
  1. Changes
    - Add foreign key constraint from orders.user_id to user_profiles.id
    - This enables Supabase to join orders with user_profiles data
  
  2. Security
    - No changes to RLS policies
    - This is just adding a database relationship for better data integrity
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE constraint_name = 'orders_user_id_fkey' 
    AND table_name = 'orders'
  ) THEN
    ALTER TABLE orders
    ADD CONSTRAINT orders_user_id_fkey
    FOREIGN KEY (user_id)
    REFERENCES user_profiles(id)
    ON DELETE CASCADE;
  END IF;
END $$;
