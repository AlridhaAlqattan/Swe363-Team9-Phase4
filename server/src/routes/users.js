import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { Building } from '../models/Building.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { HttpError, checkDocument } from '../utils/httpError.js';
import { Report } from '../models/Report.js';
import { openReportsByUser } from '../utils/reportCounts.js';

const router = Router();
router.use(requireAuth, requireRole('Administrator'));

const EDITABLE = ['firstName', 'lastName', 'email', 'phone', 'role', 'buildingId', 'status'];

const pickEditable = (body = {}) => {
  const values = {};
  for (const key of EDITABLE) {
    if (!(key in body)) continue;
    if (typeof body[key] !== 'string' && !(key === 'buildingId' && body[key] === null)) {
      throw new HttpError(400, 'Invalid field value.', { [key]: 'Enter a text value.' });
    }
    values[key] = body[key];
  }
  if (values.buildingId === '' || values.buildingId === 'all') values.buildingId = null;
  return values;
};

// At least 8 characters with a letter and a number.
export function passwordProblem(password) {
  if (!password) return 'Enter a temporary password.';
  if (password.length > 72) return 'Use at most 72 characters.';
  if (password.length < 8) return 'Use at least 8 characters.';
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) return 'Use at least one letter and one number.';
  return null;
}

// Next readable ID: U-001 … U-008 exist → U-009.
async function nextUserId() {
  const ids = await User.find({ _id: /^U-\d+$/ }, { _id: 1 }).lean();
  const max = ids.reduce((m, { _id }) => Math.max(m, Number(_id.slice(2))), 0);
  return `U-${String(max + 1).padStart(3, '0')}`;
}

const fieldsMessage = (fieldErrors) => {
  const n = Object.keys(fieldErrors).length;
  return `Please correct ${n} field${n === 1 ? '' : 's'} before saving`;
};

// GET /api/users
router.get('/', async (_req, res) => {
  const [users, open] = await Promise.all([User.find().sort({ _id: 1 }), openReportsByUser()]);
  res.json(users.map((u) => ({ ...u.toJSON(), openReports: 0, openAssignments: 0, ...open[u.id] })));
});

// POST /api/users   (admin adds an account with a temporary password)
router.post('/', async (req, res) => {
  const values = pickEditable(req.body);
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  const user = new User({ ...values, _id: await nextUserId(), passwordHash: 'pending', registeredAt: new Date() });

  // Collect every problem at once so the form can show them together.
  const fieldErrors = await checkDocument(user);
  const pwProblem = passwordProblem(password);
  if (pwProblem) fieldErrors.password = pwProblem;
  if (values.buildingId && !(await Building.exists({ _id: values.buildingId }))) {
    fieldErrors.buildingId = 'This building no longer exists.';
  }
  if (!fieldErrors.email && (await User.exists({ email: user.email }))) {
    fieldErrors.email = 'Another account already uses this email.';
  }
  if (Object.keys(fieldErrors).length) {
    throw new HttpError(fieldErrors.email && Object.keys(fieldErrors).length === 1 ? 409 : 400, fieldsMessage(fieldErrors), fieldErrors);
  }

  user.passwordHash = await bcrypt.hash(password, 10);
  await user.save();
  res.status(201).json(user);
});

// GET /api/users/:id
router.get('/:id', async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new HttpError(404, 'User not found');
  const [reportsSubmitted, reportsOpen] = await Promise.all([
    Report.countDocuments({ reporterId: user.id }),
    Report.countDocuments({ reporterId: user.id, status: { $ne: 'Resolved' } }),
  ]);
  res.json({ ...user.toJSON(), reportsSubmitted, reportsOpen });
});

// PUT /api/users/:id   (admin edits an account)
router.put('/:id', async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new HttpError(404, 'User not found');

  const changes = pickEditable(req.body);

  if (changes.buildingId && !(await Building.exists({ _id: changes.buildingId }))) {
    throw new HttpError(400, 'Please correct 1 field before saving', { buildingId: 'This building no longer exists.' });
  }

  // An admin can't lock themselves out by demoting or deactivating their own account.
  if (user.id === req.user.id) {
    if (changes.role && changes.role !== 'Administrator') {
      throw new HttpError(400, 'Please correct 1 field before saving', { role: 'You can’t remove your own administrator role.' });
    }
    if (changes.status && changes.status !== 'Active') {
      throw new HttpError(400, 'Please correct 1 field before saving', { status: 'You can’t deactivate your own account.' });
    }
  }

  const email = changes.email?.trim().toLowerCase();
  if (email && (await User.exists({ email, _id: { $ne: user.id } }))) {
    throw new HttpError(409, 'Please correct 1 field before saving', { email: 'Another account already uses this email.' });
  }

  Object.assign(user, changes);
  await user.save(); // runs the schema validators
  res.json(user);
});

// DELETE /api/users/:id
// Blocked while the user has open reports (submitted or assigned). Buildings
// that listed them as site contact are left without one.
router.delete('/:id', async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new HttpError(404, 'User not found');

  if (user.id === req.user.id) throw new HttpError(400, 'You can’t remove your own account.');
  if (user.role === 'Administrator' && user.status === 'Active') {
    const otherAdmins = await User.countDocuments({ role: 'Administrator', status: 'Active', _id: { $ne: user.id } });
    if (otherAdmins === 0) throw new HttpError(400, 'You can’t remove the last active administrator.');
  }
  const open = { status: { $ne: 'Resolved' } };
  if (await Report.exists({ ...open, $or: [{ reporterId: user.id }, { technicianId: user.id }] })) {
    throw new HttpError(409, 'Users with open reports cannot be removed. Resolve or reassign those reports first, or set the account to Inactive.');
  }

  await user.deleteOne();
  await Building.updateMany({ contactId: user.id }, { $set: { contactId: null } });
  res.status(204).end();
});

export default router;
