import React from "react";
import { Link } from "react-router-dom";
import { FaCloud } from "react-icons/fa";
import { HiTrendingUp } from "react-icons/hi";
import { GiFarmTractor } from "react-icons/gi";
import "./App.css";

function Alerts() {
  return (
    <main className="flex-1 bg-[#f9fdf9] flex flex-col items-center py-10 px-4 sm:px-8 md:px-16 lg:px-24">
        <section className="w-full max-w-6xl">
          <h1 className="text-3xl font-bold text-gray-800 mb-8">Alerts</h1>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Weather Forecasting */}
            <Link
              to="/weather"
              className="flex flex-col items-start gap-3 p-5 bg-white border border-gray-200 rounded-2xl shadow-sm hover:shadow-md transition-all"
            >
              <div className="flex items-center gap-3">
                <div className="flex items-center justify-center w-12 h-12 bg-red-500 rounded-xl">
                  <FaCloud className="text-white w-6 h-6" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900">
                  Weather Forecasting
                </h3>
              </div>
              <p className="text-sm text-gray-600">
                Area-wise weather updates, temperature trends, and rain
                predictions.
              </p>
            </Link>

            {/* Schemes */}
            <Link
              to="/schemes"
              className="flex flex-col items-start gap-3 p-5 bg-white border border-gray-200 rounded-2xl shadow-sm hover:shadow-md transition-all"
            >
              <div className="flex items-center gap-3">
                <div className="flex items-center justify-center w-12 h-12 bg-yellow-400 rounded-xl">
                  <GiFarmTractor className="text-white w-6 h-6" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900">Schemes</h3>
              </div>
              <p className="text-sm text-gray-600">
                Latest government schemes and farmer benefits available in your
                area.
              </p>
            </Link>

            {/* Price Update */}
            <Link
              to="/priceupdate"
              className="flex flex-col items-start gap-3 p-5 bg-white border border-gray-200 rounded-2xl shadow-sm hover:shadow-md transition-all"
            >
              <div className="flex items-center gap-3">
                <div className="flex items-center justify-center w-12 h-12 bg-blue-500 rounded-xl">
                  <HiTrendingUp className="text-white w-6 h-6" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900">
                  Price Update
                </h3>
              </div>
              <p className="text-sm text-gray-600">Market/Mandi Analysis</p>
            </Link>
          </div>
        </section>
      </main>
  );
}

export default Alerts;
