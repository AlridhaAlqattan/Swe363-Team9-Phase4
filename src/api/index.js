// ---------------------------------------------------------------------------
// API layer.
//
// Every page talks to data ONLY through the functions in this file.
//
//   Users, buildings, reports, notifications and sign-in
//       → the Express + MongoDB server in /server
//   Administrator statistics → monthly report summaries from the same server
//
// In development, Vite forwards every /api request to the server
// (see vite.config.js), so the server must be running: `npm run server`.
// ---------------------------------------------------------------------------

import { readToken, clearSession } from './session.js';

const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
const SERVER_DOWN = 'The service is unavailable. Please try again shortly.';

export class ApiError extends Error {
  constructor(message, fieldErrors = {}, status) {
    super(message);
    this.fieldErrors = fieldErrors || {};
    this.status = status;
  }
}

// Bound both the connection and response body wait; callers can cancel on unmount.
export async function request(path, { method = 'GET', body, signal } = {}) {
  const token = readToken();
  const controller = new AbortController();
  const cancel = () => controller.abort();
  if (signal?.aborted) controller.abort();
  else signal?.addEventListener('abort', cancel, { once: true });
  const timer = setTimeout(cancel, 15000);
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      method,
      signal: controller.signal,
      headers: {
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    if (res.status === 204) return null;
    const raw = await res.text();
    let data;
    try { data = JSON.parse(raw); } catch { data = null; }
    if (res.status === 401 && token && !path.startsWith('/api/auth/login') && token === readToken()) {
      clearSession();
      window.dispatchEvent(new Event('auth:expired'));
    }
    if (!res.ok) {
      throw new ApiError(data?.message || (res.status >= 500 ? SERVER_DOWN : 'Request failed.'), data?.fieldErrors, res.status);
    }
    if (data === null) throw new ApiError('The server returned an invalid response. Please try again.');
    return data;
  } catch (err) {
    if (err instanceof ApiError) throw err;
    if (signal?.aborted) throw err;
    throw new ApiError(controller.signal.aborted
      ? 'The request timed out. Please refresh to check the latest status before trying again.'
      : SERVER_DOWN);
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', cancel);
  }
}

export function getCurrentUser(options) {
  return request('/api/auth/me', options);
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
export async function getReports({ withPhotos = false, assignedToMe = false, signal } = {}) {
  const params = new URLSearchParams();
  if (withPhotos) params.set('withPhotos', 'true');
  if (assignedToMe) params.set('assigned', 'me');
  const qs = params.toString();
  return request(`/api/reports${qs ? `?${qs}` : ''}`, { signal });
}

// GET /api/reports/:id   (includes the photo)
export async function getReport(id, options) {
  return request(`/api/reports/${enc(id)}`, options);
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

// ---- administrator statistics ----------------------------------------------
export function getStatistics(month) {
  return request(`/api/statistics?month=${enc(month)}`);
}