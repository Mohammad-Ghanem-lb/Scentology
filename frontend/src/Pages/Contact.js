import { useState } from "react";

function Contact() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const publicUrl = process.env.PUBLIC_URL || "";
  const imageCandidates = [
    `${publicUrl}/assets/contact-banner.jpg`,
    `${publicUrl}/contact-banner.jpg`,
    `${publicUrl}/contact.jpg`,
    `${publicUrl}/assets/contact.jpg`,
  ];
  const [imgIndex, setImgIndex] = useState(0);

  const apiBase = (
    process.env.REACT_APP_API_URL || "http://localhost:5000"
  ).replace(/\/+$/, "");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    const payload = {
      full_name: fullName.trim(),
      email: email.trim(),
      message: message.trim(),
    };

    if (!payload.full_name || !payload.email || !payload.message) {
      setErrorMsg("Please fill in your name, email, and message.");
      return;
    }

    try {
      setSubmitting(true);
      const res = await fetch(`${apiBase}/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorMsg(data.error || "Failed to send message.");
        return;
      }

      setSuccessMsg(
        `Thank you! Your message has been received (Reference #${data.message_id}).`
      );
      setFullName("");
      setEmail("");
      setMessage("");
    } catch (err) {
      console.error("POST /contact error:", err);
      setErrorMsg("Cannot reach the server. Make sure backend is running.");
    } finally {
      setSubmitting(false);
    }
  };

  const inputStyle = {
    backgroundColor: "#ffffff",
    color: "#111827",
    border: "1px solid #6c757d",
  };

  const handleImageError = () => {
    if (imgIndex < imageCandidates.length - 1) {
      setImgIndex((prev) => prev + 1);
    }
  };

  return (
    <section className="py-5 bg-white text-dark">
      <div className="container">
        <div className="row g-4 align-items-stretch">
          <div className="col-lg-6">
            <div className="h-100 rounded overflow-hidden border border-secondary-subtle bg-light d-flex align-items-center justify-content-center">
              <img
                src={imageCandidates[imgIndex]}
                alt="Contact Scentology"
                className="img-fluid w-100 h-100"
                style={{ minHeight: "420px", maxHeight: "540px", objectFit: "cover" }}
                onError={handleImageError}
              />
            </div>
          </div>

          <div className="col-lg-6">
            <h1 className="fw-bold mb-4 text-dark">Contact Us</h1>

            {errorMsg && (
              <div className="alert alert-danger" role="alert">
                {errorMsg}
              </div>
            )}

            {successMsg && (
              <div className="alert alert-success" role="alert">
                {successMsg}
              </div>
            )}

            <form
              onSubmit={handleSubmit}
              className="border border-secondary-subtle rounded p-4 bg-light"
            >
              <div className="mb-3">
                <label className="form-label fw-semibold text-dark">
                  Full Name
                </label>
                <input
                  type="text"
                  className="form-control"
                  style={inputStyle}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter your full name"
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label fw-semibold text-dark">
                  Email
                </label>
                <input
                  type="email"
                  className="form-control"
                  style={inputStyle}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  required
                />
              </div>

              <div className="mb-4">
                <label className="form-label fw-semibold text-dark">
                  Message
                </label>
                <textarea
                  rows="4"
                  className="form-control"
                  style={inputStyle}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Write your message..."
                  required
                />
              </div>

              <div className="d-flex justify-content-end">
                <button
                  type="submit"
                  className="btn btn-dark px-4"
                  disabled={submitting}
                >
                  {submitting ? "Sending..." : "Send Message"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Contact;