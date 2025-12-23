import React from "react";
import { Link, Outlet } from "react-router-dom";
import TrackingConsentBanner from "./TrackingConsentBanner";
import AnalyticsRouteTracker from "./AnalyticsRouteTracker";

// inside Layout (top-level), not inside pages
<AnalyticsRouteTracker />

const Layout: React.FC = () => {
  return (
    <>
      <AnalyticsRouteTracker />
      {/* the rest of your layout */}
    </>
  );
};

const Layout: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <header className="bg-white shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-3 flex justify-between items-center">
          <Link to="/" className="text-xl font-semibold">
            MLS Listings
          </Link>
          <nav className="space-x-4 text-sm">
            <Link to="/" className="hover:underline">
              Listings
            </Link>
            <Link to="/owner" className="hover:underline">
              Owner Dashboard
            </Link>
          </nav>
        </div>
      </header>

      <TrackingConsentBanner />

      <main className="flex-1 max-w-6xl mx-auto px-4 py-6">
        <Outlet />
      </main>
    </div>
  );
};

export default Layout;
