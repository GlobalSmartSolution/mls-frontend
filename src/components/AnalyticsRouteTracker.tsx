// src/components/AnalyticsRouteTracker.tsx
import React from "react";
import { useLocation } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { trackEvent } from "../analytics/track";

const AnalyticsRouteTracker: React.FC = () => {
  const location = useLocation();
  const { user, loading } = useAuth();

  // Dedupe: prevents accidental duplicate writes for the same route
  const lastKeyRef = React.useRef<string | null>(null);

  // If tenant changes (e.g., different login), reset dedupe so tracking resumes correctly
  React.useEffect(() => {
    lastKeyRef.current = null;
  }, [user?.tenantId]);

  React.useEffect(() => {
    if (loading) {
      return;
    }

    // Don't attempt to track until we actually know the tenantId
    if (!user?.tenantId) {
      return;
    }

    const key = `${location.pathname}?${location.search}`;

    if (lastKeyRef.current === key) {
      return;
    }

    lastKeyRef.current = key;

    trackEvent(
      "route_view",
      {
        path: location.pathname,
        search: location.search,
      },
      user
    );
  }, [
    location.pathname,
    location.search,
    loading,
    user?.uid,
    user?.tenantId,
    user?.role,
  ]);

  return null;
};

export default AnalyticsRouteTracker;
