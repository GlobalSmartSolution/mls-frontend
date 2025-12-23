// src/types/lead.ts

export type LeadStatus =
  | "new"
  | "contacted"
  | "qualified"
  | "closed_won"
  | "closed_lost";

export type LeadActivityType = "note" | "status_change";

export type LeadActivity = {
  id: string;
  type: LeadActivityType;
  createdAt: Date;
  createdByUserId?: string | null;
  createdByName?: string | null;
  text: string;
  fromStatus?: LeadStatus | null;
  toStatus?: LeadStatus | null;
};

export type Lead = {
  id: string;
  tenantId: string;

  createdAt: Date;
  updatedAt: Date | null;

  name: string;
  email?: string | null;
  phone?: string | null;
  message?: string | null;

  source?: string | null;
  listingId?: string | null;
  listingAddressLine?: string | null;
  listingCity?: string | null;

  status: LeadStatus;
  lastContactedAt?: Date | null;

  activities?: LeadActivity[];
};
