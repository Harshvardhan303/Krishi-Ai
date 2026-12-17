import React from "react";
import ReactDOM from "react-dom/client";
import { Routes, Route, Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { IoHomeSharp } from "react-icons/io5";
import { TiMessages } from "react-icons/ti";
import { FaRegBell } from "react-icons/fa";
import { IoNewspaperOutline } from "react-icons/io5";
import { FaHeadphones } from "react-icons/fa6";
import { IoArrowBackCircleOutline } from "react-icons/io5";
import "./App.css";
import logo2 from "/logo2.jpg";

const News = () => {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const apiKey = import.meta.env.VITE_NEWS_API_KEY;
  const url = `https://newsdata.io/api/1/news?apikey=${apiKey}&country=in&q=agriculture`;

  useEffect(() => {
    const fetchNews = async () => {
      try {
        const response = await fetch(url);
        const data = await response.json();

        if (data.results) {
          const keywords = [
            "agriculture",
            "farming",
            "crops",
            "pesticide",
            "fertilizer",
            "tractor",
            "harvest",
            "krishi",
            "PM-Kisan",
            "Fasal Bima",
            "organic farming",
            "horticulture",
            "livestock",
            "dairy",
            "irrigation",
            "greenhouse",
            "soil",
            "crop rotation",
            "seed",
            "wheat",
            "rice",
            "maize",
            "millet",
            "pulses",
            "sugarcane",
            "cotton",
            "vegetables",
            "fruits",
            "orchard",
            "vineyard",
            "agri-tech",
            "farm mechanization",
            "drip irrigation",
            "aquaculture",
            "fish farming",
            "poultry",
            "bee-keeping",
            "fertigation",
            "micro-irrigation",
            "hydroponics",
            "silage",
            "green manure",
            "agroforestry",
            "climate-smart agriculture",
            "precision farming",
            "soil health",
            "water conservation",
            "crop insurance",
            "AgriMarket",
            "seedling",
            "plant protection",
            "farm subsidies",
            "agro-inputs",
            "biopesticides",
            "mulching",
            "cover crops",
            "farm loans",
            "farm extension",
            "agriculture policy",
            "organic produce",
          ];

          const filtered = data.results.filter((item) => {
            const text = `${item.title || ""} ${
              item.description || ""
            }`.toLowerCase();
            return keywords.some((word) => text.includes(word.toLowerCase()));
          });

          if (filtered.length > 0) setNews(filtered);
          else
            setError(
              "🌾 No news available right now. Please check back later."
            );
        } else {
          setError("🌾 No news available right now. Please check back later.");
        }
      } catch (err) {
        console.error(err);
        setError("⚠ Error fetching news. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchNews();
  }, [url]);

  if (loading)
    return (
      <h3 className="text-center text-green-700 mt-10">
        Loading latest agriculture news...
      </h3>
    );
  if (error)
    return (
      <div className="flex justify-center items-center h-60 bg-green-50">
        <p className="text-gray-700 text-lg font-semibold">{error}</p>
      </div>
    );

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
            to="/news"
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

      <div className="bg-green-50 min-h-screen p-6">
        <h1 className="text-3xl text-green-800 text-center font-bold mb-6">
          🌾 Agriculture & Kisan News (India)
        </h1>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {news.map((item, index) => (
            <div
              key={index}
              className="bg-white border border-green-200 rounded-lg shadow hover:shadow-md transition p-4 flex flex-col"
            >
              {item.image_url && (
                <img
                  src={item.image_url}
                  alt="News"
                  className="w-full h-40 object-cover rounded-lg mb-3"
                />
              )}
              <h3 className="text-green-800 font-semibold text-lg mb-2">
                {item.title || "No title available"}
              </h3>
              <p className="text-gray-700 text-sm flex-1">
                {item.description
                  ? item.description.slice(0, 120) + "..."
                  : "No description available."}
              </p>
              <a
                href={item.link}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-block text-white bg-green-700 hover:bg-green-800 px-3 py-1.5 rounded transition text-sm text-center"
              >
                Read More
              </a>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default News;
