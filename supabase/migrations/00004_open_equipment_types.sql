-- Equipment types now come from the app's catalogue (src/constants/catalog.ts), which
-- grows without a database change, so the database only asks that a type is given.
ALTER TABLE gear_items DROP CONSTRAINT IF EXISTS gear_items_category_check;
ALTER TABLE gear_items
  ADD CONSTRAINT gear_items_category_check CHECK (category ~ '^[a-z0-9_]{2,40}$');
-- 00002's fixed spec lists no longer match; the app asks for the required specs itself.
DROP TRIGGER IF EXISTS trg_validate_gear_item_specs ON gear_items;
DROP FUNCTION IF EXISTS validate_gear_item_specs();
