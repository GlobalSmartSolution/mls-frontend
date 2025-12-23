// src/auth/RequireAuth.tsx

import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "./AuthContext";

type RequireAuthProps = {
  children: React.ReactNode;
};

const RequireAuth: React.FC<RequireAuthProps> = ({ children }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  // While auth is still resolving, show a simple loading state
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-500 text-sm">
        Checking your session...
      </div>
    );
  }

  // If no user, redirect to login and remember where they came from
  if (!user) {
    return (
      <Navigate
        to="/login"
        state={{ from: location.pathname || "/" }}
        replace
      />
    );
  }

  // Otherwise, render the protected content
  return <>{children}</>;
};

export default RequireAuth;

