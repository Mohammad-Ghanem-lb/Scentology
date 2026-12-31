import { Link } from "react-router-dom";
import homeBg from "../Assets/images.jpg";
import "../Styles/Home.css";

function Home({ user = null }) {
  return (
    <section
      className="sc-hero d-flex align-items-center justify-content-center text-center"
      style={{ backgroundImage: `url(${homeBg})` }}
    >
      <div className="sc-hero-card p-4 p-sm-5 rounded-3 shadow-lg">
        <h1 className="sc-hero-title fw-bold mb-3 text-uppercase text-white">
          SCENTOLOGY
        </h1>

        <p className="sc-hero-subtitle mb-4 text-uppercase text-white">
          LUXURY FRAGRANCES TO MATCH YOUR SOUL
        </p>

        {user && (
          <p className="text-light small mb-4">
            Welcome back, {user.full_name || user.email}
          </p>
        )}

        <div className="d-flex flex-wrap gap-2 justify-content-center">
          <Link to="/catalog" className="btn btn-light px-4 py-2 fw-semibold">
            Discover More
          </Link>
          <Link
            to="/quiz"
            className="btn btn-outline-light px-4 py-2 fw-semibold"
          >
            Scent Quiz
          </Link>
        </div>
      </div>
    </section>
  );
}

export default Home;