// src/App.tsx
import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import ListingsPage from "./pages/ListingsPage";
import ListingDetailsPage from "./pages/ListingDetailsPage";
import OwnerDashboard from "./pages/OwnerDashboard";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import AdminUsersPage from "./pages/AdminUsersPage";
import AccountPage from "./pages/AccountPage";
import BillingPage from "./pages/BillingPage";
import DebugPage from "./pages/DebugPage";
import LeadsPage from "./pages/LeadsPage";

import AppHeader from "./components/AppHeader";
import AnalyticsRouteTracker from "./components/AnalyticsRouteTracker";

import { AuthProvider } from "./auth/AuthContext";
import RequireAuth from "./auth/RequireAuth";
import RequireRole from "./auth/RequireRole";

const App: React.FC = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        {/* Global route tracking (currently a no-op, safe) */}
        <AnalyticsRouteTracker />

        <div className="min-h-screen flex flex-col bg-gray-50">
          {/* Header with nav + auth controls */}
          <AppHeader />

          <main className="flex-1">
            <Routes>
              {/* Public routes */}
              <Route path="/" element={<ListingsPage />} />
              <Route path="/listings" element={<ListingsPage />} />
              <Route
                path="/listing/:mlsNumber"
                element={<ListingDetailsPage />}
              />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/debug" element={<DebugPage />} />

              {/* Auth-protected routes */}
              <Route element={<RequireAuth />}>
                <Route path="/account" element={<AccountPage />} />
                <Route path="/billing" element={<BillingPage />} />
                <Route path="/leads" element={<LeadsPage />} />

                {/* Role-protected routes */}
                <Route
                  path="/owner/dashboard"
                  element={
                    <RequireRole minRole="OWNER">
                      <OwnerDashboard />
                    </RequireRole>
                  }
                />
                <Route
                  path="/admin/users"
                  element={
                    <RequireRole minRole="ADMIN">
                      <AdminUsersPage />
                    </RequireRole>
                  }
                />
              </Route>

              {/* Fallback: unknown routes → listings */}
              <Route path="*" element={<ListingsPage />} />
            </Routes>
          </main>
        </div>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
