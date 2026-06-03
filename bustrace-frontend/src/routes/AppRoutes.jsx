import { Routes, Route } from "react-router-dom";
import MainLayout from "../layouts/MainLayout.jsx";
import Home from "../pages/Home/Home.jsx";
import RouteSearch from "../pages/RouteSearch/RouteSearch.jsx";
import BusTracking from "../pages/BusTracking/BusTracking.jsx";
import Reviews from "../pages/Reviews/Reviews.jsx";

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/track" element={<BusTracking />} />
        <Route path="/routes" element={<RouteSearch />} />
        <Route path="/reviews" element={<Reviews />} />
      </Route>
    </Routes>
  );
}
