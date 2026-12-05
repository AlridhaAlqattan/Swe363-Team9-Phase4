// npm run seed  → fills the database with the starting users, buildings,
// reports and notifications. Existing data requires explicit --reset-demo.
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { config } from '../config.js';
import { User } from '../models/User.js';
import { Building } from '../models/Building.js';
import { Report } from '../models/Report.js';
import { Notification } from '../models/Notification.js';
import { DEMO_PASSWORD, buildings, notifications, reports, users } from './seedData.js';

await mongoose.connect(config.mongoUri);
console.log(`[seed] Connected to ${mongoose.connection.host}/${mongoose.connection.name}`);

const occupied = await Promise.all([User.exists({}), Building.exists({}), Report.exists({}), Notification.exists({})]);
if (occupied.some(Boolean) && !process.argv.includes('--reset-demo')) {
  console.error('[seed] Database is not empty. Refusing to replace existing data. Use --reset-demo only for a disposable demo database.');
  await mongoose.disconnect();
  process.exit(1);
}

await Promise.all([User.deleteMany({}), Building.deleteMany({}), Report.deleteMany({}), Notification.deleteMany({})]);

const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);
// .create() (not insertMany) so the building pre-validate hook fills the duplicate keys.
await User.create(users.map((u) => ({ ...u, passwordHash })));
await Building.create(buildings);

const now = Date.now();
const ago = (h) => new Date(now - h * 60 * 60 * 1000);
await Report.create(
  reports.map(({ h, activity, rating, ...r }) => ({
    ...r,
    submittedAt: ago(h),
    activity: activity.map((a) => ({ at: ago(a.h), text: a.text })),
    rating: rating ? { score: rating.score, comment: rating.comment, date: ago(rating.h) } : null,
  }))
);
await Notification.insertMany(notifications.map(({ h, ...n }) => ({ ...n, createdAt: ago(h), updatedAt: ago(h) })));
await Promise.all([User.syncIndexes(), Building.syncIndexes(), Report.syncIndexes(), Notification.syncIndexes()]);

console.log(
  `[seed] Inserted ${users.length} users, ${buildings.length} buildings, ${reports.length} reports and ${notifications.length} notifications.`
);
console.log(`[seed] Every demo account uses the password "${DEMO_PASSWORD}".`);
await mongoose.disconnect();
