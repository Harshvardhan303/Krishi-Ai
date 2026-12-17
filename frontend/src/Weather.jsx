import React, { useState, useEffect } from "react";
import ReactDOM from "react-dom/client";
import { Routes, Route, Link } from "react-router-dom";
import { IoHomeSharp } from "react-icons/io5";
import { TiMessages } from "react-icons/ti";
import { FaRegBell } from "react-icons/fa";
import { IoNewspaperOutline } from "react-icons/io5";
import { FaHeadphones } from "react-icons/fa6";
import { WiHumidity } from "react-icons/wi";
import { WiStrongWind } from "react-icons/wi";
import { WiRaindrop } from "react-icons/wi";
import { FiAlertTriangle } from "react-icons/fi";
import { FiSearch } from "react-icons/fi";
import { FiMapPin } from "react-icons/fi";
import { IoArrowBackCircleOutline } from "react-icons/io5";
import "./App.css";
import logo2 from "/logo2.jpg";
import { motion } from "framer-motion";

const API_KEY = import.meta.env.VITE_WEATHER_API_KEY;
const BASE_URL = "https://api.weatherapi.com/v1/forecast.json";

function Weather() {
  const [weatherData, setWeatherData] = useState(null);
  const [location, setLocation] = useState("Bengaluru");
  const [searchTerm, setSearchTerm] = useState("Bengaluru");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchWeatherData = async () => {
      setLoading(true);
      setError(null);
      setWeatherData(null);

      try {
        const response = await fetch(
          `${BASE_URL}?key=${API_KEY}&q=${location}&days=7&aqi=no&alerts=yes`
        );
        if (!response.ok) throw new Error("Location not found. Try again!");
        const data = await response.json();
        setWeatherData(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchWeatherData();
  }, [location]);

  const handleSearch = (e) => {
    e.preventDefault();
    setLocation(searchTerm);
  };

  const getShortDayName = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", { weekday: "short" });
  };

  return (
    <div className="relative flex min-h-screen w-full flex-col">
      <header className="sticky top-0 z-15 flex items-center justify-between whitespace-nowrap border-b border-[#42cf17]/20 bg-[#f6f8f6]/95 px-10 py-4">
        {/* Logo */}
        <div>
          <img
            src={logo2}
            alt="logo"
            className="w-[6rem] h-auto flex items-center gap-3 text-zinc-900 dark:text-white"
          />
        </div>

        {/* Nav bar section */}
        <nav className="hidden md:flex items-center gap-8">
          <Link
            to="/"
            className="flex items-center gap-2 text-[1.2rem] font-sans font-medium text-white bg-[#42cf17] px-3 py-1.5 rounded-xl hover:bg-sky-500 transition-colors"
          >
            <IoHomeSharp className="text-[1.5rem]" />
            <span>HOME</span>
          </Link>
          {/* query */}
          <Link
            to="/query"
            className="flex items-center gap-2 text-[1.2rem] font-sans font-medium text-white bg-[#42cf17] px-3 py-1.5 rounded-xl hover:bg-sky-500 transition-colors"
          >
            <TiMessages className="text-[1.5rem]" />
            <span>QUERY</span>
          </Link>
          {/* ALERTS */}
          <Link
            to="/alerts"
            className="flex items-center gap-2 text-[1.2rem] font-sans font-medium text-white bg-[#42cf17] px-3 py-1.5 rounded-xl hover:bg-sky-500 transition-colors"
          >
            <FaRegBell className="text-[1.5rem]" />
            <span>ALERTS</span>
          </Link>
          {/* NEWS */}
          <Link
            to="/"
            className="flex items-center gap-2 text-[1.2rem] font-sans font-medium text-white bg-[#42cf17] px-3 py-1.5 rounded-xl hover:bg-sky-500 transition-colors"
          >
            <IoNewspaperOutline className="text-[1.5rem]" />
            <span>NEWS</span>
          </Link>
          {/* SUPPORT */}
          <Link
            to="/support"
            className="flex items-center gap-2 text-[1.2rem] font-sans font-medium text-white bg-[#42cf17] px-3 py-1.5 rounded-xl hover:bg-sky-500 transition-colors"
          >
            <FaHeadphones className="text-[1.5rem]" />
            <span>SUPPORT</span>
          </Link>
        </nav>

        {/* Right side actions */}
        <div className="flex items-center gap-4">
          <Link
            to="/"
            className="flex items-center gap-2 text-[1.2rem] font-sans font-medium text-white bg-[#42cf17] px-3 py-1.5 rounded-xl hover:bg-sky-500 transition-colors"
          >
            <IoArrowBackCircleOutline className="text-[1.5rem]" />
          </Link>
        </div>
      </header>

      <main className="min-h-screen bg-gradient-to-b from-green-100 via-white to-green-50 p-4 sm:p-6">
        <div className="max-w-6xl mx-auto space-y-6 sm:space-y-8">
          {/* Search Bar */}
          <motion.form
            onSubmit={handleSearch}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="flex flex-col sm:flex-row items-center gap-3 bg-white rounded-2xl shadow-md p-3 border border-gray-100 hover:shadow-lg transition"
          >
            <FiSearch className="text-gray-500 text-xl" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search for a city..."
              className="flex-1 bg-transparent outline-none text-gray-700 w-full"
            />
            <button
              type="submit"
              className="w-full sm:w-auto px-5 py-2 bg-green-600 text-white font-medium rounded-xl hover:bg-green-700 transition"
            >
              Search
            </button>
          </motion.form>

          {/* Loading & Error */}
          {loading && (
            <motion.p
              className="text-center text-gray-500 animate-pulse"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              🌦️ Fetching weather details...
            </motion.p>
          )}
          {error && <p className="text-center text-red-500">{error}</p>}

          {weatherData && (
            <motion.div
              className="grid grid-cols-1 md:grid-cols-2 gap-6"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8 }}
            >
              {/* Current Weather */}
              <motion.div
                className="bg-white p-4 sm:p-6 rounded-2xl shadow-lg border border-gray-100 hover:shadow-xl transition transform hover:-translate-y-1"
                whileHover={{ scale: 1.02 }}
              >
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-semibold text-gray-800">
                      Current Weather
                    </h2>
                    <p className="text-sm text-gray-500 flex items-center gap-1">
                      <FiMapPin /> {weatherData.location.name},{" "}
                      {weatherData.location.country}
                    </p>
                  </div>
                  <motion.img
                    src={weatherData.current.condition.icon}
                    alt="weather"
                    className="w-14 h-14"
                    animate={{ y: [0, -5, 0] }}
                    transition={{ repeat: Infinity, duration: 3 }}
                  />
                </div>

                <div className="mt-4 flex items-center justify-between flex-wrap gap-4">
                  <div>
                    <h1 className="text-5xl sm:text-6xl font-bold text-gray-800">
                      {Math.round(weatherData.current.temp_c)}°C
                    </h1>
                    <p className="text-gray-500 text-lg">
                      {weatherData.current.condition.text}
                    </p>
                  </div>
                </div>

                <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3 text-center">
                  <div className="p-3 rounded-lg bg-green-50 hover:bg-green-100 transition">
                    <WiHumidity className="mx-auto text-3xl text-green-600" />
                    <p className="text-sm text-gray-500">Humidity</p>
                    <p className="font-semibold text-gray-800">
                      {weatherData.current.humidity}%
                    </p>
                  </div>
                  <div className="p-3 rounded-lg bg-green-50 hover:bg-green-100 transition">
                    <WiStrongWind className="mx-auto text-3xl text-green-600" />
                    <p className="text-sm text-gray-500">Wind</p>
                    <p className="font-semibold text-gray-800">
                      {weatherData.current.wind_kph} km/h
                    </p>
                  </div>
                  <div className="p-3 rounded-lg bg-green-50 hover:bg-green-100 transition">
                    <WiRaindrop className="mx-auto text-3xl text-green-600" />
                    <p className="text-sm text-gray-500">Rain</p>
                    <p className="font-semibold text-gray-800">
                      {
                        weatherData.forecast.forecastday[0].day
                          .daily_chance_of_rain
                      }
                      %
                    </p>
                  </div>
                </div>
              </motion.div>

              {/* Alerts Section */}
              {weatherData.alerts && weatherData.alerts.alert.length > 0 && (
                <motion.div
                  className="bg-white p-4 sm:p-6 rounded-2xl shadow-lg border border-gray-100 hover:shadow-xl transition transform hover:-translate-y-1"
                  whileHover={{ scale: 1.02 }}
                >
                  <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                    <FiAlertTriangle className="text-yellow-500" /> Active
                    Alerts
                  </h2>
                  <div className="mt-4 space-y-3">
                    {weatherData.alerts.alert.map((alert, index) => (
                      <motion.div
                        key={index}
                        className={`p-4 rounded-xl border text-sm ${
                          alert.event.toLowerCase().includes("rain")
                            ? "bg-green-50 border-green-200"
                            : "bg-red-50 border-red-200"
                        }`}
                        whileHover={{ scale: 1.01 }}
                      >
                        <div className="flex items-center gap-2 flex-wrap">
                          <span
                            className={`px-2 py-1 text-xs font-semibold rounded-full ${
                              alert.event.toLowerCase().includes("rain")
                                ? "bg-green-100 text-green-800"
                                : "bg-red-100 text-red-800"
                            }`}
                          >
                            {alert.event}
                          </span>
                          <p className="text-gray-700">{alert.headline}</p>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* 7-Day Forecast */}
              <motion.div
                className="md:col-span-2 bg-white p-4 sm:p-6 rounded-2xl shadow-lg border border-gray-100 hover:shadow-xl transition"
                whileHover={{ scale: 1.01 }}
              >
                <h2 className="text-lg font-semibold text-gray-800 mb-4">
                  3-Day Forecast
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-3">
                  {weatherData.forecast.forecastday.map((day) => (
                    <motion.div
                      key={day.date_epoch}
                      className="flex flex-col items-center justify-center p-3 bg-gradient-to-b from-gray-50 to-white rounded-xl hover:shadow-sm hover:scale-105 transition-transform"
                      whileHover={{ y: -5 }}
                    >
                      <p className="text-sm font-medium text-gray-600">
                        {getShortDayName(day.date)}
                      </p>
                      <img
                        src={day.day.condition.icon}
                        alt=""
                        className="w-10 h-10 my-2"
                      />
                      <p className="font-semibold text-gray-800">
                        {Math.round(day.day.maxtemp_c)}°C
                      </p>
                      <p className="text-xs text-gray-500">
                        {Math.round(day.day.mintemp_c)}°C min
                      </p>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            </motion.div>
          )}
        </div>
      </main>
    </div>
  );
}

export default Weather;
