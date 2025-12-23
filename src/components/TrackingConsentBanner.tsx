// src/components/TrackingConsentBanner.tsx
import React from "react";
import { useAnalytics } from "../hooks/useAnalytics";

const TrackingConsentBanner: React.FC = () => {
  const { consent, setConsent } = useAnalytics();

  if (consent !== "unknown") {
    return null;
  }

  return (
    <div className="fixed inset-x-0 bottom-0 z-40">
      <div className="mx-auto max-w-6xl px-4 pb-4">
        <div className="rounded-2xl border bg-white shadow-lg p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="text-sm">
            <p className="font-semibold">Analytics & usage tracking</p>
            <p className="text-gray-600">
              We use anonymous usage data to help the site owner understand
              which listings and filters are most useful. You can opt out at
              any time.
            </p>
          </div>
          <div className="flex gap-2 justify-end">
            <button
              type="button"
              onClick={() => setConsent("denied")}
              className="px-3 py-2 text-sm rounded-xl border border-gray-300 bg-white hover:bg-gray-50"
            >
              Decline
            </button>
            <button
              type="button"
              onClick={() => setConsent("granted")}
              className="px-3 py-2 text-sm rounded-xl bg-gray-900 text-white hover:bg-gray-800"
            >
              Allow tracking
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TrackingConsentBanner;
