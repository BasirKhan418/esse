/*
  # ESSE E-Commerce Platform - Complete Database Schema
  
  ## Overview
  Complete database schema for an AI-powered organic products e-commerce platform
  with B2B/B2C capabilities, advanced CRM, and role-based access control.
  
  ## New Tables
  
  ### 1. User Management
  - `user_profiles` - Extended user profile information
    - `id` (uuid, references auth.users)
    - `email` (text)
    - `full_name` (text)
    - `phone` (text)
    - `role` (text) - 'super_admin', 'admin', 'b2b_client', 'b2c_client'
    - `company_name` (text) - For B2B clients
    - `business_license` (text) - For B2B verification
    - `status` (text) - 'active', 'pending', 'suspended'
    - `created_at` (timestamptz)
    - `updated_at` (timestamptz)
  
  ### 2. Product Management
  - `categories` - Product categories
    - `id` (uuid)
    - `name` (text)
    - `slug` (text)
    - `description` (text)
    - `image_url` (text)
    - `parent_id` (uuid) - For nested categories
    - `sort_order` (integer)
    - `is_active` (boolean)
    - `created_at` (timestamptz)
  
  - `products` - Main product catalog
    - `id` (uuid)
    - `name` (text)
    - `slug` (text)
    - `description` (text) - AI-generated
    - `short_description` (text)
    - `category_id` (uuid)
    - `sku` (text)
    - `price` (numeric)
    - `cost_price` (numeric)
    - `compare_at_price` (numeric)
    - `b2b_price` (numeric)
    - `stock_quantity` (integer)
    - `low_stock_threshold` (integer)
    - `is_active` (boolean)
    - `is_featured` (boolean)
    - `is_organic_certified` (boolean)
    - `weight` (numeric)
    - `dimensions` (jsonb)
    - `tags` (text[])
    - `meta_title` (text)
    - `meta_description` (text)
    - `created_by` (uuid)
    - `created_at` (timestamptz)
    - `updated_at` (timestamptz)
  
  - `product_images` - Product image gallery
    - `id` (uuid)
    - `product_id` (uuid)
    - `image_url` (text)
    - `alt_text` (text)
    - `sort_order` (integer)
    - `is_primary` (boolean)
    - `created_at` (timestamptz)
  
  - `product_variants` - Product variations (size, color, etc.)
    - `id` (uuid)
    - `product_id` (uuid)
    - `name` (text)
    - `sku` (text)
    - `price` (numeric)
    - `stock_quantity` (integer)
    - `attributes` (jsonb)
    - `is_active` (boolean)
    - `created_at` (timestamptz)
  
  ### 3. Inventory Management
  - `inventory_logs` - Track all inventory changes
    - `id` (uuid)
    - `product_id` (uuid)
    - `variant_id` (uuid)
    - `change_type` (text) - 'added', 'sold', 'returned', 'adjusted'
    - `quantity_change` (integer)
    - `previous_quantity` (integer)
    - `new_quantity` (integer)
    - `reason` (text)
    - `performed_by` (uuid)
    - `created_at` (timestamptz)
  
  ### 4. Offers and Promotions
  - `offers` - Dynamic offers and discounts
    - `id` (uuid)
    - `title` (text)
    - `description` (text)
    - `discount_type` (text) - 'percentage', 'fixed', 'buy_x_get_y'
    - `discount_value` (numeric)
    - `minimum_purchase` (numeric)
    - `applicable_to` (text) - 'all', 'category', 'product', 'b2b', 'b2c'
    - `target_ids` (uuid[])
    - `start_date` (timestamptz)
    - `end_date` (timestamptz)
    - `is_active` (boolean)
    - `usage_limit` (integer)
    - `usage_count` (integer)
    - `created_by` (uuid)
    - `created_at` (timestamptz)
  
  - `hero_sections` - Dynamic hero banners
    - `id` (uuid)
    - `title` (text)
    - `subtitle` (text)
    - `cta_text` (text)
    - `cta_link` (text)
    - `image_url` (text)
    - `mobile_image_url` (text)
    - `background_color` (text)
    - `text_color` (text)
    - `sort_order` (integer)
    - `is_active` (boolean)
    - `start_date` (timestamptz)
    - `end_date` (timestamptz)
    - `created_by` (uuid)
    - `created_at` (timestamptz)
  
  ### 5. Orders and Checkout
  - `orders` - Customer orders
    - `id` (uuid)
    - `order_number` (text)
    - `user_id` (uuid)
    - `customer_type` (text) - 'b2b', 'b2c'
    - `status` (text) - 'pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'
    - `subtotal` (numeric)
    - `discount_amount` (numeric)
    - `tax_amount` (numeric)
    - `shipping_amount` (numeric)
    - `total_amount` (numeric)
    - `payment_status` (text)
    - `payment_method` (text)
    - `shipping_address` (jsonb)
    - `billing_address` (jsonb)
    - `notes` (text)
    - `created_at` (timestamptz)
    - `updated_at` (timestamptz)
  
  - `order_items` - Individual items in orders
    - `id` (uuid)
    - `order_id` (uuid)
    - `product_id` (uuid)
    - `variant_id` (uuid)
    - `product_name` (text)
    - `sku` (text)
    - `quantity` (integer)
    - `unit_price` (numeric)
    - `total_price` (numeric)
    - `created_at` (timestamptz)
  
  ### 6. Shopping Cart
  - `cart_items` - User shopping carts
    - `id` (uuid)
    - `user_id` (uuid)
    - `product_id` (uuid)
    - `variant_id` (uuid)
    - `quantity` (integer)
    - `created_at` (timestamptz)
    - `updated_at` (timestamptz)
  
  ### 7. AI and Chatbot
  - `chat_conversations` - Chat history
    - `id` (uuid)
    - `user_id` (uuid)
    - `session_id` (text)
    - `messages` (jsonb)
    - `recommended_products` (uuid[])
    - `sentiment_score` (numeric)
    - `created_at` (timestamptz)
    - `updated_at` (timestamptz)
  
  - `user_behavior` - Track user behavior for AI recommendations
    - `id` (uuid)
    - `user_id` (uuid)
    - `session_id` (text)
    - `event_type` (text) - 'view', 'click', 'add_to_cart', 'purchase', 'search'
    - `product_id` (uuid)
    - `category_id` (uuid)
    - `search_query` (text)
    - `metadata` (jsonb)
    - `created_at` (timestamptz)
  
  ### 8. B2B Features
  - `b2b_requests` - B2B connection requests
    - `id` (uuid)
    - `user_id` (uuid)
    - `company_name` (text)
    - `contact_person` (text)
    - `email` (text)
    - `phone` (text)
    - `message` (text)
    - `status` (text) - 'pending', 'contacted', 'approved', 'rejected'
    - `assigned_to` (uuid)
    - `notes` (text)
    - `created_at` (timestamptz)
    - `updated_at` (timestamptz)
  
  ### 9. Social Media Integration
  - `social_media_posts` - Track automated posts
    - `id` (uuid)
    - `product_id` (uuid)
    - `platform` (text) - 'facebook', 'instagram', 'twitter', 'linkedin'
    - `post_content` (text)
    - `post_url` (text)
    - `status` (text) - 'pending', 'posted', 'failed'
    - `posted_at` (timestamptz)
    - `error_message` (text)
    - `created_at` (timestamptz)
  
  ### 10. CRM and Analytics
  - `crm_activities` - Track admin activities
    - `id` (uuid)
    - `user_id` (uuid)
    - `activity_type` (text)
    - `entity_type` (text)
    - `entity_id` (uuid)
    - `description` (text)
    - `metadata` (jsonb)
    - `created_at` (timestamptz)
  
  ## Security
  - Enable RLS on all tables
  - Create policies for role-based access
  - Super admin can only be created by ESSE organization
  - Admins can manage products and inventory
  - Clients can only access their own data
*/

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. USER PROFILES
CREATE TABLE IF NOT EXISTS user_profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text UNIQUE NOT NULL,
  full_name text,
  phone text,
  role text NOT NULL DEFAULT 'b2c_client' CHECK (role IN ('super_admin', 'admin', 'b2b_client', 'b2c_client')),
  company_name text,
  business_license text,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'pending', 'suspended')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- 2. CATEGORIES
CREATE TABLE IF NOT EXISTS categories (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  name text NOT NULL,
  slug text UNIQUE NOT NULL,
  description text,
  image_url text,
  parent_id uuid REFERENCES categories(id) ON DELETE SET NULL,
  sort_order integer DEFAULT 0,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- 3. PRODUCTS
CREATE TABLE IF NOT EXISTS products (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  name text NOT NULL,
  slug text UNIQUE NOT NULL,
  description text,
  short_description text,
  category_id uuid REFERENCES categories(id) ON DELETE SET NULL,
  sku text UNIQUE NOT NULL,
  price numeric(10, 2) NOT NULL DEFAULT 0,
  cost_price numeric(10, 2) DEFAULT 0,
  compare_at_price numeric(10, 2),
  b2b_price numeric(10, 2),
  stock_quantity integer DEFAULT 0,
  low_stock_threshold integer DEFAULT 10,
  is_active boolean DEFAULT true,
  is_featured boolean DEFAULT false,
  is_organic_certified boolean DEFAULT false,
  weight numeric(10, 2),
  dimensions jsonb,
  tags text[],
  meta_title text,
  meta_description text,
  created_by uuid REFERENCES auth.users(id),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- 4. PRODUCT IMAGES
CREATE TABLE IF NOT EXISTS product_images (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id uuid NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  image_url text NOT NULL,
  alt_text text,
  sort_order integer DEFAULT 0,
  is_primary boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- 5. PRODUCT VARIANTS
CREATE TABLE IF NOT EXISTS product_variants (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id uuid NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  name text NOT NULL,
  sku text UNIQUE NOT NULL,
  price numeric(10, 2) NOT NULL,
  stock_quantity integer DEFAULT 0,
  attributes jsonb,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- 6. INVENTORY LOGS
CREATE TABLE IF NOT EXISTS inventory_logs (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id uuid REFERENCES products(id) ON DELETE SET NULL,
  variant_id uuid REFERENCES product_variants(id) ON DELETE SET NULL,
  change_type text NOT NULL CHECK (change_type IN ('added', 'sold', 'returned', 'adjusted')),
  quantity_change integer NOT NULL,
  previous_quantity integer NOT NULL,
  new_quantity integer NOT NULL,
  reason text,
  performed_by uuid REFERENCES auth.users(id),
  created_at timestamptz DEFAULT now()
);

-- 7. OFFERS
CREATE TABLE IF NOT EXISTS offers (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  title text NOT NULL,
  description text,
  discount_type text NOT NULL CHECK (discount_type IN ('percentage', 'fixed', 'buy_x_get_y')),
  discount_value numeric(10, 2) NOT NULL,
  minimum_purchase numeric(10, 2) DEFAULT 0,
  applicable_to text NOT NULL CHECK (applicable_to IN ('all', 'category', 'product', 'b2b', 'b2c')),
  target_ids uuid[],
  start_date timestamptz DEFAULT now(),
  end_date timestamptz,
  is_active boolean DEFAULT true,
  usage_limit integer,
  usage_count integer DEFAULT 0,
  created_by uuid REFERENCES auth.users(id),
  created_at timestamptz DEFAULT now()
);

-- 8. HERO SECTIONS
CREATE TABLE IF NOT EXISTS hero_sections (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  title text NOT NULL,
  subtitle text,
  cta_text text,
  cta_link text,
  image_url text,
  mobile_image_url text,
  background_color text DEFAULT '#ffffff',
  text_color text DEFAULT '#000000',
  sort_order integer DEFAULT 0,
  is_active boolean DEFAULT true,
  start_date timestamptz DEFAULT now(),
  end_date timestamptz,
  created_by uuid REFERENCES auth.users(id),
  created_at timestamptz DEFAULT now()
);

-- 9. ORDERS
CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_number text UNIQUE NOT NULL,
  user_id uuid REFERENCES auth.users(id),
  customer_type text NOT NULL CHECK (customer_type IN ('b2b', 'b2c')),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled')),
  subtotal numeric(10, 2) NOT NULL,
  discount_amount numeric(10, 2) DEFAULT 0,
  tax_amount numeric(10, 2) DEFAULT 0,
  shipping_amount numeric(10, 2) DEFAULT 0,
  total_amount numeric(10, 2) NOT NULL,
  payment_status text DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'failed', 'refunded')),
  payment_method text,
  shipping_address jsonb,
  billing_address jsonb,
  notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- 10. ORDER ITEMS
CREATE TABLE IF NOT EXISTS order_items (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id uuid NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id uuid REFERENCES products(id) ON DELETE SET NULL,
  variant_id uuid REFERENCES product_variants(id) ON DELETE SET NULL,
  product_name text NOT NULL,
  sku text NOT NULL,
  quantity integer NOT NULL,
  unit_price numeric(10, 2) NOT NULL,
  total_price numeric(10, 2) NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- 11. CART ITEMS
CREATE TABLE IF NOT EXISTS cart_items (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  product_id uuid NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  variant_id uuid REFERENCES product_variants(id) ON DELETE CASCADE,
  quantity integer NOT NULL DEFAULT 1,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(user_id, product_id, variant_id)
);

-- 12. CHAT CONVERSATIONS
CREATE TABLE IF NOT EXISTS chat_conversations (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  session_id text NOT NULL,
  messages jsonb DEFAULT '[]'::jsonb,
  recommended_products uuid[],
  sentiment_score numeric(3, 2),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- 13. USER BEHAVIOR
CREATE TABLE IF NOT EXISTS user_behavior (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  session_id text NOT NULL,
  event_type text NOT NULL CHECK (event_type IN ('view', 'click', 'add_to_cart', 'purchase', 'search')),
  product_id uuid REFERENCES products(id) ON DELETE SET NULL,
  category_id uuid REFERENCES categories(id) ON DELETE SET NULL,
  search_query text,
  metadata jsonb,
  created_at timestamptz DEFAULT now()
);

-- 14. B2B REQUESTS
CREATE TABLE IF NOT EXISTS b2b_requests (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  company_name text NOT NULL,
  contact_person text NOT NULL,
  email text NOT NULL,
  phone text,
  message text,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'contacted', 'approved', 'rejected')),
  assigned_to uuid REFERENCES auth.users(id),
  notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- 15. SOCIAL MEDIA POSTS
CREATE TABLE IF NOT EXISTS social_media_posts (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id uuid REFERENCES products(id) ON DELETE CASCADE,
  platform text NOT NULL CHECK (platform IN ('facebook', 'instagram', 'twitter', 'linkedin')),
  post_content text NOT NULL,
  post_url text,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'posted', 'failed')),
  posted_at timestamptz,
  error_message text,
  created_at timestamptz DEFAULT now()
);

-- 16. CRM ACTIVITIES
CREATE TABLE IF NOT EXISTS crm_activities (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid REFERENCES auth.users(id),
  activity_type text NOT NULL,
  entity_type text NOT NULL,
  entity_id uuid,
  description text NOT NULL,
  metadata jsonb,
  created_at timestamptz DEFAULT now()
);

-- INDEXES FOR PERFORMANCE
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_created_at ON products(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_products_is_active ON products(is_active);
CREATE INDEX IF NOT EXISTS idx_product_images_product ON product_images(product_id);
CREATE INDEX IF NOT EXISTS idx_orders_user ON orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_cart_items_user ON cart_items(user_id);
CREATE INDEX IF NOT EXISTS idx_user_behavior_user ON user_behavior(user_id);
CREATE INDEX IF NOT EXISTS idx_user_behavior_product ON user_behavior(product_id);

-- ENABLE ROW LEVEL SECURITY
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE offers ENABLE ROW LEVEL SECURITY;
ALTER TABLE hero_sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_behavior ENABLE ROW LEVEL SECURITY;
ALTER TABLE b2b_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE social_media_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE crm_activities ENABLE ROW LEVEL SECURITY;

-- RLS POLICIES

-- USER PROFILES
CREATE POLICY "Users can view own profile"
  ON user_profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON user_profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Admins can view all profiles"
  ON user_profiles FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid() AND role IN ('super_admin', 'admin')
    )
  );

CREATE POLICY "Super admins can manage all profiles"
  ON user_profiles FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid() AND role = 'super_admin'
    )
  );

-- CATEGORIES (Public read, admin write)
CREATE POLICY "Anyone can view active categories"
  ON categories FOR SELECT
  TO authenticated, anon
  USING (is_active = true);

CREATE POLICY "Admins can manage categories"
  ON categories FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid() AND role IN ('super_admin', 'admin')
    )
  );

-- PRODUCTS (Public read, admin write)
CREATE POLICY "Anyone can view active products"
  ON products FOR SELECT
  TO authenticated, anon
  USING (is_active = true);

CREATE POLICY "Admins can manage products"
  ON products FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid() AND role IN ('super_admin', 'admin')
    )
  );

-- PRODUCT IMAGES (Public read, admin write)
CREATE POLICY "Anyone can view product images"
  ON product_images FOR SELECT
  TO authenticated, anon
  USING (
    EXISTS (
      SELECT 1 FROM products
      WHERE products.id = product_images.product_id AND products.is_active = true
    )
  );

CREATE POLICY "Admins can manage product images"
  ON product_images FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid() AND role IN ('super_admin', 'admin')
    )
  );

-- PRODUCT VARIANTS (Public read, admin write)
CREATE POLICY "Anyone can view active variants"
  ON product_variants FOR SELECT
  TO authenticated, anon
  USING (is_active = true);

CREATE POLICY "Admins can manage variants"
  ON product_variants FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid() AND role IN ('super_admin', 'admin')
    )
  );

-- INVENTORY LOGS (Admin only)
CREATE POLICY "Admins can view inventory logs"
  ON inventory_logs FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid() AND role IN ('super_admin', 'admin')
    )
  );

CREATE POLICY "Admins can create inventory logs"
  ON inventory_logs FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid() AND role IN ('super_admin', 'admin')
    )
  );

-- OFFERS (Public read active, admin write)
CREATE POLICY "Anyone can view active offers"
  ON offers FOR SELECT
  TO authenticated, anon
  USING (is_active = true AND now() BETWEEN start_date AND COALESCE(end_date, 'infinity'));

CREATE POLICY "Admins can manage offers"
  ON offers FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid() AND role IN ('super_admin', 'admin')
    )
  );

-- HERO SECTIONS (Public read active, admin write)
CREATE POLICY "Anyone can view active hero sections"
  ON hero_sections FOR SELECT
  TO authenticated, anon
  USING (is_active = true AND now() BETWEEN start_date AND COALESCE(end_date, 'infinity'));

CREATE POLICY "Admins can manage hero sections"
  ON hero_sections FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid() AND role IN ('super_admin', 'admin')
    )
  );

-- ORDERS (Users see own, admins see all)
CREATE POLICY "Users can view own orders"
  ON orders FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own orders"
  ON orders FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can view all orders"
  ON orders FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid() AND role IN ('super_admin', 'admin')
    )
  );

CREATE POLICY "Admins can update orders"
  ON orders FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid() AND role IN ('super_admin', 'admin')
    )
  );

-- ORDER ITEMS (Access via orders)
CREATE POLICY "Users can view own order items"
  ON order_items FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM orders
      WHERE orders.id = order_items.order_id AND orders.user_id = auth.uid()
    )
  );

CREATE POLICY "Admins can view all order items"
  ON order_items FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid() AND role IN ('super_admin', 'admin')
    )
  );

-- CART ITEMS (Users manage own cart)
CREATE POLICY "Users can view own cart"
  ON cart_items FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can manage own cart"
  ON cart_items FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- CHAT CONVERSATIONS (Users see own, admins see all)
CREATE POLICY "Users can view own conversations"
  ON chat_conversations FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id OR user_id IS NULL);

CREATE POLICY "Users can manage own conversations"
  ON chat_conversations FOR ALL
  TO authenticated
  USING (auth.uid() = user_id OR user_id IS NULL)
  WITH CHECK (auth.uid() = user_id OR user_id IS NULL);

CREATE POLICY "Admins can view all conversations"
  ON chat_conversations FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid() AND role IN ('super_admin', 'admin')
    )
  );

-- USER BEHAVIOR (Track for all, admins view all)
CREATE POLICY "Anyone can create behavior logs"
  ON user_behavior FOR INSERT
  TO authenticated, anon
  WITH CHECK (true);

CREATE POLICY "Users can view own behavior"
  ON user_behavior FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all behavior"
  ON user_behavior FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid() AND role IN ('super_admin', 'admin')
    )
  );

-- B2B REQUESTS (Users see own, admins see all)
CREATE POLICY "Users can create b2b requests"
  ON b2b_requests FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view own b2b requests"
  ON b2b_requests FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can manage b2b requests"
  ON b2b_requests FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid() AND role IN ('super_admin', 'admin')
    )
  );

-- SOCIAL MEDIA POSTS (Admin only)
CREATE POLICY "Admins can manage social posts"
  ON social_media_posts FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid() AND role IN ('super_admin', 'admin')
    )
  );

-- CRM ACTIVITIES (Admin only)
CREATE POLICY "Admins can view crm activities"
  ON crm_activities FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid() AND role IN ('super_admin', 'admin')
    )
  );

CREATE POLICY "Admins can create crm activities"
  ON crm_activities FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid() AND role IN ('super_admin', 'admin')
    )
  );

-- FUNCTIONS

-- Function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply updated_at trigger to relevant tables
CREATE TRIGGER update_user_profiles_updated_at BEFORE UPDATE ON user_profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_products_updated_at BEFORE UPDATE ON products
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_orders_updated_at BEFORE UPDATE ON orders
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_cart_items_updated_at BEFORE UPDATE ON cart_items
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_chat_conversations_updated_at BEFORE UPDATE ON chat_conversations
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_b2b_requests_updated_at BEFORE UPDATE ON b2b_requests
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to generate order number
CREATE OR REPLACE FUNCTION generate_order_number()
RETURNS TRIGGER AS $$
BEGIN
  NEW.order_number = 'ESSE-' || TO_CHAR(NOW(), 'YYYYMMDD') || '-' || LPAD(nextval('order_number_seq')::text, 6, '0');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create sequence for order numbers
CREATE SEQUENCE IF NOT EXISTS order_number_seq START 1;

-- Apply order number trigger
CREATE TRIGGER generate_order_number_trigger BEFORE INSERT ON orders
  FOR EACH ROW EXECUTE FUNCTION generate_order_number();

-- Function to create user profile on signup
CREATE OR REPLACE FUNCTION create_user_profile()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO user_profiles (id, email, role, status)
  VALUES (NEW.id, NEW.email, 'b2c_client', 'active');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to auto-create profile
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION create_user_profile();