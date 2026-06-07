/*
  # Add Automatic Social Media Posting Trigger

  1. Overview
    - Automatically posts products to social media when admin creates a new product
    - Uses a database trigger to call the post-to-social-media edge function
    - Ensures all new products are promoted across social platforms immediately

  2. Changes
    - Create a trigger function that calls the edge function via HTTP request
    - Add a trigger on products table that fires after INSERT
    - Trigger runs asynchronously to avoid blocking product creation

  3. Technical Details
    - Uses pg_net extension for HTTP requests from PostgreSQL
    - Calls the post-to-social-media edge function with product details
    - Only triggers for successful product inserts
    - Error handling ensures product creation succeeds even if social posting fails

  4. Security
    - Uses service role key for authenticated function calls
    - Trigger runs with definer privileges
    - No additional RLS policies needed (internal automation)
*/

-- Enable pg_net extension if not already enabled
CREATE EXTENSION IF NOT EXISTS pg_net;

-- Create function to post product to social media
CREATE OR REPLACE FUNCTION post_product_to_social_media()
RETURNS TRIGGER AS $$
DECLARE
  function_url TEXT;
  supabase_url TEXT;
  service_role_key TEXT;
  request_id BIGINT;
BEGIN
  -- Get Supabase URL and service role key from vault or settings
  supabase_url := current_setting('app.settings.supabase_url', true);
  service_role_key := current_setting('app.settings.service_role_key', true);
  
  -- If settings not found, try to construct URL from environment
  IF supabase_url IS NULL THEN
    -- This will be set by the environment
    supabase_url := 'https://' || current_setting('app.settings.project_ref', true) || '.supabase.co';
  END IF;
  
  -- Construct the edge function URL
  function_url := supabase_url || '/functions/v1/post-to-social-media';
  
  -- Make async HTTP request to edge function using pg_net
  -- This is fire-and-forget to avoid blocking the insert
  SELECT net.http_post(
    url := function_url,
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' || service_role_key
    ),
    body := jsonb_build_object(
      'productId', NEW.id,
      'productName', NEW.name,
      'productDescription', COALESCE(NEW.description, ''),
      'price', NEW.price
    )
  ) INTO request_id;
  
  -- Log the request (optional)
  RAISE NOTICE 'Social media post requested for product % (request_id: %)', NEW.id, request_id;
  
  RETURN NEW;
EXCEPTION
  WHEN OTHERS THEN
    -- Log error but don't fail the product insert
    RAISE WARNING 'Failed to trigger social media post for product %: %', NEW.id, SQLERRM;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger on products table
DROP TRIGGER IF EXISTS trigger_post_to_social_media ON products;

CREATE TRIGGER trigger_post_to_social_media
  AFTER INSERT ON products
  FOR EACH ROW
  EXECUTE FUNCTION post_product_to_social_media();

-- Add comment for documentation
COMMENT ON TRIGGER trigger_post_to_social_media ON products IS 
  'Automatically posts new products to social media platforms via edge function';
