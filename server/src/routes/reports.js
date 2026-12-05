import { Router } from 'express';
import { Report } from '../models/Report.js';
import { User } from '../models/User.js';
import { Building } from '../models/Building.js';
import { notifyBestEffort as notify } from '../models/Notification.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { HttpError, checkDocument } from '../utils/httpError.js';
import { validateReportInput, validateRatingInput } from '../utils/reporterValidation.js';

const router = Router();
router.use(requireAuth);

const NEEDS_TECHNICIAN = ['Assigned', 'In progress'];
const MAX_PHOTO_CHARS = 2.1 * 1024 * 1024; // ≈1.5 MB image as base64
const PHOTO_PATTERN = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;

const fullName = (u) => (u ? `${u.firstName} ${u.lastName}` : null);

// Adds reporter, technician and building names so every role can show them
// without needing access to the users list.
async function serialize(reports, { withPhotos = false } = {}) {
  const list = Array.isArray(reports) ? reports : [reports];
  const userIds = [...new Set(list.flatMap((r) => [r.reporterId, r.technicianId]).filter(Boolean))];
  const buildingIds = [...new Set(list.map((r) => r.buildingId).filter(Boolean))];
  const [users, buildings] = await Promise.all([
    User.find({ _id: { $in: userIds } }).lean(),
    Building.find({ _id: { $in: buildingIds } }).lean(),
  ]);
  const userById = new Map(users.map((u) => [u._id, u]));
  const buildingById = new Map(buildings.map((b) => [b._id, b]));

  const out = list.map((doc) => {
    const r = typeof doc.toObject === 'function' ? doc.toObject() : doc;
    const reporter = userById.get(r.reporterId);
    const technician = userById.get(r.technicianId);
    const building = buildingById.get(r.buildingId);
    const json = {
      id: r._id,
      title: r.title,
      description: r.description,
      category: r.category,
      priority: r.priority,
      status: r.status,
      reporterId: r.reporterId,
      reporterName: fullName(reporter),
      reporterEmail: reporter?.email || null,
      buildingId: r.buildingId,
      buildingName: building?.name || null,
      buildingNumber: building?.number || null,
      location: r.location,
      technicianId: r.technicianId,
      technicianName: fullName(technician),
      photoName: r.photoName,
      hasPhoto: Boolean(r.photo || r.photoName),
      original: r.original,
      activity: r.activity,
      rating: r.rating,
      submittedAt: r.submittedAt,
      updatedAt: r.updatedAt,
    };
    if (withPhotos) json.photo = r.photo || null;
    return json;
  });
  return Array.isArray(reports) ? out : out[0];
}

// Reporters only see their own reports.
function canView(user, report) {
  return user.role !== 'Reporter' || report.reporterId === user.id;
}

async function findReport(id, { withPhoto = false } = {}) {
  const query = Report.findById(id);
  if (withPhoto) query.select('+photo');
  const report = await query;
  if (!report) throw new HttpError(404, 'Report not found');
  return report;
}

// Next readable ID: R-1042 exists → R-1043.
async function nextReportId() {
  const ids = await Report.find({ _id: /^R-\d+$/ }, { _id: 1 }).lean();
  const max = ids.reduce((m, { _id }) => Math.max(m, Number(_id.slice(2))), 1000);
  return `R-${max + 1}`;
}

const fieldsMessage = (fieldErrors) => {
  const n = Object.keys(fieldErrors).length;
  return `Please correct ${n} field${n === 1 ? '' : 's'} before saving`;
};

// ---------------------------------------------------------------------------
// GET /api/reports[?withPhotos=true][&assigned=me]
//   Admin and technicians: all reports. Reporters: their own.
//   assigned=me → only reports assigned to the signed-in technician.
router.get('/', async (req, res) => {
  const filter = req.user.role === 'Reporter' ? { reporterId: req.user.id } : {};
  if (req.query.assigned === 'me') filter.technicianId = req.user.id;
  const withPhotos = req.query.withPhotos === 'true';
  const query = Report.find(filter).sort({ submittedAt: -1 });
  if (withPhotos) query.select('+photo');
  res.json(await serialize(await query, { withPhotos }));
});

// GET /api/reports/:id  (includes the photo)
router.get('/:id', async (req, res) => {
  const report = await findReport(req.params.id, { withPhoto: true });
  if (!canView(req.user, report)) throw new HttpError(404, 'Report not found');
  res.json(await serialize(report, { withPhotos: true }));
});

// POST /api/reports   (reporter submits a new report)
//   { title, description, category, priority, buildingId, location?, photo? (data URL), photoName? }
router.post('/', requireRole('Reporter', 'Administrator'), async (req, res) => {
  const b = req.body || {};
  const fieldErrors = validateReportInput(b);

  if (b.photo != null && b.photo !== '') {
    if (typeof b.photo !== 'string' || !PHOTO_PATTERN.test(b.photo)) {
      fieldErrors.photo = 'Please upload a JPG, PNG, or WebP image.';
    } else if (b.photo.length > MAX_PHOTO_CHARS) {
      fieldErrors.photo = 'Photo must be 1.5 MB or smaller.';
    }
  }
  if (!fieldErrors.buildingId && !(await Building.exists({ _id: b.buildingId }))) {
    fieldErrors.buildingId = 'This building no longer exists. Choose another building.';
  }

  if (Object.keys(fieldErrors).length) throw new HttpError(400, fieldsMessage(fieldErrors), fieldErrors);

  const report = new Report({
    _id: await nextReportId(),
    title: b.title,
    description: b.description,
    category: b.category,
    priority: b.priority,
    reporterId: req.user.id,
    buildingId: b.buildingId,
    location: b.location,
    photo: fieldErrors.photo ? null : b.photo || null,
    photoName: b.photo ? String(b.photoName || 'photo').slice(0, 120) : null,
    original: { priority: b.priority, status: 'New' },
    activity: [{ text: `Submitted by ${req.user.firstName} ${req.user.lastName}` }],
  });
  Object.assign(fieldErrors, await checkDocument(report));
  if (Object.keys(fieldErrors).length) throw new HttpError(400, fieldsMessage(fieldErrors), fieldErrors);

  try {
    await report.save();
  } catch (err) {
    // Two reports submitted at the same moment got the same ID: try the next one.
    if (err?.code !== 11000) throw err;
    report._id = await nextReportId();
    await report.save();
  }
  res.status(201).json(await serialize(report));
});

// PUT /api/reports/:id   (admin edits details, priority, status and technician)
router.put('/:id', requireRole('Administrator'), async (req, res) => {
  const report = await findReport(req.params.id);
  const before = await serialize(report);
  const b = req.body || {};
  const fieldErrors = {};

  for (const field of ['title', 'description', 'priority', 'status', 'technicianId']) {
    if (field in b && typeof b[field] !== 'string' && !(field === 'technicianId' && b[field] === null)) {
      throw new HttpError(400, 'Invalid report details.', { [field]: 'Enter a text value.' });
    }
  }

  const next = {
    title: b.title ?? report.title,
    description: b.description ?? report.description,
    priority: b.priority ?? report.priority,
    status: b.status ?? report.status,
    technicianId: 'technicianId' in b ? b.technicianId || null : report.technicianId,
  };
  if (!String(next.description).trim()) fieldErrors.description = 'Describe the issue.';
  // Choosing a technician for a New report moves it to Assigned.
  if (next.technicianId && next.status === 'New') next.status = 'Assigned';

  let technician = null;
  if (next.technicianId) {
    technician = await User.findById(next.technicianId);
    if (!technician || technician.role !== 'Technician') fieldErrors.technicianId = 'Choose a technician.';
    else if (technician.status !== 'Active' && (NEEDS_TECHNICIAN.includes(next.status) || next.technicianId !== report.technicianId)) {
      fieldErrors.technicianId = 'This technician is inactive. Choose an active technician.';
    }
  }
  if (NEEDS_TECHNICIAN.includes(next.status) && !next.technicianId) {
    fieldErrors.technicianId = `Choose an active technician for ${next.status} status.`;
  }

  if (next.status !== report.status) {
    report.resolvedAt = next.status === 'Resolved' ? new Date() : null;
  }

  Object.assign(report, next);
  Object.assign(fieldErrors, await checkDocument(report));
  if (Object.keys(fieldErrors).length) throw new HttpError(400, fieldsMessage(fieldErrors), fieldErrors);

  const admin = `${req.user.firstName} ${req.user.lastName}`;
  const techChanged = report.technicianId && report.technicianId !== before.technicianId;
  report.activity.push({
    text: techChanged ? `Assigned to ${technician.firstName} ${technician.lastName} by ${admin}` : `Updated by ${admin}`,
  });
  const saved = await Report.findOneAndUpdate(
    { _id: report.id, updatedAt: before.updatedAt, status: before.status, technicianId: before.technicianId },
    { $set: { ...next, resolvedAt: report.resolvedAt }, $push: { activity: report.activity.at(-1).toObject() } },
    { returnDocument: 'after', runValidators: true }
  );
  if (!saved) throw new HttpError(409, 'Another user updated this report. Refresh and try again.');

  // Tell the reporter and the assigned technician what changed.
  const changes = [];
  if (before.status !== report.status) changes.push(`is now ${report.status}`);
  if (before.priority !== report.priority) changes.push(`priority changed to ${report.priority}`);
  if (!changes.length) changes.push('was updated');
  await notify([report.reporterId], report.id, `${report.id} ${changes.join(', ')}.`);
  if (report.technicianId) {
    await notify(
      [report.technicianId],
      report.id,
      techChanged ? `${report.id} “${report.title}” was assigned to you.` : `${report.id} “${report.title}” ${changes.join(', ')}.`
    );
  }

  const after = await serialize(saved);
  const notified = [
    after.reporterName && { name: after.reporterName, role: 'Reporter' },
    after.technicianName && { name: after.technicianName, role: 'Technician' },
  ].filter(Boolean);
  res.json({ report: after, before, notified });
});

// POST /api/reports/:id/accept   (technician takes an unassigned report)
router.post('/:id/accept', requireRole('Technician'), async (req, res) => {
  const report = await findReport(req.params.id);
  if (report.status !== 'New' || report.technicianId) {
    throw new HttpError(409, report.technicianId ? 'Report is already assigned to a technician.' : 'Only new reports can be accepted.');
  }
  const updated = await Report.findOneAndUpdate(
    { _id: report.id, status: 'New', technicianId: null },
    { $set: { technicianId: req.user.id, status: 'Assigned' },
      $push: { activity: { text: `Accepted by ${req.user.firstName} ${req.user.lastName}`, at: new Date() } } },
    { returnDocument: 'after', runValidators: true }
  );
  if (!updated) throw new HttpError(409, 'Another user updated this report. Refresh and try again.');
  await notify([updated.reporterId], updated.id, `${updated.id} was accepted by a technician.`);
  res.json(await serialize(updated));
});

// POST /api/reports/:id/decline   (technician passes on an unassigned report)
router.post('/:id/decline', requireRole('Technician'), async (req, res) => {
  const report = await findReport(req.params.id);
  if (report.status !== 'New' || report.technicianId) throw new HttpError(409, 'Only new, unassigned reports can be declined.');
  const updated = await Report.findOneAndUpdate(
    { _id: report.id, status: 'New', technicianId: null },
    { $push: { activity: { text: `Declined by ${req.user.firstName} ${req.user.lastName}`, at: new Date() } } },
    { returnDocument: 'after', runValidators: true }
  );
  if (!updated) throw new HttpError(409, 'Another user updated this report. Refresh and try again.');
  res.json(await serialize(updated));
});

// POST /api/reports/:id/status  { status: 'In progress' | 'Resolved' }
//   Only the assigned technician can move their report forward.
router.post('/:id/status', requireRole('Technician'), async (req, res) => {
  const report = await findReport(req.params.id);
  if (report.technicianId !== req.user.id) throw new HttpError(403, 'This report is not assigned to you.');
  const status = req.body?.status;
  const allowed = { Assigned: ['In progress', 'Resolved'], 'In progress': ['Resolved'] }[report.status] || [];
  if (!allowed.includes(status)) throw new HttpError(409, `A report that is ${report.status} can’t be set to ${status || 'that status'}.`);

  const updated = await Report.findOneAndUpdate(
    { _id: report.id, technicianId: req.user.id, status: report.status },
    { $set: { status, ...(status === 'Resolved' ? { resolvedAt: new Date() } : {}) },
      $push: { activity: { text: `${status === 'Resolved' ? 'Resolved' : 'Work started'} by ${req.user.firstName} ${req.user.lastName}`, at: new Date() } } },
    { returnDocument: 'after', runValidators: true }
  );
  if (!updated) throw new HttpError(409, 'Another user updated this report. Refresh and try again.');
  await notify(
    [updated.reporterId], updated.id,
    status === 'Resolved' ? `${updated.id} is resolved. You can now rate the repair.` : `${updated.id} is now in progress.`
  );
  res.json(await serialize(updated));
});

// POST /api/reports/:id/rate  { score: 0–10, comment? }   (reporter rates a resolved report once)
router.post('/:id/rate', requireRole('Reporter'), async (req, res) => {
  const report = await findReport(req.params.id);
  if (report.reporterId !== req.user.id) throw new HttpError(404, 'Report not found');
  if (report.status !== 'Resolved') throw new HttpError(409, 'Only resolved reports can be rated.');
  if (report.rating) throw new HttpError(409, 'This report has already been rated.');

  const fieldErrors = validateRatingInput(req.body);
  if (Object.keys(fieldErrors).length) throw new HttpError(400, fieldsMessage(fieldErrors), fieldErrors);
  const score = req.body.score;
  const comment = (req.body.comment ?? '').trim();

  // Atomic condition prevents two simultaneous requests from rating twice.
  const updated = await Report.findOneAndUpdate(
    { _id: report.id, reporterId: req.user.id, status: 'Resolved', rating: null },
    { $set: { rating: { score, comment, date: new Date() } },
      $push: { activity: { text: `Rated ${score}/10 by ${req.user.firstName} ${req.user.lastName}`, at: new Date() } } },
    { returnDocument: 'after', runValidators: true }
  );
  if (!updated) throw new HttpError(409, 'The report is no longer available for rating. Refresh and try again.');
  await notify([updated.technicianId], updated.id, `${updated.id} was rated ${score}/10 by the reporter.`);
  res.json(await serialize(updated));
});

// DELETE /api/reports/:id   (admin)
router.delete('/:id', requireRole('Administrator'), async (req, res) => {
  const report = await Report.findByIdAndDelete(req.params.id);
  if (!report) throw new HttpError(404, 'Report not found');
  res.status(204).end();
});

export default router;
