/**
 * CSV Export Utility
 * Converts spin history data to CSV format
 */

import type { SpinHistoryRecord } from "../services/localStorageService";

/**
 * Converts spin history records to CSV string
 *
 * @param history - Array of spin history records
 * @returns CSV formatted string
 */
export function generateCSV(history: SpinHistoryRecord[]): string {
  // CSV header
  const headers = ["ID", "Prize Name", "Prize Color", "Spin Date", "Spin Time"];

  // CSV rows
  const rows = history.map((record) => {
    const date = new Date(record.spinAt);
    return [
      record.id.toString(),
      record.prizeName,
      record.prize?.color || record.prize.color,
      date.toLocaleDateString(),
      date.toLocaleTimeString(),
    ]
      .map(escapeCSV)
      .join(",");
  });

  return [headers.join(","), ...rows].join("\n");
}

/**
 * Escapes special characters in CSV fields
 */
function escapeCSV(field: string): string {
  if (field.includes(",") || field.includes('"') || field.includes("\n")) {
    return `"${field.replace(/"/g, '""')}"`;
  }
  return field;
}
