import React, { useState } from "react";
import { Link } from "react-router-dom";
import { GiWheat } from "react-icons/gi";
import { LuBotMessageSquare } from "react-icons/lu";
import { IoNotifications } from "react-icons/io5";
import { FaNewspaper, FaFile, FaCloud } from "react-icons/fa";
import { HiTrendingUp } from "react-icons/hi";
import TypingText from "./components/typingtext";
import { useLanguage } from "./context/LanguageContext";
import "./App.css";

function App() {
  const [videoMissing, setVideoMissing] = useState(false);
  const { t } = useLanguage();

  const featureCards = [
    {
      to: "/query",
      icon: <LuBotMessageSquare className="text-green-700 w-6 h-6" aria-hidden="true" />,
      title: t("home", "cardQueryTitle"),
      description: t("home", "cardQueryDesc"),
    },
    {
      to: "/alerts",
      icon: <IoNotifications className="text-green-700 w-6 h-6" aria-hidden="true" />,
      title: t("home", "cardAlertsTitle"),
      description: t("home", "cardAlertsDesc"),
    },
    {
      to: "/weather",
      icon: <FaCloud className="text-green-700 w-6 h-6" aria-hidden="true" />,
      title: t("home", "cardWeatherTitle"),
      description: t("home", "cardWeatherDesc"),
    },
    {
      to: "/priceupdate",
      icon: <HiTrendingUp className="text-green-700 w-6 h-6" aria-hidden="true" />,
      title: t("home", "cardPricesTitle"),
      description: t("home", "cardPricesDesc"),
    },
    {
      to: "/schemes",
      icon: <FaFile className="text-green-700 w-6 h-6" aria-hidden="true" />,
      title: t("home", "cardSchemesTitle"),
      description: t("home", "cardSchemesDesc"),
    },
    {
      to: "/news",
      icon: <FaNewspaper className="text-green-700 w-6 h-6" aria-hidden="true" />,
      title: t("home", "cardNewsTitle"),
      description: t("home", "cardNewsDesc"),
    },
  ];

  return (
    <main
      id="main-content"
      className="flex-1 font-[Public Sans] bg-[#f6f8f6] px-4 md:px-10 py-6 sm:py-8"
    >
      <div className="max-w-7xl mx-auto">
        {/* Hero Section */}
        <section
          aria-label="Welcome"
          className="relative mb-10 sm:mb-12 flex flex-col items-center justify-center overflow-hidden rounded-2xl bg-cover bg-center text-center text-white min-h-[340px] sm:min-h-[400px] px-4 py-10 shadow-md"
          style={{
            backgroundImage:
              "linear-gradient(rgba(16, 72, 38, 0.78), rgba(16, 72, 38, 0.82)), url('/grass2.jpg')",
          }}
        >
          <div className="z-10 flex flex-col items-center gap-3 sm:gap-4 max-w-3xl">
            <h1 className="text-2xl sm:text-4xl md:text-5xl font-black tracking-tight">
              {t("home", "heroTitle")}
            </h1>
            <p className="text-lg sm:text-2xl md:text-3xl font-bold tracking-tight text-green-100">
              {t("home", "heroSubtitle")}
            </p>
            <p className="max-w-2xl text-sm sm:text-base md:text-lg text-green-50">
              {t("home", "heroDesc")}
            </p>
            <div className="relative group w-full max-w-md mx-auto mt-3">
              <Link
                to="/query"
                className="flex items-center gap-3 w-full px-4 py-3 bg-gradient-to-r from-green-600 to-green-700 rounded-full shadow-lg hover:shadow-2xl transform transition-all duration-300 hover:scale-[1.02] relative overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <GiWheat
                  className="text-[1.75rem] text-white flex-shrink-0 transition-transform group-hover:translate-x-1 group-hover:rotate-[10deg]"
                  aria-hidden="true"
                />
                <TypingText />
                <span className="absolute top-0 left-0 w-0 h-full bg-white/20 rounded-full transition-all duration-300 group-hover:w-full" />
              </Link>
            </div>
          </div>
        </section>

        {/* Feature Grid */}
        <section aria-labelledby="platform-features-heading" className="mb-12">
          <h2
            id="platform-features-heading"
            className="text-xl sm:text-2xl font-bold text-gray-900 mb-5"
          >
            {t("home", "featuresHeading")}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {featureCards.map((card) => (
              <Link
                key={card.to}
                to={card.to}
                className="flex items-start gap-4 p-5 bg-white border border-gray-200 rounded-xl shadow-sm hover:shadow-md transition-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700"
              >
                <div className="flex-shrink-0 flex items-center justify-center w-12 h-12 bg-green-50 rounded-lg">
                  {card.icon}
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    {card.title}
                  </h3>
                  <p className="text-sm text-gray-600 mt-1">
                    {card.description}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Showcase Section (plays video2.mp4 if present, otherwise displays thumbnail.jpg) */}
        <section className="mt-12 bg-white py-8 sm:py-10 rounded-2xl border border-gray-200 shadow-sm">
          <div className="max-w-4xl mx-auto text-center px-4 sm:px-6">
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-4">
              {t("home", "videoTitle")}
            </h2>
            <p className="text-gray-600 mb-6 max-w-2xl mx-auto text-sm sm:text-base">
              {t("home", "videoDesc")}
            </p>
            <div className="relative rounded-xl overflow-hidden shadow-md border border-gray-200">
              {!videoMissing ? (
                <video
                  className="w-full h-auto rounded-xl"
                  autoPlay
                  loop
                  muted
                  playsInline
                  controls
                  preload="metadata"
                  poster="/thumbnail.jpg"
                  aria-label="KrishiAI farmer showcase video"
                  onError={() => setVideoMissing(true)}
                >
                  <source
                    src="/video2.mp4"
                    type="video/mp4"
                    onError={() => setVideoMissing(true)}
                  />
                  Your browser does not support the video tag.
                </video>
              ) : (
                <img
                  src="/thumbnail.jpg"
                  alt="Indian farmer using KrishiAI smartphone analytics in a green vegetable field"
                  className="w-full h-auto rounded-xl object-cover"
                />
              )}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

export default App;
