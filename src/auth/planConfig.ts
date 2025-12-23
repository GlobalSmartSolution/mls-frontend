// src/auth/planConfig.ts

export type PlanId = "FREE" | "PRO" | "ENTERPRISE";

export type Capability =
  | "VIEW_LISTINGS"
  | "VIEW_OWNER_DASHBOARD"
  | "VIEW_DETAILED_ANALYTICS"
  | "MANAGE_USERS";

export const planCapabilities: Record<PlanId, Capability[]> = {
  FREE: ["VIEW_LISTINGS"],
  PRO: ["VIEW_LISTINGS", "VIEW_OWNER_DASHBOARD", "VIEW_DETAILED_ANALYTICS"],
  ENTERPRISE: [
    "VIEW_LISTINGS",
    "VIEW_OWNER_DASHBOARD",
    "VIEW_DETAILED_ANALYTICS",
    "MANAGE_USERS",
  ],
};

