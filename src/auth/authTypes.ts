// src/auth/authTypes.ts

export type Role = "USER" | "MEMBER" | "ADMIN";

export interface AppUser {
  id: string;
  email: string;
  phone: string;
  role: Role;
  /**
   * Tenant / workspace / brokerage identifier.
   * This lets you later scope data per customer.
   */
  tenantId?: string;
}

