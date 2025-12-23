// src/hooks/useLeads.ts

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  collection,
  addDoc,
  serverTimestamp,
  query,
  where,
  orderBy,
  getDocs,
  doc,
  updateDoc,
} from "firebase/firestore";
import { db } from "../auth/firebase";
import { useAuth } from "../auth/AuthContext";

export type LeadStatus = "NEW" | "CONTACTED" | "CLOSED";

export interface LeadInput {
  name: string;
  email: string;
  phone?: string;
  message: string;
  source?: string;
  listingId?: string | null;
  listingAddressLine?: string | null;
  listingCity?: string | null;
  filterContext?: {
    minPrice?: number | null;
    maxPrice?: number | null;
    beds?: number | null;
    baths?: number | null;
    location?: string | null;
  };
}

export interface LeadRecord extends LeadInput {
  id: string;
  createdAt: Date | null;
  ownerId: string | null;
  ownerEmail: string | null;
  tenantId: string | null;
  status: LeadStatus;
  lastContactedAt?: Date | null;
  leadScore?: number;
  needsFollowUp?: boolean;
}

export interface LeadStats {
  total: number;
  new: number;
  contacted: number;
  closed: number;
}

// ---- helpers for scoring & follow-up ----

function computeLeadScore(lead: Partial<LeadRecord>): number {
  let score = 0;

  // Base score for just submitting a lead
  score += 10;

  // Has phone number → higher intent
  if (lead.phone && String(lead.phone).trim().length > 0) {
    score += 3;
  }

  // Longer message → more serious
  if (lead.message && lead.message.length > 200) {
    score += 4;
  } else if (lead.message && lead.message.length > 80) {
    score += 2;
  }

  // Specific listing vs generic inquiry
  if (lead.listingId) {
    score += 2;
  }

  // Has concrete budget filters
  const fc = lead.filterContext ?? {};
  const hasMin = fc.minPrice != null;
  const hasMax = fc.maxPrice != null;
  if (hasMin && hasMax) {
    score += 2;
  } else if (hasMin || hasMax) {
    score += 1;
  }

  // Has beds/baths defined
  if (fc.beds != null || fc.baths != null) {
    score += 1;
  }

  return score;
}

function computeNeedsFollowUp(lead: Partial<LeadRecord>): boolean {
  // Only care about NEW leads
  if (lead.status !== "NEW") return false;
  if (!lead.createdAt) return false;

  const now = new Date();
  const diffMs = now.getTime() - lead.createdAt.getTime();
  const diffDays = diffMs / (1000 * 60 * 60 * 24);

  // Example rule: NEW for 3+ days → needs follow-up
  return diffDays >= 3;
}

// --------------------------------------------

export function useLeads() {
  const { user } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [lastCreatedLead, setLastCreatedLead] = useState<LeadRecord | null>(
    null
  );

  const tenantId = (user as any)?.tenantId ?? "default-tenant";

  // Create a new lead (called from lead forms)
  const createLead = useCallback(
    async (input: LeadInput) => {
      setIsSubmitting(true);
      setError(null);

      try {
        const status: LeadStatus = "NEW";

        const docRef = await addDoc(collection(db, "leads"), {
          ...input,
          status,
          ownerId: user?.uid ?? null,
          ownerEmail: user?.email ?? null,
          tenantId,
          createdAt: serverTimestamp(),
          lastContactedAt: null,
        });

        const createdAt = new Date();
        const baseLead: LeadRecord = {
          id: docRef.id,
          createdAt,
          ownerId: user?.uid ?? null,
          ownerEmail: user?.email ?? null,
          tenantId,
          status,
          lastContactedAt: null,
          ...input,
        };

        const leadScore = computeLeadScore(baseLead);
        const needsFollowUp = computeNeedsFollowUp(baseLead);

        const enrichedLead: LeadRecord = {
          ...baseLead,
          leadScore,
          needsFollowUp,
        };

        setLastCreatedLead(enrichedLead);
        setLeads((prev) => [enrichedLead, ...prev]);
      } catch (err) {
        console.error("Error creating lead", err);
        setError("Unable to create lead");
      } finally {
        setIsSubmitting(false);
      }
    },
    [tenantId, user]
  );

  // Load all leads for this owner
  const loadLeadsForOwner = useCallback(async () => {
    if (!user) return;

    setIsLoading(true);
    setError(null);

    try {
      const leadsRef = collection(db, "leads");
      const q = query(
        leadsRef,
        where("ownerId", "==", user.uid),
        orderBy("createdAt", "desc")
      );

      const snapshot = await getDocs(q);
      const rows: LeadRecord[] = snapshot.docs.map((docSnap) => {
        const data = docSnap.data() as any;

        const createdAt: Date | null =
          data.createdAt?.toDate?.() ?? null;
        const lastContactedAt: Date | null =
          data.lastContactedAt?.toDate?.() ?? null;
        const status: LeadStatus = (data.status as LeadStatus) ?? "NEW";

        const base: LeadRecord = {
          id: docSnap.id,
          name: data.name,
          email: data.email,
          phone: data.phone,
          message: data.message,
          source: data.source,
          listingId: data.listingId,
          listingAddressLine: data.listingAddressLine,
          listingCity: data.listingCity,
          filterContext: data.filterContext ?? {},
          ownerId: data.ownerId ?? null,
          ownerEmail: data.ownerEmail ?? null,
          tenantId: data.tenantId ?? null,
          status,
          createdAt,
          lastContactedAt,
        };

        const leadScore = computeLeadScore(base);
        const needsFollowUp = computeNeedsFollowUp(base);

        return {
          ...base,
          leadScore,
          needsFollowUp,
        };
      });

      setLeads(rows);
    } catch (err) {
      console.error("Error loading leads", err);
      setError("Unable to load leads");
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  // Update lead status (NEW → CONTACTED → CLOSED)
  const updateLeadStatus = useCallback(
    async (leadId: string, status: LeadStatus) => {
      try {
        const now = new Date();

        // Optimistic update of local state
        setLeads((prev) =>
          prev.map((lead) => {
            if (lead.id !== leadId) return lead;

            const updated: LeadRecord = {
              ...lead,
              status,
              lastContactedAt:
                status === "CONTACTED" ? now : lead.lastContactedAt,
            };

            const leadScore = computeLeadScore(updated);
            const needsFollowUp = computeNeedsFollowUp(updated);

            return {
              ...updated,
              leadScore,
              needsFollowUp,
            };
          })
        );

        // Firestore update
        const ref = doc(db, "leads", leadId);
        const patch: any = { status };

        if (status === "CONTACTED") {
          patch.lastContactedAt = serverTimestamp();
        }

        await updateDoc(ref, patch);
      } catch (err) {
        console.error("Error updating lead status", err);
        setError("Unable to update lead status");
      }
    },
    []
  );

  // Derived lead stats (for dashboard cards)
  const leadStats: LeadStats = useMemo(() => {
    let total = leads.length;
    let newCount = 0;
    let contacted = 0;
    let closed = 0;

    leads.forEach((lead) => {
      if (lead.status === "NEW") newCount += 1;
      else if (lead.status === "CONTACTED") contacted += 1;
      else if (lead.status === "CLOSED") closed += 1;
    });

    return {
      total,
      new: newCount,
      contacted,
      closed,
    };
  }, [leads]);

  useEffect(() => {
    // page decides when to call loadLeadsForOwner
  }, []);

  return {
    leads,
    leadStats,
    isLoading,
    error,
    isSubmitting,
    lastCreatedLead,
    createLead,
    loadLeadsForOwner,
    updateLeadStatus,
  };
}
