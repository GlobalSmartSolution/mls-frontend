import React from "react";
import { AnalyticsEvent } from "../types/analytics";

interface Props {
  events: AnalyticsEvent[];
}

const EventsTable: React.FC<Props> = ({ events }) => {
  if (!events || events.length === 0) {
    return (
      <p className="text-sm text-gray-600">
        No events for this filter.
      </p>
    );
  }

  return (
    <div className="mt-4 overflow-x-auto border rounded-xl bg-white">
      <table className="min-w-full text-xs">
        <thead className="bg-gray-50 border-b">
          <tr>
            <th className="px-3 py-2 text-left font-medium text-gray-700">
              Time
            </th>
            <th className="px-3 py-2 text-left font-medium text-gray-700">
              Session
            </th>
            <th className="px-3 py-2 text-left font-medium text-gray-700">
              Type
            </th>
            <th className="px-3 py-2 text-left font-medium text-gray-700">
              Path / Context
            </th>
            <th className="px-3 py-2 text-left font-medium text-gray-700">
              Metadata (preview)
            </th>
          </tr>
        </thead>
        <tbody>
          {events.map((e, index) => {
            const anyEvent = e as any;

            // Try multiple timestamp fields (matches OwnerDashboard helpers)
            const rawTime =
              anyEvent.timestamp ??
              anyEvent.createdAt ??
              anyEvent.created_at ??
              anyEvent.time ??
              null;

            const timeString = rawTime
              ? new Date(rawTime).toLocaleString()
              : "-";

            // Try multiple path/context fields
            const path =
              anyEvent.path ??
              anyEvent.page ??
              anyEvent.url ??
              anyEvent.route ??
              anyEvent.metadata?.path ??
              anyEvent.payload?.path ??
              "";

            // Compact metadata preview
            const metaSource = anyEvent.metadata ?? anyEvent.payload ?? null;
            let metaPreview = "";
            if (metaSource) {
              try {
                const json = JSON.stringify(metaSource);
                metaPreview =
                  json.length > 120 ? json.slice(0, 117) + "..." : json;
              } catch {
                metaPreview = String(metaSource);
              }
            }

            const key =
              e.id ??
              `${e.sessionId ?? "session"}-${rawTime ?? "time"}-${
                e.eventType
              }-${index}`;

            return (
              <tr key={key} className="border-b last:border-0">
                <td className="px-3 py-2 text-gray-500 whitespace-nowrap">
                  {timeString}
                </td>
                <td className="px-3 py-2 font-mono text-[11px] max-w-[160px] truncate">
                  {e.sessionId ?? "unknown"}
                </td>
                <td className="px-3 py-2 text-gray-800 whitespace-nowrap">
                  {e.eventType}
                </td>
                <td className="px-3 py-2 text-gray-700 max-w-[260px] truncate">
                  {path || "-"}
                </td>
                <td className="px-3 py-2 text-gray-500 max-w-[260px] truncate">
                  {metaPreview}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default EventsTable;

