/*
  # Add Display Mode to Hero Sections

  1. Changes
    - Add `display_mode` column to `hero_sections` table
    - Options: 'logo' (side-by-side layout) or 'background' (full background image)
    - Default to 'logo' for existing records
  
  2. Purpose
    - Allow admins to choose how hero images are displayed
    - 'logo' mode: Image shows as a logo on the right side
    - 'background' mode: Image covers entire hero section as background
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'hero_sections' AND column_name = 'display_mode'
  ) THEN
    ALTER TABLE hero_sections 
    ADD COLUMN display_mode text DEFAULT 'logo' CHECK (display_mode IN ('logo', 'background'));
  END IF;
END $$;
