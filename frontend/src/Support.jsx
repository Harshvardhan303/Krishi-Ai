import React, { useState } from "react";
import Feedback from "./components/feedback";
import { FaPhoneAlt, FaEnvelope } from "react-icons/fa";
import { useLanguage } from "./context/LanguageContext";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

const SUPPORT_PHONE = "7270849989";
const SUPPORT_EMAIL = "harshvardhantiwari65@gmail.com";
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function normalizePhoneDigits(phone) {
  return phone.replace(/[\u0966-\u096F\u0660-\u0669\u06F0-\u06F9\u09E6-\u09EF]/g, (ch) => {
    const code = ch.charCodeAt(0);
    if (code >= 0x0966 && code <= 0x096f) return String(code - 0x0966);
    if (code >= 0x0660 && code <= 0x0669) return String(code - 0x0660);
    if (code >= 0x06f0 && code <= 0x06f9) return String(code - 0x06f0);
    if (code >= 0x09e6 && code <= 0x09ef) return String(code - 0x09e6);
    return ch;
  });
}

const Support = () => {
  const { t } = useLanguage();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    message: "",
  });
  const [supportStatus, setSupportStatus] = useState({ type: "", text: "" });
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevState) => ({
      ...prevState,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanName = formData.name.trim();
    const cleanEmail = formData.email.trim();
    const cleanPhone = normalizePhoneDigits(formData.phone.trim());
    const cleanMessage = formData.message.trim();

    if (cleanName.length < 2 || cleanName.length > 100) {
      setSupportStatus({ type: "error", text: `❌ ${t("support", "invalidName")}` });
      return;
    }
    if (!EMAIL_REGEX.test(cleanEmail) || cleanEmail.length > 254) {
      setSupportStatus({ type: "error", text: `❌ ${t("support", "invalidEmail")}` });
      return;
    }
    if (cleanPhone && !/^[+\d\s()-]{7,20}$/.test(cleanPhone)) {
      setSupportStatus({ type: "error", text: `❌ ${t("support", "invalidPhone")}` });
      return;
    }
    if (cleanMessage.length < 5 || cleanMessage.length > 2000) {
      setSupportStatus({ type: "error", text: `❌ ${t("support", "invalidMessage")}` });
      return;
    }

    setSubmitting(true);
    setSupportStatus({ type: "", text: t("support", "sendingStatus") });

    const slowTimer = setTimeout(() => {
      setSupportStatus({ type: "", text: `⏳ ${t("support", "slowServerHint")}` });
    }, 4500);
    const controller = new AbortController();
    const abortTimer = setTimeout(() => controller.abort(), 70000);

    try {
      const res = await fetch(`${API_BASE_URL}/api/support`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: cleanName,
          email: cleanEmail,
          phone: cleanPhone,
          message: cleanMessage,
        }),
        signal: controller.signal,
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setSupportStatus({
          type: "success",
          text: `✅ ${t("support", "successStatus")}`,
        });
        setFormData({
          name: "",
          email: "",
          phone: "",
          message: "",
        });
      } else {
        setSupportStatus({
          type: "error",
          text: `❌ ${data.error || t("support", "errorStatus")}`,
        });
      }
    } catch {
      setSupportStatus({
        type: "error",
        text: `❌ ${t("support", "networkError")}`,
      });
    } finally {
      clearTimeout(slowTimer);
      clearTimeout(abortTimer);
      setSubmitting(false);
    }
  };

  const infoCardsData = [
    {
      icon: <FaPhoneAlt aria-hidden="true" />,
      title: t("support", "phoneSupport"),
      line1: `+91 ${SUPPORT_PHONE}`,
      line2: t("support", "phoneSub"),
      action: `tel:+91${SUPPORT_PHONE}`,
      ariaLabel: `Call farmer support at +91 ${SUPPORT_PHONE}`,
    },
    {
      icon: <FaEnvelope aria-hidden="true" />,
      title: t("support", "emailSupport"),
      line1: SUPPORT_EMAIL,
      line2: t("support", "emailSub"),
      action: `mailto:${SUPPORT_EMAIL}`,
      ariaLabel: `Email farmer support at ${SUPPORT_EMAIL}`,
    },
  ];

  return (
    <main
      id="main-content"
      className="flex-1 bg-[#f8f7f2] py-6 px-4 sm:px-6 lg:px-8 font-sans"
    >
      <div className="mx-auto w-full max-w-6xl">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-6">
          {t("support", "title")}
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 lg:gap-8">
          {/* Left Forms */}
          <div className="lg:col-span-3 space-y-6">
            <section
              aria-labelledby="support-form-heading"
              className="bg-white p-5 sm:p-8 rounded-xl border border-gray-200 shadow-sm"
            >
              <h2
                id="support-form-heading"
                className="text-xl sm:text-2xl font-semibold text-gray-800 mb-2"
              >
                {t("support", "contactTitle")}
              </h2>
              <p className="text-sm text-gray-600 mb-6">
                {t("support", "contactDesc")}
              </p>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="support-name"
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    {t("support", "fullName")}
                  </label>
                  <input
                    id="support-name"
                    type="text"
                    name="name"
                    autoComplete="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder={t("support", "fullNamePlaceholder")}
                    minLength={2}
                    maxLength={100}
                    required
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-base sm:text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-green-600"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="support-email"
                      className="block text-sm font-medium text-gray-700 mb-1"
                    >
                      {t("support", "email")}
                    </label>
                    <input
                      id="support-email"
                      type="email"
                      name="email"
                      autoComplete="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder={t("support", "emailPlaceholder")}
                      maxLength={254}
                      required
                      className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-base sm:text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-green-600"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="support-phone"
                      className="block text-sm font-medium text-gray-700 mb-1"
                    >
                      {t("support", "phone")}
                    </label>
                    <input
                      id="support-phone"
                      type="tel"
                      name="phone"
                      autoComplete="tel"
                      inputMode="tel"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder={t("support", "phonePlaceholder")}
                      maxLength={20}
                      className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-base sm:text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-green-600"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="support-message"
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    {t("support", "helpLabel")}
                  </label>
                  <textarea
                    id="support-message"
                    name="message"
                    rows={4}
                    value={formData.message}
                    onChange={handleChange}
                    placeholder={t("support", "helpPlaceholder")}
                    minLength={5}
                    maxLength={2000}
                    required
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-base sm:text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-green-600"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full sm:w-auto px-6 py-2.5 bg-[#2f7a38] text-white font-medium rounded-lg hover:bg-green-800 disabled:opacity-60 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700 focus-visible:ring-offset-2"
                >
                  {submitting ? t("support", "sending") : t("support", "submitBtn")}
                </button>

                {supportStatus.text && (
                  <p
                    role="status"
                    aria-live="polite"
                    className={`text-sm mt-2 font-medium ${
                      supportStatus.type === "error"
                        ? "text-red-700"
                        : "text-green-700"
                    }`}
                  >
                    {supportStatus.text}
                  </p>
                )}
              </form>
            </section>

            <section
              aria-labelledby="feedback-section-heading"
              className="bg-white p-5 sm:p-8 rounded-xl border border-gray-200 shadow-sm"
            >
              <h2
                id="feedback-section-heading"
                className="text-xl sm:text-2xl font-semibold text-gray-800 mb-4"
              >
                {t("support", "shareFeedback")}
              </h2>
              <Feedback />
            </section>
          </div>

          {/* Right Contact Info Cards */}
          <aside
            aria-label="Direct support channels"
            className="lg:col-span-2 space-y-4"
          >
            {infoCardsData.map((card) => (
              <a
                key={card.title}
                href={card.action}
                aria-label={card.ariaLabel}
                className="block bg-white p-5 sm:p-6 rounded-xl border border-gray-200 hover:shadow-md transition-shadow duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600"
              >
                <div className="flex items-center gap-4">
                  <div className="flex-shrink-0 text-[#2f7a38] text-2xl">
                    {card.icon}
                  </div>
                  <div className="min-w-0 text-gray-700">
                    <h2 className="font-semibold text-base text-gray-900">
                      {card.title}
                    </h2>
                    <p className="text-sm font-medium text-gray-800 break-all">
                      {card.line1}
                    </p>
                    {card.line2 && (
                      <span className="text-xs text-gray-500">
                        {card.line2}
                      </span>
                    )}
                  </div>
                </div>
              </a>
            ))}
          </aside>
        </div>
      </div>
    </main>
  );
};

export default Support;
