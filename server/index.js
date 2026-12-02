import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import pg from 'pg';

dotenv.config();

const app = express();
const port = Number(process.env.PORT) || 4000;

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
});

app.use(
  cors({
    origin: process.env.CORS_ORIGIN || '*',
  })
);
app.use(express.json({ limit: '10mb' }));

const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

// Health check
app.get(
  '/api/health',
  asyncHandler(async (_req, res) => {
    const result = await pool.query('SELECT NOW() AS server_time');
    res.json({
      ok: true,
      service: 'sumadhura-foods-api',
      dbTime: result.rows[0].server_time,
    });
  })
);

// Branches
app.get(
  '/api/branches',
  asyncHandler(async (_req, res) => {
    const { rows } = await pool.query('SELECT * FROM branches ORDER BY is_main DESC, name ASC');
    res.json(rows);
  })
);

app.patch(
  '/api/branches/:id/toggle',
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { rows } = await pool.query(
      'UPDATE branches SET is_active = NOT is_active WHERE id = $1 RETURNING *',
      [id]
    );
    if (!rows.length) return res.status(404).json({ error: 'Branch not found' });
    res.json(rows[0]);
  })
);

// Products
app.get(
  '/api/products',
  asyncHandler(async (_req, res) => {
    const { rows } = await pool.query('SELECT * FROM products ORDER BY created_at DESC');
    res.json(rows);
  })
);

app.post(
  '/api/products',
  asyncHandler(async (req, res) => {
    const {
      id = `prod-${Date.now()}`,
      name,
      category,
      sku = null,
      barcode = null,
      unit = 'kg',
      b2c_price = 0,
      b2b_price = 0,
      stock_qty = 0,
      image_url = null,
      is_active = true,
      metadata = {},
    } = req.body;

    if (!name || !category) {
      return res.status(400).json({ error: 'name and category are required' });
    }

    const { rows } = await pool.query(
      `INSERT INTO products (id, name, category, sku, barcode, unit, b2c_price, b2b_price, stock_qty, image_url, is_active, metadata)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
       ON CONFLICT (id) DO UPDATE SET
         name = EXCLUDED.name,
         category = EXCLUDED.category,
         sku = EXCLUDED.sku,
         barcode = EXCLUDED.barcode,
         unit = EXCLUDED.unit,
         b2c_price = EXCLUDED.b2c_price,
         b2b_price = EXCLUDED.b2b_price,
         stock_qty = EXCLUDED.stock_qty,
         image_url = EXCLUDED.image_url,
         is_active = EXCLUDED.is_active,
         metadata = EXCLUDED.metadata,
         updated_at = NOW()
       RETURNING *`,
      [id, name, category, sku, barcode, unit, b2c_price, b2b_price, stock_qty, image_url, is_active, JSON.stringify(metadata)]
    );
    res.status(201).json(rows[0]);
  })
);

// Orders (Online + POS)
app.get(
  '/api/orders',
  asyncHandler(async (_req, res) => {
    const { rows } = await pool.query('SELECT * FROM orders ORDER BY created_at DESC LIMIT 200');
    res.json(rows);
  })
);

app.post(
  '/api/orders',
  asyncHandler(async (req, res) => {
    const {
      id = `ord-${Date.now()}`,
      order_number = `SF-${Date.now().toString().slice(-6)}`,
      channel = 'ONLINE',
      branch_id = null,
      customer_id = null,
      customer_name = 'Walk-in Customer',
      customer_phone = null,
      payment_method = 'CASH',
      subtotal = 0,
      tax = 0,
      total = 0,
      status = 'CONFIRMED',
      items = [],
      metadata = {},
    } = req.body;

    const { rows } = await pool.query(
      `INSERT INTO orders (id, order_number, channel, branch_id, customer_id, customer_name, customer_phone, payment_method, subtotal, tax, total, status, items, metadata)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
       RETURNING *`,
      [
        id,
        order_number,
        channel,
        branch_id,
        customer_id,
        customer_name,
        customer_phone,
        payment_method,
        subtotal,
        tax,
        total,
        status,
        JSON.stringify(items),
        JSON.stringify(metadata),
      ]
    );
    res.status(201).json(rows[0]);
  })
);

// Central Kitchen Prepared Food Items
app.get(
  '/api/central-kitchen/items',
  asyncHandler(async (_req, res) => {
    const { rows } = await pool.query('SELECT * FROM central_kitchen_items ORDER BY updated_at DESC');
    res.json(rows);
  })
);

app.post(
  '/api/central-kitchen/items',
  asyncHandler(async (req, res) => {
    const {
      id = `ck-${Date.now()}`,
      name,
      category = 'Main Course',
      quantity = 0,
      unit = 'kg',
      image_url = null,
      branch_allocations = {},
    } = req.body;

    if (!name) return res.status(400).json({ error: 'name is required' });

    const { rows } = await pool.query(
      `INSERT INTO central_kitchen_items (id, name, category, quantity, unit, image_url, branch_allocations)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       ON CONFLICT (id) DO UPDATE SET
         name = EXCLUDED.name,
         category = EXCLUDED.category,
         quantity = EXCLUDED.quantity,
         unit = EXCLUDED.unit,
         image_url = EXCLUDED.image_url,
         branch_allocations = EXCLUDED.branch_allocations,
         updated_at = NOW()
       RETURNING *`,
      [id, name, category, quantity, unit, image_url, JSON.stringify(branch_allocations)]
    );
    res.status(201).json(rows[0]);
  })
);

// Branch-to-Branch Transfers
app.get(
  '/api/central-kitchen/transfers',
  asyncHandler(async (_req, res) => {
    const { rows } = await pool.query('SELECT * FROM branch_transfers ORDER BY created_at DESC LIMIT 200');
    res.json(rows);
  })
);

app.post(
  '/api/central-kitchen/transfers',
  asyncHandler(async (req, res) => {
    const {
      id = `tr-${Date.now()}`,
      from_branch,
      to_branch,
      item_name,
      category = 'Main Course',
      quantity,
      unit = 'kg',
      delivery_service = 'Sumadhura Own Vehicle',
      trip_cost = 0,
      rider_name = null,
      reason = null,
      status = 'DISPATCHED',
    } = req.body;

    if (!from_branch || !to_branch || !item_name || quantity == null) {
      return res.status(400).json({ error: 'from_branch, to_branch, item_name, and quantity are required' });
    }

    const { rows } = await pool.query(
      `INSERT INTO branch_transfers (id, from_branch, to_branch, item_name, category, quantity, unit, delivery_service, trip_cost, rider_name, reason, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
       RETURNING *`,
      [id, from_branch, to_branch, item_name, category, quantity, unit, delivery_service, trip_cost, rider_name, reason, status]
    );
    res.status(201).json(rows[0]);
  })
);

// Purchases
app.get(
  '/api/purchases',
  asyncHandler(async (_req, res) => {
    const { rows } = await pool.query('SELECT * FROM purchase_entries ORDER BY created_at DESC LIMIT 200');
    res.json(rows);
  })
);

app.post(
  '/api/purchases',
  asyncHandler(async (req, res) => {
    const {
      id = `pur-${Date.now()}`,
      supplier = null,
      item_name,
      category = null,
      quantity = 0,
      unit = 'kg',
      cost = 0,
      transport_service = null,
      trip_cost = 0,
      notes = null,
    } = req.body;

    if (!item_name) return res.status(400).json({ error: 'item_name is required' });

    const { rows } = await pool.query(
      `INSERT INTO purchase_entries (id, supplier, item_name, category, quantity, unit, cost, transport_service, trip_cost, notes)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       RETURNING *`,
      [id, supplier, item_name, category, quantity, unit, cost, transport_service, trip_cost, notes]
    );
    res.status(201).json(rows[0]);
  })
);

// Catering Enquiries
app.get(
  '/api/catering',
  asyncHandler(async (_req, res) => {
    const { rows } = await pool.query('SELECT * FROM catering_enquiries ORDER BY created_at DESC LIMIT 200');
    res.json(rows);
  })
);

app.post(
  '/api/catering',
  asyncHandler(async (req, res) => {
    const {
      id = `cat-${Date.now()}`,
      customer_name,
      phone = null,
      event_date = null,
      guests = 0,
      package_name = null,
      estimated_total = 0,
      status = 'NEW',
      notes = null,
      metadata = {},
    } = req.body;

    if (!customer_name) return res.status(400).json({ error: 'customer_name is required' });

    const { rows } = await pool.query(
      `INSERT INTO catering_enquiries (id, customer_name, phone, event_date, guests, package_name, estimated_total, status, notes, metadata)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       RETURNING *`,
      [id, customer_name, phone, event_date, guests, package_name, estimated_total, status, notes, JSON.stringify(metadata)]
    );
    res.status(201).json(rows[0]);
  })
);

// Universal KV State Sync (for seamless React localStorage <-> PostgreSQL sync)
app.get(
  '/api/sync',
  asyncHandler(async (_req, res) => {
    const { rows } = await pool.query('SELECT key, value, updated_at FROM app_state_kv');
    res.json(rows);
  })
);

app.get(
  '/api/sync/:key',
  asyncHandler(async (req, res) => {
    const { rows } = await pool.query('SELECT key, value, updated_at FROM app_state_kv WHERE key = $1', [
      req.params.key,
    ]);
    if (!rows.length) return res.status(404).json({ error: 'Key not found' });
    res.json(rows[0]);
  })
);

app.put(
  '/api/sync/:key',
  asyncHandler(async (req, res) => {
    const { value } = req.body;
    if (value === undefined) return res.status(400).json({ error: 'value is required' });

    const { rows } = await pool.query(
      `INSERT INTO app_state_kv (key, value, updated_at)
       VALUES ($1, $2, NOW())
       ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()
       RETURNING key, value, updated_at`,
      [req.params.key, JSON.stringify(value)]
    );
    res.json(rows[0]);
  })
);

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: err.message || 'Internal server error' });
});

app.listen(port, () => {
  console.log(`Sumadhura Foods API listening on http://0.0.0.0:${port}`);
});
