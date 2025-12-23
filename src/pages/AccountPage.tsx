import React from "react";
import { useAuth } from "../auth/AuthContext";
import PageHeader from "../components/PageHeader";

const AccountPage: React.FC = () => {
  const { user, logout, loading } = useAuth();

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-6">
        <PageHeader title="My Account" subtitle="Loading your account…" />
        <p className="text-sm text-gray-600">Please wait.</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-6">
        <PageHeader
          title="My Account"
          subtitle="You are not currently signed in. Please log in to view your account details."
        />
        <p className="text-sm text-gray-600">
          Once you sign in, this page will show your profile, role, tenant, and
          session details.
        </p>
      </div>
    );
  }

  async function handleLogout() {
    try {
      await logout();
    } catch (err) {
      console.error("Logout failed", err);
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 space-y-4">
      <PageHeader
        title="My Account"
        subtitle="Manage your profile and account details. This will later connect to your real brokerage / office tenant."
      />

      <section className="bg-white border rounded-xl shadow-sm p-4 space-y-3">
        <h2 className="text-sm font-semibold text-gray-800">Profile information</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-sm">
          <div>
            <p className="text-xs text-gray-500">Email</p>
            <p className="font-medium text-gray-900">{user.email ?? "—"}</p>
          </div>

          <div>
            <p className="text-xs text-gray-500">Role</p>
            <p className="font-medium text-gray-900 uppercase text-xs inline-flex items-center px-2 py-0.5 rounded-full bg-slate-100">
              {user.role}
            </p>
          </div>

          <div>
            <p className="text-xs text-gray-500">Tenant ID</p>
            <p className="font-mono text-xs text-gray-900">
              {user.tenantId ?? "N/A"}
            </p>
          </div>
        </div>
      </section>

      <section className="bg-white border rounded-xl shadow-sm p-4 space-y-3">
        <h2 className="text-sm font-semibold text-gray-800">Session &amp; security</h2>
        <p className="text-xs text-gray-600">
          You&apos;re currently signed in to this MLS analytics workspace.
        </p>

        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center px-3 py-1.5 rounded-md border border-gray-300 text-sm text-gray-700 hover:bg-gray-100"
        >
          Logout
        </button>
      </section>
    </div>
  );
};

export default AccountPage;
