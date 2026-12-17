import React, { useState, useEffect } from "react";

function Priceupdate() {
  const [prices, setPrices] = useState([]);

  // Fetch data automatically on component mount
  useEffect(() => {
    const fetchMandiPrices = async () => {
      try {
        const apiKey = import.meta.env.VITE_MANDI_API_KEY;
        const apiUrl = `https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070?api-key=${apiKey}&format=json&limit=32`;
        const response = await fetch(apiUrl);
        const data = await response.json();
        setPrices(data.records);
        console.log(data.records);
      } catch (error) {
        console.error("Error fetching mandi prices:", error);
      }
    };

    fetchMandiPrices();
  }, []);

  return (
    <main className="flex-1 p-6">
          <h1 className="text-2xl font-bold mb-6">Mandi Prices</h1>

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
                {prices.length > 0 ? (
                  prices.map((item, index) => (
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
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan="9"
                      className="text-center py-6 text-gray-500 italic"
                    >
                      Loading Mandi Prices...
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </main>
  );
}

export default Priceupdate;
