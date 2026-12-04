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
