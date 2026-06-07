/*
  # Category Management System

  1. Changes
    - Add display_order column for sorting categories
    - Add icon field for category icons
    - Remove beverages category
    - Update existing categories with proper ordering
    - Add policies for admin category management
  
  2. Security
    - Admins can create, update, delete categories
    - All users can view active categories
*/

-- Add display_order and icon columns if they don't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'categories' AND column_name = 'display_order'
  ) THEN
    ALTER TABLE categories ADD COLUMN display_order integer DEFAULT 0;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'categories' AND column_name = 'icon'
  ) THEN
    ALTER TABLE categories ADD COLUMN icon text;
  END IF;
END $$;

-- Remove beverages category
DELETE FROM categories WHERE slug = 'beverages';

-- Update categories with proper ordering and icons
UPDATE categories SET 
  display_order = 1,
  icon = 'Wheat'
WHERE slug = 'grains-rice';

UPDATE categories SET 
  display_order = 2,
  icon = 'Droplets'
WHERE slug = 'oils';

UPDATE categories SET 
  display_order = 3,
  icon = 'Coffee'
WHERE slug = 'spices';

UPDATE categories SET 
  display_order = 4,
  icon = 'Nut'
WHERE slug = 'nuts-seeds';

UPDATE categories SET 
  display_order = 5,
  icon = 'Honey'
WHERE slug = 'natural-sweeteners';

-- Add RLS policies for category management
DROP POLICY IF EXISTS "Admins can insert categories" ON categories;
CREATE POLICY "Admins can insert categories"
  ON categories
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role = 'admin'
    )
  );

DROP POLICY IF EXISTS "Admins can update categories" ON categories;
CREATE POLICY "Admins can update categories"
  ON categories
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role = 'admin'
    )
  );

DROP POLICY IF EXISTS "Admins can delete categories" ON categories;
CREATE POLICY "Admins can delete categories"
  ON categories
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role = 'admin'
    )
  );

DROP POLICY IF EXISTS "Anyone can view active categories" ON categories;
CREATE POLICY "Anyone can view active categories"
  ON categories
  FOR SELECT
  TO public
  USING (is_active = true);