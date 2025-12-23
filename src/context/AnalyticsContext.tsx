import React, { createContext, useContext, useEffect, useState } from "react";
import { AnalyticsEvent, AnalyticsEventType } from "../types/analytics";
import { getOrCreateSessionId } from "../utils/session";

const EVENTS_KEY = "analytics_events";
const CONSENT_KEY = "tracking_consent";

interface AnalyticsContextValue {
  events: AnalyticsEvent[];
  trackingEnabled: boolean;
  setTrackingEnabled: (enabled: boolean) => void;
  trackEvent: (
    type: AnalyticsEventType,
    payload?: { path?: string; metadata?: Record<string, unknown> }
  ) => void;
}

const AnalyticsContext = createContext<AnalyticsContextValue | undefined>(undefined);

export const AnalyticsProvider: React.FC<{ children: React.ReactNode }> = ({
  children
}) => {
  const [events, setEvents] = useState<AnalyticsEvent[]>([]);
  const [trackingEnabled, setTrackingEnabledState] = useState<boolean>(() => {
    const value = localStorage.getItem(CONSENT_KEY);
    return value === "true";
  });

  useEffect(() => {
    const raw = localStorage.getItem(EVENTS_KEY);
    if (raw) {
      try {
        setEvents(JSON.parse(raw));
      } catch {
        setEvents([]);
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(EVENTS_KEY, JSON.stringify(events));
  }, [events]);

  function setTrackingEnabled(enabled: boolean) {
    setTrackingEnabledState(enabled);
    localStorage.setItem(CONSENT_KEY, enabled ? "true" : "false");
  }

  function trackEvent(
    eventType: AnalyticsEventType,
    payload: { path?: string; metadata?: Record<string, unknown> } = {}
  ) {
    if (!trackingEnabled) return;

    const sessionId = getOrCreateSessionId();
    const event: AnalyticsEvent = {
      id: crypto.randomUUID(),
      eventType,
      timestamp: new Date().toISOString(),
      sessionId,
      path: payload.path,
      metadata: payload.metadata
    };

    setEvents((prev) => [...prev, event]);
  }

  const value: AnalyticsContextValue = {
    events,
    trackingEnabled,
    setTrackingEnabled,
    trackEvent
  };

  return <AnalyticsContext.Provider value={value}>{children}</AnalyticsContext.Provider>;
};

export function useAnalyticsContext() {
  const ctx = useContext(AnalyticsContext);
  if (!ctx) {
    throw new Error("useAnalyticsContext must be used within AnalyticsProvider");
  }
  return ctx;
}
