// src/tenant/TenantContext.tsx

import React, { createContext, useContext, useMemo } from "react";
import { Tenant, TenantId } from "./tenantTypes";
import { useAuth } from "../auth/AuthContext";

type TenantContextValue = {
  tenant: Tenant;
  tenantId: TenantId;
};

const DEFAULT_TENANT: Tenant = {
  id: "default-tenant",
  name: "Default Tenant",
  label: "Default Tenant",
  plan: "FREE",
};

const TenantContext = createContext<TenantContextValue>({
  tenant: DEFAULT_TENANT,
  tenantId: DEFAULT_TENANT.id,
});

export type TenantProviderProps = {
  children: React.ReactNode;
  explicitTenantId?: TenantId;
  explicitTenantName?: string;
};

export const TenantProvider: React.FC<TenantProviderProps> = ({
  children,
  explicitTenantId,
  explicitTenantName,
}) => {
  const { user } = useAuth();

  const value = useMemo<TenantContextValue>(() => {
    const id: TenantId =
      explicitTenantId ??
      (user?.tenantId as TenantId | undefined) ??
      DEFAULT_TENANT.id;

    const tenant: Tenant = {
      id,
      name: explicitTenantName ?? user?.tenantName ?? DEFAULT_TENANT.name,
      label: explicitTenantName ?? user?.tenantName ?? DEFAULT_TENANT.label,
      plan: (user?.plan as Tenant["plan"]) ?? DEFAULT_TENANT.plan,
    };

    return {
      tenant,
      tenantId: tenant.id,
    };
  }, [explicitTenantId, explicitTenantName, user]);

  return (
    <TenantContext.Provider value={value}>
      {children}
    </TenantContext.Provider>
  );
};

export function useTenantContext(): TenantContextValue {
  return useContext(TenantContext);
}
