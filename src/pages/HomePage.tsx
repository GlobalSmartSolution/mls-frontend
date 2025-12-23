// src/pages/HomePage.tsx
import React from "react";
import { Link } from "react-router-dom";

const HomePage: React.FC = () => {
  return (
    <div className="max-w-6xl mx-auto px-4 py-16">
      <div className="text-center space-y-6">
        <h1 className="text-4xl font-bold">
          Welcome to Your MLS Real Estate Platform
        </h1>

        <p className="text-gray-600 max-w-2xl mx-auto">
          Browse real estate listings, track property analytics, and manage
          your account with built-in insights for owners and administrators.
        </p>

        <div className="flex justify-center gap-4 pt-4">
          <Link
            to="/listings"
            className="px-6 py-3 rounded-xl bg-gray-900 text-white hover:bg-gray-800"
          >
            View Listings
          </Link>

          <Link
            to="/login"
            className="px-6 py-3 rounded-xl border hover:bg-gray-100"
          >
            Login
          </Link>
        </div>
      </div>
    </div>
  );
};

export default HomePage;
