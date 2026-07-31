BEGIN;
CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE TABLE IF NOT EXISTS companies (
  source_id VARCHAR(32) PRIMARY KEY,
  name TEXT NOT NULL CHECK (btrim(name) <> ''),
  category TEXT NOT NULL CHECK (btrim(category) <> ''),
  city TEXT NOT NULL CHECK (btrim(city) <> ''),
  address TEXT NOT NULL CHECK (btrim(address) <> ''),
  rating NUMERIC(2,1) NULL CHECK (rating BETWEEN 0 AND 5),
  reviews_count INTEGER NOT NULL DEFAULT 0 CHECK (reviews_count >= 0),
  site TEXT NULL,
  phone TEXT NULL,
  dedupe_key TEXT NOT NULL UNIQUE,
  source_batch TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS companies_city_idx ON companies (city);
CREATE INDEX IF NOT EXISTS companies_category_idx ON companies (category);
CREATE INDEX IF NOT EXISTS companies_reviews_idx ON companies (reviews_count DESC);
CREATE INDEX IF NOT EXISTS companies_name_trgm_idx ON companies USING GIN (name gin_trgm_ops);
CREATE INDEX IF NOT EXISTS companies_site_present_idx ON companies (category) WHERE site IS NOT NULL;
COMMIT;
