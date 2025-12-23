// src/pages/OwnerDashboard.tsx
import React from "react";
import {
  collection,
  onSnapshot,
  orderBy,
  query,
  where,
  limit,
  Timestamp,
} from "firebase/firestore";
import { db } from "../lib/firebase";
import { useAuth } from "../auth/AuthContext";

type TenantEvent = {
  id: string;
  name: string;
  props?: Record<string, unknown>;
  createdAt?: Timestamp | null;
  userId?: string | null;
  role?: string | null;
};

function toDateSafe(ts: Timestamp | null | undefined): Date | null {
  if (!ts) return null;
  try {
    return ts.toDate();
  } catch {
    return null;
  }
}

function getStringProp(
  props: Record<string, unknown> | undefined,
  key: string
): string | null {
  const v = props?.[key];
  return typeof v === "string" ? v : null;
}

function mapSnapToEvents(snap: any): TenantEvent[] {
  return snap.docs.map((d: any) => {
    const data = d.data() as any;
    return {
      id: d.id,
      name: String(data?.name ?? ""),
      props: (data?.props as Record<string, unknown> | undefined) ?? undefined,
      createdAt: (data?.createdAt as Timestamp | undefined) ?? null,
      userId: (data?.userId as string | undefined) ?? null,
      role: (data?.role as string | undefined) ?? null,
    };
  });
}

const OwnerDashboard: React.FC = () => {
  const { user } = useAuth();

  const [routeEvents, setRouteEvents] = React.useState<TenantEvent[]>([]);
  const [listingEvents, setListingEvents] = React.useState<TenantEvent[]>([]);
  const [allRecentEvents, setAllRecentEvents] = React.useState<TenantEvent[]>([]);

  const [loadingRoutes, setLoadingRoutes] = React.useState(true);
  const [loadingListings, setLoadingListings] = React.useState(true);
  const [loadingRecent, setLoadingRecent] = React.useState(true);

  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    setError(null);

    if (!db) {
      setRouteEvents([]);
      setListingEvents([]);
      setAllRecentEvents([]);
      setLoadingRoutes(false);
      setLoadingListings(false);
      setLoadingRecent(false);
      setError("Firestore is not configured.");
      return;
    }

    const tenantId = user?.tenantId ?? null;
    if (!tenantId) {
      setRouteEvents([]);
      setListingEvents([]);
      setAllRecentEvents([]);
      setLoadingRoutes(false);
      setLoadingListings(false);
      setLoadingRecent(false);
      setError("No tenantId found on your user profile.");
      return;
    }

    const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
    const since = Timestamp.fromDate(new Date(Date.now() - sevenDaysMs));

    const ref = collection(db, "tenants", tenantId, "events");

    // A) route_view events (Top pages)
    setLoadingRoutes(true);
    const qRoutes = query(
      ref,
      where("name", "==", "route_view"),
      where("createdAt", ">=", since),
      orderBy("createdAt", "desc"),
      limit(500)
    );

    const unsubRoutes = onSnapshot(
      qRoutes,
      (snap) => {
        setRouteEvents(mapSnapToEvents(snap));
        setLoadingRoutes(false);
      },
      (err) => {
        console.error("OwnerDashboard route_view snapshot error:", err);
        setRouteEvents([]);
        setLoadingRoutes(false);
        setError(err?.message ?? "Failed to load route analytics.");
      }
    );

    // B) view_listing events (Top listing views)
    setLoadingListings(true);
    const qListings = query(
      ref,
      where("name", "==", "view_listing"),
      where("createdAt", ">=", since),
      orderBy("createdAt", "desc"),
      limit(500)
    );

    const unsubListings = onSnapshot(
      qListings,
      (snap) => {
        setListingEvents(mapSnapToEvents(snap));
        setLoadingListings(false);
      },
      (err) => {
        console.error("OwnerDashboard view_listing snapshot error:", err);
        setListingEvents([]);
        setLoadingListings(false);
        setError(err?.message ?? "Failed to load listing analytics.");
      }
    );

    // C) All recent events (Recent feed + total events)
    setLoadingRecent(true);
    const qRecent = query(
      ref,
      where("createdAt", ">=", since),
      orderBy("createdAt", "desc"),
      limit(500)
    );

    const unsubRecent = onSnapshot(
      qRecent,
      (snap) => {
        setAllRecentEvents(mapSnapToEvents(snap));
        setLoadingRecent(false);
      },
      (err) => {
        console.error("OwnerDashboard recent snapshot error:", err);
        setAllRecentEvents([]);
        setLoadingRecent(false);
        setError(err?.message ?? "Failed to load recent events.");
      }
    );

    return () => {
      unsubRoutes();
      unsubListings();
      unsubRecent();
    };
  }, [user?.tenantId]);

  const loading = loadingRoutes || loadingListings || loadingRecent;

  // ---- Derived analytics ----
  const totalEvents = allRecentEvents.length;

  const topPaths = React.useMemo(() => {
    const counts = new Map<string, number>();

    for (const e of routeEvents) {
      const path = getStringProp(e.props, "path") ?? "(unknown)";
      counts.set(path, (counts.get(path) ?? 0) + 1);
    }

    return Array.from(counts.entries()).sort((a, b) => b[1] - a[1]).slice(0, 10);
  }, [routeEvents]);

  const topListings = React.useMemo(() => {
    const counts = new Map<string, number>();

    for (const e of listingEvents) {
      const mls = getStringProp(e.props, "mlsNumber");
      if (!mls) continue;
      counts.set(mls, (counts.get(mls) ?? 0) + 1);
    }

    return Array.from(counts.entries()).sort((a, b) => b[1] - a[1]).slice(0, 10);
  }, [listingEvents]);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-semibold text-gray-900">Owner Dashboard</h1>
      <p className="mt-1 text-sm text-gray-600">
        Tenant analytics (last 7 days)
      </p>

      {error && (
        <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
          <div className="mt-1 text-xs text-red-700">
            If this mentions an index, click the “Create index” link in the Firebase error.
          </div>
        </div>
      )}

      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-xl bg-white shadow-sm border border-gray-100 px-4 py-3">
          <div className="text-sm text-gray-600">Total events</div>
          <div className="mt-1 text-2xl font-semibold text-gray-900 tabular-nums">
            {loading ? "…" : totalEvents.toLocaleString()}
          </div>
        </div>

        <div className="rounded-xl bg-white shadow-sm border border-gray-100 px-4 py-3">
          <div className="text-sm text-gray-600">Route views</div>
          <div className="mt-1 text-2xl font-semibold text-gray-900 tabular-nums">
            {loading ? "…" : routeEvents.length.toLocaleString()}
          </div>
        </div>

        <div className="rounded-xl bg-white shadow-sm border border-gray-100 px-4 py-3">
          <div className="text-sm text-gray-600">Tenant</div>
          <div className="mt-1 text-sm font-medium text-gray-900 break-all">
            {user?.tenantId ?? "—"}
          </div>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-xl bg-white shadow-sm border border-gray-100 p-4">
          <h2 className="text-sm font-semibold text-gray-900">Top pages</h2>
          <p className="mt-1 text-xs text-gray-600">
            Most viewed routes (route_view)
          </p>

          <div className="mt-4 space-y-2">
            {!loading && topPaths.length === 0 && (
              <div className="text-sm text-gray-600">No route data yet.</div>
            )}

            {topPaths.map(([path, count]) => (
              <div
                key={path}
                className="flex items-center justify-between rounded-lg border border-gray-100 px-3 py-2"
              >
                <div className="text-sm text-gray-900 truncate">{path}</div>
                <div className="text-sm font-semibold text-gray-900 tabular-nums">
                  {count}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl bg-white shadow-sm border border-gray-100 p-4">
          <h2 className="text-sm font-semibold text-gray-900">Top listing views</h2>
          <p className="mt-1 text-xs text-gray-600">
            Most viewed listings (view_listing)
          </p>

          <div className="mt-4 space-y-2">
            {!loading && topListings.length === 0 && (
              <div className="text-sm text-gray-600">No listing views yet.</div>
            )}

            {topListings.map(([mls, count]) => (
              <div
                key={mls}
                className="flex items-center justify-between rounded-lg border border-gray-100 px-3 py-2"
              >
                <div className="text-sm font-mono text-gray-900">MLS {mls}</div>
                <div className="text-sm font-semibold text-gray-900 tabular-nums">
                  {count}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl bg-white shadow-sm border border-gray-100 p-4">
          <h2 className="text-sm font-semibold text-gray-900">Recent events</h2>
          <p className="mt-1 text-xs text-gray-600">Latest activity (all types)</p>

          <div className="mt-4 space-y-2">
            {allRecentEvents.slice(0, 20).map((e) => {
              const dt = toDateSafe(e.createdAt);
              const when = dt ? dt.toLocaleString() : "pending…";
              const path = getStringProp(e.props, "path");
              const mls = getStringProp(e.props, "mlsNumber");

              return (
                <div
                  key={e.id}
                  className="rounded-lg border border-gray-100 px-3 py-2"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="text-sm font-medium text-gray-900">{e.name}</div>
                    <div className="text-xs text-gray-500">{when}</div>
                  </div>

                  {(path || mls) && (
                    <div className="mt-1 text-xs text-gray-700 truncate">
                      {path ? `path: ${path}` : null}
                      {path && mls ? " • " : null}
                      {mls ? `mls: ${mls}` : null}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default OwnerDashboard;
