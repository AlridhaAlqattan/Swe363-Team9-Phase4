import { Router } from 'express';
import { Notification } from '../models/Notification.js';
import { requireAuth } from '../middleware/auth.js';
import { HttpError } from '../utils/httpError.js';

const router = Router();
router.use(requireAuth);

// GET /api/notifications   (the signed-in user's, newest first)
router.get('/', async (req, res) => {
  const list = await Notification.find({ userId: req.user.id }).sort({ createdAt: -1 }).limit(50);
  res.json(list);
});

// POST /api/notifications/read-all
router.post('/read-all', async (req, res) => {
  await Notification.updateMany({ userId: req.user.id, read: false }, { $set: { read: true } });
  res.status(204).end();
});

// POST /api/notifications/:id/read
router.post('/:id/read', async (req, res) => {
  const n = await Notification.findOneAndUpdate({ _id: req.params.id, userId: req.user.id }, { $set: { read: true } }, { returnDocument: 'after' });
  if (!n) throw new HttpError(404, 'Notification not found');
  res.json(n);
});

export default router;
