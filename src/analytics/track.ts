// src/analytics/track.ts
import { addDoc, collection, serverTimestamp, Timestamp } from "firebase/firestore";
import { db } from "../lib/firebase";
import type { AppUser } from "../auth/AuthContext";

const ANALYTICS_ENABLED =
  String(import.meta.env.VITE_ANALYTICS_ENABLED || "").toLowerCase() === "true";

const isDev = String(import.meta.env.DEV) === "true";

export async function trackEvent(
  name: string,
  props: Record<string, unknown>,
  user: AppUser | null
): Promise<void> {
  try {
    if (!ANALYTICS_ENABLED) {
      if (isDev) console.debug("[analytics] disabled; skipping", name);
      return;
    }
    if (!db) {
      if (isDev) console.debug("[analytics] db missing; skipping", name);
      return;
    }

    const tenantId = user?.tenantId ?? null;
    if (!tenantId) {
      if (isDev) console.debug("[analytics] tenantId missing; skipping", name);
      return;
    }

    const ref = collection(db, "tenants", tenantId, "events");

    await addDoc(ref, {
      name,
      props,
      createdAt: serverTimestamp(),
      createdAtClient: Timestamp.now(),
      userId: user?.uid ?? null,
      role: user?.role ?? null,
    });

    if (isDev) console.debug("[analytics] wrote", { name, tenantId });
} catch (err) {
  console.error("[analytics] write failed", err);
  return;
}

}
