import React, { useEffect, useState, useCallback } from "react";
import "./App.css";

const AGRI_KEYWORDS = [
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

const News = () => {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const apiKey = import.meta.env.VITE_NEWS_API_KEY;

  const fetchNews = useCallback(async () => {
    if (!apiKey) {
      setError("News API key is not configured (VITE_NEWS_API_KEY).");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const url = `https://newsdata.io/api/1/news?apikey=${apiKey}&country=in&q=agriculture`;
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Failed to fetch news (HTTP ${response.status}).`);
      }
      const data = await response.json();

      if (Array.isArray(data.results)) {
        const filtered = data.results.filter((item) => {
          const text = `${item.title || ""} ${item.description || ""}`.toLowerCase();
          return AGRI_KEYWORDS.some((word) => text.includes(word.toLowerCase()));
        });
        setNews(filtered);
      } else {
        setNews([]);
      }
    } catch (err) {
      console.error(err);
      setError("⚠ Error fetching news. Please try again later.");
    } finally {
      setLoading(false);
    }
  }, [apiKey]);

  useEffect(() => {
    fetchNews();
  }, [fetchNews]);

  return (
    <main className="flex-1 bg-green-50 p-6">
      <h1 className="text-3xl text-green-800 text-center font-bold mb-6">
        🌾 Agriculture & Kisan News (India)
      </h1>

      {loading && (
        <div className="max-w-xl mx-auto bg-white border border-green-200 rounded-xl p-8 text-center text-green-700 animate-pulse">
          Loading latest agriculture news...
        </div>
      )}

      {!loading && error && (
        <div className="max-w-xl mx-auto bg-red-50 border border-red-200 rounded-xl p-6 text-center space-y-3">
          <p className="text-red-700 font-medium">{error}</p>
          <button
            type="button"
            onClick={fetchNews}
            className="px-4 py-2 text-sm bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
          >
            Retry
          </button>
        </div>
      )}

      {!loading && !error && news.length === 0 && (
        <div className="max-w-xl mx-auto bg-white border border-green-200 rounded-xl p-8 text-center text-gray-600">
          🌾 No agriculture news articles found right now. Please check back later.
        </div>
      )}

      {!loading && !error && news.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {news.map((item, index) => (
            <div
              key={item.article_id || index}
              className="bg-white border border-green-200 rounded-lg shadow hover:shadow-md transition p-4 flex flex-col"
            >
              {item.image_url && (
                <img
                  src={item.image_url}
                  alt={item.title || "News"}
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
      )}
    </main>
  );
};

export default News;
