// src/pages/DebugPage.tsx
import React, { useState } from "react";
import { useAuth } from "../auth/AuthContext";
import useAnalytics from "../hooks/useAnalytics";

type AppUser = {
  uid: string;
  email?: string | null;
  tenantId?: string | null;
  role?: string | null;
  [key: string]: unknown;
};

const DebugPage: React.FC = () => {
  const { user } = useAuth() as { user: AppUser | null };
  const { trackEvent } = useAnalytics();

  const [status, setStatus] = useState<string>("Idle");

  const handleSendTestEvent = async () => {
    setStatus("Sending...");
    try {
      await trackEvent({
        type: "test_event",
        route: "/debug",
        extra: {
          source: "DebugPage",
          timestamp: new Date().toISOString(),
        },
      });

      // Note: trackEvent may “skip” if tenantId is missing; we can reflect that
      if (!user?.tenantId) {
        setStatus("Skipped: No tenantId yet (check users/{uid}.tenantId).");
      } else {
        setStatus(
          `Event attempted. Check Firestore: tenants/${user.tenantId}/events (name = "test_event").`
        );
      }
    } catch (err) {
      console.error("[DebugPage] trackEvent threw:", err);
      setStatus("Error: trackEvent threw an exception (see console).");
    }
  };

  return (
    <div style={{ padding: "2rem" }}>
      <h1
        style={{
          fontSize: "1.5rem",
          fontWeight: "bold",
          marginBottom: "0.5rem",
        }}
      >
        Debug – Analytics Tester
      </h1>

      <p style={{ marginBottom: "1rem", color: "#4b5563" }}>
        This page helps verify that <code>useAnalytics</code> is writing events
        to Firestore under <code>tenants/&lt;tenantId&gt;/events</code>.
      </p>

      <section
        style={{
          marginBottom: "1.5rem",
          padding: "1rem",
          border: "1px solid #e5e7eb",
          borderRadius: "0.5rem",
          backgroundColor: "#f9fafb",
        }}
      >
        <h2
          style={{
            fontSize: "0.875rem",
            fontWeight: 600,
            marginBottom: "0.5rem",
          }}
        >
          Current user
        </h2>

        {user ? (
          <ul
            style={{
              fontSize: "0.875rem",
              color: "#374151",
              paddingLeft: 0,
              listStyle: "none",
            }}
          >
            <li>
              <strong>UID:</strong>{" "}
              <span style={{ fontFamily: "monospace" }}>{user.uid}</span>
            </li>
            <li>
              <strong>Email:</strong> {user.email || "-"}
            </li>
            <li>
              <strong>Role:</strong> {(user as any).role || "UNKNOWN"}
            </li>
            <li>
              <strong>Tenant:</strong>{" "}
              {user.tenantId ? (
                <span style={{ fontFamily: "monospace" }}>{user.tenantId}</span>
              ) : (
                <span style={{ color: "#b45309" }}>(missing tenantId)</span>
              )}
            </li>
          </ul>
        ) : (
          <p style={{ fontSize: "0.875rem", color: "#6b7280" }}>
            No user is signed in. Analytics events will not be written because
            tenant-scoped tracking requires <code>user.tenantId</code>.
          </p>
        )}
      </section>

      <section
        style={{
          padding: "1rem",
          border: "1px solid #e5e7eb",
          borderRadius: "0.5rem",
          backgroundColor: "#ffffff",
        }}
      >
        <h2
          style={{
            fontSize: "0.875rem",
            fontWeight: 600,
            marginBottom: "0.75rem",
          }}
        >
          Send a test analytics event
        </h2>

        <button
          type="button"
          onClick={handleSendTestEvent}
          disabled={!user}
          style={{
            padding: "0.5rem 1rem",
            borderRadius: "0.375rem",
            border: "1px solid #2563eb",
            backgroundColor: !user ? "#93c5fd" : "#2563eb",
            color: "#ffffff",
            fontSize: "0.875rem",
            fontWeight: 500,
            cursor: !user ? "not-allowed" : "pointer",
          }}
        >
          Send test_event to Firestore
        </button>

        <p
          style={{
            marginTop: "0.75rem",
            fontSize: "0.875rem",
            color: "#4b5563",
          }}
        >
          Status: <span style={{ fontWeight: 600 }}>{status}</span>
        </p>

        <p
          style={{
            marginTop: "0.5rem",
            fontSize: "0.75rem",
            color: "#6b7280",
          }}
        >
          In Firestore, look under{" "}
          <code>tenants / {"{tenantId}"} / events</code> for{" "}
          <code>name = "test_event"</code>. The details will be inside{" "}
          <code>props</code>.
        </p>
      </section>
    </div>
  );
};

export default DebugPage;
