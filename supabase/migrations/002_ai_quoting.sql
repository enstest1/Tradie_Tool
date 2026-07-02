-- Phase 1 — AI Quoting: internal estimate fields + passive correction log.
-- Additive only; safe to run on an existing database.

ALTER TABLE quote_requests
  ADD COLUMN IF NOT EXISTS ai_job_category    TEXT,
  ADD COLUMN IF NOT EXISTS ai_severity        TEXT,
  ADD COLUMN IF NOT EXISTS ai_confidence      TEXT,
  ADD COLUMN IF NOT EXISTS estimate_low_cents  INTEGER,
  ADD COLUMN IF NOT EXISTS estimate_high_cents INTEGER,
  ADD COLUMN IF NOT EXISTS estimate_line_items JSONB,
  ADD COLUMN IF NOT EXISTS final_invoice_cents INTEGER;

-- Every (AI estimate vs real final invoice) pair, for the accuracy stat
-- and as passive training data to tune the cost tables.
CREATE TABLE IF NOT EXISTS quote_corrections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  quote_request_id UUID REFERENCES quote_requests(id) ON DELETE SET NULL,
  job_category TEXT,
  ai_estimate_low_cents INTEGER,
  ai_estimate_high_cents INTEGER,
  final_invoice_cents INTEGER NOT NULL,
  photo_urls TEXT[]
);

ALTER TABLE quote_corrections ENABLE ROW LEVEL SECURITY;

-- OWNER ONLY: replace OWNER_UUID_HERE with the owner's auth UUID (see README §6.2)
CREATE POLICY "Owner: corrections" ON quote_corrections
  FOR ALL USING (auth.uid() = 'OWNER_UUID_HERE'::uuid);
