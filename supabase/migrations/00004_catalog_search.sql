-- Search-first Add Item: trigram catalog index, miss logging, and catalog item requests
CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE TABLE IF NOT EXISTS public.catalog_models (
  id TEXT PRIMARY KEY,
  kind TEXT NOT NULL CHECK (kind IN ('model', 'series', 'type')),
  display_name TEXT NOT NULL,
  brand TEXT NOT NULL DEFAULT '',
  series TEXT,
  type_id TEXT NOT NULL,
  type_label TEXT NOT NULL,
  sub_id TEXT NOT NULL,
  category_id TEXT NOT NULL,
  category_label TEXT NOT NULL,
  path TEXT NOT NULL,
  icon TEXT NOT NULL DEFAULT 'laptopcomputer',
  model TEXT NOT NULL DEFAULT '',
  aliases TEXT[] NOT NULL DEFAULT '{}',
  normalized TEXT NOT NULL,
  popularity INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_catalog_models_normalized_trgm
  ON public.catalog_models
  USING GIN (normalized gin_trgm_ops);

CREATE INDEX IF NOT EXISTS idx_catalog_models_active_popularity
  ON public.catalog_models (is_active, popularity DESC);

CREATE OR REPLACE FUNCTION public.search_catalog_models(
  p_query TEXT,
  p_limit INTEGER DEFAULT 8
)
RETURNS TABLE (
  id TEXT,
  kind TEXT,
  display_name TEXT,
  brand TEXT,
  series TEXT,
  type_id TEXT,
  type_label TEXT,
  sub_id TEXT,
  category_id TEXT,
  category_label TEXT,
  path TEXT,
  icon TEXT,
  model TEXT,
  aliases TEXT[],
  popularity INTEGER
)
LANGUAGE sql
STABLE
AS $$
  WITH norm AS (
    SELECT regexp_replace(lower(trim(p_query)), '[^a-z0-9]', '', 'g') AS q
  )
  SELECT
    cm.id,
    cm.kind,
    cm.display_name,
    cm.brand,
    cm.series,
    cm.type_id,
    cm.type_label,
    cm.sub_id,
    cm.category_id,
    cm.category_label,
    cm.path,
    cm.icon,
    cm.model,
    cm.aliases,
    cm.popularity
  FROM public.catalog_models cm, norm
  WHERE cm.is_active = true
    AND length(norm.q) >= 2
    AND (
      cm.normalized LIKE '%' || norm.q || '%'
      OR cm.normalized % norm.q
      OR EXISTS (
        SELECT 1 FROM unnest(cm.aliases) AS a
        WHERE regexp_replace(lower(a), '[^a-z0-9]', '', 'g') LIKE norm.q || '%'
      )
    )
  ORDER BY
    CASE cm.kind WHEN 'model' THEN 3 WHEN 'series' THEN 2 ELSE 1 END DESC,
    CASE WHEN cm.normalized LIKE norm.q || '%' THEN 2 WHEN cm.normalized LIKE '%' || norm.q || '%' THEN 1 ELSE 0 END DESC,
    similarity(cm.normalized, norm.q) DESC,
    cm.popularity DESC
  LIMIT GREATEST(1, LEAST(p_limit, 20));
$$;

CREATE TABLE IF NOT EXISTS public.catalog_search_misses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  query TEXT NOT NULL,
  shop_id UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.catalog_item_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  brand TEXT NOT NULL,
  model TEXT NOT NULL,
  note TEXT NOT NULL DEFAULT '',
  shop_id UUID,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
