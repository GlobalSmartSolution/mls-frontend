// src/tenant/tenantTypes.ts

export type TenantId = string;

export type Tenant = {
  id: TenantId;
  name?: string;
  /** Optional human-readable label (e.g. brokerage name). */
  label?: string;
  /** Optional plan, useful for SaaS billing later. */
  plan?: "FREE" | "PRO" | "TEAM" | "ENTERPRISE";
  /** Optional metadata bag (keeps core type small). */
  metadata?: Record<string, unknown>;
};

/**
 * A small helper type you can use when defining objects
 * that must always be tenant-scoped.
 */
export type TenantScoped<T = unknown> = T & {
  tenantId: TenantId;
};
