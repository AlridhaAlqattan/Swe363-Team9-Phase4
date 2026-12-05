import jwt from 'jsonwebtoken';
import { config } from '../config.js';
import { User } from '../models/User.js';
import { HttpError } from '../utils/httpError.js';

// Reads "Authorization: Bearer <token>" and attaches the signed-in user.
export async function requireAuth(req, _res, next) {
  try {
    const header = req.get('Authorization') || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) throw new HttpError(401, 'Please sign in.');

    let payload;
    try {
      payload = jwt.verify(token, config.jwtSecret);
    } catch {
      throw new HttpError(401, 'Your session has expired. Please sign in again.');
    }

    // Look the user up every time, so a deactivated account loses access at once.
    const user = await User.findById(payload.sub);
    if (!user || user.status !== 'Active') throw new HttpError(401, 'This account can no longer sign in.');
    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
}

export function requireRole(...roles) {
  return (req, _res, next) => {
    if (!roles.includes(req.user?.role)) {
      return next(new HttpError(403, 'You do not have permission to do this.'));
    }
    next();
  };
}
