-- Phase 2 — Invoicing polish: GST/PST breakdown + "how to pay" instructions.
-- Additive only; safe to run on an existing database.
-- (tax_cents stays as the gst+pst sum for back-compat with existing rows.)

ALTER TABLE invoices
  ADD COLUMN IF NOT EXISTS gst_cents        INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS pst_cents        INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS pay_instructions TEXT;
