-- Sumadhura Foods PostgreSQL Schema
-- Idempotent: safe to run multiple times

CREATE TABLE IF NOT EXISTS branches (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  code TEXT UNIQUE NOT NULL,
  city TEXT DEFAULT 'Hyderabad',
  is_main BOOLEAN DEFAULT FALSE,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO branches (id, name, code, city, is_main, is_active) VALUES
  ('main-branch', 'Main Branch (Central Kitchen)', 'MAIN', 'Hyderabad', TRUE, TRUE),
  ('branch-1', 'Branch 1 (Madhapur)', 'BR1', 'Hyderabad', FALSE, TRUE),
  ('branch-2', 'Branch 2 (Gachibowli)', 'BR2', 'Hyderabad', FALSE, TRUE),
  ('branch-3', 'Branch 3 (Kondapur)', 'BR3', 'Hyderabad', FALSE, TRUE)
ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS categories (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  image_url TEXT,
  sort_order INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  sku TEXT,
  barcode TEXT,
  unit TEXT DEFAULT 'kg',
  b2c_price NUMERIC(10, 2) NOT NULL DEFAULT 0,
  b2b_price NUMERIC(10, 2) NOT NULL DEFAULT 0,
  stock_qty NUMERIC(10, 2) NOT NULL DEFAULT 0,
  image_url TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS customers (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  phone TEXT UNIQUE,
  email TEXT,
  customer_type TEXT DEFAULT 'B2C',
  address TEXT,
  gst_no TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  order_number TEXT UNIQUE,
  channel TEXT NOT NULL DEFAULT 'ONLINE',
  branch_id TEXT REFERENCES branches(id) ON DELETE SET NULL,
  customer_id TEXT REFERENCES customers(id) ON DELETE SET NULL,
  customer_name TEXT,
  customer_phone TEXT,
  payment_method TEXT DEFAULT 'CASH',
  subtotal NUMERIC(12, 2) DEFAULT 0,
  tax NUMERIC(12, 2) DEFAULT 0,
  total NUMERIC(12, 2) NOT NULL DEFAULT 0,
  status TEXT DEFAULT 'CONFIRMED',
  items JSONB NOT NULL DEFAULT '[]'::jsonb,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS central_kitchen_items (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT DEFAULT 'Main Course',
  quantity NUMERIC(10, 2) NOT NULL DEFAULT 0,
  unit TEXT DEFAULT 'kg',
  image_url TEXT,
  branch_allocations JSONB DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS branch_transfers (
  id TEXT PRIMARY KEY,
  from_branch TEXT NOT NULL,
  to_branch TEXT NOT NULL,
  item_name TEXT NOT NULL,
  category TEXT,
  quantity NUMERIC(10, 2) NOT NULL,
  unit TEXT DEFAULT 'kg',
  delivery_service TEXT,
  trip_cost NUMERIC(10, 2) DEFAULT 0,
  rider_name TEXT,
  reason TEXT,
  status TEXT DEFAULT 'DISPATCHED',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS purchase_entries (
  id TEXT PRIMARY KEY,
  supplier TEXT,
  item_name TEXT NOT NULL,
  category TEXT,
  quantity NUMERIC(10, 2) DEFAULT 0,
  unit TEXT DEFAULT 'kg',
  cost NUMERIC(12, 2) DEFAULT 0,
  transport_service TEXT,
  trip_cost NUMERIC(10, 2) DEFAULT 0,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS catering_enquiries (
  id TEXT PRIMARY KEY,
  customer_name TEXT NOT NULL,
  phone TEXT,
  event_date TEXT,
  guests INT DEFAULT 0,
  package_name TEXT,
  estimated_total NUMERIC(12, 2) DEFAULT 0,
  status TEXT DEFAULT 'NEW',
  notes TEXT,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS app_state_kv (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_channel ON orders(channel);
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
CREATE INDEX IF NOT EXISTS idx_transfers_created_at ON branch_transfers(created_at DESC);
