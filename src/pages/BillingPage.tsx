import React from "react";
import { useAuth } from "../auth/AuthContext";
import PageHeader from "../components/PageHeader";

const BillingPage: React.FC = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-6">
        <PageHeader title="Billing & Subscription" subtitle="Loading billing details…" />
        <p className="text-sm text-gray-600">Please wait.</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-6">
        <PageHeader
          title="Billing & Subscription"
          subtitle="Please log in to view billing information."
        />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 space-y-4">
      <PageHeader
        title="Billing & Subscription"
        subtitle="This page will manage your SaaS subscription, plans, and billing provider integration."
      />

      <div className="bg-white border rounded-xl shadow-sm p-4 space-y-4 text-sm">
        <p className="text-gray-600">
          This is a placeholder for your SaaS subscription management. Later,
          this page will integrate with a billing provider (Stripe, etc.) to
          manage plans for tenant{" "}
          <span className="font-mono">{user.tenantId}</span>.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <span className="text-xs text-gray-500">Current tenant</span>
            <p className="font-medium text-gray-900">{user.tenantId ?? "N/A"}</p>
          </div>

          <div>
            <span className="text-xs text-gray-500">Current role</span>
            <p className="font-medium text-gray-900 uppercase">{user.role}</p>
          </div>
        </div>

        <div className="border-t pt-3 text-xs text-gray-500 space-y-1">
          <p>
            Subscription status, next billing date, upgrade/downgrade options,
            and invoices will appear here in the future.
          </p>
          <p>
            The user role and tenant shown above are pulled directly from
            Firestore via <code>AuthContext</code>.
          </p>
        </div>
      </div>
    </div>
  );
};

export default BillingPage;
