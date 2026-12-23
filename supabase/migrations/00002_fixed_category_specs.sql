-- ============================================================================
-- Migration 00002: Fixed 16 IT Equipment Categories & Required Spec Validation
-- ============================================================================

-- 1. Expand category check constraint to all 16 product categories (+ legacy).
ALTER TABLE gear_items
  DROP CONSTRAINT IF EXISTS gear_items_category_check;

ALTER TABLE gear_items
  ADD CONSTRAINT gear_items_category_check CHECK (
    category IN (
      'laptops', 'macbooks', 'desktops', 'monitors',
      'projectors', 'printers', 'scanners', 'cameras',
      'microphones', 'routers', 'tablets', 'keyboards',
      'headphones', 'webcams', 'ups_power', 'vr_headsets',
      -- Legacy categories kept for backwards compatibility with existing rows
      'networking', 'audio_video', 'accessories', 'other'
    )
  );

-- 2. Enforce required category-specific specification keys in JSONB.
CREATE OR REPLACE FUNCTION validate_gear_item_specs()
RETURNS TRIGGER AS $$
DECLARE
  required_keys TEXT[];
  k TEXT;
  val TEXT;
BEGIN
  CASE NEW.category
    WHEN 'laptops' THEN
      required_keys := ARRAY['cpu', 'ram', 'storage', 'gpu', 'screenSize', 'os'];
    WHEN 'macbooks' THEN
      required_keys := ARRAY['cpu', 'ram', 'storage', 'screenSize', 'os'];
    WHEN 'desktops' THEN
      required_keys := ARRAY['cpu', 'ram', 'storage', 'gpu', 'os'];
    WHEN 'monitors' THEN
      required_keys := ARRAY['screenSize', 'resolution', 'panelType', 'refreshRate', 'ports'];
    WHEN 'projectors' THEN
      required_keys := ARRAY['brightness', 'resolution', 'throwType', 'connectivity'];
    WHEN 'printers' THEN
      required_keys := ARRAY['printerType', 'printOutput', 'duplex', 'connectivity'];
    WHEN 'scanners' THEN
      required_keys := ARRAY['scannerType', 'resolution', 'duplex', 'paperSize'];
    WHEN 'cameras' THEN
      required_keys := ARRAY['sensorType', 'videoResolution', 'lensIncluded', 'connectivity'];
    WHEN 'microphones' THEN
      required_keys := ARRAY['micType', 'polarPattern', 'connectivity', 'useCase'];
    WHEN 'routers' THEN
      required_keys := ARRAY['wifiStandard', 'speedClass', 'ports', 'coverage'];
    WHEN 'tablets' THEN
      required_keys := ARRAY['os', 'ram', 'storage', 'screenSize', 'connectivity'];
    WHEN 'keyboards' THEN
      required_keys := ARRAY['layout', 'switchType', 'connectivity', 'backlight'];
    WHEN 'headphones' THEN
      required_keys := ARRAY['style', 'connectivity', 'anc', 'mic'];
    WHEN 'webcams' THEN
      required_keys := ARRAY['resolution', 'frameRate', 'connectivity', 'autofocus'];
    WHEN 'ups_power' THEN
      required_keys := ARRAY['capacity', 'wattage', 'outlets', 'waveType'];
    WHEN 'vr_headsets' THEN
      required_keys := ARRAY['platform', 'storage', 'resolution', 'refreshRate'];
    ELSE
      required_keys := ARRAY[]::TEXT[];
  END CASE;

  IF array_length(required_keys, 1) IS NOT NULL THEN
    IF NEW.specifications IS NULL OR jsonb_typeof(NEW.specifications) <> 'object' THEN
      RAISE EXCEPTION 'specifications JSONB object is required for category %', NEW.category;
    END IF;

    FOREACH k IN ARRAY required_keys LOOP
      val := btrim(COALESCE(NEW.specifications ->> k, ''));
      IF val = '' THEN
        RAISE EXCEPTION 'Missing required specification "%" for category %', k, NEW.category;
      END IF;
    END LOOP;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_validate_gear_item_specs ON gear_items;

CREATE TRIGGER trg_validate_gear_item_specs
  BEFORE INSERT OR UPDATE ON gear_items
  FOR EACH ROW
  EXECUTE FUNCTION validate_gear_item_specs();
