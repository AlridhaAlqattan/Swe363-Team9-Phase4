import mongoose from 'mongoose';

// A message for one user about one report ("R-1042 is now in progress").
const notificationSchema = new mongoose.Schema(
  {
    userId: { type: String, ref: 'User', required: true, index: true },
    reportId: { type: String, ref: 'Report', default: null },
    message: { type: String, required: true, maxlength: 300 },
    read: { type: Boolean, default: false },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret) => {
        ret.id = String(ret._id);
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

export const Notification = mongoose.model('Notification', notificationSchema);

// Saves one notification per user ID (skipping empty IDs).
export async function notify(userIds, reportId, message) {
  const ids = [...new Set(userIds.filter(Boolean))];
  if (!ids.length) return;
  await Notification.insertMany(ids.map((userId) => ({ userId, reportId, message })));
}

// A saved report action must not appear to fail just because its notification failed.
export async function notifyBestEffort(userIds, reportId, message) {
  try { await notify(userIds, reportId, message); }
  catch (error) { console.error('[notification] Could not deliver update:', error.name); }
}
