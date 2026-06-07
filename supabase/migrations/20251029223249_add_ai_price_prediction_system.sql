/*
  # AI Price Prediction System

  1. New Tables
    - `price_references`
      - `id` (uuid, primary key)
      - `product_name` (text) - Reference product name
      - `category` (text) - Product category
      - `market_price` (decimal) - Current market price
      - `cost_price` (decimal) - Cost/wholesale price
      - `source` (text) - Where this reference came from
      - `region` (text) - Geographic region
      - `quality_grade` (text) - Quality level (premium, standard, economy)
      - `unit` (text) - Unit of measurement (kg, piece, liter, etc)
      - `notes` (text) - Additional context
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
    
    - `ai_price_predictions`
      - `id` (uuid, primary key)
      - `product_id` (uuid, foreign key to products)
      - `predicted_retail_price` (decimal)
      - `predicted_cost_price` (decimal)
      - `predicted_b2b_price` (decimal)
      - `confidence_score` (decimal) - 0-100 confidence level
      - `reasoning` (text) - AI explanation for the pricing
      - `reference_data_used` (jsonb) - References used for prediction
      - `created_by` (uuid, foreign key to auth.users)
      - `created_at` (timestamptz)
      - `was_accepted` (boolean) - Whether admin accepted this price
      
  2. Security
    - Enable RLS on both tables
    - Only authenticated users can read references
    - Only authenticated users can add references
    - Only authenticated users can view predictions
    - Only authenticated users can create predictions
*/

CREATE TABLE IF NOT EXISTS price_references (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_name text NOT NULL,
  category text,
  market_price decimal(10,2) NOT NULL,
  cost_price decimal(10,2),
  source text,
  region text DEFAULT 'India',
  quality_grade text DEFAULT 'standard',
  unit text DEFAULT 'kg',
  notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS ai_price_predictions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid REFERENCES products(id) ON DELETE CASCADE,
  predicted_retail_price decimal(10,2) NOT NULL,
  predicted_cost_price decimal(10,2),
  predicted_b2b_price decimal(10,2),
  confidence_score decimal(5,2) DEFAULT 0,
  reasoning text,
  reference_data_used jsonb DEFAULT '[]'::jsonb,
  created_by uuid REFERENCES auth.users(id),
  created_at timestamptz DEFAULT now(),
  was_accepted boolean DEFAULT false
);

ALTER TABLE price_references ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_price_predictions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can read price references"
  ON price_references FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert price references"
  ON price_references FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update price references"
  ON price_references FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete price references"
  ON price_references FOR DELETE
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can read predictions"
  ON ai_price_predictions FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert predictions"
  ON ai_price_predictions FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update predictions"
  ON ai_price_predictions FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE INDEX IF NOT EXISTS idx_price_references_category ON price_references(category);
CREATE INDEX IF NOT EXISTS idx_price_references_product_name ON price_references(product_name);
CREATE INDEX IF NOT EXISTS idx_ai_predictions_product_id ON ai_price_predictions(product_id);
