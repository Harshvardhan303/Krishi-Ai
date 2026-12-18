import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useLanguage } from "./context/LanguageContext";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

function Priceupdate() {
  const { t } = useLanguage();
  const [prices, setPrices] = useState([]);
  const [filter, setFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [unconfigured, setUnconfigured] = useState(false);

  const fetchMandiPrices = useCallback(async () => {
    setLoading(true);
    setError(null);
    setUnconfigured(false);

    try {
      const response = await fetch(`${API_BASE_URL}/api/prices?limit=32`);
      const data = await response.json().catch(() => ({}));
      if (response.status === 503 && data.configured === false) {
        setUnconfigured(true);
        setPrices([]);
        return;
      }
      if (!response.ok) {
        throw new Error(
          data.error || `Failed to load mandi prices (HTTP ${response.status}).`
        );
      }
      setPrices(Array.isArray(data.records) ? data.records : []);
    } catch (err) {
      setError(err.message || t("prices", "fetchError"));
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    fetchMandiPrices();
  }, [fetchMandiPrices]);

  const filteredPrices = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return prices;
    return prices.filter((item) =>
      [item.state, item.district, item.market, item.commodity, item.variety]
        .filter(Boolean)
        .some((val) => String(val).toLowerCase().includes(q))
    );
  }, [prices, filter]);

  return (
    <main id="main-content" className="flex-1 p-4 sm:p-6 bg-gray-50">
      <div className="max-w-7xl mx-auto space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
            {t("prices", "title")}
          </h1>
          <div className="flex items-center gap-2">
            {prices.length > 0 && (
              <>
                <label htmlFor="mandi-filter" className="sr-only">
                  {t("prices", "filterPlaceholder")}
                </label>
                <input
                  id="mandi-filter"
                  type="search"
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  placeholder={t("prices", "filterPlaceholder")}
                  className="w-full sm:w-64 px-3 py-2 text-base sm:text-sm bg-white border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-green-600"
                />
              </>
            )}
            {!loading && (
              <button
                type="button"
                onClick={fetchMandiPrices}
                className="px-4 py-2 text-sm bg-green-700 text-white font-medium rounded-lg hover:bg-green-800 transition flex-shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700"
              >
                {t("prices", "refresh")}
              </button>
            )}
          </div>
        </div>

        {loading ? (
          <div
            role="status"
            aria-live="polite"
            className="bg-white border border-gray-200 rounded-xl p-8 text-center text-gray-700 animate-pulse"
          >
            {t("prices", "loading")}
          </div>
        ) : unconfigured ? (
          <section
            aria-labelledby="mandi-fallback-heading"
            className="bg-white border border-green-200 rounded-2xl p-6 sm:p-8 text-center shadow-sm max-w-2xl mx-auto space-y-4"
          >
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-green-100 text-green-800 text-2xl" aria-hidden="true">
              🌾
            </div>
            <h2
              id="mandi-fallback-heading"
              className="text-xl sm:text-2xl font-bold text-gray-900"
            >
              {t("prices", "fallbackTitle")}
            </h2>
            <p className="text-sm sm:text-base text-gray-600">
              {t("prices", "fallbackDesc")}
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <a
                href="https://enam.gov.in/web/dashboard/trade-data"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto px-5 py-2.5 bg-[#2f7a38] text-white text-sm font-semibold rounded-xl hover:bg-green-800 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700"
              >
                {t("prices", "enamBtn")}
              </a>
              <a
                href="https://agmarknet.gov.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto px-5 py-2.5 bg-green-50 text-green-900 border border-green-300 text-sm font-semibold rounded-xl hover:bg-green-100 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700"
              >
                {t("prices", "agmarknetBtn")}
              </a>
            </div>
            <div className="pt-2">
              <button
                type="button"
                onClick={fetchMandiPrices}
                className="text-xs text-gray-600 hover:text-green-800 underline underline-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700 rounded"
              >
                {t("prices", "checkAgain")}
              </button>
            </div>
          </section>
        ) : error ? (
          <div
            role="alert"
            className="bg-red-50 border border-red-200 rounded-xl p-6 text-center space-y-3"
          >
            <p className="text-red-700 font-medium">{error}</p>
            <button
              type="button"
              onClick={fetchMandiPrices}
              className="px-4 py-2 text-sm bg-red-600 text-white font-medium rounded-lg hover:bg-red-700 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-700"
            >
              {t("prices", "retry")}
            </button>
          </div>
        ) : filteredPrices.length === 0 ? (
          <div
            role="status"
            className="bg-white border border-gray-200 rounded-xl p-8 text-center text-gray-600"
          >
            {prices.length === 0
              ? t("prices", "empty")
              : t("prices", "noMatch")}
          </div>
        ) : (
          <>
            {/* Mobile Card Layout */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:hidden">
              {filteredPrices.map((item, index) => (
                <article
                  key={`${item.market || "m"}-${item.commodity || "c"}-${index}`}
                  className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="text-base font-semibold text-gray-900">
                      {item.commodity || "—"}
                    </h2>
                    <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-green-100 text-green-800">
                      ₹{item.modal_price ?? "—"}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600">
                    {item.market || "—"}, {item.district || "—"},{" "}
                    {item.state || "—"}
                  </p>
                  <p className="text-xs text-gray-500">
                    {t("prices", "varietyLabel")}: {item.variety || "—"} · {t("prices", "gradeLabel")}: {item.grade || "—"}
                  </p>
                  <div className="grid grid-cols-3 gap-2 pt-2 border-t border-gray-100 text-center text-xs">
                    <div>
                      <span className="block text-gray-500">{t("prices", "minLabel")}</span>
                      <span className="font-semibold text-gray-900">
                        ₹{item.min_price ?? "—"}
                      </span>
                    </div>
                    <div>
                      <span className="block text-gray-500">{t("prices", "maxLabel")}</span>
                      <span className="font-semibold text-gray-900">
                        ₹{item.max_price ?? "—"}
                      </span>
                    </div>
                    <div>
                      <span className="block text-gray-500">{t("prices", "modalLabel")}</span>
                      <span className="font-semibold text-green-700">
                        ₹{item.modal_price ?? "—"}
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {/* Desktop Table Layout */}
            <div className="hidden md:block overflow-x-auto bg-white border border-gray-200 rounded-xl shadow-sm">
              <table className="min-w-full text-sm">
                <thead className="bg-green-100 text-gray-900">
                  <tr>
                    <th scope="col" className="py-3 px-3 border-b text-left">{t("prices", "colState")}</th>
                    <th scope="col" className="py-3 px-3 border-b text-left">{t("prices", "colDistrict")}</th>
                    <th scope="col" className="py-3 px-3 border-b text-left">{t("prices", "colMarket")}</th>
                    <th scope="col" className="py-3 px-3 border-b text-left">{t("prices", "colCommodity")}</th>
                    <th scope="col" className="py-3 px-3 border-b text-left">{t("prices", "colVariety")}</th>
                    <th scope="col" className="py-3 px-3 border-b text-left">{t("prices", "colGrade")}</th>
                    <th scope="col" className="py-3 px-3 border-b text-right">{t("prices", "colMin")}</th>
                    <th scope="col" className="py-3 px-3 border-b text-right">{t("prices", "colMax")}</th>
                    <th scope="col" className="py-3 px-3 border-b text-right">{t("prices", "colModal")}</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredPrices.map((item, index) => (
                    <tr
                      key={`${item.market || "m"}-${item.commodity || "c"}-${index}`}
                      className="hover:bg-green-50/60"
                    >
                      <td className="py-2.5 px-3 border-b text-gray-800">{item.state || "—"}</td>
                      <td className="py-2.5 px-3 border-b text-gray-800">{item.district || "—"}</td>
                      <td className="py-2.5 px-3 border-b text-gray-800">{item.market || "—"}</td>
                      <td className="py-2.5 px-3 border-b font-medium text-gray-900">{item.commodity || "—"}</td>
                      <td className="py-2.5 px-3 border-b text-gray-700">{item.variety || "—"}</td>
                      <td className="py-2.5 px-3 border-b text-gray-700">{item.grade || "—"}</td>
                      <td className="py-2.5 px-3 border-b text-right text-gray-800">{item.min_price ?? "—"}</td>
                      <td className="py-2.5 px-3 border-b text-right text-gray-800">{item.max_price ?? "—"}</td>
                      <td className="py-2.5 px-3 border-b text-right font-semibold text-green-800">{item.modal_price ?? "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </main>
  );
}

export default Priceupdate;
