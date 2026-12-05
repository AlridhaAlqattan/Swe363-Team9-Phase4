import mongoose from 'mongoose';
import { ISSUE_CATEGORIES, PRIORITIES, REPORT_STATUSES } from '../constants.js';

// A maintenance report. One collection shared by all three roles:
// reporters create and rate, admins edit and assign, technicians accept and resolve.
const activitySchema = new mongoose.Schema(
  { at: { type: Date, default: Date.now }, text: { type: String, required: true } },
  { _id: false }
);

const ratingSchema = new mongoose.Schema(
  {
    score: { type: Number, min: 0, max: 10, required: true },
    comment: { type: String, trim: true, maxlength: 500, default: '' },
    date: { type: Date, default: Date.now },
  },
  { _id: false }
);

const reportSchema = new mongoose.Schema(
  {
    _id: { type: String }, // "R-1042", assigned by the route
    title: {
      type: String,
      required: [true, 'Enter a report title.'],
      trim: true,
      minlength: [4, 'Report title must contain at least 4 characters.'],
      maxlength: [100, 'Report title must be 100 characters or fewer.'],
    },
    description: { type: String, trim: true, maxlength: [800, 'Description must be 800 characters or fewer.'], default: '' },
    category: { type: String, enum: { values: ISSUE_CATEGORIES, message: 'Please select an issue category.' }, default: 'Other' },
    priority: {
      type: String,
      enum: { values: PRIORITIES, message: 'Select Critical, High, Medium, or Low.' },
      required: [true, 'Select Critical, High, Medium, or Low.'],
    },
    status: { type: String, enum: { values: REPORT_STATUSES, message: 'Select a status.' }, default: 'New' },
    reporterId: { type: String, ref: 'User', required: true },
    buildingId: { type: String, ref: 'Building', required: [true, 'Choose a building.'] },
    location: { type: String, trim: true, maxlength: 120, default: '' },
    technicianId: { type: String, ref: 'User', default: null },
    // A data URL ("data:image/jpeg;base64,…") or a path under /images/ for sample photos.
    photo: { type: String, default: null, select: false },
    photoName: { type: String, default: null },
    // Priority and status as first submitted, shown on the admin detail page.
    original: {
      priority: { type: String, default: null },
      status: { type: String, default: 'New' },
    },
    activity: { type: [activitySchema], default: [] },
    rating: { type: ratingSchema, default: null },
    resolvedAt: { type: Date, default: null },
    submittedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

reportSchema.index({ submittedAt: 1 });
reportSchema.index({ reporterId: 1, submittedAt: -1 });
reportSchema.index({ technicianId: 1, status: 1 });
reportSchema.index({ buildingId: 1, status: 1 });

export const Report = mongoose.model('Report', reportSchema);
