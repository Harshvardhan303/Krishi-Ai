import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import "./index.css";
import { LanguageProvider } from "./context/LanguageContext.jsx";
import Layout from "./components/Layout.jsx";
import App from "./App.jsx";
import Query from "./Query.jsx";
import Alerts from "./Alerts.jsx";
import Weather from "./Weather.jsx";
import Schemes from "./Schemes.jsx";
import Priceupdate from "./Priceupdate.jsx";
import News from "./News.jsx";
import Support from "./Support.jsx";

function NotFound() {
  return (
    <main
      id="main-content"
      className="flex-1 flex flex-col items-center justify-center text-center px-4 py-16 bg-[#f6f8f6]"
    >
      <h1 className="text-3xl font-bold text-gray-900 mb-2">Page Not Found</h1>
      <p className="text-gray-600 mb-6 max-w-md">
        The page you requested could not be found. Return to the KrishiAI home
        page to continue.
      </p>
      <Link
        to="/"
        className="px-5 py-2.5 bg-[#2f7a38] text-white font-medium rounded-xl hover:bg-green-800 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700"
      >
        Back to Home
      </Link>
    </main>
  );
}

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <LanguageProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<App />} />
            <Route path="/query" element={<Query />} />
            <Route path="/alerts" element={<Alerts />} />
            <Route path="/weather" element={<Weather />} />
            <Route path="/schemes" element={<Schemes />} />
            <Route path="/priceupdate" element={<Priceupdate />} />
            <Route path="/news" element={<News />} />
            <Route path="/support" element={<Support />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </LanguageProvider>
  </StrictMode>
);
