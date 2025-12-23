// src/api/leads.ts

import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db } from "../auth/firebase";

/**
 * Shape of a lead document that will be stored in Firestore.
 *
 * Collection: "leads"
 *
 * Example document:
 * {
 *   listingMlsNumber: "C1234567",
 *   listingId: "internal-id-or-null",
 *   name: "John Doe",
 *   email: "john@example.com",
 *   phone: "+1 416 555 1234",
 *   message: "I'm interested in booking a viewing.",
 *   userId: "firebase-uid",
 *   userEmail: "loggedin@example.com",
 *   tenantId: "tenant-1",
 *   createdAt: <serverTimestamp>
 * }
 */
export interface LeadInput {
  listingMlsNumber?: string | null;
  listingId?: string | null;
  name: string;
  email: string;
  phone?: string;
  message?: string;
  userId?: string | null;
  userEmail?: string | null;
  tenantId?: string | null;
}

/**
 * Creates a new lead document in Firestore.
 *
 * This function is intentionally simple and does not enforce validation.
 * Callers (e.g., the lead form on ListingDetailsPage) should ensure that
 * required fields like `name` and `email` are provided.
 */
export async function createLead(input: LeadInput): Promise<void> {
  const payload = {
    listingMlsNumber: input.listingMlsNumber ?? null,
    listingId: input.listingId ?? null,
    name: input.name,
    email: input.email,
    phone: input.phone ?? null,
    message: input.message ?? null,
    userId: input.userId ?? null,
    userEmail: input.userEmail ?? null,
    tenantId: input.tenantId ?? null,
    createdAt: serverTimestamp(),
  };

  await addDoc(collection(db, "leads"), payload);
}
