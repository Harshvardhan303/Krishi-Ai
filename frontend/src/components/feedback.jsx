import React, { useState } from "react";
import { useLanguage } from "../context/LanguageContext";
import "./feed.css";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

function Feedback() {
  const { t } = useLanguage();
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
        <h3>{t("feedback", "title")}</h3>
        <p>{t("feedback", "subtitle")}</p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="feedback-name">{t("feedback", "nameLabel")}</label>
            <input
              id="feedback-name"
              type="text"
              name="name"
              autoComplete="name"
              placeholder={t("feedback", "namePlaceholder")}
              minLength={2}
              maxLength={100}
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="feedback-email">{t("feedback", "emailLabel")}</label>
            <input
              id="feedback-email"
              type="email"
              name="email"
              autoComplete="email"
              placeholder={t("feedback", "emailPlaceholder")}
              maxLength={254}
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="feedback-message">{t("feedback", "msgLabel")}</label>
            <textarea
              id="feedback-message"
              name="message"
              placeholder={t("feedback", "msgPlaceholder")}
              minLength={5}
              maxLength={2000}
              value={formData.message}
              onChange={handleChange}
              required
            />
          </div>

          <button type="submit" disabled={submitting} className="submit-btn">
            {submitting ? t("feedback", "submitting") : t("feedback", "submitBtn")}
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
