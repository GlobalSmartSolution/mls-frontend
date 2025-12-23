// src/auth/RequireRole.tsx
import React from "react";
import { Navigate, useLocation } from "react-router-dom";
// Adjust this import if your hook is exported differently
import { useAuth } from "./AuthContext";

/**
 * Supported roles in the app.
 *
 * Hierarchy (low → high):
 * USER < MEMBER < OWNER < ADMIN
 */
export type Role = "USER" | "MEMBER" | "OWNER" | "ADMIN";

const ROLE_RANK: Record<Role, number> = {
  USER: 1,
  MEMBER: 2,
  OWNER: 3,
  ADMIN: 4,
};

/**
 * Compare the user's role to the minimum required role.
 */
function hasAtLeastRole(
  userRole: Role | undefined | null,
  minRole: Role
): boolean {
  if (!userRole) {
    return false;
  }

  const userRank = ROLE_RANK[userRole];
  const minRank = ROLE_RANK[minRole];

  if (!userRank || !minRank) {
    // If somehow we get an unknown role, fail closed
    return false;
  }

  return userRank >= minRank;
}

interface RequireRoleProps {
  /**
   * Minimum role required to access this route.
   * Defaults to "USER" (i.e., any logged-in user).
   */
  minRole?: Role;

  /**
   * Optional explicit allow-list; if provided, user must have
   * one of these roles OR satisfy minRole.
   *
   * Example:
   *  <RequireRole allowRoles={["OWNER", "ADMIN"]}>...</RequireRole>
   */
  allowRoles?: Role[];

  /**
   * Optional custom fallback UI to render when access is denied.
   * If not provided, a default "Access Restricted" message is shown.
   */
  fallback?: React.ReactNode;

  children: React.ReactNode;
}

/**
 * Route-level guard that:
 *  - Redirects unauthenticated users to /login
 *  - Checks the current user's role against minRole / allowRoles
 *  - Shows a clear "Access Restricted" message if unauthorized
 *
 * This component expects the auth context to provide:
 *   { user, loading }
 *
 * where user.role is a string like "USER" | "MEMBER" | "OWNER" | "ADMIN".
 */
const RequireRole: React.FC<RequireRoleProps> = ({
  minRole = "USER",
  allowRoles,
  fallback,
  children,
}) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  // Still loading auth state → show a lightweight placeholder
  if (loading) {
    return (
      <div className="p-4 text-sm text-gray-500">
        Checking your permissions…
      </div>
    );
  }

  // Not logged in → send to login, but remember where they came from
  if (!user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location }}
      />
    );
  }

  // Normalise role; treat missing role as "USER"
  const userRole = ((user as any).role as Role) || "USER";

  // Role checks
  const inAllowList =
    Array.isArray(allowRoles) && allowRoles.includes(userRole);

  const meetsMinimum = hasAtLeastRole(userRole, minRole);

  const isAllowed = inAllowList || meetsMinimum;

  if (!isAllowed) {
    if (fallback) {
      return <>{fallback}</>;
    }

    return (
      <div className="p-6 text-center">
        <h1 className="text-xl font-semibold mb-2">Access Restricted</h1>
        <p className="text-gray-600 mb-3">
          Your account does not have permission to access this page.
        </p>
        <p className="text-xs text-gray-400">
          Required role: <strong>{minRole}</strong> • Your role:{" "}
          <strong>{userRole}</strong>
        </p>
      </div>
    );
  }

  // Authorized → render the protected content
  return <>{children}</>;
};

export default RequireRole;
