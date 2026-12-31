import { useEffect, useState } from "react";
import axios from "axios";
import PerfumeItem from "../Components/PerfumeItem";
import "../Styles/Quiz.css";

const API_URL = "http://localhost:5000/products";

const Quiz = ({ products: externalProducts = null }) => {
  const [products, setProducts] = useState(externalProducts || []);
  const [loading, setLoading] = useState(!externalProducts);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [userChoices, setUserChoices] = useState([]);

  useEffect(() => {
    if (Array.isArray(externalProducts) && externalProducts.length > 0) {
      setProducts(externalProducts);
      setLoading(false);
      return;
    }

    const loadProducts = async () => {
      try {
        const res = await axios.get(API_URL);
        setProducts(Array.isArray(res.data) ? res.data : []);
      } catch {
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };

    loadProducts();
  }, [externalProducts]);

  const questions = [
    {
      questionText: "What is your favorite time of the day?",
      answerOptions: [
        { answerText: "Morning (Fresh & Energetic)", keyword: "Morning" },
        { answerText: "Evening (Deep & Elegant)", keyword: "Evening" },
      ],
    },
    {
      questionText: "Where are you wearing this perfume?",
      answerOptions: [
        { answerText: "Work / Casual Outings", keyword: "Work" },
        { answerText: "Special Occasions / Date Night", keyword: "Special" },
      ],
    },
  ];

  const handleAnswerOptionClick = (keyword) => {
    const newChoices = [...userChoices, keyword];
    setUserChoices(newChoices);

    const nextQuestion = currentQuestion + 1;
    if (nextQuestion < questions.length) {
      setCurrentQuestion(nextQuestion);
    } else {
      setShowResult(true);
    }
  };

  const resetQuiz = () => {
    setCurrentQuestion(0);
    setShowResult(false);
    setUserChoices([]);
  };

  const getRecommendedPerfumes = () => {
    if (!products.length) return [];

    const isMorning = userChoices.includes("Morning");
    const isSpecial = userChoices.includes("Special");

    const preferredCategories =
      isMorning && !isSpecial
        ? ["Fresh & Citrus"]
        : isMorning && isSpecial
          ? ["Fruity & Woody"]
          : !isMorning && !isSpecial
            ? ["Warm & Spicy"]
            : ["Sweet & Spicy"];

    const matched = products.filter((p) => {
      const cat = (p.categories_name || p.category || "").toLowerCase();
      return preferredCategories.some((c) => cat.includes(c.toLowerCase()));
    });

    if (matched.length > 0) return matched;

    const fallbackIndex =
      isMorning && !isSpecial ? 0 : isMorning && isSpecial ? 1 : !isMorning && !isSpecial ? 2 : 3;
    return [products[fallbackIndex % products.length]];
  };

  const recommendedPerfumes = showResult ? getRecommendedPerfumes() : [];

  return (
    <div className="quiz-container">
      {showResult ? (
        <div className="text-center w-100 container">
          <h2 className="mb-4 fw-bold" style={{ color: "#20272c" }}>
            Your Perfect Scent Match!
          </h2>
          <p className="text-muted mb-5">
            Based on your answers, here is our top recommendation for you:
          </p>

          {loading ? (
            <p className="text-muted">Loading recommendations...</p>
          ) : (
            <div className="row g-4 justify-content-center">
              {recommendedPerfumes.map((p) => {
                const id = p.products_id ?? p.id;
                return (
                  <div className="col-12 col-sm-8 col-md-6 col-lg-4" key={id}>
                    <PerfumeItem
                      image={p.image_url || p.image}
                      name={p.products_name || p.name}
                      category={p.categories_name || p.category}
                      price={p.price}
                      rating={p.rating}
                      description={p.description}
                      topNotes={p.top_notes || p.topNotes}
                      middleNotes={p.middle_notes || p.middleNotes}
                      baseNotes={p.base_notes || p.baseNotes}
                    />
                  </div>
                );
              })}
            </div>
          )}

          <button className="btn btn-dark mt-5 px-4 py-2" onClick={resetQuiz}>
            Discover Again
          </button>
        </div>
      ) : (
        <div className="quiz-box">
          <h2>Find Your Signature Scent</h2>
          <p className="text-muted">
            Question {currentQuestion + 1} of {questions.length}
          </p>

          <h4 className="mt-4 fw-bold">
            {questions[currentQuestion].questionText}
          </h4>

          <div className="quiz-options">
            {questions[currentQuestion].answerOptions.map((option, index) => (
              <button
                type="button"
                key={index}
                onClick={() => handleAnswerOptionClick(option.keyword)}
              >
                {option.answerText}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Quiz;