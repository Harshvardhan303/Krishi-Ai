import React, { useState, useEffect } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import { IoHomeSharp, IoNewspaperOutline } from "react-icons/io5";
import { TiMessages } from "react-icons/ti";
import { FaRegBell } from "react-icons/fa";
import { FaHeadphones } from "react-icons/fa6";
import { GiWheat } from "react-icons/gi";

const NAV_LINKS = [
  {
    path: "/",
    label: "HOME",
    icon: <IoHomeSharp className="text-[1.2rem]" aria-hidden="true" />,
  },
  {
    path: "/query",
    label: "QUERY",
    icon: <TiMessages className="text-[1.2rem]" aria-hidden="true" />,
  },
  {
    path: "/alerts",
    label: "ALERTS",
    icon: <FaRegBell className="text-[1.2rem]" aria-hidden="true" />,
  },
  {
    path: "/news",
    label: "NEWS",
    icon: <IoNewspaperOutline className="text-[1.2rem]" aria-hidden="true" />,
  },
  {
    path: "/support",
    label: "SUPPORT",
    icon: <FaHeadphones className="text-[1.2rem]" aria-hidden="true" />,
  },
];

function Layout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [logoMissing, setLogoMissing] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const linkClass = ({ isActive }) =>
    `flex items-center gap-2 text-sm sm:text-base font-sans font-semibold text-white px-3.5 py-2 rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-green-800 ${
      isActive ? "bg-sky-700" : "bg-[#2f7a38] hover:bg-sky-600"
    }`;

  return (
    <div className="relative flex min-h-screen w-full flex-col bg-[#f6f8f6]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[60] focus:bg-green-800 focus:text-white focus:px-4 focus:py-2 focus:rounded-lg focus:font-semibold"
      >
        Skip to main content
      </a>

      <header className="sticky top-0 z-50 flex items-center justify-between border-b border-green-700/20 bg-[#f6f8f6]/95 px-4 md:px-10 py-3.5 backdrop-blur-sm">
        <Link
          to="/"
          aria-label="KrishiAI Home"
          className="flex items-center gap-2 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700"
        >
          {!logoMissing ? (
            <img
              src="/logo2.jpg"
              alt="KrishiAI"
              onError={() => setLogoMissing(true)}
              className="h-9 sm:h-11 w-auto rounded-md object-contain"
            />
          ) : (
            <span className="flex items-center gap-2 text-xl sm:text-2xl font-extrabold text-green-800">
              <GiWheat className="text-3xl text-[#2f7a38]" aria-hidden="true" />
              <span>KrishiAI</span>
            </span>
          )}
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-3">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.path}
              to={link.path}
              end={link.path === "/"}
              className={linkClass}
            >
              {link.icon}
              <span>{link.label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Mobile Hamburger */}
        <div className="md:hidden">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav"
            className="text-gray-800 p-2 rounded-lg hover:bg-green-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700"
          >
            <svg
              className="w-7 h-7"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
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
        <nav
          id="mobile-nav"
          aria-label="Mobile navigation"
          className="md:hidden bg-[#f6f8f6] border-b border-green-700/20 px-4 py-4 flex flex-col gap-2 shadow-sm"
        >
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.path}
              to={link.path}
              end={link.path === "/"}
              className={linkClass}
              onClick={() => setMobileMenuOpen(false)}
            >
              {link.icon}
              <span>{link.label}</span>
            </NavLink>
          ))}
        </nav>
      )}

      <div className="flex-1 flex flex-col">
        <Outlet />
      </div>

      <footer className="bg-white border-t border-gray-200 px-4 md:px-10 py-5 text-center sm:text-left">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs sm:text-sm text-gray-600">
          <p className="font-medium text-gray-700">
            KrishiAI — Digital Krishi Officer for Indian Farmers
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link to="/weather" className="hover:text-green-800 underline-offset-2 hover:underline">
              Weather
            </Link>
            <Link to="/priceupdate" className="hover:text-green-800 underline-offset-2 hover:underline">
              Mandi Prices
            </Link>
            <Link to="/schemes" className="hover:text-green-800 underline-offset-2 hover:underline">
              Schemes
            </Link>
            <Link to="/support" className="hover:text-green-800 underline-offset-2 hover:underline">
              Support
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default Layout;
