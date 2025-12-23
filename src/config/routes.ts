// src/config/routes.ts

/**
 * Central route configuration for the MLS Frontend SaaS app.
 *
 * This file is a single source of truth for:
 *  - URL paths
 *  - Human-readable labels
 *  - Layout type (PUBLIC vs APPSHELL)
 *  - Minimum role required (USER / MEMBER / OWNER / ADMIN)
 *  - Whether the route should appear in the sidebar navigation
 *
 * NOTE:
 *  - Actual enforcement is still done in App.tsx using <RequireAuth> and <RequireRole>.
 *  - This config is intended to drive navigation, docs, and future code generation.
 */

import type { Role } from "../auth/RequireRole";

/**
 * Layout type:
 *  - PUBLIC   → no AppShell/sidebar, used for marketing & auth pages
 *  - APPSHELL → authenticated area with sidebar + header
 */
export type LayoutType = "PUBLIC" | "APPSHELL";

/**
 * Sections used in the AppShell sidebar.
 *  - MAIN   → core app links (Listings, Account, Billing)
 *  - OWNER  → owner/analytics links (OWNER + ADMIN)
 *  - ADMIN  → admin console links (ADMIN only)
 *  - DEV    → debug/dev tools
 */
export type SidebarSection = "MAIN" | "OWNER" | "ADMIN" | "DEV";

/**
 * Route configuration shape.
 *
 * minRole semantics:
 *  - undefined / null → no role requirement (public route)
 *  - "USER"          → any authenticated user
 *  - "MEMBER"        → used if you distinguish team members
 *  - "OWNER"         → brokerage owner / team lead
 *  - "ADMIN"         → admin only
 */
export interface RouteConfig {
  path: string;
  label: string;
  description?: string;
  layout: LayoutType;
  /**
   * Minimum role required to access this route.
   * If omitted, route is considered public.
   */
  minRole?: Role | null;
  /**
   * Whether this route should appear in the AppShell sidebar navigation.
   */
  showInSidebar?: boolean;
  /**
   * Sidebar section where this route belongs (if showInSidebar is true).
   */
  sidebarSection?: SidebarSection;
}

/**
 * PUBLIC ROUTES
 *
 * These do NOT use the AppShell layout and do NOT require auth.
 * They are rendered inside the PublicLayout portion of App.tsx.
 */
export const publicRoutes: RouteConfig[] = [
  {
    path: "/",
    label: "Home",
    description: "Marketing homepage for MLS Frontend SaaS.",
    layout: "PUBLIC",
  },
  {
    path: "/listings",
    label: "Listings",
    description: "Public listings search and filters.",
    layout: "PUBLIC",
  },
  {
    path: "/listing/:mlsNumber",
    label: "Listing details",
    description: "Public detail page for a single MLS listing.",
    layout: "PUBLIC",
  },
  {
    path: "/login",
    label: "Login",
    description: "Email/password login page.",
    layout: "PUBLIC",
  },
  {
    path: "/register",
    label: "Register",
    description: "Signup page for new accounts.",
    layout: "PUBLIC",
  },
];

/**
 * APPSHELL ROUTES
 *
 * These are used for AppShell navigation and authenticated pages.
 * Access is constrained by minRole.
 *
 * NOTE:
 *  - Some routes here (e.g. /listings) actually render using the public layout
 *    in App.tsx but we still want them in the sidebar; that's fine because
 *    this config is primarily about links + permissions, not the rendering layout.
 */
export const appShellRoutes: RouteConfig[] = [
  // MAIN section (any authenticated user)
  {
    path: "/listings",
    label: "Listings",
    description: "Browse MLS listings (public page, linked from the app shell).",
    layout: "APPSHELL", // used as metadata only
    minRole: "USER",
    showInSidebar: true,
    sidebarSection: "MAIN",
  },
  {
    path: "/account",
    label: "My account",
    description: "Account profile and basic settings.",
    layout: "APPSHELL",
    minRole: "USER",
    showInSidebar: true,
    sidebarSection: "MAIN",
  },
  {
    path: "/billing",
    label: "Billing",
    description: "Subscription and billing settings.",
    layout: "APPSHELL",
    minRole: "USER",
    showInSidebar: true,
    sidebarSection: "MAIN",
  },

  // OWNER / ANALYTICS section (OWNER + ADMIN)
  {
    path: "/owner",
    label: "Owner dashboard",
    description: "Owner analytics dashboard (traffic, listings, leads).",
    layout: "APPSHELL",
    minRole: "OWNER",
    showInSidebar: true,
    sidebarSection: "OWNER",
  },
  {
    path: "/owner/dashboard",
    label: "Owner dashboard (alias)",
    description:
      "Alias for /owner; kept for convenience and future deep-linking.",
    layout: "APPSHELL",
    minRole: "OWNER",
    showInSidebar: false, // we only show /owner in the sidebar
    sidebarSection: "OWNER",
  },

  // ADMIN section (ADMIN only)
  {
    path: "/admin",
    label: "Users",
    description: "Admin user management (roles, tenants, plans).",
    layout: "APPSHELL",
    minRole: "ADMIN",
    showInSidebar: true,
    sidebarSection: "ADMIN",
  },
  {
    path: "/admin/users",
    label: "Users (alias)",
    description:
      "Alias for /admin; kept for backwards compatibility and docs.",
    layout: "APPSHELL",
    minRole: "ADMIN",
    showInSidebar: false,
    sidebarSection: "ADMIN",
  },

  // DEV / DEBUG section
  {
    path: "/debug",
    label: "Debug",
    description: "Internal debug tools and environment diagnostics.",
    layout: "APPSHELL",
    minRole: "USER",
    showInSidebar: true,
    sidebarSection: "DEV",
  },
];

/**
 * Optional helper: rank roles so that ADMIN > OWNER > MEMBER > USER.
 * This mirrors how <RequireRole minRole="OWNER"> is interpreted:
 *  - OWNER and ADMIN should both pass that check.
 */
const roleRank: Record<Role, number> = {
  USER: 1,
  MEMBER: 2,
  OWNER: 3,
  ADMIN: 4,
};

/**
 * Returns true if a user with the given role is allowed to access a route
 * according to the route's minRole definition.
 *
 * NOTE:
 *  - This is purely a helper for UI (e.g., whether to show a link).
 *  - Actual enforcement is still done via RequireAuth + RequireRole in App.tsx.
 */
export function canAccessRoute(route: RouteConfig, userRole: Role | null): boolean {
  // Public or non-role-gated route
  if (!route.minRole) {
    return true;
  }

  if (!userRole) {
    // No role → no access to role-gated routes
    return false;
  }

  const requiredRank = roleRank[route.minRole];
  const actualRank = roleRank[userRole];

  return actualRank >= requiredRank;
}

/**
 * Convenience selectors for building nav menus:
 *  - getSidebarRoutesForSection("MAIN", userRole)
 *  - getSidebarRoutesForSection("OWNER", userRole)
 *  - getSidebarRoutesForSection("ADMIN", userRole)
 *  - getSidebarRoutesForSection("DEV", userRole)
 */
export function getSidebarRoutesForSection(
  section: SidebarSection,
  userRole: Role | null
): RouteConfig[] {
  return appShellRoutes.filter((route) => {
    if (!route.showInSidebar) return false;
    if (route.sidebarSection !== section) return false;
    return canAccessRoute(route, userRole);
  });
}

/**
 * Helper: get all routes (public + AppShell) as a flat list.
 * Useful for docs, debugging, or building tooling around routes.
 */
export const allRoutes: RouteConfig[] = [...publicRoutes, ...appShellRoutes];
