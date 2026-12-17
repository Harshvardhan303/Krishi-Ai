import React, { useState } from "react";
import Feedback from "./components/feedback";
import { FaPhoneAlt, FaEnvelope } from "react-icons/fa";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

const Support = () => {
  const defaultPhone = "9924681662";
  const defaultEmail = "anuragkumarprajapati09@gmail.com";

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
    setSubmitting(true);
    setSupportStatus({ type: "", text: "Sending support request..." });

    try {
      const res = await fetch(`${API_BASE_URL}/api/support`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (res.ok) {
        setSupportStatus({
          type: "success",
          text: "✅ Support request submitted! Our team will reach out soon.",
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
          text: `❌ ${data.error || "Could not submit support request."}`,
        });
      }
    } catch {
      setSupportStatus({
        type: "error",
        text: "❌ Network error. Please check your connection and try again.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  // ✅ Dynamic Info Cards (with interactive actions)
  const infoCardsData = [
    {
      icon: <FaPhoneAlt />,
      title: "Phone Support",
      line1: `+91 ${defaultPhone}`,
      line2: "Toll-free for farmers",
      action: `tel:${defaultPhone}`,
    },
    {
      icon: <FaEnvelope />,
      title: "Email Support",
      line1: defaultEmail,
      action: `mailto:${defaultEmail}`,
    },
  ];

  return (
      <div className="flex-1 bg-[#f8f7f2] flex items-center justify-center p-4 sm:p-6 lg:p-8 font-sans">
        <main className="container mx-auto grid grid-cols-1 lg:grid-cols-5 gap-8 w-full max-w-6xl">
          {/* Left Form */}
          <div className="lg:col-span-3 space-y-8">
            <div className="bg-white p-8 rounded-xl border border-gray-200">
              <h2 className="text-3xl font-semibold text-gray-800 mb-2">
                Contact Support
              </h2>
              <p className="text-sm text-gray-600 mb-6">
                Need help with crops, weather alerts, or your account? Send us a
                support request.
              </p>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Enter your name"
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Email Address
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="Enter your email"
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Phone Number (optional)
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="+91 98765 43210"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    How can we help?
                  </label>
                  <textarea
                    name="message"
                    rows={4}
                    value={formData.message}
                    onChange={handleChange}
                    placeholder="Describe your issue or question..."
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2.5 bg-[#3A8C54] text-white font-medium rounded-lg hover:bg-green-700 disabled:opacity-60 transition-colors"
                >
                  {submitting ? "Sending..." : "Send Support Request"}
                </button>
                {supportStatus.text && (
                  <p
                    className={`text-sm mt-2 ${
                      supportStatus.type === "error"
                        ? "text-red-600"
                        : "text-green-700"
                    }`}
                  >
                    {supportStatus.text}
                  </p>
                )}
              </form>
            </div>

            <div className="bg-white p-8 rounded-xl border border-gray-200">
              <h2 className="text-2xl font-semibold text-gray-800 mb-4">
                Share Feedback
              </h2>
              <Feedback />
            </div>
          </div>

          {/* Right Contact Info Cards */}
          <div className="lg:col-span-2 space-y-5">
            {infoCardsData.map((card, index) => {
              const CardContent = (
                <div className="bg-white p-6 rounded-xl border border-gray-200 flex items-center hover:shadow-md transition-shadow duration-300">
                  <div className="text-[#3A8C54] text-2xl mr-5">
                    {card.icon}
                  </div>
                  <div className="text-gray-700">
                    <h3 className="font-semibold text-base text-gray-800">
                      {card.title}
                    </h3>
                    <p className="text-sm">{card.line1}</p>
                    {card.line2 && (
                      <span className="text-xs text-gray-500">
                        {card.line2}
                      </span>
                    )}
                    {card.hasButton && (
                      <button className="mt-2 px-4 py-1.5 text-sm border border-gray-300 rounded-md hover:bg-gray-100 transition-colors">
                        {card.buttonText}
                      </button>
                    )}
                  </div>
                </div>
              );

              // If card has an action (phone/email), wrap in <a>
              return card.action ? (
                <a
                  key={index}
                  href={card.action}
                  className="block hover:no-underline"
                >
                  {CardContent}
                </a>
              ) : (
                <div key={index}>{CardContent}</div>
              );
            })}
          </div>
        </main>
      </div>
  );
};

export default Support;
