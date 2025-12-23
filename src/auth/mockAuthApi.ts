// src/auth/mockAuthApi.ts

import { AppUser, Role } from "./authTypes";

// In-memory store just for demo
let currentUser: AppUser | null = null;

// Fake ID generator
function generateId() {
  return Math.random().toString(36).slice(2);
}

// Demo tenant selector: later, this comes from backend.
function deriveTenantIdFromEmail(email: string): string {
  // Example: use domain as tenant
  const [, domain] = email.split("@");
  if (domain) {
    return domain.toLowerCase().replace(/\./g, "-");
  }
  return "default-tenant";
}

// Simulate login with email only (for demo).
export async function loginWithEmail(email: string): Promise<AppUser> {
  // Demo role logic:
  let role: Role = "USER";
  if (email.includes("+member") || email.includes(".member@")) {
    role = "MEMBER";
  }
  if (email.includes("+admin") || email.includes(".admin@")) {
    role = "ADMIN";
  }

  const tenantId = deriveTenantIdFromEmail(email);

  const user: AppUser = {
    id: generateId(),
    email,
    phone: "000-000-0000", // placeholder
    role,
    tenantId,
  };

  currentUser = user;
  return user;
}

export async function logoutApi(): Promise<void> {
  currentUser = null;
}

export async function getCurrentUser(): Promise<AppUser | null> {
  return currentUser;
}

