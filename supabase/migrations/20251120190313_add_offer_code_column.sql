/*
  # Add Offer Code Column

  1. Changes
    - Add `offer_code` column to offers table
    - Make it unique so each code can only be used once
    - Add index for faster lookups
  
  2. Notes
    - Offer codes are optional promotional codes customers can use at checkout
    - Examples: SUMMER2024, SAVE10, WELCOME50
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'offers' AND column_name = 'offer_code'
  ) THEN
    ALTER TABLE offers ADD COLUMN offer_code text UNIQUE;
    CREATE INDEX IF NOT EXISTS idx_offers_offer_code ON offers(offer_code) WHERE offer_code IS NOT NULL;
  END IF;
END $$;
