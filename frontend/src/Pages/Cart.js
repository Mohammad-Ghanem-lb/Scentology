import { Link } from "react-router-dom";
import { useCart } from "../Context/CartContext";
import "../Styles/Cart.css";

function Cart() {
  const { items, updateQuantity, removeFromCart, clearCart, subtotal } =
    useCart();

  const publicBase = (process.env.PUBLIC_URL || "").replace(/\/+$/, "");

  const resolveImg = (imageUrl) => {
    const clean = (imageUrl || "").trim().replace(/^\/+/, "");
    if (!clean) return `${publicBase}/imagination.jpg`;
    if (clean.startsWith("http://") || clean.startsWith("https://")) {
      return clean;
    }
    return `${publicBase}/${clean}`;
  };

  if (!items || items.length === 0) {
    return (
      <section className="cart-page py-5">
        <div className="container text-center py-4">
          <h1 className="cart-title fw-bold text-uppercase mb-3">Your Cart</h1>
          <p className="text-muted mb-4">Your shopping cart is currently empty.</p>
          <Link to="/catalog" className="btn btn-dark px-4">
            Browse Catalog
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="cart-page py-5">
      <div className="container">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h1 className="cart-title fw-bold text-uppercase m-0">Your Cart</h1>
          <button
            type="button"
            className="btn btn-outline-secondary btn-sm"
            onClick={clearCart}
          >
            Clear Cart
          </button>
        </div>

        <div className="table-responsive cart-table-wrap mb-4">
          <table className="table cart-table align-middle">
            <thead className="table-light">
              <tr>
                <th>Fragrance</th>
                <th style={{ width: "130px" }}>Price</th>
                <th style={{ width: "170px" }}>Quantity</th>
                <th style={{ width: "140px" }}>Total</th>
                <th style={{ width: "110px" }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => {
                const id = item.products_id ?? item.id;
                const price = Number(item.price) || 0;
                const qty = Number(item.quantity) || 1;
                const lineTotal = price * qty;

                return (
                  <tr key={id}>
                    <td>
                      <div className="d-flex align-items-center gap-3">
                        <img
                          src={resolveImg(item.image_url)}
                          alt={item.products_name || "Perfume"}
                          className="cart-thumb"
                          onError={(e) => {
                            if (e.currentTarget.dataset.fallbackApplied) return;
                            e.currentTarget.dataset.fallbackApplied = "1";
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = `${publicBase}/imagination.jpg`;
                          }}
                        />
                        <span className="fw-semibold">
                          {item.products_name || item.name}
                        </span>
                      </div>
                    </td>
                    <td>${price.toFixed(2)}</td>
                    <td>
                      <div className="cart-qty-box">
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-dark"
                          onClick={() => updateQuantity(id, qty - 1)}
                        >
                          -
                        </button>
                        <span className="cart-qty-value">{qty}</span>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-dark"
                          onClick={() => updateQuantity(id, qty + 1)}
                        >
                          +
                        </button>
                      </div>
                    </td>
                    <td className="fw-bold">${lineTotal.toFixed(2)}</td>
                    <td className="text-center">
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => removeFromCart(id)}
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="cart-summary-bar d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
          <Link to="/catalog" className="btn btn-outline-dark">
            Continue Shopping
          </Link>
          <div className="d-flex align-items-center gap-4">
            <div className="fs-5">
              Subtotal: <strong>${Number(subtotal || 0).toFixed(2)}</strong>
            </div>
            <Link to="/checkout" className="btn btn-dark px-4">
              Proceed to Checkout
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Cart;