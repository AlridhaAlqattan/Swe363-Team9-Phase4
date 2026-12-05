import { Router } from 'express';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { Report } from '../models/Report.js';
import { User } from '../models/User.js';
import { HttpError } from '../utils/httpError.js';
import { reportingPeriod, summarize } from '../utils/statistics.js';

const router = Router();

router.get('/', requireAuth, requireRole('Administrator'), async (req, res) => {
  const period = reportingPeriod(req.query.month);

  if (!period) {
    throw new HttpError(400, 'Choose a month in YYYY-MM format.');
  }

  const [reports, technicians] = await Promise.all([
    Report.find({
      submittedAt: {
        $gte: period.previousStart,
        $lt: period.end,
      },
    })
      .select('submittedAt resolvedAt activity.at activity.text status priority technicianId')
      .lean(),

    User.find({ role: 'Technician' })
      .select('firstName lastName status')
      .sort({ firstName: 1, lastName: 1, _id: 1 })
      .lean(),
  ]);

  res.json(summarize(period, reports, technicians));
});

export default router;