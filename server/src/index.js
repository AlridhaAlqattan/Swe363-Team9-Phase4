import mongoose from 'mongoose';
import { app } from './app.js';
import { config } from './config.js';

try {
  await mongoose.connect(config.mongoUri);
  console.log(`[db] Connected to ${mongoose.connection.host}/${mongoose.connection.name}`);
} catch (err) {
  console.error(`[db] Could not connect to MongoDB at ${config.mongoUri}`);
  console.error(`     ${err.message}`);
  console.error('     Is MongoDB running? Check MONGODB_URI in server/.env.');
  process.exit(1);
}

app.listen(config.port, () => {
  console.log(`[api] Listening on http://localhost:${config.port}`);
});
