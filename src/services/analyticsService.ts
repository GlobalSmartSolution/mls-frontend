// src/services/analyticsService.ts

import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db } from "../auth/firebase";
import { AnalyticsEvent } from "../types/analytics";

export async function persistAnalyticsEvent(event: AnalyticsEvent) {
  const { id, ...rest } = event;

  await addDoc(collection(db, "analytics_events"), {
    ...rest,
    clientEventId: id,
    createdAt: serverTimestamp(),
  });
}
