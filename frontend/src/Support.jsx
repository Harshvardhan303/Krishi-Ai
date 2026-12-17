import React, { useState } from "react";
import { Link } from "react-router-dom";
import Feedback from "./components/feedback";
import {
  FaPhoneAlt,
  FaEnvelope,
  FaComments,
  FaClock,
  FaHeadphones,
} from "react-icons/fa";
import {
  IoHomeSharp,
  IoArrowBackCircleOutline,
  IoNewspaperOutline,
} from "react-icons/io5";
import { TiMessages } from "react-icons/ti";
import { FaRegBell } from "react-icons/fa";
import logo2 from "/logo2.jpg";

const Support = () => {
  const defaultPhone = "9924681662";
  const defaultEmail = "anuragkumarprajapati09@gmail.com";

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    message: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevState) => ({
      ...prevState,
      [name]: value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    alert("Message Sent Successfully!");
    console.log("Form data submitted:", formData);
    setFormData({
      name: "",
      email: "",
      phone: "",
      message: "",
    });
  };

  // ✅ Dynamic Info Cards (with interactive actions)
  const infoCardsData = [
    {
      icon: <FaPhoneAlt />,
      title: "Phone Support",
      line1: `+91 ${defaultPhone}`,
      line2: "Toll-free for farmers",
      action: `tel:${defaultPhone}`,
    },
    {
      icon: <FaEnvelope />,
      title: "Email Support",
      line1: defaultEmail,
      action: `mailto:${defaultEmail}`,
    },
  ];

  return (
    <div>
      {/* Header Section */}
      <header className="sticky top-0 z-15 flex items-center justify-between whitespace-nowrap border-b border-[#42cf17]/20 bg-[#f6f8f6]/95 px-10 py-4">
        {/* Logo */}
        <div>
          <img
            src={logo2}
            alt="logo"
            className="w-[6rem] h-auto flex items-center gap-3 text-zinc-900 dark:text-white"
          />
        </div>

        {/* Navigation */}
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
            to="/news"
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

        {/* Back Button */}
        <div className="flex items-center gap-4">
          <Link
            to="/"
            className="flex items-center gap-2 text-[1.2rem] font-sans font-medium text-white bg-[#42cf17] px-3 py-1.5 rounded-xl hover:bg-sky-500 transition-colors"
          >
            <IoArrowBackCircleOutline className="text-[1.5rem]" />
          </Link>
        </div>
      </header>

      {/* Main Support Section */}
      <div className="bg-[#f8f7f2] min-h-screen flex items-center justify-center p-4 sm:p-6 lg:p-8 font-sans">
        <main className="container mx-auto grid grid-cols-1 lg:grid-cols-5 gap-8 w-full max-w-6xl">
          {/* Left Form */}
          <div className="lg:col-span-3 bg-white p-8 rounded-xl border border-gray-200">
            <h2 className="text-3xl font-semibold text-gray-800 mb-6">
              Get in Touch
            </h2>
            <Feedback></Feedback>
          </div>

          {/* Right Contact Info Cards */}
          <div className="lg:col-span-2 space-y-5">
            {infoCardsData.map((card, index) => {
              const CardContent = (
                <div className="bg-white p-6 rounded-xl border border-gray-200 flex items-center hover:shadow-md transition-shadow duration-300">
                  <div className="text-[#3A8C54] text-2xl mr-5">
                    {card.icon}
                  </div>
                  <div className="text-gray-700">
                    <h3 className="font-semibold text-base text-gray-800">
                      {card.title}
                    </h3>
                    <p className="text-sm">{card.line1}</p>
                    {card.line2 && (
                      <span className="text-xs text-gray-500">
                        {card.line2}
                      </span>
                    )}
                    {card.hasButton && (
                      <button className="mt-2 px-4 py-1.5 text-sm border border-gray-300 rounded-md hover:bg-gray-100 transition-colors">
                        {card.buttonText}
                      </button>
                    )}
                  </div>
                </div>
              );

              // If card has an action (phone/email), wrap in <a>
              return card.action ? (
                <a
                  key={index}
                  href={card.action}
                  className="block hover:no-underline"
                >
                  {CardContent}
                </a>
              ) : (
                <div key={index}>{CardContent}</div>
              );
            })}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Support;
