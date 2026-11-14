// ---------------------------------------------------------------------------
// API layer.
//
// Every page talks to the server ONLY through the functions in this file.
// Right now they read/write a mock store kept in localStorage. To connect the
// real back-end, replace each function body with a fetch() call to the
// endpoint written above it — the pages do not need to change.
//
//   Example:
//     export async function getUsers() {
//       return request('/api/users');
//     }
// ---------------------------------------------------------------------------
import { seedBuildings, seedReports, seedUsers, sampleStatistics } from '../data/mockData.js';

const API_BASE = import.meta.env.VITE_API_URL || '';
const STORE_KEY = 'kfupm-admin-store-v1';
const DEMO_PASSWORD = 'admin123';

// Helper for the real back-end (unused while on mock data).
export async function request(path, { method = 'GET', body } = {}) {
  const token = localStorage.getItem('kfupm-admin-token');
  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(data.message || 'Request failed', data.fieldErrors);
  return data;
}

export class ApiError extends Error {
  constructor(message, fieldErrors = {}) {
    super(message);
    this.fieldErrors = fieldErrors;
  }
}

// ---- mock store ------------------------------------------------------------
const clone = (v) => JSON.parse(JSON.stringify(v));
const wait = (ms = 150) => new Promise((r) => setTimeout(r, ms));

function load() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    /* storage unavailable — fall through to seed data */
  }
  return { users: clone(seedUsers), buildings: clone(seedBuildings), reports: clone(seedReports) };
}

let db = load();

function save() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(db));
  } catch {
    /* ignore — data stays in memory for this session */
  }
}

export async function resetDemoData() {
  db = { users: clone(seedUsers), buildings: clone(seedBuildings), reports: clone(seedReports) };
  save();
}

// Normalises "B-09", "b9", "B 009" → "B-9" so duplicates are caught.
export function normalizeBuildingNumber(value = '') {
  const v = value.trim().toUpperCase().replace(/\s+/g, '');
  const m = v.match(/^B-?0*(\d+)$/);
  return m ? `B-${m[1]}` : v;
}

// ---- auth ------------------------------------------------------------------
// POST /api/auth/login  { email, password } → { token, user }
export async function login(email, password) {
  await wait(300);

  const user = db.users.find(
    (u) => u.email.toLowerCase() === email.trim().toLowerCase()
  );

  if (
    !user ||
    !['Administrator', 'Technician', 'Reporter'].includes(user.role)
  ) {
    throw new ApiError('No account uses this email.', {
      email: 'Enter a registered demo account email.',
    });
  }

  if (user.status !== 'Active') {
    throw new ApiError('This account is inactive.');
  }

  if (password !== DEMO_PASSWORD) {
    throw new ApiError('Incorrect password.', {
      password: 'Incorrect password. Try again.',
    });
  }

  return { token: `demo-token-${user.id}`, user: clone(user) };
}

// ---- users -----------------------------------------------------------------
// GET /api/users
export async function getUsers() {
  await wait();
  return clone(db.users);
}

// GET /api/users/:id   (also returns report counts for the side panel)
export async function getUser(id) {
  await wait();
  const user = db.users.find((u) => u.id === id);
  if (!user) throw new ApiError('User not found');
  const reports = db.reports.filter((r) => r.reporterId === id);
  return {
    ...clone(user),
    reportsSubmitted: reports.length,
    reportsOpen: reports.filter((r) => r.status !== 'Resolved').length,
  };
}

// PUT /api/users/:id
export async function updateUser(id, changes) {
  await wait(250);
  const emailTaken = db.users.some(
    (u) => u.id !== id && u.email.toLowerCase() === changes.email.trim().toLowerCase()
  );
  if (emailTaken) {
    throw new ApiError('Please correct 1 field before saving', { email: 'Another account already uses this email.' });
  }
  const i = db.users.findIndex((u) => u.id === id);
  if (i === -1) throw new ApiError('User not found');
  db.users[i] = { ...db.users[i], ...changes, email: changes.email.trim() };
  save();
  return clone(db.users[i]);
}

// ---- buildings -------------------------------------------------------------
const openReportCount = (buildingId) =>
  db.reports.filter((r) => r.buildingId === buildingId && r.status !== 'Resolved').length;

// GET /api/buildings
export async function getBuildings() {
  await wait();
  return db.buildings.map((b) => ({ ...clone(b), openReports: openReportCount(b.id) }));
}

// GET /api/buildings/:id
export async function getBuilding(id) {
  await wait();
  const b = db.buildings.find((x) => x.id === id);
  if (!b) throw new ApiError('Building not found');
  return { ...clone(b), openReports: openReportCount(b.id) };
}

function checkBuildingUnique({ name, number }, ignoreId) {
  const fieldErrors = {};
  const others = db.buildings.filter((b) => b.id !== ignoreId);
  const numClash = others.find((b) => normalizeBuildingNumber(b.number) === normalizeBuildingNumber(number));
  if (numClash) fieldErrors.number = numClash;
  const nameClash = others.find((b) => b.name.trim().toLowerCase() === name.trim().toLowerCase());
  if (nameClash) fieldErrors.name = nameClash;
  return fieldErrors;
}

// Used by the form to show the conflict before submitting.
export function findBuildingConflicts(values, ignoreId) {
  return checkBuildingUnique(values, ignoreId);
}

// Smallest unused "B-n" number.
export function nextAvailableBuildingNumber(after = 0) {
  const used = new Set(db.buildings.map((b) => normalizeBuildingNumber(b.number)));
  let n = after + 1;
  while (used.has(`B-${n}`)) n += 1;
  return `B-${n}`;
}

// POST /api/buildings
export async function createBuilding(values, adminId) {
  await wait(250);
  const conflicts = checkBuildingUnique(values);
  if (Object.keys(conflicts).length) throw new ApiError('Duplicate building', conflicts);
  const building = {
    id: `bld-${Date.now()}`,
    name: values.name.trim(),
    number: normalizeBuildingNumber(values.number),
    category: values.category,
    contactId: adminId,
    updatedBy: adminId,
    updatedAt: new Date().toISOString(),
  };
  db.buildings.push(building);
  save();
  return { ...clone(building), openReports: 0 };
}

// PUT /api/buildings/:id
export async function updateBuilding(id, values, adminId) {
  await wait(250);
  const conflicts = checkBuildingUnique(values, id);
  if (Object.keys(conflicts).length) throw new ApiError('Duplicate building', conflicts);
  const i = db.buildings.findIndex((b) => b.id === id);
  if (i === -1) throw new ApiError('Building not found');
  db.buildings[i] = {
    ...db.buildings[i],
    name: values.name.trim(),
    number: normalizeBuildingNumber(values.number),
    category: values.category,
    updatedBy: adminId,
    updatedAt: new Date().toISOString(),
  };
  save();
  return { ...clone(db.buildings[i]), openReports: openReportCount(id) };
}

// DELETE /api/buildings/:id
export async function deleteBuilding(id) {
  await wait(250);
  if (openReportCount(id) > 0) {
    throw new ApiError('Buildings with linked reports cannot be removed. Resolve or relocate those reports first.');
  }
  db.buildings = db.buildings.filter((b) => b.id !== id);
  save();
}

// ---- reports ---------------------------------------------------------------
// GET /api/reports
export async function getReports() {
  await wait();
  return clone(db.reports);
}

// GET /api/reports/:id
export async function getReport(id) {
  await wait();
  const r = db.reports.find((x) => x.id === id);
  if (!r) throw new ApiError('Report not found');
  return clone(r);
}

// PUT /api/reports/:id   (server also sends notifications to reporter + technician)
export async function updateReport(id, changes, adminName) {
  await wait(300);
  const i = db.reports.findIndex((r) => r.id === id);
  if (i === -1) throw new ApiError('Report not found');
  const before = db.reports[i];
  const tech = db.users.find((u) => u.id === changes.technicianId);
  const activity = [...before.activity];
  if (changes.technicianId && changes.technicianId !== before.technicianId) {
    activity.push({ at: new Date().toISOString(), text: `Assigned to ${tech.firstName} ${tech.lastName} by ${adminName}` });
  } else {
    activity.push({ at: new Date().toISOString(), text: `Updated by ${adminName}` });
  }
  db.reports[i] = { ...before, ...changes, activity };
  save();
  const reporter = db.users.find((u) => u.id === before.reporterId);
  const notified = [
    reporter && { name: `${reporter.firstName} ${reporter.lastName}`, role: 'Reporter' },
    tech && { name: `${tech.firstName} ${tech.lastName}`, role: 'Technician' },
  ].filter(Boolean);
  return { report: clone(db.reports[i]), before: clone(before), notified };
}

// DELETE /api/reports/:id
export async function deleteReport(id) {
  await wait(250);
  db.reports = db.reports.filter((r) => r.id !== id);
  save();
}

// ---- statistics ------------------------------------------------------------
// GET /api/statistics?month=2026-09
export async function getStatistics(month) {
  await wait();
  return clone(sampleStatistics[month]);
}

export const statisticMonths = Object.keys(sampleStatistics)
  .sort()
  .reverse()
  .map((key) => ({ key, label: sampleStatistics[key].label }));
