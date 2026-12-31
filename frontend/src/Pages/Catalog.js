import { useEffect, useState } from "react";
import axios from "axios";
import PerfumeItem from "../Components/PerfumeItem";
import { useCart } from "../Context/CartContext";

const API_BASE_URL = (
  process.env.REACT_APP_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

function Catalog({ isAdmin = false, onEdit, onDelete, onAddToCart }) {
  const { addToCart } = useCart();
  const [perfumes, setPerfumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [addedId, setAddedId] = useState(null);

  useEffect(() => {
    const loadPerfumes = async () => {
      try {
        setError("");
        const res = await axios.get(`${API_BASE_URL}/products`);
        setPerfumes(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        setError(err.response?.data?.error || "Failed to load catalog.");
      } finally {
        setLoading(false);
      }
    };

    loadPerfumes();
  }, []);

  const handleAdd = (perfume, id) => {
    if (onAddToCart) {
      onAddToCart(perfume);
    } else {
      addToCart(perfume, 1);
    }
    setAddedId(id);
    setTimeout(() => {
      setAddedId((prev) => (prev === id ? null : prev));
    }, 1200);
  };

  return (
    <section className="catalog py-5">
      <div className="container">
        <div className="text-center mb-5">
          <h1 className="display-4 fw-bold text-uppercase">Our Catalog</h1>
          <p className="lead text-muted">
            Explore our luxury collection of handcrafted fragrances
          </p>
        </div>

        {loading && <p className="text-center text-muted">Loading...</p>}
        {error && <p className="text-center text-danger">{error}</p>}

        {!loading && !error && perfumes.length === 0 && (
          <p className="text-center text-muted">No fragrances found.</p>
        )}

        <div className="row g-4">
          {perfumes.map((perfume) => {
            const id = perfume.products_id ?? perfume.id;
            const isAdded = addedId === id;

            return (
              <div className="col-12 col-md-6 col-lg-4" key={id}>
                <PerfumeItem
                  image={perfume.image_url || perfume.image}
                  name={perfume.products_name || perfume.name}
                  category={perfume.categories_name || perfume.category}
                  price={perfume.price}
                  rating={perfume.rating}
                  description={perfume.description}
                  topNotes={perfume.top_notes || perfume.topNotes}
                  middleNotes={perfume.middle_notes || perfume.middleNotes}
                  baseNotes={perfume.base_notes || perfume.baseNotes}
                  isAdmin={isAdmin}
                  onEdit={onEdit ? () => onEdit(perfume) : undefined}
                  onDelete={onDelete ? () => onDelete(id) : undefined}
                  onAddToCart={() => handleAdd(perfume, id)}
                />
                {isAdded && (
                  <div className="small text-success text-center mt-1">
                    Added to cart
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default Catalog;