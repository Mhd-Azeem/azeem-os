-- Azeem OS — Cloudflare D1 schema
-- Run: wrangler d1 execute azeem-os-db --file=./schema.sql
-- The API stores each record as JSON in `records` (flexible personal system),
-- with domain tables below available for reporting/future migration.

CREATE TABLE IF NOT EXISTS records (
  id TEXT PRIMARY KEY,
  collection TEXT NOT NULL CHECK (collection IN (
    'transactions','clients','projects','invoices','tasks','goals',
    'content','documents','habits','journal','learning','licence')),
  data TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_records_collection ON records(collection);
CREATE INDEX IF NOT EXISTS idx_records_updated ON records(updated_at);

CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- Domain reference tables (optional reporting layer)
CREATE TABLE IF NOT EXISTS transactions (
  id TEXT PRIMARY KEY, date TEXT, type TEXT CHECK(type IN ('income','expense')),
  category TEXT, title TEXT, amount REAL, client TEXT, status TEXT);
CREATE TABLE IF NOT EXISTS clients (
  id TEXT PRIMARY KEY, name TEXT, contact TEXT, status TEXT,
  follow_up TEXT, value REAL, notes TEXT);
CREATE TABLE IF NOT EXISTS projects (
  id TEXT PRIMARY KEY, name TEXT, client TEXT, stage TEXT, deadline TEXT,
  progress INTEGER, price REAL, advance REAL, advance_status TEXT, notes TEXT);
CREATE TABLE IF NOT EXISTS invoices (
  id TEXT PRIMARY KEY, number TEXT UNIQUE, date TEXT, client TEXT, item TEXT,
  qty REAL, rate REAL, advance REAL, status TEXT);
CREATE TABLE IF NOT EXISTS tasks (
  id TEXT PRIMARY KEY, title TEXT, due TEXT, priority TEXT, done INTEGER, notes TEXT);
CREATE TABLE IF NOT EXISTS goals (
  id TEXT PRIMARY KEY, title TEXT, progress INTEGER, target_date TEXT, notes TEXT);
CREATE TABLE IF NOT EXISTS content_items (
  id TEXT PRIMARY KEY, account TEXT, title TEXT, status TEXT, date TEXT,
  views INTEGER, likes INTEGER, shares INTEGER, follows INTEGER, caption TEXT);
CREATE TABLE IF NOT EXISTS documents (
  id TEXT PRIMARY KEY, name TEXT, category TEXT, date TEXT, size TEXT,
  r2_key TEXT, notes TEXT);
CREATE TABLE IF NOT EXISTS habits (
  id TEXT PRIMARY KEY, name TEXT, streak INTEGER, last_done TEXT, target TEXT);
CREATE TABLE IF NOT EXISTS journal (
  id TEXT PRIMARY KEY, date TEXT, title TEXT, mood TEXT, text TEXT);
CREATE TABLE IF NOT EXISTS learning_log (
  id TEXT PRIMARY KEY, date TEXT, topic TEXT, minutes INTEGER, notes TEXT);
CREATE TABLE IF NOT EXISTS licence_steps (
  id TEXT PRIMARY KEY, step TEXT, done INTEGER, notes TEXT);
