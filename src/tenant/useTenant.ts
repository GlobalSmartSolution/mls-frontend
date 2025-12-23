// src/tenant/useTenant.ts

import { useTenantContext } from "./TenantContext";

export function useTenant() {
  const { tenant, tenantId } = useTenantContext();
  return { tenant, tenantId };
}
