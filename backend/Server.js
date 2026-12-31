const express = require("express"), cors = require("cors"), jwt = require("jsonwebtoken"), bcrypt = require("bcryptjs");
require("dotenv").config();
const pool = require("./Config");

const app = express();
const PORT = process.env.PORT || 5000;
const SECRET = process.env.AUTH_SECRET || process.env.JWT_SECRET || "change_this_secret_in_env";
const ORDER_ST = ["pending", "confirmed", "shipped", "delivered", "cancelled"];
const MSG_ST = ["new", "read", "resolved"];
const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v || "").trim());
const posInt = (v) => (Number.isInteger(Number(v)) && Number(v) > 0 ? Number(v) : null);

app.use(cors(), express.json());

const auth = (req, res, next) => {
  const t = req.headers.authorization?.startsWith("Bearer ") ? req.headers.authorization.slice(7).trim() : "";
  if (!t) return res.status(401).json({ error: "Token required." });
  try { req.user = jwt.verify(t, SECRET); next(); } catch { res.status(401).json({ error: "Invalid token." }); }
};
const role = (...r) => (req, res, next) => (!req.user || !r.includes(req.user.role) ? res.status(403).json({ error: "Forbidden." }) : next());

app.get("/health", async (_, res, next) => { try { await pool.query("SELECT 1"); res.json({ status: "ok" }); } catch (e) { next(e); } });
app.get("/categories", async (_, res, next) => { try { const [r] = await pool.query("SELECT * FROM categories ORDER BY categories_id"); res.json(r); } catch (e) { next(e); } });
app.get("/products", async (_, res, next) => {
  try {
    const [r] = await pool.query("SELECT p.*, c.categories_name FROM products p LEFT JOIN categories c ON p.categories_id=c.categories_id ORDER BY p.products_id");
    res.json(r);
  } catch (e) { next(e); }
});

app.post("/auth/login", async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    if (!isEmail(email) || !password) return res.status(400).json({ error: "Valid email and password required." });
    const [rows] = await pool.query("SELECT * FROM users WHERE email=? LIMIT 1", [email.trim().toLowerCase()]);
    const u = rows[0], hash = u?.password_hash || u?.password || "";
    const ok = u && (hash.startsWith("$2") ? await bcrypt.compare(String(password), hash) : String(password) === String(hash));
    if (!ok) return res.status(401).json({ error: "Invalid credentials." });
    const id = u.users_id ?? u.id, r = u.role || "customer";
    res.json({ token: jwt.sign({ sub: id, email: u.email, role: r }, SECRET, { expiresIn: "24h" }), user: { id, email: u.email, role: r } });
  } catch (e) { next(e); }
});

app.post("/auth/register", async (req, res, next) => {
  try {
    const { full_name, email, password } = req.body || {};
    if (!full_name || !isEmail(email) || String(password || "").length < 6) {
      return res.status(400).json({ error: "Full name, valid email, and password (6+ chars) required." });
    }
    const cleanEmail = email.trim().toLowerCase();
    const [exists] = await pool.query("SELECT users_id FROM users WHERE email=? LIMIT 1", [cleanEmail]);
    if (exists.length) return res.status(409).json({ error: "Email already exists." });

    const hash = await bcrypt.hash(String(password), 10);
    const [r] = await pool.query(
      "INSERT INTO users (full_name, email, password_hash, role) VALUES (?, ?, ?, 'customer')",
      [full_name.trim(), cleanEmail, hash]
    );
    const token = jwt.sign({ sub: r.insertId, email: cleanEmail, role: "customer" }, SECRET, { expiresIn: "24h" });
    res.status(201).json({ token, user: { id: r.insertId, email: cleanEmail, role: "customer" } });
  } catch (e) { next(e); }
});

const productVals = (b) => [posInt(b.categories_id), String(b.products_name || "").trim(), Number(Number(b.price).toFixed(2)), b.rating ?? null, (b.image_url || "imagination.jpg").trim(), b.description?.trim() || null, b.top_notes?.trim() || null, b.middle_notes?.trim() || null, b.base_notes?.trim() || null];

app.post("/products", auth, role("admin"), async (req, res, next) => {
  try {
    const v = productVals(req.body || {});
    if (!v[0] || !v[1] || !Number.isFinite(v[2]) || v[2] <= 0) return res.status(400).json({ error: "Invalid product data." });
    const [r] = await pool.query("INSERT INTO products (categories_id,products_name,price,rating,image_url,description,top_notes,middle_notes,base_notes) VALUES (?,?,?,?,?,?,?,?,?)", v);
    res.status(201).json({ products_id: r.insertId });
  } catch (e) { next(e); }
});

app.put("/products/:id", auth, role("admin"), async (req, res, next) => {
  try {
    const id = posInt(req.params.id), v = productVals(req.body || {});
    if (!id || !v[0] || !v[1] || !Number.isFinite(v[2]) || v[2] <= 0) return res.status(400).json({ error: "Invalid product data." });
    const [r] = await pool.query("UPDATE products SET categories_id=?,products_name=?,price=?,rating=?,image_url=?,description=?,top_notes=?,middle_notes=?,base_notes=? WHERE products_id=?", [...v, id]);
    if (!r.affectedRows) return res.status(404).json({ error: "Not found." });
    res.json({ products_id: id, updated: true });
  } catch (e) { next(e); }
});

app.delete("/products/:id", auth, role("admin"), async (req, res, next) => {
  try {
    const id = posInt(req.params.id);
    if (!id) return res.status(400).json({ error: "Invalid ID." });
    const [r] = await pool.query("DELETE FROM products WHERE products_id=?", [id]);
    if (!r.affectedRows) return res.status(404).json({ error: "Not found." });
    res.json({ products_id: id, deleted: true });
  } catch (e) { e.errno === 1451 ? res.status(409).json({ error: "Product referenced by orders." }) : next(e); }
});

app.post("/orders", async (req, res, next) => {
  const { user_id, customer_name, email, phone, shipping_address, notes, items } = req.body || {};
  if (!customer_name || !isEmail(email) || !shipping_address || !Array.isArray(items) || !items.length) return res.status(400).json({ error: "Invalid order." });
  let conn;
  try {
    conn = await pool.getConnection();
    await conn.beginTransaction();
    let total = 0, verified = [];
    for (const it of items) {
      const pid = posInt(it.products_id ?? it.id), qty = posInt(it.quantity);
      if (!pid || !qty) throw Object.assign(new Error("Invalid item."), { status: 400 });
      const [rows] = await conn.query("SELECT price FROM products WHERE products_id=?", [pid]);
      if (!rows.length) throw Object.assign(new Error("Product not found."), { status: 404 });
      const price = Number(rows[0].price);
      total += price * qty;
      verified.push([pid, qty, price]);
    }
    const rounded = Number(total.toFixed(2));
    const [ord] = await conn.query("INSERT INTO orders (users_id,customer_name,email,phone,shipping_address,notes,total_amount,status) VALUES (?,?,?,?,?,?,?,'pending')", [posInt(user_id), customer_name.trim(), email.trim().toLowerCase(), phone?.trim() || null, shipping_address.trim(), notes?.trim() || null, rounded]);
    for (const [pid, qty, price] of verified) await conn.query("INSERT INTO order_items (orders_id,products_id,quantity,unit_price) VALUES (?,?,?,?)", [ord.insertId, pid, qty, price]);
    await conn.commit();
    res.status(201).json({ order_id: ord.insertId, total_amount: rounded, status: "pending" });
  } catch (e) { if (conn) await conn.rollback(); e.status ? res.status(e.status).json({ error: e.message }) : next(e); }
  finally { conn?.release(); }
});

app.post("/contact", async (req, res, next) => {
  const { full_name, email, message } = req.body || {};
  if (!full_name || !isEmail(email) || !message) return res.status(400).json({ error: "All fields required." });
  try {
    const [r] = await pool.query("INSERT INTO contact_messages (full_name,email,message,status) VALUES (?,?,?,'new')", [full_name.trim(), email.trim().toLowerCase(), message.trim()]);
    res.status(201).json({ message_id: r.insertId, status: "new" });
  } catch (e) { next(e); }
});

const listAndPatch = (table, pk, allowed, base) => {
  app.get(base, auth, role("admin"), async (_, res, next) => { try { const [r] = await pool.query(`SELECT * FROM ${table} ORDER BY created_at DESC`); res.json(r); } catch (e) { next(e); } });
  app.patch(`${base}/:id/status`, auth, role("admin"), async (req, res, next) => {
    try {
      const id = posInt(req.params.id), { status } = req.body || {};
      if (!id || !allowed.includes(status)) return res.status(400).json({ error: "Invalid request." });
      const [r] = await pool.query(`UPDATE ${table} SET status=? WHERE ${pk}=?`, [status, id]);
      r.affectedRows ? res.json({ [pk]: id, status }) : res.status(404).json({ error: "Not found." });
    } catch (e) { next(e); }
  });
};
listAndPatch("orders", "orders_id", ORDER_ST, "/orders");
listAndPatch("contact_messages", "messages_id", MSG_ST, "/contact");

app.use((err, req, res, next) => { console.error(err); res.status(err.status || 500).json({ error: err.status ? err.message : "Server error." }); });
app.listen(PORT, () => console.log(`Backend: http://localhost:${PORT}`));