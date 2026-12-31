import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../Context/CartContext";

const NavBar = ({ user, setUser }) => {
  const navigate = useNavigate();
  const { itemCount } = useCart();

  const handleLogout = () => {
    localStorage.removeItem("scentology_user");
    localStorage.removeItem("scentology_token");
    if (setUser) setUser(null);
    navigate("/login");
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark shadow-sm py-3">
      <div className="container">
        <Link
          className="navbar-brand fw-bold fs-3"
          to="/"
          style={{ letterSpacing: "2px" }}
        >
          SCENTOLOGY
        </Link>

        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarNav"
          aria-controls="navbarNav"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse justify-content-end" id="navbarNav">
          <ul className="navbar-nav gap-3 align-items-center">
            <li className="nav-item">
              <Link className="nav-link text-uppercase fw-semibold fs-6" to="/">
                Home
              </Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link text-uppercase fw-semibold fs-6" to="/catalog">
                Catalog
              </Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link text-uppercase fw-semibold fs-6" to="/quiz">
                Discover
              </Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link text-uppercase fw-semibold fs-6" to="/about">
                About
              </Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link text-uppercase fw-semibold fs-6" to="/contact">
                Contact
              </Link>
            </li>
            <li className="nav-item">
              <Link
                className="nav-link text-uppercase fw-semibold fs-6 d-flex align-items-center gap-1"
                to="/cart"
              >
                <span>Cart</span>
                {itemCount > 0 && (
                  <span className="badge bg-warning text-dark">{itemCount}</span>
                )}
              </Link>
            </li>

            {user?.role === "admin" && (
              <li className="nav-item">
                <Link
                  className="nav-link text-uppercase fw-semibold fs-6 text-warning"
                  to="/admin"
                >
                  Admin
                </Link>
              </li>
            )}

            {user ? (
              <li className="nav-item">
                <button
                  type="button"
                  className="btn btn-sm btn-outline-light"
                  onClick={handleLogout}
                >
                  Logout ({user.role})
                </button>
              </li>
            ) : (
              <li className="nav-item">
                <Link className="btn btn-sm btn-outline-light" to="/login">
                  Login
                </Link>
              </li>
            )}
          </ul>
        </div>
      </div>
    </nav>
  );
};

export default NavBar;