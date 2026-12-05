// ---------------------------------------------------------------------------
// API layer.
//
// Every page talks to data ONLY through the functions in this file.
//
//   Users, buildings, reports, notifications and sign-in
//       → the Express + MongoDB server in /server
//   Statistics → still sample numbers (src/data/mockData.js)
//
// In development, Vite forwards every /api request to the server
// (see vite.config.js), so the server must be running: `npm run server`.
// ---------------------------------------------------------------------------
import { sampleStatistics } from '../data/mockData.js';

const API_BASE = import.meta.env.VITE_API_URL || '';
const TOKEN_KEY = 'kfupm-admin-token';
const USER_KEY = 'kfupm-admin-user';
const SERVER_DOWN = 'Can’t reach the server. Check that it is running (npm run server) and that MongoDB is started.';

export class ApiError extends Error {
  constructor(message, fieldErrors = {}, status) {
    super(message);
    this.fieldErrors = fieldErrors || {};
    this.status = status;
  }
}

function readToken() {
  try {
    return localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

function clearSession() {
  try {
    [localStorage, sessionStorage].forEach((s) => {
      s.removeItem(TOKEN_KEY);
      s.removeItem(USER_KEY);
    });
  } catch {
    /* ignore */
  }
}

// Sends a request to the server and returns the JSON body.
// Errors come back as ApiError with the server's message and field errors.
export async function request(path, { method = 'GET', body } = {}) {
  const token = readToken();
  let res;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      method,
      headers: {
        ...(body ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(SERVER_DOWN);
  }

  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  // No JSON error body on a 5xx usually means the dev proxy couldn't reach the server.
  if (res.status >= 500 && !data.message) throw new ApiError(SERVER_DOWN, {}, res.status);

  if (!res.ok) {
    // Expired or invalid session: sign out and go back to the login page.
    if (res.status === 401 && token && !path.startsWith('/api/auth/login')) {
      clearSession();
      window.location.assign(`${import.meta.env.BASE_URL}login`);
    }
    throw new ApiError(data.message || 'Request failed', data.fieldErrors, res.status);
  }
  return data;
}

const enc = encodeURIComponent;

// ---- auth ------------------------------------------------------------------
// POST /api/auth/login  { email, password } → { token, user }
export async function login(email, password) {
  return request('/api/auth/login', { method: 'POST', body: { email, password } });
}

// ---- users -----------------------------------------------------------------
// GET /api/users   (each user includes openReports and openAssignments)
export async function getUsers() {
  return request('/api/users');
}

// GET /api/users/:id   (includes reportsSubmitted and reportsOpen)
export async function getUser(id) {
  return request(`/api/users/${enc(id)}`);
}

// POST /api/users   { firstName, lastName, email, phone, role, buildingId, status, password }
export async function createUser(values) {
  return request('/api/users', { method: 'POST', body: values });
}

// PUT /api/users/:id
export async function updateUser(id, changes) {
  return request(`/api/users/${enc(id)}`, { method: 'PUT', body: changes });
}

// DELETE /api/users/:id   (refused while the user has open reports)
export async function deleteUser(id) {
  await request(`/api/users/${enc(id)}`, { method: 'DELETE' });
}

// ---- buildings -------------------------------------------------------------
// The last list loaded from the server. The building form uses it to show
// duplicate names/numbers while typing; the server checks again on save.
let buildingCache = [];

// Normalises "B-09", "b9", "B 009" → "B-9" (same rule as the server).
export function normalizeBuildingNumber(value = '') {
  const v = value.trim().toUpperCase().replace(/\s+/g, '');
  const m = v.match(/^B-?0*(\d+)$/);
  return m ? `B-${m[1]}` : v;
}

// GET /api/buildings   (each building includes openReports)
export async function getBuildings() {
  const buildings = await request('/api/buildings');
  buildingCache = buildings;
  return buildings;
}

// GET /api/buildings/:id
export async function getBuilding(id) {
  return request(`/api/buildings/${enc(id)}`);
}

// Used by the form to show a conflict before submitting.
export function findBuildingConflicts({ name, number }, ignoreId) {
  const conflicts = {};
  const others = buildingCache.filter((b) => b.id !== ignoreId);
  const numClash = others.find((b) => normalizeBuildingNumber(b.number) === normalizeBuildingNumber(number));
  if (numClash) conflicts.number = numClash;
  const nameClash = others.find((b) => b.name.trim().toLowerCase() === name.trim().toLowerCase());
  if (nameClash) conflicts.name = nameClash;
  return conflicts;
}

// Smallest unused "B-n" number, starting after `after`.
export function nextAvailableBuildingNumber(after = 0) {
  const used = new Set(buildingCache.map((b) => normalizeBuildingNumber(b.number)));
  let n = after + 1;
  while (used.has(`B-${n}`)) n += 1;
  return `B-${n}`;
}

// On a duplicate (409) reload the list, so the form can show which building clashes.
async function saveBuilding(path, method, values) {
  try {
    return await request(path, { method, body: { name: values.name, number: values.number, category: values.category } });
  } catch (err) {
    if (err.status === 409) await getBuildings().catch(() => {});
    throw err;
  }
}

// POST /api/buildings
export async function createBuilding(values) {
  return saveBuilding('/api/buildings', 'POST', values);
}

// PUT /api/buildings/:id
export async function updateBuilding(id, values) {
  return saveBuilding(`/api/buildings/${enc(id)}`, 'PUT', values);
}

// DELETE /api/buildings/:id   (refused while the building has open reports)
export async function deleteBuilding(id) {
  await request(`/api/buildings/${enc(id)}`, { method: 'DELETE' });
}

// ---- reports ---------------------------------------------------------------
// Each report includes reporterName/Email, technicianName and buildingName.

// GET /api/reports   (admins and technicians: all; reporters: their own)
//   assignedToMe: only reports assigned to the signed-in technician.
export async function getReports({ withPhotos = false, assignedToMe = false } = {}) {
  const params = new URLSearchParams();
  if (withPhotos) params.set('withPhotos', 'true');
  if (assignedToMe) params.set('assigned', 'me');
  const qs = params.toString();
  return request(`/api/reports${qs ? `?${qs}` : ''}`);
}

// GET /api/reports/:id   (includes the photo)
export async function getReport(id) {
  return request(`/api/reports/${enc(id)}`);
}

// POST /api/reports   (reporter)  { title, description, category, priority, buildingId, location?, photo?, photoName? }
export async function createReport(values) {
  return request('/api/reports', { method: 'POST', body: values });
}

// PUT /api/reports/:id   (admin) → { report, before, notified }
// The server notifies the reporter and the assigned technician.
export async function updateReport(id, changes) {
  return request(`/api/reports/${enc(id)}`, { method: 'PUT', body: changes });
}

// DELETE /api/reports/:id   (admin)
export async function deleteReport(id) {
  await request(`/api/reports/${enc(id)}`, { method: 'DELETE' });
}

// POST /api/reports/:id/accept | /decline   (technician)
export async function acceptReport(id) {
  return request(`/api/reports/${enc(id)}/accept`, { method: 'POST' });
}
export async function declineReport(id) {
  return request(`/api/reports/${enc(id)}/decline`, { method: 'POST' });
}

// POST /api/reports/:id/status  { status: 'In progress' | 'Resolved' }   (assigned technician)
export async function setReportStatus(id, status) {
  return request(`/api/reports/${enc(id)}/status`, { method: 'POST', body: { status } });
}

// POST /api/reports/:id/rate  { score: 0–10, comment }   (reporter, once, after it is resolved)
export async function rateReport(id, score, comment) {
  return request(`/api/reports/${enc(id)}/rate`, { method: 'POST', body: { score, comment } });
}

// ---- notifications ---------------------------------------------------------
// GET /api/notifications   (the signed-in user's)
export async function getNotifications() {
  return request('/api/notifications');
}

// POST /api/notifications/:id/read
export async function markNotificationRead(id) {
  return request(`/api/notifications/${enc(id)}/read`, { method: 'POST' });
}

// POST /api/notifications/read-all
export async function markAllNotificationsRead() {
  await request('/api/notifications/read-all', { method: 'POST' });
}

// ---- statistics (sample data) ----------------------------------------------
const wait = (ms = 150) => new Promise((r) => setTimeout(r, ms));

// GET /api/statistics?month=2026-09   (not built yet: sample numbers)
export async function getStatistics(month) {
  await wait();
  return JSON.parse(JSON.stringify(sampleStatistics[month]));
}

export const statisticMonths = Object.keys(sampleStatistics)
  .sort()
  .reverse()
  .map((key) => ({ key, label: sampleStatistics[key].label }));
