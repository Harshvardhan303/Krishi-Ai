import React, { useEffect, useState, useCallback } from "react";
import { useLanguage } from "./context/LanguageContext";
import "./App.css";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

const AGRI_KEYWORDS = [
  "agriculture",
  "farming",
  "farmer",
  "farmers",
  "kisan",
  "kheti",
  "mandi",
  "msp",
  "monsoon",
  "crops",
  "crop",
  "pesticide",
  "fertilizer",
  "tractor",
  "harvest",
  "krishi",
  "कृषि",
  "किसान",
  "फसल",
  "खेती",
  "मंडी",
  "सिंचाई",
  "खाद",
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

function isSafeHttpUrl(url) {
  if (!url || typeof url !== "string") return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

const News = () => {
  const { t } = useLanguage();
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchNews = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/news?country=in&q=agriculture`
      );
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(
          data.error || `Failed to fetch news (HTTP ${response.status}).`
        );
      }

      if (Array.isArray(data.results)) {
        const filtered = data.results.filter((item) => {
          const text = `${item.title || ""} ${item.description || ""}`.toLowerCase();
          return AGRI_KEYWORDS.some((word) => text.includes(word.toLowerCase()));
        });
        // Backend already queries agriculture news; fall back to full API results if keyword check matches 0
        setNews(filtered.length > 0 ? filtered : data.results);
      } else {
        setNews([]);
      }
    } catch (err) {
      setError(err.message || `⚠ ${t("news", "fetchError")}`);
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    fetchNews();
  }, [fetchNews]);

  return (
    <main id="main-content" className="flex-1 bg-green-50 p-4 sm:p-6">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-2xl sm:text-3xl text-green-900 text-center font-bold mb-6">
          {t("news", "title")}
        </h1>

        {loading && (
          <div
            role="status"
            aria-live="polite"
            className="max-w-xl mx-auto bg-white border border-green-200 rounded-xl p-8 text-center text-green-800 animate-pulse"
          >
            {t("news", "loading")}
          </div>
        )}

        {!loading && error && (
          <div
            role="alert"
            className="max-w-xl mx-auto bg-red-50 border border-red-200 rounded-xl p-6 text-center space-y-3"
          >
            <p className="text-red-700 font-medium">{error}</p>
            <button
              type="button"
              onClick={fetchNews}
              className="px-4 py-2 text-sm bg-red-600 text-white font-medium rounded-lg hover:bg-red-700 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-700"
            >
              {t("news", "retry")}
            </button>
          </div>
        )}

        {!loading && !error && news.length === 0 && (
          <div
            role="status"
            className="max-w-xl mx-auto bg-white border border-green-200 rounded-xl p-8 text-center text-gray-700"
          >
            {t("news", "empty")}
          </div>
        )}

        {!loading && !error && news.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {news.map((item, index) => (
              <article
                key={item.article_id || `${item.title || "news"}-${index}`}
                className="bg-white border border-green-200 rounded-xl shadow-sm hover:shadow-md transition p-4 flex flex-col"
              >
                {isSafeHttpUrl(item.image_url) && (
                  <img
                    src={item.image_url}
                    alt={item.title || "Agriculture news"}
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                    className="w-full h-40 object-cover rounded-lg mb-3"
                  />
                )}
                <h2 className="text-green-900 font-semibold text-lg mb-2">
                  {item.title || t("news", "noTitle")}
                </h2>
                <p className="text-gray-700 text-sm flex-1">
                  {item.description
                    ? item.description.length > 140
                      ? `${item.description.slice(0, 140)}...`
                      : item.description
                    : t("news", "noDesc")}
                </p>
                {isSafeHttpUrl(item.link) && (
                  <a
                    href={item.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-block text-white bg-green-700 hover:bg-green-800 px-3 py-2 rounded-lg transition text-sm font-medium text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700"
                  >
                    {t("news", "readMore")}
                  </a>
                )}
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
};

export default News;
