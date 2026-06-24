import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import CopaConnect from "./CopaConnect.jsx";
import MatchesPage from "./pages/MatchesPage.jsx";
import MatchHubPage from "./pages/MatchHubPage.jsx";
import BrazilianRestaurantGuide from "./guides/BrazilGuide.jsx";
import EcuadorianRestaurantGuide from "./guides/EcuadorGuide.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import "./index.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<CopaConnect />} />
        <Route path="/matches" element={<MatchesPage />} />
        <Route path="/matches/:matchId" element={<MatchHubPage />} />
        <Route path="/guide/brazil" element={<BrazilianRestaurantGuide />} />
        <Route path="/guide/ecuador" element={<EcuadorianRestaurantGuide />} />
        <Route path="/login" element={<LoginPage />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>
);
