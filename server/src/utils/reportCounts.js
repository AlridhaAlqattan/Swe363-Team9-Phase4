import { Report } from '../models/Report.js';

const OPEN = { status: { $ne: 'Resolved' } };

// { [buildingId]: number of open reports }
export async function openReportsByBuilding() {
  const rows = await Report.aggregate([{ $match: OPEN }, { $group: { _id: '$buildingId', n: { $sum: 1 } } }]);
  return Object.fromEntries(rows.map((r) => [r._id, r.n]));
}

// { [userId]: { openReports, openAssignments } }
export async function openReportsByUser() {
  const [asReporter, asTechnician] = await Promise.all([
    Report.aggregate([{ $match: OPEN }, { $group: { _id: '$reporterId', n: { $sum: 1 } } }]),
    Report.aggregate([{ $match: { ...OPEN, technicianId: { $ne: null } } }, { $group: { _id: '$technicianId', n: { $sum: 1 } } }]),
  ]);
  const out = {};
  for (const r of asReporter) out[r._id] = { openReports: r.n, openAssignments: 0 };
  for (const r of asTechnician) out[r._id] = { openReports: out[r._id]?.openReports || 0, openAssignments: r.n };
  return out;
}
