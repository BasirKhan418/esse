/*
  # Fix Infinite Recursion in RLS Policies

  1. Problem
    - Policies that check user_profiles role create infinite recursion
    - When querying products/categories, the policy checks user_profiles
    - But accessing user_profiles triggers its own policies that check user_profiles again

  2. Solution
    - Remove the circular dependency by simplifying admin check policies
    - Use a function with SECURITY DEFINER to bypass RLS when checking roles
    - Make public tables truly public for reads
*/

-- Create a helper function to check if user is admin (bypasses RLS)
CREATE OR REPLACE FUNCTION is_admin(user_id uuid)
RETURNS boolean AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.user_profiles
    WHERE id = user_id AND role IN ('super_admin', 'admin')
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Drop all existing policies that cause recursion
DROP POLICY IF EXISTS "Admins can view all profiles" ON user_profiles;
DROP POLICY IF EXISTS "Super admins can manage all profiles" ON user_profiles;
DROP POLICY IF EXISTS "Admins can manage categories" ON categories;
DROP POLICY IF EXISTS "Admins can manage products" ON products;
DROP POLICY IF EXISTS "Admins can manage product images" ON product_images;
DROP POLICY IF EXISTS "Admins can manage variants" ON product_variants;
DROP POLICY IF EXISTS "Admins can view inventory logs" ON inventory_logs;
DROP POLICY IF EXISTS "Admins can create inventory logs" ON inventory_logs;
DROP POLICY IF EXISTS "Admins can manage offers" ON offers;
DROP POLICY IF EXISTS "Admins can manage hero sections" ON hero_sections;
DROP POLICY IF EXISTS "Admins can view all orders" ON orders;
DROP POLICY IF EXISTS "Admins can update orders" ON orders;
DROP POLICY IF EXISTS "Admins can view all order items" ON order_items;
DROP POLICY IF EXISTS "Admins can view all conversations" ON chat_conversations;
DROP POLICY IF EXISTS "Admins can view all behavior" ON user_behavior;
DROP POLICY IF EXISTS "Admins can manage b2b requests" ON b2b_requests;
DROP POLICY IF EXISTS "Admins can manage social posts" ON social_media_posts;
DROP POLICY IF EXISTS "Admins can view crm activities" ON crm_activities;
DROP POLICY IF EXISTS "Admins can create crm activities" ON crm_activities;

-- Recreate admin policies using the helper function

-- USER PROFILES
CREATE POLICY "Admins can view all profiles"
  ON user_profiles FOR SELECT
  TO authenticated
  USING (is_admin(auth.uid()));

CREATE POLICY "Super admins can manage all profiles"
  ON user_profiles FOR ALL
  TO authenticated
  USING (is_admin(auth.uid()))
  WITH CHECK (is_admin(auth.uid()));

-- CATEGORIES
CREATE POLICY "Admins can manage categories"
  ON categories FOR ALL
  TO authenticated
  USING (is_admin(auth.uid()))
  WITH CHECK (is_admin(auth.uid()));

-- PRODUCTS
CREATE POLICY "Admins can manage products"
  ON products FOR ALL
  TO authenticated
  USING (is_admin(auth.uid()))
  WITH CHECK (is_admin(auth.uid()));

-- PRODUCT IMAGES
CREATE POLICY "Admins can manage product images"
  ON product_images FOR ALL
  TO authenticated
  USING (is_admin(auth.uid()))
  WITH CHECK (is_admin(auth.uid()));

-- PRODUCT VARIANTS
CREATE POLICY "Admins can manage variants"
  ON product_variants FOR ALL
  TO authenticated
  USING (is_admin(auth.uid()))
  WITH CHECK (is_admin(auth.uid()));

-- INVENTORY LOGS
CREATE POLICY "Admins can view inventory logs"
  ON inventory_logs FOR SELECT
  TO authenticated
  USING (is_admin(auth.uid()));

CREATE POLICY "Admins can create inventory logs"
  ON inventory_logs FOR INSERT
  TO authenticated
  WITH CHECK (is_admin(auth.uid()));

-- OFFERS
CREATE POLICY "Admins can manage offers"
  ON offers FOR ALL
  TO authenticated
  USING (is_admin(auth.uid()))
  WITH CHECK (is_admin(auth.uid()));

-- HERO SECTIONS
CREATE POLICY "Admins can manage hero sections"
  ON hero_sections FOR ALL
  TO authenticated
  USING (is_admin(auth.uid()))
  WITH CHECK (is_admin(auth.uid()));

-- ORDERS
CREATE POLICY "Admins can view all orders"
  ON orders FOR SELECT
  TO authenticated
  USING (is_admin(auth.uid()));

CREATE POLICY "Admins can update orders"
  ON orders FOR UPDATE
  TO authenticated
  USING (is_admin(auth.uid()))
  WITH CHECK (is_admin(auth.uid()));

-- ORDER ITEMS
CREATE POLICY "Admins can view all order items"
  ON order_items FOR SELECT
  TO authenticated
  USING (is_admin(auth.uid()));

-- CHAT CONVERSATIONS
CREATE POLICY "Admins can view all conversations"
  ON chat_conversations FOR SELECT
  TO authenticated
  USING (is_admin(auth.uid()));

-- USER BEHAVIOR
CREATE POLICY "Admins can view all behavior"
  ON user_behavior FOR SELECT
  TO authenticated
  USING (is_admin(auth.uid()));

-- B2B REQUESTS
CREATE POLICY "Admins can manage b2b requests"
  ON b2b_requests FOR ALL
  TO authenticated
  USING (is_admin(auth.uid()))
  WITH CHECK (is_admin(auth.uid()));

-- SOCIAL MEDIA POSTS
CREATE POLICY "Admins can manage social posts"
  ON social_media_posts FOR ALL
  TO authenticated
  USING (is_admin(auth.uid()))
  WITH CHECK (is_admin(auth.uid()));

-- CRM ACTIVITIES
CREATE POLICY "Admins can view crm activities"
  ON crm_activities FOR SELECT
  TO authenticated
  USING (is_admin(auth.uid()));

CREATE POLICY "Admins can create crm activities"
  ON crm_activities FOR INSERT
  TO authenticated
  WITH CHECK (is_admin(auth.uid()));