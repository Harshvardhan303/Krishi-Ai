import React from "react";
import { Link } from "react-router-dom";
import { GiWheat } from "react-icons/gi";
import { LuBotMessageSquare } from "react-icons/lu";
import { IoNotifications } from "react-icons/io5";
import { FaNewspaper, FaFile } from "react-icons/fa";
import TypingText from "./components/typingtext";
import "./App.css";

function App() {
  return (
    <main className="flex-1 font-[Public Sans] bg-[#f6f8f6] px-4 md:px-10 py-8">
      {/* Hero Section */}
      <div
        className="relative mb-12 flex flex-col items-center justify-center overflow-hidden rounded-xl bg-cover bg-center text-center text-white min-h-[400px]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(20, 83, 45, 0.72), rgba(20, 83, 45, 0.72)), url('/grass2.jpg')",
        }}
      >
        <div className="z-10 flex flex-col items-center gap-4 px-2 md:px-0">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight">
            Welcome to Your Digital Krishi Officer
          </h1>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-black tracking-tight">
            Empowering Farmers with Technology
          </h2>
          <p className="max-w-2xl text-sm sm:text-base md:text-lg">
            Your personalized assistant for all your farming needs. Get real-time
            updates and expert advice to maximize your yield.
          </p>
          <div className="relative group w-full max-w-md mx-auto mt-4">
            <Link
              to="/query"
              className="flex items-center gap-3 w-full px-4 py-3 bg-gradient-to-r from-green-500 to-green-600 rounded-full shadow-lg hover:shadow-2xl transform transition-all duration-300 hover:scale-105 relative overflow-hidden"
            >
              <GiWheat className="text-[1.75rem] text-white transition-transform group-hover:translate-x-1 group-hover:rotate-[10deg]" />
              <TypingText />
              <span className="absolute top-0 left-0 w-0 h-full bg-white/20 rounded-full transition-all duration-300 group-hover:w-full"></span>
            </Link>
          </div>
        </div>
      </div>

      {/* Updates Section */}
      <div className="mb-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <Link
          to="/query"
          className="flex items-center gap-4 p-5 bg-white border border-gray-200 rounded-xl shadow-sm hover:shadow-md transition-shadow cursor-pointer"
        >
          <div className="flex items-center justify-center w-12 h-12 bg-green-50 rounded-lg">
            <LuBotMessageSquare className="text-green-600 w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-900">AI Assistant</h2>
            <p className="text-sm text-gray-600">
              Get instant answers to farming questions with AI-powered chat
            </p>
          </div>
        </Link>

        <Link
          to="/alerts"
          className="flex items-center gap-4 p-5 bg-white border border-gray-200 rounded-xl shadow-sm hover:shadow-md transition-shadow cursor-pointer"
        >
          <div className="flex items-center justify-center w-12 h-12 bg-green-50 rounded-lg">
            <IoNotifications className="text-green-600 w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Smart Alerts</h2>
            <p className="text-sm text-gray-600">
              Receive timely weather, pest, and market price notifications
            </p>
          </div>
        </Link>

        <Link
          to="/schemes"
          className="flex items-center gap-4 p-5 bg-white border border-gray-200 rounded-xl shadow-sm hover:shadow-md transition-shadow cursor-pointer"
        >
          <div className="flex items-center justify-center w-12 h-12 bg-green-50 rounded-lg">
            <FaFile className="text-green-600 w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              Government Schemes
            </h2>
            <p className="text-sm text-gray-600">
              Explore subsidies and benefits available for farmers
            </p>
          </div>
        </Link>

        <Link
          to="/news"
          className="flex items-center gap-4 p-5 bg-white border border-gray-200 rounded-xl shadow-sm hover:shadow-md transition-shadow cursor-pointer"
        >
          <div className="flex items-center justify-center w-12 h-12 bg-green-50 rounded-lg">
            <FaNewspaper className="text-green-600 w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Latest News</h2>
            <p className="text-sm text-gray-600">
              Stay updated with agricultural news and innovations
            </p>
          </div>
        </Link>
      </div>

      {/* Video Section */}
      <div className="mt-16 bg-white py-10">
        <div className="max-w-5xl mx-auto text-center px-4 sm:px-6">
          <h2 className="text-3xl font-bold text-gray-900 mb-6">
            Watch How KrishiAI Empowers Farmers
          </h2>
          <p className="text-gray-600 mb-8 max-w-2xl mx-auto">
            Learn how technology helps farmers increase productivity, reduce
            risks, and make data-driven decisions for a better harvest.
          </p>
          <div className="relative rounded-xl overflow-hidden shadow-lg border border-gray-200">
            <video
              className="w-full h-auto rounded-xl"
              autoPlay
              loop
              muted
              playsInline
              poster="/thumbnail.jpg"
            >
              <source src="/video2.mp4" type="video/mp4" />
              Your browser does not support the video tag.
            </video>
          </div>
        </div>
      </div>
    </main>
  );
}

export default App;
