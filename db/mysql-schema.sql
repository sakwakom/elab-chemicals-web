-- Elab Chemicals Ltd — MySQL / MariaDB Schema for cPanel Hosting

CREATE TABLE IF NOT EXISTS admin_users (
  id CHAR(36) PRIMARY KEY,
  email VARCHAR(191) NOT NULL UNIQUE,
  full_name VARCHAR(191) NOT NULL,
  bio TEXT NOT NULL,
  role ENUM('super_admin', 'staff') NOT NULL DEFAULT 'staff',
  can_edit_catalog BOOLEAN NOT NULL DEFAULT FALSE,
  can_handle_quotes BOOLEAN NOT NULL DEFAULT FALSE,
  sales_quote_scope ENUM('all', 'assigned_only') NOT NULL DEFAULT 'assigned_only',
  is_article_writer BOOLEAN NOT NULL DEFAULT FALSE,
  writer_publish_mode ENUM('requires_approval', 'direct_publish') NOT NULL DEFAULT 'requires_approval',
  password_hash VARCHAR(255) NOT NULL,
  status ENUM('ACTIVE', 'ARCHIVED') NOT NULL DEFAULT 'ACTIVE',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS admin_invites (
  id CHAR(36) PRIMARY KEY,
  email VARCHAR(191) NOT NULL,
  permissions_json JSON NOT NULL,
  token_hash CHAR(64) NOT NULL UNIQUE,
  invited_by_email VARCHAR(191) NOT NULL,
  expires_at DATETIME NOT NULL,
  used_at DATETIME NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS admin_activity_logs (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  actor_email VARCHAR(191) NOT NULL,
  actor_role VARCHAR(32) NOT NULL,
  action_type VARCHAR(64) NOT NULL,
  target_label VARCHAR(255) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS quote_requests (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  rfq_ref VARCHAR(32) NOT NULL UNIQUE,
  company_name VARCHAR(191) NOT NULL,
  contact_name VARCHAR(191) NOT NULL,
  phone VARCHAR(64) NOT NULL,
  email VARCHAR(191) NOT NULL,
  channel ENUM('whatsapp', 'email') NOT NULL,
  status ENUM('pending', 'handled') NOT NULL DEFAULT 'pending',
  handled_by_email VARCHAR(191) NULL,
  handled_at DATETIME NULL,
  notes TEXT NULL,
  items_json JSON NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS articles (
  id CHAR(36) PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  slug VARCHAR(191) NOT NULL UNIQUE,
  excerpt VARCHAR(200) NOT NULL,
  hero_image_url VARCHAR(500) NOT NULL,
  category_slug VARCHAR(120) NOT NULL,
  tags_json JSON NOT NULL,
  related_products_json JSON NOT NULL,
  blocks_json JSON NOT NULL,
  status ENUM('draft', 'pending_approval', 'published') NOT NULL DEFAULT 'draft',
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  featured_for_menu BOOLEAN NOT NULL DEFAULT FALSE,
  author_email VARCHAR(191) NOT NULL,
  approved_by_email VARCHAR(191) NULL,
  published_at DATETIME NULL,
  social_published_at DATETIME NULL,
  view_count_total INT NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS article_views (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  article_id CHAR(36) NOT NULL,
  session_hash CHAR(64) NOT NULL,
  view_date DATE NOT NULL,
  viewed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uniq_daily_view (article_id, session_hash, view_date),
  INDEX idx_article_views_window (viewed_at DESC, article_id)
);

-- Five-Rule Append-Only Ledger
CREATE TABLE IF NOT EXISTS ledger_entries (
  seq_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  tx_group_id CHAR(36) NOT NULL,
  account_code VARCHAR(64) NOT NULL,
  direction ENUM('DEBIT', 'CREDIT') NOT NULL,
  amount_scaled BIGINT NOT NULL,
  event_type VARCHAR(64) NOT NULL,
  actor_role VARCHAR(32) NOT NULL,
  reference_id VARCHAR(64) NOT NULL,
  reversal_of_seq BIGINT NULL
);

DELIMITER $$
CREATE TRIGGER trg_ledger_no_update BEFORE UPDATE ON ledger_entries
FOR EACH ROW BEGIN
  SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Append-only ledger: UPDATE forbidden';
END$$
CREATE TRIGGER trg_ledger_no_delete BEFORE DELETE ON ledger_entries
FOR EACH ROW BEGIN
  SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Append-only ledger: DELETE forbidden';
END$$
DELIMITER ;