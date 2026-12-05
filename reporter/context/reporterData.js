// Adapt the shared API representation to the Reporter display labels.
export function toReporterReport(report) {
  return {
    ...report,
    userId: report.reporterId,
    createdAt: report.submittedAt,
    status: report.status === 'Resolved' && report.rating != null ? 'Rated' : report.status,
  };
}

// Preserve the current photo when a mutation response omits it.
export function upsertReport(reports, report) {
  const existing = reports.find((item) => item.id === report.id);
  const normalized = toReporterReport({ ...existing, ...report });
  return existing
    ? reports.map((item) => item.id === report.id ? normalized : item)
    : [normalized, ...reports];
}
