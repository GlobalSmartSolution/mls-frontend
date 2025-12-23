// src/services/leadService.ts

import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { db } from "../auth/firebase";
import { Lead, LeadActivity, LeadStatus } from "../types/lead";

const leadsCollection = collection(db, "leads");

// Small helper to build a random id for activities
function randomId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    // @ts-ignore
    return crypto.randomUUID();
  }
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

// Firestore Timestamp → Date
function toDate(value: any): Date {
  if (!value) return new Date();
  if (value instanceof Date) return value;
  if (value.toDate) return value.toDate();
  return new Date(value);
}

// Map raw Firestore doc data → Lead
function mapLead(docId: string, data: any): Lead {
  const activitiesRaw: any[] = Array.isArray(data.activities)
    ? data.activities
    : [];

  const activities: LeadActivity[] = activitiesRaw.map((act) => ({
    id: act.id ?? randomId(),
    type: act.type ?? "note",
    createdAt: toDate(act.createdAt),
    createdByUserId: act.createdByUserId ?? null,
    createdByName: act.createdByName ?? null,
    text: act.text ?? "",
    fromStatus: act.fromStatus ?? null,
    toStatus: act.toStatus ?? null,
  }));

  const lead: Lead = {
    id: docId,
    tenantId: data.tenantId ?? "default-tenant",

    createdAt: toDate(data.createdAt),
    updatedAt: data.updatedAt ? toDate(data.updatedAt) : null,

    name: data.name ?? "",
    email: data.email ?? null,
    phone: data.phone ?? null,
    message: data.message ?? null,

    source: data.source ?? null,
    listingId: data.listingId ?? null,
    listingAddressLine: data.listingAddressLine ?? null,
    listingCity: data.listingCity ?? null,

    status: (data.status as LeadStatus) ?? "new",
    lastContactedAt: data.lastContactedAt
      ? toDate(data.lastContactedAt)
      : null,

    activities,
  };

  return lead;
}

// ---------- CREATE ----------

export type CreateLeadInput = {
  tenantId: string;
  name: string;
  email?: string | null;
  phone?: string | null;
  message?: string | null;
  source?: string | null;
  listingId?: string | null;
  listingAddressLine?: string | null;
  listingCity?: string | null;
};

export async function createLead(input: CreateLeadInput): Promise<string> {
  const nowTs = serverTimestamp();

  const initialActivity = {
    id: randomId(),
    type: "note",
    createdAt: nowTs,
    text: "Lead created",
    createdByUserId: null,
    createdByName: null,
    fromStatus: null,
    toStatus: "new",
  };

  const docRef = await addDoc(leadsCollection, {
    tenantId: input.tenantId,
    name: input.name,
    email: input.email ?? null,
    phone: input.phone ?? null,
    message: input.message ?? null,
    source: input.source ?? "listing",
    listingId: input.listingId ?? null,
    listingAddressLine: input.listingAddressLine ?? null,
    listingCity: input.listingCity ?? null,

    status: "new",
    lastContactedAt: null,
    activities: [initialActivity],

    createdAt: nowTs,
    updatedAt: nowTs,
  });

  return docRef.id;
}

// ---------- LIST ----------

export async function listLeads(
  tenantId: string
): Promise<Lead[]> {
  if (!tenantId) return [];

  const q = query(
    leadsCollection,
    where("tenantId", "==", tenantId),
    orderBy("createdAt", "desc"),
    limit(200)
  );

  const snapshot = await getDocs(q);

  const leads: Lead[] = snapshot.docs.map((docSnap) =>
    mapLead(docSnap.id, docSnap.data())
  );

  return leads;
}

// ---------- UPDATE STATUS ----------

export async function updateLeadStatus(
  leadId: string,
  newStatus: LeadStatus,
  context?: {
    userId?: string | null;
    userName?: string | null;
  }
): Promise<void> {
  const ref = doc(leadsCollection, leadId);
  const snap = await getDoc(ref);

  if (!snap.exists()) {
    throw new Error("Lead not found");
  }

  const data: any = snap.data();
  const prevStatus: LeadStatus = data.status ?? "new";

  const nowTs = serverTimestamp();

  const prevActivities: any[] = Array.isArray(data.activities)
    ? data.activities
    : [];

  const activity = {
    id: randomId(),
    type: "status_change",
    createdAt: nowTs,
    createdByUserId: context?.userId ?? null,
    createdByName: context?.userName ?? null,
    text: `Status changed from ${prevStatus} to ${newStatus}`,
    fromStatus: prevStatus,
    toStatus: newStatus,
  };

  await updateDoc(ref, {
    status: newStatus,
    updatedAt: nowTs,
    lastContactedAt:
      newStatus === "contacted" || newStatus === "qualified"
        ? nowTs
        : data.lastContactedAt ?? null,
    activities: [...prevActivities, activity],
  });
}

// ---------- ADD NOTE / ACTIVITY ----------

export async function addLeadNote(
  leadId: string,
  noteText: string,
  context?: {
    userId?: string | null;
    userName?: string | null;
  }
): Promise<void> {
  if (!noteText.trim()) return;

  const ref = doc(leadsCollection, leadId);
  const snap = await getDoc(ref);

  if (!snap.exists()) {
    throw new Error("Lead not found");
  }

  const data: any = snap.data();
  const nowTs = serverTimestamp();

  const prevActivities: any[] = Array.isArray(data.activities)
    ? data.activities
    : [];

  const activity = {
    id: randomId(),
    type: "note",
    createdAt: nowTs,
    createdByUserId: context?.userId ?? null,
    createdByName: context?.userName ?? null,
    text: noteText.trim(),
    fromStatus: data.status ?? null,
    toStatus: data.status ?? null,
  };

  await updateDoc(ref, {
    updatedAt: nowTs,
    activities: [...prevActivities, activity],
  });
}
