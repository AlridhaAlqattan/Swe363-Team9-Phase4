import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { config } from '../config.js';
import { User } from '../models/User.js';
import { requireAuth } from '../middleware/auth.js';
import { HttpError } from '../utils/httpError.js';

const router = Router();

// POST /api/auth/login  { email, password } → { token, user }
router.post('/login', async (req, res) => {
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  if (!email || !password) {
    throw new HttpError(400, 'Enter your email and password.', {
      ...(email ? {} : { email: 'Enter your email.' }),
      ...(password ? {} : { password: 'Enter your password.' }),
    });
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 254 || password.length > 128) {
    throw new HttpError(400, 'Enter a valid email and a password of at most 128 characters.');
  }
  const user = await User.findOne({ email }).select('+passwordHash');
  if (!user) {
    throw new HttpError(401, 'No account uses this email.', { email: 'Enter a registered account email.' });
  }
  if (user.status !== 'Active') throw new HttpError(403, 'This account is inactive.');
  if (!(await bcrypt.compare(password, user.passwordHash))) {
    throw new HttpError(401, 'Incorrect password.', { password: 'Incorrect password. Try again.' });
  }

  user.lastSignIn = new Date();
  await user.save();

  const token = jwt.sign({ sub: user.id, role: user.role }, config.jwtSecret, { expiresIn: config.jwtExpiresIn });
  res.json({ token, user });
});

// GET /api/auth/me → the signed-in user
router.get('/me', requireAuth, (req, res) => {
  res.json(req.user);
});

export default router;
