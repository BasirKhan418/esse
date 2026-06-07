/*
  # Fix Social Media Posting Timeout Issue

  1. Problem
    - pg_net HTTP requests are timing out after 5 seconds
    - Edge function calls are taking too long to complete
    - Products are being created but social posts aren't being triggered

  2. Solution
    - Increase pg_net timeout to 30 seconds
    - Optimize the trigger to be truly fire-and-forget
    - Add better error handling and logging

  3. Changes
    - Update post_product_to_social_media function with longer timeout
    - Make the function completely non-blocking
    - Improve error logging for debugging
*/

-- Update trigger function with increased timeout and better error handling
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
  
  -- If config is missing, log and exit gracefully
  IF supabase_url IS NULL OR anon_key IS NULL THEN
    RAISE WARNING 'Social media posting skipped: Configuration not found in app_config table';
    RETURN NEW;
  END IF;
  
  -- Construct the edge function URL
  function_url := supabase_url || '/functions/v1/post-to-social-media';
  
  -- Make async HTTP POST request with 30 second timeout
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
    ),
    timeout_milliseconds := 30000
  ) INTO request_id;
  
  -- Log success with request ID for tracking
  RAISE NOTICE 'Social media posting triggered for product "%" (ID: %, pg_net request_id: %)', 
    NEW.name, NEW.id, request_id;
  
  RETURN NEW;
  
EXCEPTION
  WHEN OTHERS THEN
    -- Log detailed error but don't fail the product insert
    RAISE WARNING 'Failed to trigger social media post for product "%" (ID: %): % - %', 
      NEW.name, NEW.id, SQLSTATE, SQLERRM;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Add comment with troubleshooting info
COMMENT ON FUNCTION post_product_to_social_media() IS 
  'Automatically posts new products to social media via edge function. Uses pg_net with 30s timeout. Check net._http_response table for request status.';
