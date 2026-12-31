import { useEffect, useState } from "react";
import { HashRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import "./Styles/App.css";
import "./Styles/Local.css";
import { CartProvider } from "./Context/CartContext";
import Navbar from "./Components/Navbar";
import Footer from "./Components/Footer";
import Home from "./Pages/Home";
import About from "./Pages/About";
import Contact from "./Pages/Contact";
import Catalog from "./Pages/Catalog";
import Cart from "./Pages/Cart";
import Checkout from "./Pages/Checkout";
import Quiz from "./Pages/Quiz";
import Auth from "./Pages/Auth";
import Admin from "./Pages/Admin";

function App() {
  const [user, setUser] = useState(null);
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem("theme") || "light";
    } catch {
      return "light";
    }
  });

  useEffect(() => {
    const savedUser = localStorage.getItem("scentology_user");
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch {
        localStorage.removeItem("scentology_user");
      }
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("theme", theme);
      document.body.classList.remove("theme-light", "theme-dark");
      document.body.classList.add(`theme-${theme}`);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "light" ? "dark" : "light"));
  };

  const isAdmin = user?.role === "admin";

  return (
    <CartProvider>
      <Router>
        <div className={`d-flex flex-column min-vh-100 w-100 app ${theme}`}>
          <Navbar
            user={user}
            setUser={setUser}
            theme={theme}
            onToggleTheme={toggleTheme}
          />
          <main className="flex-grow-1 w-100 overflow-x-hidden">
            <Routes>
              <Route path="/" element={<Home user={user} />} />
              <Route path="/catalog" element={<Catalog isAdmin={isAdmin} />} />
              <Route path="/cart" element={<Cart />} />
              <Route path="/checkout" element={<Checkout user={user} />} />
              <Route path="/quiz" element={<Quiz />} />
              <Route path="/about" element={<About />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/login" element={<Auth onAuthSuccess={setUser} />} />
              <Route path="/admin" element={<Admin user={user} />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </Router>
    </CartProvider>
  );
}

export default App;