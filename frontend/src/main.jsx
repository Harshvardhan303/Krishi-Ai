import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import Query from "./Query.jsx";
import Alerts from "./Alerts.jsx";
import Weather from "./Weather.jsx";
import Schemes from "./Schemes.jsx";
import Priceupdate from "./Priceupdate.jsx";
import News from "./News.jsx";
import Support from "./Support.jsx";
import { BrowserRouter, Routes, Route } from "react-router-dom";

createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <Routes>
      <Route path="/" element={<App />}></Route>
      <Route path="/query" element={<Query />}></Route>
      <Route path="/alerts" element={<Alerts />}></Route>
      <Route path="/weather" element={<Weather></Weather>}></Route>
      <Route path="/schemes" element={<Schemes></Schemes>}></Route>
      <Route path="/priceupdate" element={<Priceupdate></Priceupdate>}></Route>
      <Route path="/news" element={<News></News>}></Route>
      <Route path="/support" element={<Support></Support>}></Route>
    </Routes>
  </BrowserRouter>
);
