import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../Context/CartContext";

function Checkout() {
  const { items, subtotal, clearCart } = useCart();
  const navigate = useNavigate();

  const [customerName, setCustomerName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [orderResult, setOrderResult] = useState(null);

  const apiBase =
    (process.env.REACT_APP_API_URL || "http://localhost:5000").replace(
      /\/+$/,
      ""
    );

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    if (!items || items.length === 0) {
      setErrorMsg("Your cart is empty.");
      return;
    }

    const payload = {
      customer_name: customerName.trim(),
      email: email.trim(),
      phone: phone.trim() || null,
      shipping_address: shippingAddress.trim(),
      notes: notes.trim() || null,
      items: items.map((item) => ({
        products_id: item.products_id ?? item.id,
        quantity: Number(item.quantity) || 1,
      })),
    };

    try {
      setSubmitting(true);
      const res = await fetch(`${apiBase}/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Failed to place order.");
        return;
      }

      setOrderResult(data);
      clearCart();
    } catch (err) {
      console.error("Checkout submit error:", err);
      setErrorMsg("Cannot reach the server. Make sure backend is running.");
    } finally {
      setSubmitting(false);
    }
  };

  if (orderResult) {
    return (
      <section className="py-5 bg-white text-dark">
        <div className="container" style={{ maxWidth: "640px" }}>
          <div className="alert alert-success p-4">
            <h2 className="h4 fw-bold mb-2">Order Placed Successfully</h2>
            <p className="mb-1">
              Order ID: <strong>#{orderResult.order_id}</strong>
            </p>
            <p className="mb-1">
              Status: <strong>{orderResult.status}</strong>
            </p>
            <p className="mb-3">
              Server Total:{" "}
              <strong>${Number(orderResult.total_amount || 0).toFixed(2)}</strong>
            </p>
            <Link to="/catalog" className="btn btn-dark">
              Continue Shopping
            </Link>
          </div>
        </div>
      </section>
    );
  }

  if (!items || items.length === 0) {
    return (
      <section className="py-5 bg-white text-dark">
        <div className="container text-center py-4">
          <h1 className="fw-bold text-uppercase mb-3">Checkout</h1>
          <p className="text-muted mb-4">Your cart is currently empty.</p>
          <Link to="/catalog" className="btn btn-dark px-4">
            Browse Catalog
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="py-5 bg-white text-dark">
      <div className="container">
        <h1 className="fw-bold text-uppercase mb-4">Checkout</h1>

        {errorMsg && (
          <div className="alert alert-danger" role="alert">
            {errorMsg}
          </div>
        )}

        <div className="row g-4">
          <div className="col-lg-7">
            <form onSubmit={handleSubmit} className="border rounded p-4 bg-white">
              <div className="mb-3">
                <label className="form-label">Full Name *</label>
                <input
                  type="text"
                  className="form-control"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  required
                />
              </div>

              <div className="row g-3 mb-3">
                <div className="col-md-6">
                  <label className="form-label">Email *</label>
                  <input
                    type="email"
                    className="form-control"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label">Phone</label>
                  <input
                    type="text"
                    className="form-control"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>
              </div>

              <div className="mb-3">
                <label className="form-label">Shipping Address *</label>
                <textarea
                  rows="3"
                  className="form-control"
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  required
                />
              </div>

              <div className="mb-4">
                <label className="form-label">Notes</label>
                <input
                  type="text"
                  className="form-control"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>

              <div className="d-flex gap-3">
                <button
                  type="button"
                  className="btn btn-outline-dark"
                  onClick={() => navigate("/cart")}
                >
                  Back to Cart
                </button>
                <button
                  type="submit"
                  className="btn btn-dark px-4"
                  disabled={submitting}
                >
                  {submitting ? "Placing Order..." : "Place Order"}
                </button>
              </div>
            </form>
          </div>

          <div className="col-lg-5">
            <div className="border rounded p-4 bg-light">
              <h2 className="h5 fw-bold mb-3">Order Summary</h2>
              <ul className="list-group list-group-flush mb-3">
                {items.map((item) => {
                  const id = item.products_id ?? item.id;
                  const qty = Number(item.quantity) || 1;
                  const price = Number(item.price) || 0;
                  return (
                    <li
                      key={id}
                      className="list-group-item d-flex justify-content-between bg-transparent px-0"
                    >
                      <span>
                        {item.products_name || item.name} × {qty}
                      </span>
                      <strong>${(price * qty).toFixed(2)}</strong>
                    </li>
                  );
                })}
              </ul>
              <div className="d-flex justify-content-between fs-5 border-top pt-3">
                <span>Subtotal</span>
                <strong>${Number(subtotal || 0).toFixed(2)}</strong>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Checkout;