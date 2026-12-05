import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import { config } from './config.js';
import authRoutes from './routes/auth.js';
import userRoutes from './routes/users.js';
import buildingRoutes from './routes/buildings.js';
import reportRoutes from './routes/reports.js';
import notificationRoutes from './routes/notifications.js';
import { HttpError, validationFieldErrors } from './utils/httpError.js';
import statisticsRoutes from './routes/statistics.js';

export const app = express();

app.use(cors({ origin: config.clientOrigin }));
// Large enough for a report photo (≤1.5 MB image, sent as base64).
app.use(express.json({ limit: '3mb' }));

app.get('/api/health', (_req, res) => {
  const connected = mongoose.connection.readyState === 1;
  res.status(connected ? 200 : 503).json({ ok: connected, database: connected ? 'connected' : 'disconnected' });
});

// Avoid buffering requests indefinitely if the database disconnects.
app.use('/api', (_req, _res, next) => {
  if (mongoose.connection.readyState !== 1) return next(new HttpError(503, 'The database is unavailable. Please try again shortly.'));
  next();
});

// JSON request bodies must be objects, including on update endpoints.
app.use('/api', (req, _res, next) => {
  if (req.body !== undefined && (!req.body || Array.isArray(req.body) || typeof req.body !== 'object')) {
    return next(new HttpError(400, 'Request body must be a JSON object.'));
  }
  next();
});

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/buildings', buildingRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/statistics', statisticsRoutes);
app.use('/api/notifications', notificationRoutes);

app.use('/api', (_req, _res, next) => next(new HttpError(404, 'Not found')));

// Every error becomes JSON: { message, fieldErrors? }
// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  if (err instanceof HttpError) {
    return res.status(err.status).json({ message: err.message, fieldErrors: err.fieldErrors });
  }
  if (err instanceof mongoose.Error.ValidationError) {
    const fieldErrors = validationFieldErrors(err);
    const n = Object.keys(fieldErrors).length;
    return res.status(400).json({ message: `Please correct ${n} field${n === 1 ? '' : 's'} before saving`, fieldErrors });
  }
  if (err instanceof mongoose.Error.CastError) {
    return res.status(400).json({ message: 'Invalid value.' });
  }
  if (err?.code === 11000) {
    return res.status(409).json({ message: 'This record already exists.' });
  }
  if (err?.type === 'entity.too.large') {
    return res.status(413).json({ message: 'Photo must be 1.5 MB or smaller.', fieldErrors: { photo: 'Photo must be 1.5 MB or smaller.' } });
  }
  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Invalid JSON body.' });
  }
  if (['MongoNetworkError', 'MongoServerSelectionError', 'MongooseServerSelectionError', 'MongoNetworkTimeoutError'].includes(err?.name)) {
    return res.status(503).json({ message: 'The database is unavailable. Please try again shortly.' });
  }
  console.error('[api] Request failed:', err.name);
  res.status(500).json({ message: 'Something went wrong on the server.' });
});
