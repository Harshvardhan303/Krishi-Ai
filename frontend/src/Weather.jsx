import React, { useState, useEffect, useCallback } from "react";
import { WiHumidity, WiStrongWind, WiRaindrop } from "react-icons/wi";
import { FiAlertTriangle, FiSearch, FiMapPin } from "react-icons/fi";
import { motion } from "framer-motion";
import { useLanguage } from "./context/LanguageContext";
import "./App.css";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

function normalizeIconUrl(iconUrl) {
  if (!iconUrl || typeof iconUrl !== "string") return "";
  return iconUrl.startsWith("//") ? `https:${iconUrl}` : iconUrl;
}

function Weather() {
  const { t, langCode } = useLanguage();
  const [weatherData, setWeatherData] = useState(null);
  const [location, setLocation] = useState("Bengaluru");
  const [searchTerm, setSearchTerm] = useState("Bengaluru");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchWeatherData = useCallback(async () => {
    if (!location.trim()) {
      setError(t("weather", "emptyLocation"));
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    setWeatherData(null);

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/weather?location=${encodeURIComponent(location.trim())}&days=7&lang=${encodeURIComponent(langCode)}`
      );
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.error || t("weather", "fetchError"));
      }
      setWeatherData(data);
    } catch (err) {
      setError(err.message || t("weather", "fetchError"));
    } finally {
      setLoading(false);
    }
  }, [location, langCode, t]);

  useEffect(() => {
    fetchWeatherData();
  }, [fetchWeatherData]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (!searchTerm.trim()) return;
    setLocation(searchTerm.trim());
  };

  const getShortDayName = (dateString) => {
    if (!dateString) return "";
    const date = new Date(`${dateString}T00:00:00`);
    if (Number.isNaN(date.getTime())) return dateString;
    try {
      return date.toLocaleDateString(langCode === "en" ? "en-US" : `${langCode}-IN`, {
        weekday: "short",
      });
    } catch {
      return date.toLocaleDateString("en-US", { weekday: "short" });
    }
  };

  const forecastDays = weatherData?.forecast?.forecastday ?? [];
  const alerts = weatherData?.alerts?.alert ?? [];
  const rainChance =
    forecastDays[0]?.day?.daily_chance_of_rain ?? 0;
  const currentIcon = normalizeIconUrl(weatherData?.current?.condition?.icon);

  return (
    <main
      id="main-content"
      className="flex-1 bg-gradient-to-b from-green-100 via-white to-green-50 p-4 sm:p-6"
    >
      <div className="max-w-6xl mx-auto space-y-6 sm:space-y-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
          {t("weather", "title")}
        </h1>

        {/* Search Bar */}
        <motion.form
          onSubmit={handleSearch}
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 bg-white rounded-2xl shadow-md p-3 border border-gray-100 hover:shadow-lg transition"
        >
          <div className="flex items-center gap-3 flex-1">
            <FiSearch className="text-gray-500 text-xl flex-shrink-0" aria-hidden="true" />
            <label htmlFor="weather-location-search" className="sr-only">
              {t("weather", "searchPlaceholder")}
            </label>
            <input
              id="weather-location-search"
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={t("weather", "searchPlaceholder")}
              maxLength={100}
              className="flex-1 bg-transparent outline-none text-base sm:text-sm text-gray-800 placeholder-gray-500 w-full py-1"
            />
          </div>
          <button
            type="submit"
            className="w-full sm:w-auto px-5 py-2.5 bg-green-700 text-white font-medium rounded-xl hover:bg-green-800 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700"
          >
            {t("weather", "searchBtn")}
          </button>
        </motion.form>

        {/* Loading, Error & Empty States */}
        {loading && (
          <motion.div
            role="status"
            aria-live="polite"
            className="bg-white rounded-2xl p-8 text-center text-gray-700 shadow-sm border border-gray-100 animate-pulse"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            {t("weather", "loading")}
          </motion.div>
        )}

        {!loading && error && (
          <div
            role="alert"
            className="bg-red-50 border border-red-200 rounded-2xl p-6 text-center space-y-3"
          >
            <p className="text-red-700 font-medium">{error}</p>
            <button
              type="button"
              onClick={fetchWeatherData}
              className="px-4 py-2 bg-red-600 text-white text-sm font-medium rounded-xl hover:bg-red-700 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-700"
            >
              {t("weather", "retry")}
            </button>
          </div>
        )}

        {!loading && !error && !weatherData && (
          <div
            role="status"
            className="bg-white border border-gray-200 rounded-2xl p-8 text-center text-gray-600"
          >
            {t("weather", "empty")}
          </div>
        )}

        {weatherData && weatherData.current && weatherData.location && (
          <motion.div
            className="grid grid-cols-1 md:grid-cols-2 gap-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
          >
            {/* Current Weather */}
            <motion.div
              className={`bg-white p-4 sm:p-6 rounded-2xl shadow-lg border border-gray-100 hover:shadow-xl transition ${
                alerts.length === 0 ? "md:col-span-2" : ""
              }`}
              whileHover={{ scale: 1.01 }}
            >
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold text-gray-800">
                    {t("weather", "currentWeather")}
                  </h2>
                  <p className="text-sm text-gray-600 flex items-center gap-1 mt-0.5">
                    <FiMapPin aria-hidden="true" />
                    <span>
                      {weatherData.location.name}, {weatherData.location.country}
                    </span>
                  </p>
                </div>
                {currentIcon && (
                  <motion.img
                    src={currentIcon}
                    alt={weatherData.current.condition?.text || "Current weather"}
                    className="w-14 h-14"
                    animate={{ y: [0, -5, 0] }}
                    transition={{ repeat: Infinity, duration: 3 }}
                  />
                )}
              </div>

              <div className="mt-4 flex items-center justify-between flex-wrap gap-4">
                <div>
                  <p className="text-5xl sm:text-6xl font-bold text-gray-900">
                    {Math.round(weatherData.current.temp_c ?? 0)}°C
                  </p>
                  <p className="text-gray-600 text-lg mt-1">
                    {weatherData.current.condition?.text || "—"}
                  </p>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3 text-center">
                <div className="p-3 rounded-lg bg-green-50">
                  <WiHumidity className="mx-auto text-3xl text-green-700" aria-hidden="true" />
                  <p className="text-sm text-gray-600">{t("weather", "humidity")}</p>
                  <p className="font-semibold text-gray-900">
                    {weatherData.current.humidity ?? 0}%
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-green-50">
                  <WiStrongWind className="mx-auto text-3xl text-green-700" aria-hidden="true" />
                  <p className="text-sm text-gray-600">{t("weather", "wind")}</p>
                  <p className="font-semibold text-gray-900">
                    {weatherData.current.wind_kph ?? 0} km/h
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-green-50">
                  <WiRaindrop className="mx-auto text-3xl text-green-700" aria-hidden="true" />
                  <p className="text-sm text-gray-600">{t("weather", "rainChance")}</p>
                  <p className="font-semibold text-gray-900">{rainChance}%</p>
                </div>
              </div>
            </motion.div>

            {/* Alerts Section */}
            {alerts.length > 0 && (
              <motion.div
                className="bg-white p-4 sm:p-6 rounded-2xl shadow-lg border border-gray-100 hover:shadow-xl transition"
                whileHover={{ scale: 1.01 }}
              >
                <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                  <FiAlertTriangle className="text-amber-600" aria-hidden="true" />
                  {t("weather", "activeAlerts")}
                </h2>
                <div className="mt-4 space-y-3">
                  {alerts.map((alert, index) => {
                    const eventText = alert.event || "Weather Alert";
                    const isRain = eventText.toLowerCase().includes("rain");
                    return (
                      <div
                        key={`${eventText}-${index}`}
                        className={`p-4 rounded-xl border text-sm ${
                          isRain
                            ? "bg-green-50 border-green-200"
                            : "bg-red-50 border-red-200"
                        }`}
                      >
                        <div className="flex items-center gap-2 flex-wrap">
                          <span
                            className={`px-2 py-1 text-xs font-semibold rounded-full ${
                              isRain
                                ? "bg-green-100 text-green-800"
                                : "bg-red-100 text-red-800"
                            }`}
                          >
                            {eventText}
                          </span>
                          {alert.headline && (
                            <p className="text-gray-800">{alert.headline}</p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {/* Multi-Day Forecast */}
            {forecastDays.length > 0 && (
              <motion.div
                className="md:col-span-2 bg-white p-4 sm:p-6 rounded-2xl shadow-lg border border-gray-100 hover:shadow-xl transition"
              >
                <h2 className="text-lg font-semibold text-gray-800 mb-4">
                  {forecastDays.length}-{t("weather", "forecastSuffix")}
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-3">
                  {forecastDays.map((day) => {
                    const dayIcon = normalizeIconUrl(day.day?.condition?.icon);
                    return (
                      <div
                        key={day.date_epoch || day.date}
                        className="flex flex-col items-center justify-center p-3 bg-gradient-to-b from-gray-50 to-white rounded-xl border border-gray-100"
                      >
                        <p className="text-sm font-medium text-gray-700">
                          {getShortDayName(day.date)}
                        </p>
                        {dayIcon && (
                          <img
                            src={dayIcon}
                            alt={day.day?.condition?.text || ""}
                            className="w-10 h-10 my-2"
                          />
                        )}
                        <p className="font-semibold text-gray-900">
                          {Math.round(day.day?.maxtemp_c ?? 0)}°C
                        </p>
                        <p className="text-xs text-gray-600">
                          {Math.round(day.day?.mintemp_c ?? 0)}°C {t("weather", "minSuffix")}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </motion.div>
        )}
      </div>
    </main>
  );
}

export default Weather;
