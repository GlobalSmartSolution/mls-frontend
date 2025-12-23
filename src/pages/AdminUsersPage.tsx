// src/pages/AdminUsersPage.tsx

import React, { useEffect, useState } from "react";
import {
  collection,
  onSnapshot,
  orderBy,
  query,
  DocumentData,
  doc,
  updateDoc,
} from "firebase/firestore";
import { db } from "../auth/firebase";
import { useAuth } from "../auth/AuthContext";
import PageHeader from "../components/PageHeader";
import type { Role } from "../auth/RequireRole";

type AdminUser = {
  id: string;
  email: string;
  displayName: string | null;
  role: Role;
  tenantId: string | null;
  planId: string | null;
  disabled: boolean;
  createdAt: Date | null;
  raw: DocumentData;
};

const ROLE_OPTIONS: Role[] = ["USER", "MEMBER", "OWNER", "ADMIN"];

const AdminUsersPage: React.FC = () => {
  const { user: currentUser } = useAuth();

  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingUserId, setSavingUserId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Subscribe to the "users" collection in Firestore
    const usersRef = collection(db, "users");
    const q = query(usersRef, orderBy("createdAt", "desc"));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const next: AdminUser[] = snapshot.docs.map((docSnap) => {
          const data = docSnap.data() as DocumentData;

          const email =
            (data.email as string | undefined) ||
            (data.authEmail as string | undefined) ||
            "";
          const displayName =
            (data.displayName as string | undefined) ?? null;
          const roleRaw = (data.role as string | undefined) ?? "USER";
          const role = roleRaw.toUpperCase() as Role;

          const tenantId =
            (data.tenantId as string | undefined | null) ?? null;
          const planId =
            (data.planId as string | undefined | null) ?? null;
          const disabled =
            (data.disabled as boolean | undefined | null) ?? false;

          const createdAtRaw = data.createdAt;
          const createdAt =
            createdAtRaw && typeof createdAtRaw.toDate === "function"
              ? (createdAtRaw.toDate() as Date)
              : null;

          return {
            id: docSnap.id,
            email,
            displayName,
            role,
            tenantId,
            planId,
            disabled,
            createdAt,
            raw: data,
          };
        });

        setUsers(next);
        setLoading(false);
        setError(null);
      },
      (err) => {
        console.error("Error loading users:", err);
        setError(err.message ?? "Failed to load users");
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  async function handleRoleChange(userId: string, newRole: Role) {
    try {
      setSavingUserId(userId);
      setError(null);

      const userRef = doc(db, "users", userId);
      await updateDoc(userRef, { role: newRole });

      // onSnapshot will update the UI automatically
    } catch (err: any) {
      console.error("Error updating role:", err);
      setError(err?.message ?? "Failed to update role");
    } finally {
      setSavingUserId(null);
    }
  }

  async function handleToggleDisabled(userToToggle: AdminUser) {
    try {
      setSavingUserId(userToToggle.id);
      setError(null);

      const userRef = doc(db, "users", userToToggle.id);
      await updateDoc(userRef, { disabled: !userToToggle.disabled });
    } catch (err: any) {
      console.error("Error toggling disabled:", err);
      setError(err?.message ?? "Failed to update user status");
    } finally {
      setSavingUserId(null);
    }
  }

  const isSaving = (userId: string) => savingUserId === userId;

  return (
    <div className="space-y-6">
      <PageHeader
        title="User management"
        subtitle="View users, their roles, tenants, and status. Use this page to manage access for your MLS frontend."
      />

      {/* Info / note about current admin */}
      <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4 text-[11px] text-slate-300">
        <p className="mb-1">
          You are signed in as{" "}
          <span className="font-medium">
            {currentUser?.email ?? "unknown"}
          </span>{" "}
          with role{" "}
          <span className="font-mono text-[10px] uppercase bg-slate-900/80 border border-slate-700/70 rounded px-1.5 py-0.5">
            {currentUser?.role ?? "?"}
          </span>
          .
        </p>
        <p className="text-slate-400">
          This admin view reads from the <code>users</code> collection
          in Firestore. Changes you make here (role / disabled) update
          those documents directly.
        </p>
      </div>

      {/* Error banner */}
      {error && (
        <div className="bg-rose-950/60 border border-rose-800 rounded-xl px-4 py-3 text-[11px] text-rose-100">
          {error}
        </div>
      )}

      {/* Main table */}
      <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-100">
              Users
            </h2>
            <p className="text-[11px] text-slate-400">
              Listing users from Firestore collection{" "}
              <code>users</code>. Sorted by <code>createdAt</code>{" "}
              (newest first), if available.
            </p>
          </div>
          <div className="text-right text-[10px] text-slate-500">
            <div>
              Total users:{" "}
              <span className="font-mono text-[10px] text-slate-300">
                {users.length}
              </span>
            </div>
            {loading && <div>Loading…</div>}
          </div>
        </div>

        {users.length === 0 && !loading ? (
          <p className="text-[11px] text-slate-400">
            No users found in the <code>users</code> collection.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-[11px]">
              <thead className="bg-slate-900/80 text-[10px] uppercase tracking-wide text-slate-400">
                <tr>
                  <th className="px-2 py-1 font-medium">User</th>
                  <th className="px-2 py-1 font-medium">Role</th>
                  <th className="px-2 py-1 font-medium">Tenant</th>
                  <th className="px-2 py-1 font-medium">Plan</th>
                  <th className="px-2 py-1 font-medium">Status</th>
                  <th className="px-2 py-1 font-medium">Created</th>
                  <th className="px-2 py-1 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-slate-950/60">
                {users.map((u) => {
                  const createdLabel = u.createdAt
                    ? u.createdAt.toLocaleString()
                    : "—";

                  const isCurrent = currentUser?.uid === u.id;

                  return (
                    <tr
                      key={u.id}
                      className="border-b border-slate-800/70 align-top"
                    >
                      {/* User identity */}
                      <td className="px-2 py-1">
                        <div className="flex flex-col gap-0.5">
                          <span className="text-slate-100">
                            {u.displayName || "—"}
                          </span>
                          <span className="font-mono text-[10px] text-slate-400">
                            {u.email || "no-email"}
                          </span>
                          <span className="font-mono text-[9px] text-slate-500">
                            {u.id}
                          </span>
                          {isCurrent && (
                            <span className="inline-flex items-center px-1.5 py-0.5 rounded-full bg-emerald-900/40 text-emerald-200 text-[9px] border border-emerald-700/60">
                              You
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Role */}
                      <td className="px-2 py-1">
                        <div className="flex flex-col gap-1">
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-slate-900/80 border border-slate-700/70 text-[10px] uppercase tracking-wide">
                            {u.role}
                          </span>
                          <select
                            value={u.role}
                            disabled={isSaving(u.id)}
                            onChange={(e) =>
                              handleRoleChange(
                                u.id,
                                e.target.value as Role
                              )
                            }
                            className="mt-1 bg-slate-950 border border-slate-700 rounded px-1.5 py-0.5 text-[10px] text-slate-200"
                          >
                            {ROLE_OPTIONS.map((r) => (
                              <option key={r} value={r}>
                                {r}
                              </option>
                            ))}
                          </select>
                        </div>
                      </td>

                      {/* Tenant */}
                      <td className="px-2 py-1">
                        <div className="flex flex-col gap-0.5">
                          <span className="font-mono text-[10px] text-slate-300">
                            {u.tenantId ?? "—"}
                          </span>
                          <span className="text-[10px] text-slate-500">
                            tenantId
                          </span>
                        </div>
                      </td>

                      {/* Plan */}
                      <td className="px-2 py-1">
                        <div className="flex flex-col gap-0.5">
                          <span className="font-mono text-[10px] text-slate-300">
                            {u.planId ?? "—"}
                          </span>
                          <span className="text-[10px] text-slate-500">
                            planId
                          </span>
                        </div>
                      </td>

                      {/* Status */}
                      <td className="px-2 py-1">
                        <div className="flex flex-col gap-1">
                          <span
                            className={
                              u.disabled
                                ? "inline-flex items-center px-2 py-0.5 rounded-full bg-rose-900/40 text-rose-200 text-[10px]"
                                : "inline-flex items-center px-2 py-0.5 rounded-full bg-emerald-900/40 text-emerald-200 text-[10px]"
                            }
                          >
                            {u.disabled ? "Disabled" : "Active"}
                          </span>
                        </div>
                      </td>

                      {/* Created */}
                      <td className="px-2 py-1 whitespace-nowrap text-[10px] text-slate-400">
                        {createdLabel}
                      </td>

                      {/* Actions */}
                      <td className="px-2 py-1">
                        <div className="flex flex-col gap-1">
                          <button
                            type="button"
                            disabled={isSaving(u.id) || isCurrent}
                            onClick={() => handleToggleDisabled(u)}
                            className="px-2 py-0.5 rounded border border-slate-700 text-[10px] text-slate-100 hover:bg-slate-900 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {u.disabled ? "Enable" : "Disable"}
                          </button>
                          {isSaving(u.id) && (
                            <span className="text-[9px] text-slate-500">
                              Saving…
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminUsersPage;
