import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { IoHomeSharp, IoNewspaperOutline } from "react-icons/io5";
import { TiMessages } from "react-icons/ti";
import { FaRegBell, FaHeadphones } from "react-icons/fa6";
import { IoArrowBackCircleOutline } from "react-icons/io5";
import logo2 from "/logo2.jpg";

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
    <div className="relative flex min-h-screen w-full flex-col">
      <header className="sticky top-0 z-15 flex items-center justify-between whitespace-nowrap border-b border-[#42cf17]/20 bg-[#f6f8f6]/95 px-10 py-4">
        <div>
          <img src={logo2} alt="logo" className="w-[6rem] h-auto" />
        </div>

        <nav className="hidden md:flex items-center gap-8">
          <Link
            to="/"
            className="flex items-center gap-2 text-[1.2rem] font-sans font-medium text-white bg-[#42cf17] px-3 py-1.5 rounded-xl hover:bg-sky-500 transition-colors"
          >
            <IoHomeSharp className="text-[1.5rem]" />
            <span>HOME</span>
          </Link>

          <Link
            to="/query"
            className="flex items-center gap-2 text-[1.2rem] font-sans font-medium text-white bg-[#42cf17] px-3 py-1.5 rounded-xl hover:bg-sky-500 transition-colors"
          >
            <TiMessages className="text-[1.5rem]" />
            <span>QUERY</span>
          </Link>

          <Link
            to="/alerts"
            className="flex items-center gap-2 text-[1.2rem] font-sans font-medium text-white bg-[#42cf17] px-3 py-1.5 rounded-xl hover:bg-sky-500 transition-colors"
          >
            <FaRegBell className="text-[1.5rem]" />
            <span>ALERTS</span>
          </Link>

          <Link
            to="/"
            className="flex items-center gap-2 text-[1.2rem] font-sans font-medium text-white bg-[#42cf17] px-3 py-1.5 rounded-xl hover:bg-sky-500 transition-colors"
          >
            <IoNewspaperOutline className="text-[1.5rem]" />
            <span>NEWS</span>
          </Link>

          <Link
            to="/support"
            className="flex items-center gap-2 text-[1.2rem] font-sans font-medium text-white bg-[#42cf17] px-3 py-1.5 rounded-xl hover:bg-sky-500 transition-colors"
          >
            <FaHeadphones className="text-[1.5rem]" />
            <span>SUPPORT</span>
          </Link>
        </nav>

        <div className="flex items-center gap-4">
          <Link
            to="/"
            className="flex items-center gap-2 text-[1.2rem] font-sans font-medium text-white bg-[#42cf17] px-3 py-1.5 rounded-xl hover:bg-sky-500 transition-colors"
          >
            <IoArrowBackCircleOutline className="text-[1.5rem]" />
          </Link>
        </div>
      </header>

      <div className="relative flex min-h-screen w-full flex-col">
        <main className="p-6">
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
      </div>
    </div>
  );
}

export default Priceupdate;
