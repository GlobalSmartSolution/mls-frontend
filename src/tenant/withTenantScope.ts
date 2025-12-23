// src/tenant/withTenantScope.ts

import { TenantId, TenantScoped } from "./tenantTypes";

/**
 * Attach tenantId to any object in a safe way.
 * - If the object already has a tenantId, we keep it (unless overrideTenantId is passed).
 * - Otherwise we attach the given tenantId.
 */
export function withTenantScope<T extends object>(
  payload: T,
  tenantId: TenantId,
  options?: { override?: boolean }
): TenantScoped<T> {
  const hasTenantId = Object.prototype.hasOwnProperty.call(payload, "tenantId");

  if (hasTenantId && !options?.override) {
    // @ts-expect-error – payload already has tenantId, trust the caller
    return payload;
  }

  return {
    ...(payload as any),
    tenantId,
  };
}
