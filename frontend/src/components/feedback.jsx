import React, { useState } from "react";
import "./feed.css";

function Feedback() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
  });
  const [status, setStatus] = useState("");

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus("Sending feedback...");
    try {
      const res = await fetch("http://localhost:5000/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (res.ok) {
        setStatus("✅ Thank you! Your feedback has been received.");
        setFormData({ name: "", email: "", message: "" });
      } else {
        setStatus("❌ Error: " + data.error);
      }
    } catch (err) {
      setStatus("❌ Could not send feedback. Please try again.");
    }
  };

  return (
    <div className="feedback-wrapper">
      <div className="feedback-card">
        <h2>🌾 Farmer Feedback Form</h2>
        <p>We value your thoughts! Your feedback helps us serve you better.</p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Your Name</label>
            <input
              type="text"
              name="name"
              placeholder="Enter your name"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Email Address</label>
            <input
              type="email"
              name="email"
              placeholder="Enter your email"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Your Feedback</label>
            <textarea
              name="message"
              placeholder="Tell us your experience or suggestions..."
              value={formData.message}
              onChange={handleChange}
              required
            ></textarea>
          </div>

          <button type="submit" className="submit-btn">
            🌱 Submit Feedback
          </button>
        </form>

        <p className="status">{status}</p>
      </div>
    </div>
  );
}

export default Feedback;
