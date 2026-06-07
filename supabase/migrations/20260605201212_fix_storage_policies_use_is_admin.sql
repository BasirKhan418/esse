/*
  # Fix storage policies to use is_admin() function

  Storage policies for product-images bucket use subqueries on user_profiles
  which can cause infinite recursion when user_profiles policies also reference
  user_profiles. Use the SECURITY DEFINER is_admin() function instead.
*/

-- Drop existing admin storage policies
DROP POLICY IF EXISTS "Admin can upload product images" ON storage.objects;
DROP POLICY IF EXISTS "Admin can update product images" ON storage.objects;
DROP POLICY IF EXISTS "Admin can delete product images" ON storage.objects;

-- Recreate using is_admin() to avoid recursion
CREATE POLICY "Admin can upload product images"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'product-images' AND is_admin(auth.uid()));

CREATE POLICY "Admin can update product images"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (bucket_id = 'product-images' AND is_admin(auth.uid()))
  WITH CHECK (bucket_id = 'product-images' AND is_admin(auth.uid()));

CREATE POLICY "Admin can delete product images"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'product-images' AND is_admin(auth.uid()));
