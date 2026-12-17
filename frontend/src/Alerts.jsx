import React from "react";
import ReactDOM from "react-dom/client";
import { Routes, Route, Link } from "react-router-dom";
import { IoHomeSharp } from "react-icons/io5";
import { TiMessages } from "react-icons/ti";
import { FaRegBell } from "react-icons/fa";
import { IoNewspaperOutline } from "react-icons/io5";
import { FaHeadphones } from "react-icons/fa6";
import { FaCloud } from "react-icons/fa";
import { IoArrowBackCircleOutline } from "react-icons/io5";
import { HiTrendingUp } from "react-icons/hi";
import { GiFarmTractor } from "react-icons/gi";
import "./App.css";
import logo2 from "/logo2.jpg";

function Alerts() {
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

      <main className="min-h-screen bg-[#f9fdf9] flex flex-col items-center py-10 px-4 sm:px-8 md:px-16 lg:px-24">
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
    </div>
  );
}

export default Alerts;
