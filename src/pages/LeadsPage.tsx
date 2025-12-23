// src/pages/LeadsPage.tsx

import React, { useEffect, useMemo, useState } from "react";
import { useTenant } from "../tenant/useTenant";
import { useAuth } from "../auth/AuthContext";
import {
  listLeads,
  updateLeadStatus,
  addLeadNote,
} from "../services/leadService";
import { Lead, LeadStatus, LeadActivity } from "../types/lead";

const STATUS_LABELS: Record<LeadStatus, string> = {
  new: "New",
  contacted: "Contacted",
  qualified: "Qualified",
  closed_won: "Closed – Won",
  closed_lost: "Closed – Lost",
};

const STATUS_ORDER: Record<LeadStatus, number> = {
  new: 0,
  contacted: 1,
  qualified: 2,
  closed_won: 3,
  closed_lost: 4,
};

type StatusFilter = LeadStatus | "all";

type SortOption = "newest" | "oldest" | "status";

const LeadsPage: React.FC = () => {
  const { tenantId } = useTenant();
  const { user } = useAuth();

  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [sortOption, setSortOption] = useState<SortOption>("newest");

  const [expandedLeadId, setExpandedLeadId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState<Record<string, string>>({});
  const [savingStatusId, setSavingStatusId] = useState<string | null>(null);
  const [savingNoteId, setSavingNoteId] = useState<string | null>(null);

  // -------- Load leads --------

  useEffect(() => {
    const load = async () => {
      if (!tenantId) {
        setError("No tenant ID available. Cannot load leads.");
        return;
      }

      try {
        setLoading(true);
        setError(null);
        const result = await listLeads(tenantId);
        setLeads(result);
      } catch (err: any) {
        console.error(err);
        setError(err.message ?? "Failed to load leads.");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [tenantId]);

  // -------- Derived: filtered + sorted leads --------

  const filteredLeads = useMemo(() => {
    let result = [...leads];

    if (statusFilter !== "all") {
      result = result.filter((l) => l.status === statusFilter);
    }

    const term = searchTerm.trim().toLowerCase();
    if (term) {
      result = result.filter((l) => {
        const haystack = [
          l.name,
          l.email,
          l.phone,
          l.message,
          l.listingId,
          l.listingAddressLine,
          l.listingCity,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();

        return haystack.includes(term);
      });
    }

    if (sortOption === "newest") {
      result.sort(
        (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
      );
    } else if (sortOption === "oldest") {
      result.sort(
        (a, b) => a.createdAt.getTime() - b.createdAt.getTime()
      );
    } else if (sortOption === "status") {
      result.sort((a, b) => {
        const diff =
          STATUS_ORDER[a.status] - STATUS_ORDER[b.status];
        if (diff !== 0) return diff;
        return b.createdAt.getTime() - a.createdAt.getTime();
      });
    }

    return result;
  }, [leads, statusFilter, searchTerm, sortOption]);

  // -------- Status change --------

  const handleStatusChange = async (
    leadId: string,
    newStatus: LeadStatus
  ) => {
    if (!newStatus) return;

    try {
      setSavingStatusId(leadId);
      setError(null);

      // Optimistic UI update
      setLeads((current) =>
        current.map((lead) =>
          lead.id === leadId ? { ...lead, status: newStatus } : lead
        )
      );

      await updateLeadStatus(leadId, newStatus, {
        userId: user?.uid ?? null,
        userName: user?.displayName ?? user?.email ?? null,
      });

      // Reload this lead from listLeads to refresh activities & timestamps
      if (tenantId) {
        const fresh = await listLeads(tenantId);
        setLeads(fresh);
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message ?? "Failed to update lead status.");
    } finally {
      setSavingStatusId(null);
    }
  };

  // -------- Notes / activity --------

  const handleToggleExpand = (leadId: string) => {
    setExpandedLeadId((prev) => (prev === leadId ? null : leadId));
  };

  const handleNoteChange = (leadId: string, value: string) => {
    setNoteDraft((prev) => ({
      ...prev,
      [leadId]: value,
    }));
  };

  const handleAddNote = async (leadId: string) => {
    const text = (noteDraft[leadId] || "").trim();
    if (!text) return;

    try {
      setSavingNoteId(leadId);
      setError(null);

      await addLeadNote(leadId, text, {
        userId: user?.uid ?? null,
        userName: user?.displayName ?? user?.email ?? null,
      });

      setNoteDraft((prev) => ({
        ...prev,
        [leadId]: "",
      }));

      if (tenantId) {
        const fresh = await listLeads(tenantId);
        setLeads(fresh);
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message ?? "Failed to add note.");
    } finally {
      setSavingNoteId(null);
    }
  };

  const renderActivityItem = (activity: LeadActivity) => {
    const dateString = activity.createdAt.toLocaleString();

    if (activity.type === "status_change") {
      return (
        <div
          key={activity.id}
          className="flex justify-between text-[11px] text-gray-700"
        >
          <div>
            <span className="font-semibold">
              Status change:
            </span>{" "}
            {activity.fromStatus
              ? STATUS_LABELS[activity.fromStatus]
              : "N/A"}{" "}
            →{" "}
            {activity.toStatus
              ? STATUS_LABELS[activity.toStatus]
              : "N/A"}
            {activity.createdByName && (
              <span className="ml-1 text-gray-500">
                by {activity.createdByName}
              </span>
            )}
          </div>
          <div className="text-gray-500">{dateString}</div>
        </div>
      );
    }

    // note
    return (
      <div
        key={activity.id}
        className="text-[11px] text-gray-700 border border-gray-100 rounded px-2 py-1 bg-gray-50"
      >
        <div className="flex justify-between mb-0.5">
          <span className="font-semibold">
            Note
            {activity.createdByName
              ? ` · ${activity.createdByName}`
              : ""}
          </span>
          <span className="text-gray-500">
            {dateString}
          </span>
        </div>
        <div className="whitespace-pre-wrap">
          {activity.text}
        </div>
      </div>
    );
  };

  // -------- Render --------

  if (!tenantId) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-6">
        <h1 className="text-xl font-semibold mb-2">
          Leads
        </h1>
        <p className="text-sm text-red-600">
          No tenant ID found. Leads are scoped per tenant.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">
            Leads
          </h1>
          <p className="text-sm text-gray-600">
            Track buyer & seller inquiries, update statuses, and log
            notes per lead.
          </p>
        </div>
      </div>

      {error && (
        <p className="text-sm text-red-600 bg-red-50 border border-red-100 px-2 py-1 rounded">
          {error}
        </p>
      )}

      {loading && (
        <p className="text-sm text-gray-600">Loading leads…</p>
      )}

      {/* Filters + search + sort */}
      <div className="flex flex-col md:flex-row md:items-end gap-3 bg-white border border-gray-100 rounded-xl shadow-sm p-3 text-sm">
        <div className="flex flex-col">
          <label className="text-xs font-semibold text-gray-700 mb-1">
            Status
          </label>
          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(
                e.target.value as StatusFilter
              )
            }
            className="border rounded px-2 py-1 text-sm"
          >
            <option value="all">All statuses</option>
            <option value="new">New</option>
            <option value="contacted">Contacted</option>
            <option value="qualified">Qualified</option>
            <option value="closed_won">Closed – Won</option>
            <option value="closed_lost">Closed – Lost</option>
          </select>
        </div>

        <div className="flex-1 flex flex-col">
          <label className="text-xs font-semibold text-gray-700 mb-1">
            Search
          </label>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) =>
              setSearchTerm(e.target.value)
            }
            className="border rounded px-2 py-1 text-sm w-full"
            placeholder="Search name, email, phone, message, listing…"
          />
        </div>

        <div className="flex flex-col">
          <label className="text-xs font-semibold text-gray-700 mb-1">
            Sort by
          </label>
          <select
            value={sortOption}
            onChange={(e) =>
              setSortOption(
                e.target.value as SortOption
              )
            }
            className="border rounded px-2 py-1 text-sm"
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="status">Status</option>
          </select>
        </div>
      </div>

      {/* Leads table */}
      <div className="bg-white border border-gray-100 rounded-xl shadow-sm overflow-hidden">
        <table className="min-w-full text-xs">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="px-3 py-2 text-left font-semibold text-gray-600">
                Lead
              </th>
              <th className="px-3 py-2 text-left font-semibold text-gray-600">
                Contact
              </th>
              <th className="px-3 py-2 text-left font-semibold text-gray-600">
                Listing
              </th>
              <th className="px-3 py-2 text-left font-semibold text-gray-600">
                Status
              </th>
              <th className="px-3 py-2 text-left font-semibold text-gray-600">
                Created
              </th>
              <th className="px-3 py-2 text-right font-semibold text-gray-600">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {filteredLeads.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-3 py-4 text-center text-sm text-gray-500"
                >
                  No leads match the current filters.
                </td>
              </tr>
            ) : (
              filteredLeads.map((lead) => {
                const isExpanded =
                  expandedLeadId === lead.id;
                const latestActivity =
                  (lead.activities || []).slice().sort(
                    (a, b) =>
                      b.createdAt.getTime() -
                      a.createdAt.getTime()
                  )[0] ?? null;

                return (
                  <React.Fragment key={lead.id}>
                    <tr className="border-b last:border-0">
                      <td className="px-3 py-2 align-top">
                        <div className="font-semibold text-gray-900">
                          {lead.name || "Unnamed lead"}
                        </div>
                        {lead.message && (
                          <div className="text-[11px] text-gray-600 line-clamp-2">
                            {lead.message}
                          </div>
                        )}
                      </td>
                      <td className="px-3 py-2 align-top">
                        {lead.email && (
                          <div className="text-[11px] text-gray-800">
                            {lead.email}
                          </div>
                        )}
                        {lead.phone && (
                          <div className="text-[11px] text-gray-700">
                            {lead.phone}
                          </div>
                        )}
                      </td>
                      <td className="px-3 py-2 align-top">
                        {lead.listingId && (
                          <div className="text-[11px] text-gray-800">
                            MLS #{lead.listingId}
                          </div>
                        )}
                        {(lead.listingAddressLine ||
                          lead.listingCity) && (
                          <div className="text-[11px] text-gray-600">
                            {lead.listingAddressLine}{" "}
                            {lead.listingCity &&
                              `· ${lead.listingCity}`}
                          </div>
                        )}
                      </td>
                      <td className="px-3 py-2 align-top">
                        <select
                          value={lead.status}
                          onChange={(e) =>
                            handleStatusChange(
                              lead.id,
                              e.target
                                .value as LeadStatus
                            )
                          }
                          disabled={
                            savingStatusId === lead.id
                          }
                          className="border rounded px-2 py-1 text-[11px]"
                        >
                          <option value="new">
                            New
                          </option>
                          <option value="contacted">
                            Contacted
                          </option>
                          <option value="qualified">
                            Qualified
                          </option>
                          <option value="closed_won">
                            Closed – Won
                          </option>
                          <option value="closed_lost">
                            Closed – Lost
                          </option>
                        </select>
                        {latestActivity && (
                          <div className="mt-1 text-[10px] text-gray-500">
                            Last activity:{" "}
                            {latestActivity.createdAt.toLocaleDateString()}
                          </div>
                        )}
                      </td>
                      <td className="px-3 py-2 align-top">
                        <div className="text-[11px] text-gray-700">
                          {lead.createdAt.toLocaleString()}
                        </div>
                      </td>
                      <td className="px-3 py-2 align-top text-right">
                        <button
                          type="button"
                          onClick={() =>
                            handleToggleExpand(lead.id)
                          }
                          className="inline-flex items-center px-2 py-1 text-[11px] rounded border border-gray-300 hover:bg-gray-50"
                        >
                          {isExpanded
                            ? "Hide activity"
                            : "View activity"}
                        </button>
                      </td>
                    </tr>

                    {isExpanded && (
                      <tr className="border-b last:border-0 bg-gray-50/60">
                        <td
                          colSpan={6}
                          className="px-4 py-3"
                        >
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                            <div className="md:col-span-2 space-y-2">
                              <div className="flex items-center justify-between">
                                <h3 className="text-xs font-semibold text-gray-800">
                                  Activity timeline
                                </h3>
                                <span className="text-[11px] text-gray-500">
                                  {(lead.activities || [])
                                    .length}{" "}
                                  entries
                                </span>
                              </div>

                              {(lead.activities || [])
                                .slice()
                                .sort(
                                  (a, b) =>
                                    b.createdAt.getTime() -
                                    a.createdAt.getTime()
                                )
                                .map((activity) =>
                                  renderActivityItem(
                                    activity
                                  )
                                )}

                              {(!lead.activities ||
                                lead.activities
                                  .length === 0) && (
                                <p className="text-[11px] text-gray-500">
                                  No activity logged yet.
                                </p>
                              )}
                            </div>

                            <div className="space-y-2">
                              <h3 className="text-xs font-semibold text-gray-800">
                                Add note
                              </h3>
                              <textarea
                                value={
                                  noteDraft[lead.id] ||
                                  ""
                                }
                                onChange={(e) =>
                                  handleNoteChange(
                                    lead.id,
                                    e.target.value
                                  )
                                }
                                rows={4}
                                className="w-full border rounded px-2 py-1 text-xs"
                                placeholder="Log a call, email, or important detail…"
                              />
                              <button
                                type="button"
                                disabled={
                                  savingNoteId ===
                                    lead.id ||
                                  !(
                                    noteDraft[
                                      lead.id
                                    ] || ""
                                  ).trim()
                                }
                                onClick={() =>
                                  handleAddNote(lead.id)
                                }
                                className="inline-flex items-center px-3 py-1.5 text-[11px] font-medium rounded-md bg-gray-900 text-white hover:bg-black disabled:opacity-60"
                              >
                                {savingNoteId ===
                                lead.id
                                  ? "Saving…"
                                  : "Save note"}
                              </button>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default LeadsPage;
