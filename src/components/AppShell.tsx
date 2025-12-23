// src/components/AppShell.tsx
import React, { ReactNode } from "react";
import { NavLink } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import {
  getSidebarRoutesForSection,
  SidebarSection,
} from "../config/routes";

interface AppShellProps {
  children: ReactNode;
}

const linkBase =
  "flex items-center gap-2 px-2 py-1.5 rounded text-xs transition-colors";
const linkInactive =
  "text-slate-300 hover:bg-slate-900/70 hover:text-sky-200";
const linkActive =
  "bg-slate-900 text-sky-200 border border-slate-700 shadow-sm";

/**
 * Small helper to render a nav section (e.g. MAIN, OWNER, ADMIN).
 */
function SidebarSectionBlock({
  title,
  section,
  userRole,
}: {
  title: string;
  section: SidebarSection;
  userRole: string | null;
}) {
  const routes = getSidebarRoutesForSection(section, userRole as any);

  if (routes.length === 0) {
    return null;
  }

  return (
    <div className="mb-3">
      <p className="text-[10px] uppercase tracking-wide text-slate-500 mb-1">
        {title}
      </p>
      <nav className="space-y-1">
        {routes.map((route) => (
          <NavLink
            key={route.path}
            to={route.path}
            className={({ isActive }) =>
              [
                linkBase,
                isActive ? linkActive : linkInactive,
              ].join(" ")
            }
          >
            <span>{route.label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}

const AppShell: React.FC<AppShellProps> = ({ children }) => {
  const { user } = useAuth();
  const userRole = user?.role ?? null;

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      <div className="grid grid-cols-1 md:grid-cols-[200px,minmax(0,1fr)] gap-6">
        {/* Sidebar nav */}
        <aside className="md:border-r md:border-slate-800 md:pr-4 md:mr-2">
          <SidebarSectionBlock
            title="Navigation"
            section="MAIN"
            userRole={userRole}
          />

          <SidebarSectionBlock
            title="Owner / analytics"
            section="OWNER"
            userRole={userRole}
          />

          <SidebarSectionBlock
            title="Admin"
            section="ADMIN"
            userRole={userRole}
          />

          <SidebarSectionBlock
            title="Dev"
            section="DEV"
            userRole={userRole}
          />
        </aside>

        {/* Main content */}
        <section>{children}</section>
      </div>
    </div>
  );
};

export default AppShell;
