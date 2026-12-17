import React, { useState } from "react";
import "./feed.css";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

function Feedback() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
  });
  const [status, setStatus] = useState({ type: "", text: "" });
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setStatus({ type: "", text: "Sending feedback..." });

    try {
      const res = await fetch(`${API_BASE_URL}/api/feedback`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setStatus({
          type: "success",
          text: "✅ Thank you! Your feedback has been received.",
        });
        setFormData({ name: "", email: "", message: "" });
      } else {
        setStatus({
          type: "error",
          text: `❌ ${data.error || "Could not submit feedback."}`,
        });
      }
    } catch {
      setStatus({
        type: "error",
        text: "❌ Could not send feedback. Please try again.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="feedback-wrapper">
      <div className="feedback-card">
        <h3>🌾 Farmer Feedback Form</h3>
        <p>We value your thoughts! Your feedback helps us serve you better.</p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="feedback-name">Your Name</label>
            <input
              id="feedback-name"
              type="text"
              name="name"
              autoComplete="name"
              placeholder="Enter your name"
              minLength={2}
              maxLength={100}
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="feedback-email">Email Address</label>
            <input
              id="feedback-email"
              type="email"
              name="email"
              autoComplete="email"
              placeholder="Enter your email"
              maxLength={254}
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="feedback-message">Your Feedback</label>
            <textarea
              id="feedback-message"
              name="message"
              placeholder="Tell us your experience or suggestions..."
              minLength={5}
              maxLength={2000}
              value={formData.message}
              onChange={handleChange}
              required
            />
          </div>

          <button type="submit" disabled={submitting} className="submit-btn">
            {submitting ? "Submitting..." : "🌱 Submit Feedback"}
          </button>
        </form>

        {status.text && (
          <p
            role="status"
            aria-live="polite"
            className="status"
            style={{
              color: status.type === "error" ? "#b91c1c" : "#15803d",
            }}
          >
            {status.text}
          </p>
        )}
      </div>
    </div>
  );
}

export default Feedback;
