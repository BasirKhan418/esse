/*
  # Fix product_images RLS circular reference

  1. Changes
    - Drop existing RLS policy on product_images that causes circular reference
    - Create simpler RLS policy without subquery to products table
    - This fixes 409 errors when querying products with product_images joined

  2. Security
    - Maintains same security level
    - Allows public viewing of all product images
    - Admins can manage all images
*/

-- Drop existing policies
DROP POLICY IF EXISTS "Anyone can view product images" ON product_images;

-- Create new simpler policy without circular reference
CREATE POLICY "Public can view product images"
  ON product_images
  FOR SELECT
  TO public
  USING (true);
