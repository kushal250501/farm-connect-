-- farm-connect migration 003: Restrict categories to fruits, vegetables, and healthy drinks
-- Run this in your Supabase Dashboard -> SQL Editor (New Query -> Run)

-- 1. Remove beer and legacy non-fruit/vegetable items
DELETE FROM products WHERE category IN ('beer', 'cheese', 'bread', 'flowers', 'honey');

-- 2. Drop the old category check constraint
ALTER TABLE products DROP CONSTRAINT IF EXISTS products_category_check;

-- 3. Add the updated check constraint for Karnataka harvest: fruit, vegetables, and drinks
ALTER TABLE products ADD CONSTRAINT products_category_check CHECK (
  category IN ('fruit', 'vegetables', 'drinks')
);
