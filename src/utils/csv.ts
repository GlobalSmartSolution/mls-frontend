import { AnalyticsEvent } from "../types/analytics";

export function eventsToCsv(events: AnalyticsEvent[]): string {
  const headers = ["id", "eventType", "timestamp", "sessionId", "path", "metadata"];

  const rows = events.map((e) => {
    const metadataString = e.metadata ? JSON.stringify(e.metadata) : "";
    return [
      e.id,
      e.eventType,
      e.timestamp,
      e.sessionId,
      e.path ?? "",
      metadataString.replace(/"/g, '""')
    ];
  });

  const csvLines = [
    headers.join(","),
    ...rows.map((row) => row.map((cell) => `"${cell}"`).join(","))
  ];

  return csvLines.join("\n");
}

export function downloadCsv(content: string, filename: string) {
  const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
