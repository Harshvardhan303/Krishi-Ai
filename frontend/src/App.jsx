// import React from "react";
// import ReactDOM from "react-dom/client";
// import { Routes, Route, Link } from "react-router-dom";
// import { IoHomeSharp } from "react-icons/io5";
// import { TiMessages } from "react-icons/ti";
// import { FaRegBell } from "react-icons/fa";
// import { IoNewspaperOutline } from "react-icons/io5";
// import { FaHeadphones } from "react-icons/fa6";
// import { TbWorld } from "react-icons/tb";
// import { GiWheat } from "react-icons/gi";
// import { LuBotMessageSquare } from "react-icons/lu";
// import { IoNotifications } from "react-icons/io5";
// import { FaNewspaper } from "react-icons/fa";
// import { FaFile } from "react-icons/fa";
// import TypingText from "../src/components/typingtext";
// import "./App.css";
// import logo2 from "/logo2.jpg";
// import grss2 from "/grass2.jpg";
// import video from "/video2.mp4";

// function App() {
//   return (
//     <>
//       <div className="relative flex min-h-screen w-full flex-col">
//         {/* HEADER */}
//         {/* <header className="sticky top-0 z-10 flex items-center justify-between whitespace-nowrap border-b border-[#42cf17]/20 bg-[#f6f8f6]/80 px-10 py-4 backdrop-blur-sm dark:bg-background-dark/80"> */}
//         {/* logo */}
//         {/* <div>
//             <img
//               src={logo}
//               alt="logo"
//               className="w-[6rem] h-auto flex items-center gap-3 text-zinc-900 dark:text-white"
//             />
//           </div> */}
//         {/* nav bar section */}
//         {/* <div className="hidden md:flex items-center gap-8">
//             <Link
//               to="/"
//               className="text-sm font-[sans-serif] font-medium text-zinc-700 dark:text-zinc-300 hover:text-[#42cf17] dark:hover:text-[#42cf17]"
//             >
//               HOME
//             </Link>
//             <Link
//               to="/query"
//               className="text-sm font-[sans-serif] font-medium text-zinc-700 dark:text-zinc-300 hover:text-[#42cf17] dark:hover:text-[#42cf17]"
//             >
//               QUERY
//             </Link>
//             <Link
//               to="/alerts"
//               className="text-sm font-[sans-serif] font-medium text-zinc-700 dark:text-zinc-300 hover:text-[#42cf17] dark:hover:text-[#42cf17]"
//             >
//               ALERTS
//             </Link>
//             <Link
//               to="/news"
//               className="text-sm font-[sans-serif] font-medium text-zinc-700 dark:text-zinc-300 hover:text-[#42cf17] dark:hover:text-[#42cf17]"
//             >
//               NEWS
//             </Link>
//             <Link
//               to="/support"
//               className="text-sm font-[sans-serif] font-medium text-zinc-700 dark:text-zinc-300 hover:text-[#42cf17] dark:hover:text-[#42cf17]"
//             >
//               SUPPORT
//             </Link>
//           </div> */}
//         {/* <div className="flex items-center gap-4">
//             <Link
//               to="/translate"
//               className="text-sm font-[sans-serif] font-medium text-zinc-700 dark:text-zinc-300 hover:text-[#42cf17] dark:hover:text-[#42cf17]"
//             >
//               TRANSLATE
//             </Link>
//             <Link
//               to="/login"
//               className="text-sm font-[sans-serif] font-medium text-zinc-700 dark:text-zinc-300 hover:text-[#42cf17] dark:hover:text-[#42cf17]"
//             >
//               LOG-IN
//             </Link>
//           </div> */}
//         {/* </header> */}

//         {/* HEADER */}
//         <header className="sticky top-0 z-15 flex items-center justify-between whitespace-nowrap border-b border-[#42cf17]/20 bg-[#f6f8f6]/95 px-10 py-4">
//           {/* Logo */}
//           <div>
//             <img
//               src={logo2}
//               alt="logo"
//               className="w-[6rem] h-auto flex items-center gap-3 text-zinc-900 dark:text-white"
//             />
//           </div>

//           {/* Nav bar section */}
//           <nav className="hidden md:flex items-center gap-8">
//             {/* <Link
//               to="/"
//               className="flex justify-center items-baseline text-[1.2rem] font-[sans-serif] font-medium text-white bg-[#42cf17] px-3 py-1.5 rounded-xl hover:bg-sky-500"
//             >
//               <MdOutlineHome className="" />
//               <p>HOME</p>
//             </Link> */}
//             {/* home */}
//             <Link
//               to="/"
//               className="flex items-center gap-2 text-[1.2rem] font-sans font-medium text-white bg-[#42cf17] px-3 py-1.5 rounded-xl hover:bg-sky-500 transition-colors"
//             >
//               <IoHomeSharp className="text-[1.5rem]" />
//               <span>HOME</span>
//             </Link>
//             {/* query */}
//             <Link
//               to="/query"
//               className="flex items-center gap-2 text-[1.2rem] font-sans font-medium text-white bg-[#42cf17] px-3 py-1.5 rounded-xl hover:bg-sky-500 transition-colors"
//             >
//               <TiMessages className="text-[1.5rem]" />
//               <span>QUERY</span>
//             </Link>
//             {/* ALERTS */}
//             <Link
//               to="/alerts"
//               className="flex items-center gap-2 text-[1.2rem] font-sans font-medium text-white bg-[#42cf17] px-3 py-1.5 rounded-xl hover:bg-sky-500 transition-colors"
//             >
//               <FaRegBell className="text-[1.5rem]" />
//               <span>ALERTS</span>
//             </Link>
//             {/* NEWS */}
//             <Link
//               to="/news"
//               className="flex items-center gap-2 text-[1.2rem] font-sans font-medium text-white bg-[#42cf17] px-3 py-1.5 rounded-xl hover:bg-sky-500 transition-colors"
//             >
//               <IoNewspaperOutline className="text-[1.5rem]" />
//               <span>NEWS</span>
//             </Link>
//             {/* SUPPORT */}
//             <Link
//               to="/support"
//               className="flex items-center gap-2 text-[1.2rem] font-sans font-medium text-white bg-[#42cf17] px-3 py-1.5 rounded-xl hover:bg-sky-500 transition-colors"
//             >
//               <FaHeadphones className="text-[1.5rem]" />
//               <span>SUPPORT</span>
//             </Link>
//           </nav>

//           {/* Right side actions */}
//           <div className="flex items-center gap-4">
//             <Link
//               to="/"
//               className="flex items-center gap-2 text-[1.2rem] font-sans font-medium text-white bg-[#42cf17] px-3 py-1.5 rounded-xl hover:bg-sky-500 transition-colors"
//             >
//               <TbWorld className="text-[1.5rem]" />
//             </Link>
//           </div>
//         </header>

//         {/* MAIN */}
//         <main className="flex-1 font-[Public Sans] bg-[#f6f8f6]">
//           <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
//             {/* Hero Section */}
//             <div className="@container">
//               <div
//                 className="relative mb-12 flex min-h-[400px] items-center justify-center overflow-hidden rounded-xl bg-cover bg-center p-8 text-center text-white"
//                 style={{
//                   backgroundImage: `url(${grss2})`,
//                 }}

//                 // backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.4) 0%, rgba(0, 0, 0, 0.6) 100%), url(${grass})`,
//               >
//                 {/* <img src={grass}></img> */}
//                 <div className="z-10 flex flex-col items-center gap-4">
//                   <h1 className="text-4xl font-black tracking-tight @[480px]:text-5xl">
//                     Welcome to Your Digital Krishi Officer
//                   </h1>
//                   <h1 className="text-4xl font-black tracking-tight @[480px]:text-5xl">
//                     Empowering Farmers with Technology
//                   </h1>

//                   <p className="max-w-2xl text-base @[480px]:text-lg">
//                     Your personalized assistant for all your farming needs. Get
//                     real-time updates and expert advice to maximize your yield.
//                   </p>
//                   {/* <Link
//                     to="/query"
//                     className="flex items-center gap-2 text-[1.2rem] font-sans font-medium text-white bg-[#42cf17] px-3 py-1.5 rounded-xl hover:bg-sky-500 transition-colors"
//                   >
//                     <TiMessages className="text-[1.5rem]" />
//                     <span>QUERY</span>
//                   </Link> */}
//                   <div className="relative group w-full max-w-md mx-auto">
//                     <Link
//                       to="/query"
//                       className="flex items-center gap-3 w-full px-4 py-3 bg-gradient-to-r from-green-500 to-green-600 rounded-full shadow-lg hover:shadow-2xl transform transition-all duration-300 hover:scale-105 relative overflow-hidden"
//                     >
//                       {/* Icon */}
//                       <GiWheat className="text-[1.75rem] text-white transition-transform group-hover:translate-x-1 group-hover:rotate-[10deg]" />

//                       {/* Text */}
//                       <TypingText />

//                       {/* Animated highlight overlay */}
//                       <span className="absolute top-0 left-0 w-0 h-full bg-white/20 rounded-full transition-all duration-300 group-hover:w-full"></span>
//                     </Link>
//                   </div>
//                 </div>
//               </div>
//             </div>

//             {/* Today's Updates Section */}
//             <div className="mb-12">
//               <h2 className="mb-6 text-3xl font-bold text-zinc-900">
//                 Everything You Need in One Platform
//               </h2>
//               <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
//                 {/* Weather Forecast Card */}
//                 {/* <div className="group flex flex-col overflow-hidden rounded-lg bg-white  shadow-md transition-shadow hover:shadow-xl"> */}
//                 {/* <div className="flex-1 p-6">
//                     <h3 className="mb-2 text-lg font-bold text-zinc-900">
//                       AI Assistant
//                     </h3>
//                     <p className="mb-4 text-sm text-zinc-600 dark:text-zinc-400">
//                       Get instant answers to farming questions with AI-powered
//                       chat
//                     </p>
//                   </div> */}
//                 {/* <div
//                     className="h-48 w-full bg-cover bg-center"
//                     style={{
//                       backgroundImage: `url("https://png.pngtree.com/background/20220716/original/pngtree-blue-atmospheric-weather-forecast-illustration-background-picture-image_1640760.jpg")`,
//                     }}
//                   ></div> */}
//                 {/* </div> */}
//                 <Link
//                   to="/query"
//                   className="flex items-center gap-4 p-5 bg-white border border-gray-200 rounded-xl shadow-sm hover:shadow-md transition-shadow cursor-pointer"
//                 >
//                   {/* Icon */}
//                   <div className="flex items-center justify-center w-12 h-12 bg-green-50 rounded-lg">
//                     <LuBotMessageSquare className="text-green-600 w-6 h-6" />
//                   </div>

//                   {/* Text Content */}
//                   <div>
//                     <h2 className="text-lg font-semibold text-gray-900">
//                       AI Assistant
//                     </h2>
//                     <p className="text-sm text-gray-600">
//                       Get instant answers to farming questions with AI-powered
//                       chat
//                     </p>
//                   </div>
//                 </Link>

//                 {/* Pest Alert Card */}
//                 {/* <div className="group flex flex-col overflow-hidden rounded-lg bg-white shadow-md transition-shadow hover:shadow-xl"> */}
//                 {/* <div className="flex-1 p-6"> */}
//                 {/* <h3 className="mb-2 text-lg font-bold text-zinc-900 ">
//                   Pest Alert
//                 </h3>
//                 <p className="mb-4 text-sm text-zinc-600 dark:text-zinc-400">
//                   Moderate risk of stem borer infestation in paddy fields.
//                   Monitor your crops closely.
//                 </p> */}
//                 {/* Change applied here: text-primary */}
//                 {/* <a
//                       className="inline-flex items-center text-sm font-medium text-primary hover:underline"
//                       href="#"
//                     >
//                       Learn More
//                       <span className="material-symbols-outlined ml-1 text-base">
//                         arrow_forward
//                       </span>
//                     </a> */}
//                 {/* </div> */}
//                 {/* <div
//                     className="h-48 w-full bg-cover bg-center"
//                     style={{
//                       backgroundImage: `url("https://wallpaperaccess.com/full/10678036.jpg")`,
//                     }}
//                   ></div> */}
//                 {/* </div> */}

//                 <Link
//                   to="/alerts"
//                   className="flex items-center gap-4 p-5 bg-white border border-gray-200 rounded-xl shadow-sm hover:shadow-md transition-shadow cursor-pointer"
//                 >
//                   {/* Icon */}
//                   <div className="flex items-center justify-center w-12 h-12 bg-green-50 rounded-lg">
//                     <IoNotifications className="text-green-600 w-6 h-6" />
//                   </div>

//                   {/* Text Content */}
//                   <div>
//                     <h2 className="text-lg font-semibold text-gray-900">
//                       Smart Alerts
//                     </h2>
//                     <p className="text-sm text-gray-600">
//                       Smart Alerts Receive timely weather, pest, and market
//                       price notifications
//                     </p>
//                   </div>
//                 </Link>

//                 {/* Subsidy Notifications Card */}
//                 {/* <div className="group flex flex-col overflow-hidden rounded-lg bg-white shadow-md transition-shadow hover:shadow-xl"> */}
//                 {/* <div className="flex-1 p-6">
//                     <h3 className="mb-2 text-lg font-bold text-zinc-900 ">
//                       Subsidy Notifications
//                     </h3>
//                     <p className="mb-4 text-sm text-zinc-600 dark:text-zinc-400">
//                       New subsidy announced for organic farming practices. Check
//                       eligibility and apply.
//                     </p> */}
//                 {/* Change applied here: text-primary */}
//                 {/* <a
//                       className="inline-flex items-center text-sm font-medium text-primary hover:underline"
//                       href="#"
//                     >
//                       Apply Now
//                       <span className="material-symbols-outlined ml-1 text-base">
//                         arrow_forward
//                       </span>
//                     </a> */}
//                 {/* </div> */}
//                 {/* <div
//                     className="h-48 w-full bg-cover bg-center"
//                     style={{
//                       backgroundImage: `url("https://static.vecteezy.com/system/resources/previews/013/445/633/large_2x/hand-holds-out-a-indian-rupee-a-farm-field-financial-support-subsidies-for-agriculture-farm-loans-economic-preferences-purchase-or-lease-rent-of-land-payment-of-taxes-for-use-natural-resources-photo.jpg")`,
//                     }}
//                   ></div> */}
//                 {/* </div> */}

//                 <Link
//                   to="/schemes"
//                   className="flex items-center gap-4 p-5 bg-white border border-gray-200 rounded-xl shadow-sm hover:shadow-md transition-shadow cursor-pointer"
//                 >
//                   {/* Icon */}
//                   <div className="flex items-center justify-center w-12 h-12 bg-green-50 rounded-lg">
//                     <FaFile className="text-green-600 w-6 h-6" />
//                   </div>

//                   {/* Text Content */}
//                   <div>
//                     <h2 className="text-lg font-semibold text-gray-900">
//                       Government Schemes
//                     </h2>
//                     <p className="text-sm text-gray-600">
//                       Explore subsidies and benefits available for farmers
//                     </p>
//                   </div>
//                 </Link>

//                 <Link
//                   to="/news"
//                   className="flex items-center gap-4 p-5 bg-white border border-gray-200 rounded-xl shadow-sm hover:shadow-md transition-shadow cursor-pointer"
//                 >
//                   {/* Icon */}
//                   <div className="flex items-center justify-center w-12 h-12 bg-green-50 rounded-lg">
//                     <FaNewspaper className="text-green-600 w-6 h-6" />
//                   </div>

//                   {/* Text Content */}
//                   <div>
//                     <h2 className="text-lg font-semibold text-gray-900">
//                       Latest News
//                     </h2>
//                     <p className="text-sm text-gray-600">
//                       Stay updated with agricultural news and innovations
//                     </p>
//                   </div>
//                 </Link>
//               </div>
//             </div>
//           </div>

//           <div className="mt-16 bg-white py-10">
//             <div className="max-w-5xl mx-auto text-center">
//               <h2 className="text-3xl font-bold text-gray-900 mb-6">
//                 Watch How KrishiAI Empowers Farmers
//               </h2>
//               <p className="text-gray-600 mb-8 max-w-2xl mx-auto">
//                 Learn how technology helps farmers increase productivity, reduce
//                 risks, and make data-driven decisions for a better harvest.
//               </p>

//               <div className="relative rounded-xl overflow-hidden shadow-lg border border-gray-200">
//                 <video
//                   className="w-full h-auto rounded-xl"
//                   autoPlay
//                   loop
//                   muted
//                   playsInline
//                   poster="/thumbnail.jpg" // optional preview image
//                 >
//                   <source src={video} type="video/mp4" />
//                   Your browser does not support the video tag.
//                 </video>
//               </div>
//             </div>
//           </div>
//         </main>

//         {/* FOOTER */}
//         {/* ----------------------------------- */}
//       </div>
//     </>
//   );
// }

// export default App;

import React, { useState } from "react";
import { Routes, Route, Link } from "react-router-dom";
import { IoHomeSharp } from "react-icons/io5";
import { TiMessages } from "react-icons/ti";
import { FaRegBell } from "react-icons/fa";
import { IoNewspaperOutline } from "react-icons/io5";
import { FaHeadphones } from "react-icons/fa6";
import { TbWorld } from "react-icons/tb";
import { GiWheat } from "react-icons/gi";
import { LuBotMessageSquare } from "react-icons/lu";
import { IoNotifications } from "react-icons/io5";
import { FaNewspaper, FaFile } from "react-icons/fa";
import TypingText from "../src/components/typingtext";
import "./App.css";
import logo2 from "/logo2.jpg";
import grss2 from "/grass2.jpg";
import video from "/video2.mp4";

function App() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const toggleMobileMenu = () => setMobileMenuOpen(!mobileMenuOpen);

  const navLinks = [
    {
      path: "/",
      label: "HOME",
      icon: <IoHomeSharp className="text-[1.5rem]" />,
    },
    {
      path: "/query",
      label: "QUERY",
      icon: <TiMessages className="text-[1.5rem]" />,
    },
    {
      path: "/alerts",
      label: "ALERTS",
      icon: <FaRegBell className="text-[1.5rem]" />,
    },
    {
      path: "/news",
      label: "NEWS",
      icon: <IoNewspaperOutline className="text-[1.5rem]" />,
    },
    {
      path: "/support",
      label: "SUPPORT",
      icon: <FaHeadphones className="text-[1.5rem]" />,
    },
  ];

  return (
    <>
      <div className="relative flex min-h-screen w-full flex-col">
        {/* HEADER */}
        <header className="sticky top-0 z-50 flex items-center justify-between border-b border-[#42cf17]/20 bg-[#f6f8f6]/95 px-4 md:px-10 py-4">
          {/* Logo */}
          <div>
            <img
              src={logo2}
              alt="logo"
              className="w-[6rem] h-auto flex items-center text-zinc-900"
            />
          </div>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-4">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                to={link.path}
                className="flex items-center gap-2 text-[1.2rem] font-sans font-medium text-white bg-[#42cf17] px-3 py-1.5 rounded-xl hover:bg-sky-500 transition-colors"
              >
                {link.icon}
                <span>{link.label}</span>
              </Link>
            ))}
          </nav>

          {/* Right Side / World Icon */}
          <div className="hidden md:flex items-center gap-4">
            <Link
              to="/"
              className="flex items-center gap-2 text-[1.2rem] font-sans font-medium text-white bg-[#42cf17] px-3 py-1.5 rounded-xl hover:bg-sky-500 transition-colors"
            >
              <TbWorld className="text-[1.5rem]" />
            </Link>
          </div>

          {/* Mobile Hamburger */}
          <div className="md:hidden">
            <button
              onClick={toggleMobileMenu}
              className="text-gray-700 focus:outline-none"
            >
              <svg
                className="w-8 h-8"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d={
                    mobileMenuOpen
                      ? "M6 18L18 6M6 6l12 12"
                      : "M4 6h16M4 12h16M4 18h16"
                  }
                />
              </svg>
            </button>
          </div>
        </header>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <nav className="md:hidden bg-[#f6f8f6]/95 border-b border-[#42cf17]/20 px-4 py-4 flex flex-col gap-2">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                to={link.path}
                className="flex items-center gap-2 text-[1.2rem] font-sans font-medium text-white bg-[#42cf17] px-3 py-2 rounded-xl hover:bg-sky-500 transition-colors"
                onClick={() => setMobileMenuOpen(false)}
              >
                {link.icon}
                <span>{link.label}</span>
              </Link>
            ))}
          </nav>
        )}

        {/* MAIN */}
        <main className="flex-1 font-[Public Sans] bg-[#f6f8f6] px-4 md:px-10 py-8">
          {/* Hero Section */}
          <div
            className="relative mb-12 flex flex-col items-center justify-center overflow-hidden rounded-xl bg-cover bg-center text-center text-white min-h-[400px]"
            style={{ backgroundImage: `url(${grss2})` }}
          >
            <div className="z-10 flex flex-col items-center gap-4 px-2 md:px-0">
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight">
                Welcome to Your Digital Krishi Officer
              </h1>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-black tracking-tight">
                Empowering Farmers with Technology
              </h2>
              <p className="max-w-2xl text-sm sm:text-base md:text-lg">
                Your personalized assistant for all your farming needs. Get
                real-time updates and expert advice to maximize your yield.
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
                <h2 className="text-lg font-semibold text-gray-900">
                  AI Assistant
                </h2>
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
                <h2 className="text-lg font-semibold text-gray-900">
                  Smart Alerts
                </h2>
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
                <h2 className="text-lg font-semibold text-gray-900">
                  Latest News
                </h2>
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
                  <source src={video} type="video/mp4" />
                  Your browser does not support the video tag.
                </video>
              </div>
            </div>
          </div>
        </main>
      </div>
    </>
  );
}

export default App;
