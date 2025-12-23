// src/services/tenantService.ts

import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  setDoc,
  updateDoc,
  where,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../auth/firebase";

export type TenantBranding = {
  logoUrl?: string | null;
  primaryColor?: string | null;
  accentColor?: string | null;
  brokerageName?: string | null;
  contactEmail?: string | null;
  contactPhone?: string | null;
};

export type Tenant = TenantBranding & {
  id: string;
  name: string;
  slug: string;
  plan?: "FREE" | "PRO" | "ENTERPRISE";
  isActive?: boolean;
  createdAt?: any;
  updatedAt?: any;
  ownerUserId?: string | null;
};

const tenantsCollection = collection(db, "tenants");

/**
 * Get a tenant by its ID (document ID in the "tenants" collection).
 */
export async function getTenantById(
  tenantId: string
): Promise<Tenant | null> {
  if (!tenantId) return null;

  const ref = doc(tenantsCollection, tenantId);
  const snap = await getDoc(ref);

  if (!snap.exists()) {
    return null;
  }

  const data = snap.data() as any;

  return {
    id: snap.id,
    name: data.name ?? "",
    slug: data.slug ?? snap.id,
    plan: data.plan ?? "FREE",
    isActive: data.isActive ?? true,
    createdAt: data.createdAt ?? null,
    updatedAt: data.updatedAt ?? null,
    ownerUserId: data.ownerUserId ?? null,

    // Branding fields
    logoUrl: data.logoUrl ?? null,
    primaryColor: data.primaryColor ?? null,
    accentColor: data.accentColor ?? null,
    brokerageName: data.brokerageName ?? null,
    contactEmail: data.contactEmail ?? null,
    contactPhone: data.contactPhone ?? null,
  };
}

/**
 * Create or update a tenant document.
 * If the document does not exist, it will be created.
 */
export async function upsertTenant(
  tenantId: string,
  input: {
    name: string;
    slug: string;
    ownerUserId?: string | null;
    plan?: "FREE" | "PRO" | "ENTERPRISE";
    isActive?: boolean;

    // Branding
    logoUrl?: string | null;
    primaryColor?: string | null;
    accentColor?: string | null;
    brokerageName?: string | null;
    contactEmail?: string | null;
    contactPhone?: string | null;
  }
): Promise<void> {
  if (!tenantId) {
    throw new Error("upsertTenant: tenantId is required");
  }

  const ref = doc(tenantsCollection, tenantId);

  const payload = {
    name: input.name,
    slug: input.slug,
    ownerUserId: input.ownerUserId ?? null,
    plan: input.plan ?? "FREE",
    isActive: input.isActive ?? true,

    // Branding fields
    logoUrl: input.logoUrl ?? null,
    primaryColor: input.primaryColor ?? null,
    accentColor: input.accentColor ?? null,
    brokerageName: input.brokerageName ?? null,
    contactEmail: input.contactEmail ?? null,
    contactPhone: input.contactPhone ?? null,

    updatedAt: serverTimestamp(),
  };

  const existing = await getDoc(ref);
  if (existing.exists()) {
    await updateDoc(ref, payload);
  } else {
    await setDoc(ref, {
      ...payload,
      createdAt: serverTimestamp(),
    });
  }
}

/**
 * (Optional) List tenants for admin views.
 */
export async function listTenants(): Promise<Tenant[]> {
  const q = query(tenantsCollection, where("isActive", "!=", false));
  const snapshot = await getDocs(q);

  return snapshot.docs.map((docSnap) => {
    const data = docSnap.data() as any;

    return {
      id: docSnap.id,
      name: data.name ?? "",
      slug: data.slug ?? docSnap.id,
      plan: data.plan ?? "FREE",
      isActive: data.isActive ?? true,
      createdAt: data.createdAt ?? null,
      updatedAt: data.updatedAt ?? null,
      ownerUserId: data.ownerUserId ?? null,

      // Branding fields
      logoUrl: data.logoUrl ?? null,
      primaryColor: data.primaryColor ?? null,
      accentColor: data.accentColor ?? null,
      brokerageName: data.brokerageName ?? null,
      contactEmail: data.contactEmail ?? null,
      contactPhone: data.contactPhone ?? null,
    } as Tenant;
  });
}
