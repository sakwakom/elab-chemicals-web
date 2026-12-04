-- Elab Chemicals Ltd (2026) PostgreSQL Schema
-- Enforces 5-Rule Append-Only Ledger & Standardized Catalogue Model

CREATE TABLE IF NOT EXISTS products (
  slug TEXT PRIMARY KEY,
  code TEXT NOT NULL,
  canonical_name TEXT NOT NULL,
  search_aliases TEXT[] NOT NULL DEFAULT '{}',
  category_id TEXT NOT NULL,
  short_summary TEXT NOT NULL,
  pack_sizes TEXT[] NOT NULL,
  safe_surfaces TEXT[] NOT NULL,
  tds_pdf_url TEXT,
  sds_pdf_url TEXT,
  verified BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS feature_flags (
  key TEXT PRIMARY KEY,
  enabled BOOLEAN NOT NULL DEFAULT TRUE,
  updated_by TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS quote_requests (
  id BIGSERIAL PRIMARY KEY,
  rfq_ref TEXT UNIQUE NOT NULL,
  company_name TEXT NOT NULL,
  contact_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT NOT NULL,
  channel TEXT NOT NULL CHECK (channel IN ('whatsapp', 'email')),
  email_delivery_status TEXT NOT NULL DEFAULT 'pending',
  status TEXT NOT NULL DEFAULT 'new',
  items_json JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Five-Rule Append-Only Ledger (Quote Transitions, Sample Stock, Admin Audit)
CREATE TABLE IF NOT EXISTS ledger_entries (
  seq_id BIGSERIAL PRIMARY KEY,
  tx_group_id UUID NOT NULL,
  account_code TEXT NOT NULL,
  direction TEXT NOT NULL CHECK (direction IN ('DEBIT', 'CREDIT')),
  amount_scaled BIGINT NOT NULL CHECK (amount_scaled > 0),
  event_type TEXT NOT NULL,
  actor_role TEXT NOT NULL,
  reference_id TEXT NOT NULL,
  reversal_of_seq BIGINT REFERENCES ledger_entries(seq_id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Rule 4: Block UPDATE and DELETE on posted ledger rows
CREATE OR REPLACE FUNCTION prevent_ledger_mutation()
RETURNS TRIGGER AS $$
BEGIN
  RAISE EXCEPTION 'Append-only ledger violation: % is forbidden on ledger_entries', TG_OP;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_ledger_immutable ON ledger_entries;
CREATE TRIGGER trg_ledger_immutable
BEFORE UPDATE OR DELETE ON ledger_entries
FOR EACH ROW EXECUTE FUNCTION prevent_ledger_mutation();
-- Single Overall Admin + Invited Editors/Sales Reps
CREATE TABLE IF NOT EXISTS admin_users (
  id UUID PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('SUPER_ADMIN', 'CATALOG_EDITOR', 'SALES_REP')),
  password_hash TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'DISABLED')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enforce at most ONE overall SUPER_ADMIN in the database
CREATE UNIQUE INDEX IF NOT EXISTS uniq_single_super_admin
ON admin_users (role) WHERE role = 'SUPER_ADMIN';

-- Email Invite Links (Single-Use SHA-256 Token)
CREATE TABLE IF NOT EXISTS admin_invites (
  id UUID PRIMARY KEY,
  email TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('CATALOG_EDITOR', 'SALES_REP')),
  token_hash TEXT UNIQUE NOT NULL,
  invited_by_email TEXT NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  used_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Actions Carried Out by Each User
CREATE TABLE IF NOT EXISTS admin_activity_logs (
  id BIGSERIAL PRIMARY KEY,
  actor_email TEXT NOT NULL,
  actor_role TEXT NOT NULL,
  action_type TEXT NOT NULL,
  target_label TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);