import { Router } from 'express';
import { Building } from '../models/Building.js';
import { User } from '../models/User.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { HttpError } from '../utils/httpError.js';
import { normalizeBuildingNumber } from '../utils/buildingNumber.js';
import { Report } from '../models/Report.js';
import { openReportsByBuilding } from '../utils/reportCounts.js';

const router = Router();
router.use(requireAuth);

const pick = (body = {}) => {
  for (const field of ['name', 'number', 'category']) {
    if (typeof body[field] !== 'string') {
      throw new HttpError(400, 'Invalid building details.', { [field]: 'Enter a text value.' });
    }
  }
  return { name: body.name.trim(), number: body.number.trim(), category: body.category };
};

// Returns { name?: building, number?: building } for any clash with another building.
async function findConflicts({ name, number }, ignoreId) {
  const others = { _id: { $ne: ignoreId ?? null } };
  const [nameClash, numberClash] = await Promise.all([
    name ? Building.findOne({ ...others, nameKey: name.toLowerCase() }) : null,
    number ? Building.findOne({ ...others, numberKey: normalizeBuildingNumber(number) }) : null,
  ]);
  const conflicts = {};
  if (nameClash) conflicts.name = nameClash.toJSON();
  if (numberClash) conflicts.number = numberClash.toJSON();
  return conflicts;
}

// GET /api/buildings   (any signed-in user — reporters choose a building too)
router.get('/', async (_req, res) => {
  const [buildings, open] = await Promise.all([Building.find().sort({ createdAt: 1, _id: 1 }), openReportsByBuilding()]);
  res.json(buildings.map((b) => ({ ...b.toJSON(), openReports: open[b.id] || 0 })));
});

// GET /api/buildings/:id
router.get('/:id', async (req, res) => {
  const building = await Building.findById(req.params.id);
  if (!building) throw new HttpError(404, 'Building not found');
  const openReports = await Report.countDocuments({ buildingId: building.id, status: { $ne: 'Resolved' } });
  res.json({ ...building.toJSON(), openReports });
});

// POST /api/buildings
router.post('/', requireRole('Administrator'), async (req, res) => {
  const values = pick(req.body);
  const conflicts = await findConflicts(values);
  if (Object.keys(conflicts).length) throw new HttpError(409, 'Duplicate building', conflicts);

  const building = await Building.create({ ...values, contactId: req.user.id, updatedBy: req.user.id });
  res.status(201).json({ ...building.toJSON(), openReports: 0 });
});

// PUT /api/buildings/:id
router.put('/:id', requireRole('Administrator'), async (req, res) => {
  const building = await Building.findById(req.params.id);
  if (!building) throw new HttpError(404, 'Building not found');

  const values = pick(req.body);
  const conflicts = await findConflicts(values, building.id);
  if (Object.keys(conflicts).length) throw new HttpError(409, 'Duplicate building', conflicts);

  Object.assign(building, values, { updatedBy: req.user.id });
  await building.save();
  const openReports = await Report.countDocuments({ buildingId: building.id, status: { $ne: 'Resolved' } });
  res.json({ ...building.toJSON(), openReports });
});

// DELETE /api/buildings/:id
// Blocked while the building has open reports. Users linked to it move to "All buildings".
router.delete('/:id', requireRole('Administrator'), async (req, res) => {
  const building = await Building.findById(req.params.id);
  if (!building) throw new HttpError(404, 'Building not found');
  if (await Report.exists({ buildingId: building.id, status: { $ne: 'Resolved' } })) {
    throw new HttpError(409, 'Buildings with linked reports cannot be removed. Resolve or relocate those reports first.');
  }
  await building.deleteOne();
  await User.updateMany({ buildingId: building.id }, { $set: { buildingId: null } });
  res.status(204).end();
});

export default router;
