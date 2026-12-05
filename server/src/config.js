import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';
import { randomBytes } from 'node:crypto';

dotenv.config({ path: fileURLToPath(new URL('../.env', import.meta.url)), quiet: true });

if (process.env.NODE_ENV === 'production' && (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32)) {
  throw new Error('Set JWT_SECRET to a random value of at least 32 characters before starting in production.');
}

export const config = {
  mongoUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/kfupm-maintenance',
  port: Number(process.env.PORT) || 5000,
  jwtSecret: process.env.JWT_SECRET || randomBytes(48).toString('hex'),
  jwtExpiresIn: '8h',
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
};

if (!process.env.JWT_SECRET) {
  console.warn('[config] JWT_SECRET is not set. Using a temporary random secret; sessions expire on restart. Set JWT_SECRET in server/.env.');
}
