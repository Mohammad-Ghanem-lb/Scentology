import { useEffect, useState } from "react";

const API = process.env.REACT_APP_API_URL || "http://localhost:5000";
const ORDER_ST = ["pending", "confirmed", "shipped", "delivered", "cancelled"];
const MSG_ST = ["new", "read", "resolved"];
const empty = { products_name: "", categories_id: "", price: "", rating: "4.5", image_url: "", description: "", top_notes: "", middle_notes: "", base_notes: "" };
const FIELDS = [["products_name", "Name"], ["price", "Price ($)", "number"], ["rating", "Rating", "number"], ["image_url", "Image URL"], ["top_notes", "Top Notes"], ["middle_notes", "Middle Notes"], ["base_notes", "Base Notes"]];

export default function Admin({ user }) {
  const [tab, setTab] = useState("catalog");
  const [products, setProducts] = useState([]), [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]), [messages, setMessages] = useState([]);
  const [form, setForm] = useState(empty), [editId, setEditId] = useState(null);
  const [notice, setNotice] = useState(""), [error, setError] = useState(""), [busy, setBusy] = useState(false);

  const hdr = (json) => ({ ...(localStorage.getItem("scentology_token") ? { Authorization: `Bearer ${localStorage.getItem("scentology_token")}` } : {}), ...(json ? { "Content-Type": "application/json" } : {}) });

  const loadAll = async () => {
    setBusy(true); setError("");
    try {
      const [pR, cR] = await Promise.all([fetch(`${API}/products`), fetch(`${API}/categories`)]);
      if (!pR.ok) throw new Error("Failed to load products.");
      const pD = await pR.json(); setProducts(Array.isArray(pD) ? pD : []);
      if (cR.ok) { const cD = await cR.json(); setCategories(cD); setForm((f) => ({ ...f, categories_id: f.categories_id || cD[0]?.categories_id || "" })); }
      const [oR, mR] = await Promise.all([fetch(`${API}/orders`, { headers: hdr() }), fetch(`${API}/contact`, { headers: hdr() })]);
      if ([oR.status, mR.status].some((s) => s === 401 || s === 403)) throw new Error("Session expired or forbidden.");
      const [oD, mD] = await Promise.all([oR.json(), mR.json()]);
      if (!oR.ok || !mR.ok) throw new Error(oD.error || mD.error || "Failed to load admin data.");
      setOrders(oD); setMessages(mD);
    } catch (e) { setError(e.message); } finally { setBusy(false); }
  };

  useEffect(() => { if (user?.role === "admin") loadAll(); }, [user?.role]); // eslint-disable-line

  if (user?.role !== "admin") return <div className="container py-5"><div className="alert alert-warning">Admin access required.</div></div>;

  const saveProduct = async (e) => {
    e.preventDefault(); setError(""); setNotice("");
    try {
      const r = await fetch(`${API}/products${editId ? `/${editId}` : ""}`, { method: editId ? "PUT" : "POST", headers: hdr(true), body: JSON.stringify({ ...form, categories_id: +form.categories_id, price: +form.price, rating: +(form.rating || 0) }) });
      const d = await r.json(); if (!r.ok) throw new Error(d.error || "Save failed.");
      setNotice(editId ? "Updated." : "Created."); setEditId(null); setForm({ ...empty, categories_id: categories[0]?.categories_id || "" }); loadAll();
    } catch (e) { setError(e.message); }
  };

  const delProduct = async (id) => {
    setError(""); setNotice("");
    try { const r = await fetch(`${API}/products/${id}`, { method: "DELETE", headers: hdr() }); const d = await r.json(); if (!r.ok) throw new Error(d.error); setNotice("Deleted."); loadAll(); } catch (e) { setError(e.message); }
  };

  const patchStatus = async (path, key, id, status, setter) => {
    setError(""); setNotice("");
    try {
      const r = await fetch(`${API}${path}/${id}/status`, { method: "PATCH", headers: hdr(true), body: JSON.stringify({ status }) });
      const d = await r.json(); if (!r.ok) throw new Error(d.error);
      setter((list) => list.map((x) => (x[key] === id ? { ...x, status } : x))); setNotice(`#${id} -> ${status}`);
    } catch (e) { setError(e.message); }
  };

  const statusSelect = (val, opts, onChange) => (
    <select className="form-select form-select-sm" value={val} onChange={(e) => onChange(e.target.value)}>
      {opts.map((o) => <option key={o} value={o}>{o}</option>)}
    </select>
  );

  return (
    <div className="container py-5">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1 className="fw-bold m-0">Admin Dashboard</h1>
        <button className="btn btn-outline-dark btn-sm" onClick={loadAll} disabled={busy}>{busy ? "..." : "Refresh"}</button>
      </div>
      <ul className="nav nav-tabs mb-4">
        {[["catalog", `Catalog (${products.length})`], ["orders", `Orders (${orders.length})`], ["messages", `Messages (${messages.length})`]].map(([k, lbl]) => (
          <li className="nav-item" key={k}><button className={`nav-link ${tab === k ? "active" : ""}`} onClick={() => setTab(k)}>{lbl}</button></li>
        ))}
      </ul>
      {notice && <div className="alert alert-success">{notice}</div>}
      {error && <div className="alert alert-danger">{error}</div>}

      {tab === "catalog" && <>
        <form onSubmit={saveProduct} className="card p-4 shadow-sm border-0 mb-4">
          <div className="row g-3">
            <div className="col-md-6"><label className="form-label">Category</label><select className="form-select" value={form.categories_id} onChange={(e) => setForm({ ...form, categories_id: e.target.value })} required>{categories.map((c) => <option key={c.categories_id} value={c.categories_id}>{c.categories_name}</option>)}</select></div>
            {FIELDS.map(([k, lbl, t]) => <div className="col-md-4" key={k}><label className="form-label">{lbl}</label><input type={t || "text"} step={k === "price" ? "0.01" : k === "rating" ? "0.1" : undefined} className="form-control" value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} required={k === "products_name" || k === "price"} /></div>)}
            <div className="col-12"><label className="form-label">Description</label><textarea className="form-control" rows="2" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
          </div>
          <div className="mt-3 d-flex gap-2">
            <button className="btn btn-dark">{editId ? "Update" : "Add Product"}</button>
            {editId && <button type="button" className="btn btn-outline-secondary" onClick={() => { setEditId(null); setForm(empty); }}>Cancel</button>}
          </div>
        </form>
        <table className="table table-striped align-middle"><thead><tr><th>Name</th><th>Category</th><th>Price</th><th /></tr></thead><tbody>
          {products.map((p) => <tr key={p.products_id}><td>{p.products_name}</td><td>{p.categories_name}</td><td>${(+p.price).toFixed(2)}</td><td className="text-end"><button className="btn btn-sm btn-outline-primary me-2" onClick={() => { setEditId(p.products_id); setForm({ ...empty, ...p }); }}>Edit</button><button className="btn btn-sm btn-outline-danger" onClick={() => delProduct(p.products_id)}>Delete</button></td></tr>)}
        </tbody></table>
      </>}

      {tab === "orders" && <table className="table table-striped align-middle"><thead><tr><th>#</th><th>Customer</th><th>Email</th><th>Address</th><th>Total</th><th>Status</th></tr></thead><tbody>
        {orders.map((o) => <tr key={o.orders_id}><td>{o.orders_id}</td><td>{o.customer_name}</td><td>{o.email}</td><td>{o.shipping_address}</td><td>${(+o.total_amount).toFixed(2)}</td><td>{statusSelect(o.status, ORDER_ST, (s) => patchStatus("/orders", "orders_id", o.orders_id, s, setOrders))}</td></tr>)}
      </tbody></table>}

      {tab === "messages" && <table className="table table-striped align-middle"><thead><tr><th>#</th><th>Name</th><th>Email</th><th>Message</th><th>Status</th></tr></thead><tbody>
        {messages.map((m) => <tr key={m.messages_id}><td>{m.messages_id}</td><td>{m.full_name}</td><td>{m.email}</td><td>{m.message}</td><td>{statusSelect(m.status, MSG_ST, (s) => patchStatus("/contact", "messages_id", m.messages_id, s, setMessages))}</td></tr>)}
      </tbody></table>}
    </div>
  );
}