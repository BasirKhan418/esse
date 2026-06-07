/*
  # Add payment screenshot upload policy for customers

  Regular users need to upload payment proof screenshots to the
  product-images bucket under the payment-proof/ path.
*/

CREATE POLICY "Users can upload payment proof"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'product-images'
    AND (storage.foldername(name))[1] = 'payment-proof'
    AND (storage.foldername(name))[2] = auth.uid()::text
  );

CREATE POLICY "Users can read own payment proof"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'product-images'
    AND (storage.foldername(name))[1] = 'payment-proof'
    AND (storage.foldername(name))[2] = auth.uid()::text
  );
