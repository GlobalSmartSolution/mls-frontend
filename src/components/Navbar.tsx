// src/components/Navbar.tsx

import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

const Navbar: React.FC = () => {
  const { user, isAuthenticated, logout, hasRoleOrAbove } = useAuth();
  const navigate = useNavigate();

  const linkBaseClasses =
    "px-3 py-1 rounded-md text-sm font-medium transition-colors";
  const inactiveClasses = "text-gray-600 hover:text-gray-900 hover:bg-gray-100";
  const activeClasses = "bg-gray-900 text-white";

  async function handleLogout() {
    await logout();
    navigate("/login");
  }

  return (
    <nav className="w-full border-b bg-white">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        {/* Brand */}
        <div
          className="text-lg font-semibold cursor-pointer"
          onClick={() => navigate("/")}
        >
          MLS Frontend
        </div>

        {/* Left nav links */}
        <div className="flex items-center gap-2">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `${linkBaseClasses} ${
                isActive ? activeClasses : inactiveClasses
              }`
            }
          >
            Listings
          </NavLink>

          <NavLink
            to="/owner"
            className={({ isActive }) =>
              `${linkBaseClasses} ${
                isActive ? activeClasses : inactiveClasses
              }`
            }
          >
            Owner Dashboard
          </NavLink>

          {hasRoleOrAbove("ADMIN") && (
            <NavLink
              to="/admin/users"
              className={({ isActive }) =>
                `${linkBaseClasses} ${
                  isActive ? activeClasses : inactiveClasses
                }`
              }
            >
              Admin
            </NavLink>
          )}

          {/* Account (any logged-in user) */}
          {isAuthenticated && (
            <NavLink
              to="/account"
              className={({ isActive }) =>
                `${linkBaseClasses} ${
                  isActive ? activeClasses : inactiveClasses
                }`
              }
            >
              Account
            </NavLink>
          )}

          {/* Billing – members/admins will likely care the most */}
          {isAuthenticated && hasRoleOrAbove("USER") && (
            <NavLink
              to="/billing"
              className={({ isActive }) =>
                `${linkBaseClasses} ${
                  isActive ? activeClasses : inactiveClasses
                }`
              }
            >
              Billing
            </NavLink>
          )}
        </div>

        {/* Right side: auth status */}
        <div className="flex items-center gap-3 text-sm">
          {isAuthenticated && user ? (
            <>
              <span className="text-gray-600 hidden sm:inline">
                {user.email} ({user.role})
              </span>
              <button
                onClick={handleLogout}
                className="px-3 py-1 rounded-md border text-gray-700 hover:bg-gray-100"
              >
                Logout
              </button>
            </>
          ) : (
            <button
              onClick={() => navigate("/login")}
              className="px-3 py-1 rounded-md border text-gray-700 hover:bg-gray-100"
            >
              Login
            </button>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;

