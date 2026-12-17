import React, { useState, useEffect, useCallback } from "react";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

function Priceupdate() {
  const [prices, setPrices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchMandiPrices = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_BASE_URL}/api/prices?limit=32`);
      const data = await response.json();
      if (!response.ok) {
        throw new Error(
          data.error || `Failed to load mandi prices (HTTP ${response.status}).`
        );
      }
      setPrices(Array.isArray(data.records) ? data.records : []);
    } catch (err) {
      console.error("Error fetching mandi prices:", err);
      setError(err.message || "Error fetching mandi prices. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMandiPrices();
  }, [fetchMandiPrices]);

  return (
    <main className="flex-1 p-6 bg-gray-50">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-800">Mandi Prices</h1>
          {!loading && (
            <button
              type="button"
              onClick={fetchMandiPrices}
              className="px-4 py-2 text-sm bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
            >
              Refresh
            </button>
          )}
        </div>

        {loading ? (
          <div className="bg-white border border-gray-200 rounded-lg p-8 text-center text-gray-600 animate-pulse">
            Loading Mandi Prices...
          </div>
        ) : error ? (
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center space-y-3">
            <p className="text-red-700 font-medium">{error}</p>
            <button
              type="button"
              onClick={fetchMandiPrices}
              className="px-4 py-2 text-sm bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
            >
              Retry
            </button>
          </div>
        ) : prices.length === 0 ? (
          <div className="bg-white border border-gray-200 rounded-lg p-8 text-center text-gray-600">
            No mandi price records available right now. Please check back later.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full bg-white border border-gray-200 rounded-lg shadow">
              <thead className="bg-green-100">
                <tr>
                  <th className="py-2 px-3 border-b">State</th>
                  <th className="py-2 px-3 border-b">District</th>
                  <th className="py-2 px-3 border-b">Market</th>
                  <th className="py-2 px-3 border-b">Commodity</th>
                  <th className="py-2 px-3 border-b">Variety</th>
                  <th className="py-2 px-3 border-b">Grade</th>
                  <th className="py-2 px-3 border-b">Min Price (₹)</th>
                  <th className="py-2 px-3 border-b">Max Price (₹)</th>
                  <th className="py-2 px-3 border-b">Modal Price (₹)</th>
                </tr>
              </thead>
              <tbody>
                {prices.map((item, index) => (
                  <tr key={index} className="text-center hover:bg-green-50">
                    <td className="py-2 px-3 border-b">{item.state}</td>
                    <td className="py-2 px-3 border-b">{item.district}</td>
                    <td className="py-2 px-3 border-b">{item.market}</td>
                    <td className="py-2 px-3 border-b">{item.commodity}</td>
                    <td className="py-2 px-3 border-b">{item.variety}</td>
                    <td className="py-2 px-3 border-b">{item.grade}</td>
                    <td className="py-2 px-3 border-b">{item.min_price}</td>
                    <td className="py-2 px-3 border-b">{item.max_price}</td>
                    <td className="py-2 px-3 border-b">{item.modal_price}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  );
}

export default Priceupdate;
