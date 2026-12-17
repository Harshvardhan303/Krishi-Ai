import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import "./index.css";
import Layout from "./components/Layout.jsx";
import App from "./App.jsx";
import Query from "./Query.jsx";
import Alerts from "./Alerts.jsx";
import Weather from "./Weather.jsx";
import Schemes from "./Schemes.jsx";
import Priceupdate from "./Priceupdate.jsx";
import News from "./News.jsx";
import Support from "./Support.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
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
        </Route>
      </Routes>
    </BrowserRouter>
  </StrictMode>
);
