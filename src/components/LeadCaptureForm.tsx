import React, { useState } from "react";
import { useAnalytics } from "../hooks/useAnalytics";
import { useAuth } from "../auth/AuthContext";
import { useTenant } from "../tenant/useTenant";
import { createLead } from "../services/leadService";

export type LeadCaptureFormProps = {
  listingId?: string;
  listingAddress?: string;
  source?: string; // e.g. "listing_details", "search_sidebar"
};

const LeadCaptureForm: React.FC<LeadCaptureFormProps> = ({
  listingId,
  listingAddress,
  source = "listing_details",
}) => {
  const { trackEvent, sessionId } = useAnalytics();
  const { user } = useAuth();
  const { tenantId } = useTenant();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [leadType, setLeadType] = useState<"buy" | "sell" | "other">("buy");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!fullName.trim()) {
      setError("Please enter your name.");
      return;
    }

    if (!email.trim() && !phone.trim()) {
      setError("Please provide at least an email or a phone number.");
      return;
    }

    setSubmitting(true);

    const payload = {
      tenantId,
      listingId,
      listingAddress,
      source,
      leadType,
      fullName,
      email: email || null,
      phone: phone || null,
      message: message || null,
      userId: user?.uid ?? null,
      sessionId: sessionId ?? null,
    };

    // 1) Track analytics event (in-memory + Firestore via useAnalytics)
    trackEvent("lead_captured", payload);

    // 2) Persist as a Lead document in Firestore
    try {
      await createLead(payload);
      setSubmitted(true);

      // Reset the form (optional)
      setFullName("");
      setEmail("");
      setPhone("");
      setMessage("");
      setLeadType("buy");
    } catch (err) {
      console.error("[lead] Failed to save lead to Firestore", err);
      setError("Something went wrong while saving your inquiry. Please try again.");
      setSubmitted(false);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-3 rounded-2xl border bg-white p-4 shadow-sm"
    >
      <div className="mb-1">
        <h2 className="text-sm font-semibold text-gray-900">
          Request more info
        </h2>
        {listingAddress && (
          <p className="mt-0.5 text-xs text-gray-500">
            About: <span className="font-medium">{listingAddress}</span>
          </p>
        )}
      </div>

      {error && (
        <p className="text-xs text-red-600 bg-red-50 border border-red-100 rounded px-2 py-1">
          {error}
        </p>
      )}

      {submitted && !error && (
        <p className="text-xs text-green-700 bg-green-50 border border-green-100 rounded px-2 py-1">
          Thanks! Your request was received. The owner will review it shortly.
        </p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">
            Full name
          </label>
          <input
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full rounded-md border px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
            placeholder="Jane Doe"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">
            I&apos;m looking to
          </label>
          <select
            value={leadType}
            onChange={(e) =>
              setLeadType(e.target.value as "buy" | "sell" | "other")
            }
            className="w-full rounded-md border px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
          >
            <option value="buy">Buy</option>
            <option value="sell">Sell</option>
            <option value="other">Just browsing / other</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">
            Email
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-md border px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
            placeholder="you@example.com"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">
            Phone
          </label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full rounded-md border px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
            placeholder="+1 (555) 123-4567"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-gray-700 mb-1">
          Message (optional)
        </label>
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="w-full rounded-md border px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
          rows={3}
          placeholder="Tell us a bit about your timeline, budget, and what you're looking for."
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex items-center justify-center rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
      >
        {submitting ? "Sending..." : "Send inquiry"}
      </button>

      <p className="text-[11px] text-gray-400">
        By submitting, you agree to be contacted about this property and
        related real estate services.
      </p>
    </form>
  );
};

export default LeadCaptureForm;
