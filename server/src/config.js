import 'dotenv/config';

export const config = {
  mongoUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/kfupm-maintenance',
  port: Number(process.env.PORT) || 5000,
  jwtSecret: process.env.JWT_SECRET || 'dev-only-secret-change-me',
  jwtExpiresIn: '8h',
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
};

if (!process.env.JWT_SECRET) {
  console.warn('[config] JWT_SECRET is not set. Using a development secret — set it in server/.env.');
}
