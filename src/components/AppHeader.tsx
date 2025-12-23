// src/components/AppHeader.tsx
import React from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

const AppHeader: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const isDev = import.meta.env.DEV === true;

  async function handleLogout() {
    try {
      await logout();
      navigate("/");
    } catch (err) {
      console.error("Error during logout:", err);
    }
  }

  const isActive = (path: string) => location.pathname === path;

  return (
    <header className="border-b border-slate-900 bg-slate-950/80 backdrop-blur-sm">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
        {/* Left: brand + minimal nav */}
        <div className="flex items-center gap-6">
          {/* Brand */}
          <Link to="/" className="flex flex-col">
            <span className="text-sm font-semibold text-slate-100">
              MLS Frontend SaaS
            </span>
            <span className="text-[10px] text-slate-500">
              Listings, leads & owner analytics
            </span>
          </Link>

          {/* Simple public nav: Home + Listings */}
          <nav className="hidden sm:flex items-center gap-3 text-xs">
            <Link
              to="/"
              className={
                "px-2 py-1 rounded " +
                (isActive("/")
                  ? "bg-slate-900 text-sky-200"
                  : "text-slate-300 hover:bg-slate-900/70 hover:text-sky-200")
              }
            >
              Home
            </Link>
            <Link
              to="/listings"
              className={
                "px-2 py-1 rounded " +
                (isActive("/listings")
                  ? "bg-slate-900 text-sky-200"
                  : "text-slate-300 hover:bg-slate-900/70 hover:text-sky-200")
              }
            >
              Listings
            </Link>
          </nav>
        </div>

        {/* Right: user info, debug link (dev-only), auth actions */}
        <div className="flex items-center gap-3 text-xs">
          {/* Dev-only Debug link */}
          {isDev && user && (
            <Link
              to="/debug"
              className="hidden sm:inline-flex items-center px-2 py-1 rounded-full border border-sky-700/70 bg-sky-900/40 text-[10px] text-sky-100 hover:bg-sky-900"
            >
              Debug
            </Link>
          )}

          {user ? (
            <>
              {/* User summary */}
              <div className="hidden sm:flex flex-col items-end leading-tight">
                <span className="text-slate-200 text-[11px]">
                  {user.email ?? "Signed in"}
                </span>
                <span className="text-[10px] text-slate-500">
                  Role:{" "}
                  <span className="uppercase font-medium">
                    {user.role}
                  </span>
                </span>
              </div>

              {/* Logout button */}
              <button
                type="button"
                onClick={handleLogout}
                className="px-3 py-1 rounded-md bg-slate-900 text-slate-100 text-[11px] hover:bg-black border border-slate-700/80"
              >
                Logout
              </button>
            </>
          ) : (
            // If not signed in: Login / Register
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="px-3 py-1 rounded-md bg-slate-900 text-slate-100 text-[11px] hover:bg-black border border-slate-700/80"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="hidden sm:inline-flex px-3 py-1 rounded-md border border-slate-600 text-[11px] text-slate-100 hover:bg-slate-900"
              >
                Register
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default AppHeader;
