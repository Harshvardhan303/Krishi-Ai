import React, { useState } from "react";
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
    icon: <IoHomeSharp className="text-[1.25rem]" />,
  },
  {
    path: "/query",
    label: "QUERY",
    icon: <TiMessages className="text-[1.25rem]" />,
  },
  {
    path: "/alerts",
    label: "ALERTS",
    icon: <FaRegBell className="text-[1.25rem]" />,
  },
  {
    path: "/news",
    label: "NEWS",
    icon: <IoNewspaperOutline className="text-[1.25rem]" />,
  },
  {
    path: "/support",
    label: "SUPPORT",
    icon: <FaHeadphones className="text-[1.25rem]" />,
  },
];

function Layout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [logoMissing, setLogoMissing] = useState(false);

  const linkClass = ({ isActive }) =>
    `flex items-center gap-2 text-[1.05rem] font-sans font-medium text-white px-3 py-1.5 rounded-xl transition-colors ${
      isActive ? "bg-sky-600" : "bg-[#42cf17] hover:bg-sky-500"
    }`;

  return (
    <div className="relative flex min-h-screen w-full flex-col">
      <header className="sticky top-0 z-50 flex items-center justify-between border-b border-[#42cf17]/20 bg-[#f6f8f6]/95 px-4 md:px-10 py-4 backdrop-blur-sm">
        <Link to="/" className="flex items-center gap-2">
          {!logoMissing ? (
            <img
              src="/logo2.jpg"
              alt="KrishiAI logo"
              onError={() => setLogoMissing(true)}
              className="w-[6rem] h-auto text-zinc-900"
            />
          ) : (
            <span className="flex items-center gap-2 text-2xl font-extrabold text-green-700">
              <GiWheat className="text-3xl text-[#42cf17]" />
              KrishiAI
            </span>
          )}
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-4">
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
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
            className="text-gray-700 focus:outline-none p-1"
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
    </div>
  );
}

export default Layout;
