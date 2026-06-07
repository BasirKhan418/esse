/*
  # Setup Automatic Social Media Posting

  1. Overview
    - Automatically posts products to social media when admin creates a new product
    - Uses Supabase Edge Functions via HTTP webhook
    - Implements asynchronous posting to avoid blocking product creation

  2. New Tables
    - `app_config` - Stores application configuration including Supabase URL
      - `key` (text, primary key) - Configuration key
      - `value` (text) - Configuration value
      - `created_at` (timestamptz) - Creation timestamp
      - `updated_at` (timestamptz) - Last update timestamp

  3. Changes
    - Enable pg_net extension for HTTP requests
    - Create app_config table for storing configuration
    - Create trigger function to call edge function when product is inserted
    - Add trigger on products table

  4. Security
    - RLS enabled on app_config table
    - Only authenticated admins can read config
    - Trigger uses SECURITY DEFINER to access config
    - Social media posting happens asynchronously

  5. Important Notes
    - Product creation will succeed even if social media posting fails
    - Posting is fire-and-forget to avoid blocking the insert operation
    - Edge function handles actual social media post creation
*/

-- Enable pg_net extension for HTTP requests
CREATE EXTENSION IF NOT EXISTS pg_net;

-- Create app configuration table
CREATE TABLE IF NOT EXISTS app_config (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS
ALTER TABLE app_config ENABLE ROW LEVEL SECURITY;

-- Only admins can read config
CREATE POLICY "Admins can read app config"
  ON app_config
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role = 'admin'
    )
  );

-- Insert Supabase configuration
INSERT INTO app_config (key, value) VALUES
  ('supabase_url', 'https://kyhoboggotvepugeeuul.supabase.co'),
  ('supabase_anon_key', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt5aG9ib2dnb3R2ZXB1Z2VldXVsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjE3NTQ5NDYsImV4cCI6MjA3NzMzMDk0Nn0.sXRgfEhG1gJYmxDKsL4L-4ueEs3Jg-5M8Ai-9Fw0B-U')
ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now();

-- Create trigger function to post new products to social media
CREATE OR REPLACE FUNCTION post_product_to_social_media()
RETURNS TRIGGER AS $$
DECLARE
  supabase_url TEXT;
  anon_key TEXT;
  function_url TEXT;
  request_id BIGINT;
BEGIN
  -- Get configuration from app_config table
  SELECT value INTO supabase_url FROM app_config WHERE key = 'supabase_url';
  SELECT value INTO anon_key FROM app_config WHERE key = 'supabase_anon_key';
  
  -- Construct the edge function URL
  function_url := supabase_url || '/functions/v1/post-to-social-media';
  
  -- Make async HTTP POST request to edge function
  SELECT net.http_post(
    url := function_url,
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' || anon_key
    ),
    body := jsonb_build_object(
      'productId', NEW.id,
      'productName', NEW.name,
      'productDescription', COALESCE(NEW.description, ''),
      'price', NEW.price
    )
  ) INTO request_id;
  
  -- Log success
  RAISE NOTICE 'Social media posting triggered for product % (ID: %, Request: %)', 
    NEW.name, NEW.id, request_id;
  
  RETURN NEW;
  
EXCEPTION
  WHEN OTHERS THEN
    -- Log error but don't fail the product insert
    RAISE WARNING 'Failed to trigger social media post for product % (ID: %): %', 
      NEW.name, NEW.id, SQLERRM;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Drop existing trigger if it exists
DROP TRIGGER IF EXISTS trigger_post_to_social_media ON products;

-- Create trigger that fires after product insert
CREATE TRIGGER trigger_post_to_social_media
  AFTER INSERT ON products
  FOR EACH ROW
  EXECUTE FUNCTION post_product_to_social_media();

-- Add helpful comments
COMMENT ON TABLE app_config IS 'Application configuration settings';
COMMENT ON FUNCTION post_product_to_social_media() IS 'Automatically posts new products to social media platforms';
COMMENT ON TRIGGER trigger_post_to_social_media ON products IS 'Triggers social media posting when a new product is created';
