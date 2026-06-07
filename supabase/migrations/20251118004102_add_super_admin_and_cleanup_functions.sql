/*
  # Add Super Admin Role and Advanced Cleanup Functions

  1. Changes
    - Create function to safely delete products with cascade
    - Create function to delete orders with cascade
    - Create function to delete reviews with cascade
    - Create function to clear specific data sections
    - Add super_admin role support (role is text type)

  2. Security
    - Only super_admin role can execute cleanup functions
    - All deletions are logged in crm_activities
    - Cascade deletes maintain referential integrity
    
  3. Notes
    - Super admin role is assigned manually via SQL or admin interface
    - All operations require authentication and role verification
*/

CREATE OR REPLACE FUNCTION delete_products_cascade(product_ids uuid[])
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  deleted_count int := 0;
  current_user_role text;
BEGIN
  SELECT role INTO current_user_role FROM user_profiles WHERE id = auth.uid();
  
  IF current_user_role != 'super_admin' THEN
    RAISE EXCEPTION 'Only super admins can perform this operation';
  END IF;

  DELETE FROM cart_items WHERE product_id = ANY(product_ids);
  DELETE FROM order_items WHERE product_id = ANY(product_ids);
  DELETE FROM reviews WHERE product_id = ANY(product_ids);
  DELETE FROM product_images WHERE product_id = ANY(product_ids);
  DELETE FROM products WHERE id = ANY(product_ids);
  
  GET DIAGNOSTICS deleted_count = ROW_COUNT;

  INSERT INTO crm_activities (
    activity_type,
    entity_type,
    description,
    metadata
  ) VALUES (
    'bulk_delete',
    'products',
    format('Super admin deleted %s products', deleted_count),
    json_build_object('deleted_count', deleted_count, 'deleted_by', auth.uid())
  );

  RETURN json_build_object('success', true, 'deleted_count', deleted_count);
END;
$$;

CREATE OR REPLACE FUNCTION delete_orders_cascade(order_ids uuid[])
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  deleted_count int := 0;
  current_user_role text;
BEGIN
  SELECT role INTO current_user_role FROM user_profiles WHERE id = auth.uid();
  
  IF current_user_role != 'super_admin' THEN
    RAISE EXCEPTION 'Only super admins can perform this operation';
  END IF;

  DELETE FROM order_items WHERE order_id = ANY(order_ids);
  DELETE FROM orders WHERE id = ANY(order_ids);
  
  GET DIAGNOSTICS deleted_count = ROW_COUNT;

  INSERT INTO crm_activities (
    activity_type,
    entity_type,
    description,
    metadata
  ) VALUES (
    'bulk_delete',
    'orders',
    format('Super admin deleted %s orders', deleted_count),
    json_build_object('deleted_count', deleted_count, 'deleted_by', auth.uid())
  );

  RETURN json_build_object('success', true, 'deleted_count', deleted_count);
END;
$$;

CREATE OR REPLACE FUNCTION delete_reviews_cascade(review_ids uuid[])
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  deleted_count int := 0;
  current_user_role text;
BEGIN
  SELECT role INTO current_user_role FROM user_profiles WHERE id = auth.uid();
  
  IF current_user_role != 'super_admin' THEN
    RAISE EXCEPTION 'Only super admins can perform this operation';
  END IF;

  DELETE FROM reviews WHERE id = ANY(review_ids);
  
  GET DIAGNOSTICS deleted_count = ROW_COUNT;

  INSERT INTO crm_activities (
    activity_type,
    entity_type,
    description,
    metadata
  ) VALUES (
    'bulk_delete',
    'reviews',
    format('Super admin deleted %s reviews', deleted_count),
    json_build_object('deleted_count', deleted_count, 'deleted_by', auth.uid())
  );

  RETURN json_build_object('success', true, 'deleted_count', deleted_count);
END;
$$;

CREATE OR REPLACE FUNCTION clear_section_data(section_name text)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  deleted_count int := 0;
  current_user_role text;
BEGIN
  SELECT role INTO current_user_role FROM user_profiles WHERE id = auth.uid();
  
  IF current_user_role != 'super_admin' THEN
    RAISE EXCEPTION 'Only super admins can perform this operation';
  END IF;

  CASE section_name
    WHEN 'hero_sections' THEN
      DELETE FROM hero_sections;
    WHEN 'categories' THEN
      UPDATE products SET category_id = NULL;
      DELETE FROM categories;
    WHEN 'offers' THEN
      DELETE FROM offers;
    WHEN 'b2b_requests' THEN
      DELETE FROM b2b_requests;
    WHEN 'crm_activities' THEN
      DELETE FROM crm_activities WHERE created_at < NOW() - INTERVAL '90 days';
    ELSE
      RAISE EXCEPTION 'Invalid section name';
  END CASE;
  
  GET DIAGNOSTICS deleted_count = ROW_COUNT;

  INSERT INTO crm_activities (
    activity_type,
    entity_type,
    description,
    metadata
  ) VALUES (
    'section_cleared',
    section_name,
    format('Super admin cleared %s section (%s records)', section_name, deleted_count),
    json_build_object('deleted_count', deleted_count, 'deleted_by', auth.uid())
  );

  RETURN json_build_object('success', true, 'deleted_count', deleted_count);
END;
$$;