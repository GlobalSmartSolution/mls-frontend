// src/hooks/useAnalytics.ts
import { useCallback } from "react";
import { useAuth } from "../auth/AuthContext";
import { trackEvent as trackTenantEvent } from "../analytics/track";

export type AnalyticsEventPayload = {
  type: string;
  route?: string;
  mlsNumber?: string;
  listingId?: string;
  filters?: Record<string, unknown>;
  extra?: Record<string, unknown>;
};

type TrackFilterMeta = {
  source?: string;
  page?: number;
  [key: string]: unknown;
};

export const useAnalytics = () => {
  const { user } = useAuth();

  /**
   * Canonical event writer for the app.
   * Writes tenant-scoped events to tenants/{tenantId}/events with schema:
   * { name, props, createdAt, createdAtClient, userId, role }
   */
  const trackEvent = useCallback(
    async (payload: AnalyticsEventPayload) => {
      try {
        // Require a tenantId; do NOT fall back to default-tenant
        if (!user?.tenantId) {
          if (import.meta.env.DEV) {
            // eslint-disable-next-line no-console
            console.debug("[analytics] No tenantId yet; skipping event", payload);
          }
          return;
        }

        const name = payload.type;

        const props: Record<string, unknown> = {
          // generic payload fields
          route: payload.route ?? null,
          mlsNumber: payload.mlsNumber ?? null,
          listingId: payload.listingId ?? null,
          filters: payload.filters ?? null,
          extra: payload.extra ?? null,
        };

        await trackTenantEvent(name, props, user);
      } catch (err: any) {
        if (import.meta.env.DEV) {
          // eslint-disable-next-line no-console
          console.error("[analytics] Failed to track event:", {
            message: err?.message,
            code: err?.code,
            raw: err,
            payload,
          });
        }
        // Fail silently in production
      }
    },
    [user]
  );

  /**
   * Used by ListingsPage. Keeps your current call-site unchanged.
   */
  const trackFilterApplied = useCallback(
    async (filters: Record<string, unknown>, meta?: TrackFilterMeta) => {
      await trackEvent({
        type: "filters_applied",
        route: window.location.pathname + window.location.search,
        filters,
        extra: meta ?? {},
      });
    },
    [trackEvent]
  );

  /**
   * Optional convenience: Route tracking that matches OwnerDashboard expectations.
   * OwnerDashboard looks for:
   *  - e.name === "route_view"
   *  - e.props.path (string)
   *  - e.props.search (string)
   */
  const trackRouteView = useCallback(
    async (path: string, search: string) => {
      if (!user?.tenantId) {
        if (import.meta.env.DEV) {
          // eslint-disable-next-line no-console
          console.debug("[analytics] No tenantId yet; skipping route_view", {
            path,
            search,
          });
        }
        return;
      }

      await trackTenantEvent(
        "route_view",
        {
          path,
          search,
        },
        user
      );
    },
    [user]
  );

  return {
    trackEvent,
    trackFilterApplied,
    trackRouteView,
  };
};

export default useAnalytics;
