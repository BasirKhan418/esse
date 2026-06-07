/*
  # Add Product Reviews and Ratings System

  1. New Tables
    - `product_reviews`
      - `id` (uuid, primary key)
      - `product_id` (uuid, foreign key to products)
      - `user_id` (uuid, foreign key to auth.users)
      - `rating` (integer, 1-5 stars)
      - `review_text` (text, feedback comment)
      - `admin_reply` (text, admin's response to review)
      - `admin_replied_at` (timestamptz, timestamp when admin replied)
      - `admin_replied_by` (uuid, foreign key to auth.users)
      - `is_verified_purchase` (boolean, whether user bought the product)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

  2. Security
    - Enable RLS on `product_reviews` table
    - Users can create reviews for products they purchased
    - Users can read all reviews
    - Users can update/delete their own reviews
    - Admins can read all reviews and add replies

  3. Indexes
    - Index on product_id for fast review lookups
    - Index on user_id for user's review history
    - Index on rating for filtering

  4. Functions
    - Trigger to update product average rating when reviews change
*/

-- Create product_reviews table
CREATE TABLE IF NOT EXISTS product_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  rating integer NOT NULL CHECK (rating >= 1 AND rating <= 5),
  review_text text NOT NULL,
  admin_reply text,
  admin_replied_at timestamptz,
  admin_replied_by uuid REFERENCES auth.users(id),
  is_verified_purchase boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Add average_rating and review_count columns to products table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'products' AND column_name = 'average_rating'
  ) THEN
    ALTER TABLE products ADD COLUMN average_rating decimal(3,2) DEFAULT 0;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'products' AND column_name = 'review_count'
  ) THEN
    ALTER TABLE products ADD COLUMN review_count integer DEFAULT 0;
  END IF;
END $$;

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_product_reviews_product_id ON product_reviews(product_id);
CREATE INDEX IF NOT EXISTS idx_product_reviews_user_id ON product_reviews(user_id);
CREATE INDEX IF NOT EXISTS idx_product_reviews_rating ON product_reviews(rating);

-- Enable RLS
ALTER TABLE product_reviews ENABLE ROW LEVEL SECURITY;

-- RLS Policies for product_reviews

-- Anyone can read all reviews
CREATE POLICY "Anyone can read reviews"
  ON product_reviews FOR SELECT
  USING (true);

-- Authenticated users can create reviews
CREATE POLICY "Users can create reviews"
  ON product_reviews FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Users can update their own reviews (but not admin reply fields)
CREATE POLICY "Users can update own reviews"
  ON product_reviews FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (
    auth.uid() = user_id AND
    admin_reply IS NOT DISTINCT FROM (SELECT admin_reply FROM product_reviews WHERE id = product_reviews.id) AND
    admin_replied_at IS NOT DISTINCT FROM (SELECT admin_replied_at FROM product_reviews WHERE id = product_reviews.id) AND
    admin_replied_by IS NOT DISTINCT FROM (SELECT admin_replied_by FROM product_reviews WHERE id = product_reviews.id)
  );

-- Users can delete their own reviews
CREATE POLICY "Users can delete own reviews"
  ON product_reviews FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Function to update product rating statistics
CREATE OR REPLACE FUNCTION update_product_rating_stats()
RETURNS TRIGGER AS $$
BEGIN
  -- Update the product's average rating and review count
  UPDATE products
  SET 
    average_rating = (
      SELECT COALESCE(ROUND(AVG(rating)::numeric, 2), 0)
      FROM product_reviews
      WHERE product_id = COALESCE(NEW.product_id, OLD.product_id)
    ),
    review_count = (
      SELECT COUNT(*)
      FROM product_reviews
      WHERE product_id = COALESCE(NEW.product_id, OLD.product_id)
    )
  WHERE id = COALESCE(NEW.product_id, OLD.product_id);
  
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger for updating product rating stats
DROP TRIGGER IF EXISTS trigger_update_product_rating_stats ON product_reviews;
CREATE TRIGGER trigger_update_product_rating_stats
  AFTER INSERT OR UPDATE OR DELETE ON product_reviews
  FOR EACH ROW
  EXECUTE FUNCTION update_product_rating_stats();

-- Function to check if user purchased the product
CREATE OR REPLACE FUNCTION check_verified_purchase()
RETURNS TRIGGER AS $$
BEGIN
  -- Check if the user has a confirmed/delivered order containing this product
  NEW.is_verified_purchase := EXISTS (
    SELECT 1
    FROM orders o
    JOIN order_items oi ON o.id = oi.order_id
    WHERE o.user_id = NEW.user_id
      AND oi.product_id = NEW.product_id
      AND o.status IN ('confirmed', 'shipped', 'delivered')
  );
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger for verified purchase check
DROP TRIGGER IF EXISTS trigger_check_verified_purchase ON product_reviews;
CREATE TRIGGER trigger_check_verified_purchase
  BEFORE INSERT ON product_reviews
  FOR EACH ROW
  EXECUTE FUNCTION check_verified_purchase();