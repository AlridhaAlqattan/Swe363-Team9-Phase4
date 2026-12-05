import mongoose from 'mongoose';
import { ROLES, USER_STATUSES } from '../constants.js';

// Users keep readable string IDs ("U-001", "demo-reporter") so the reports the
// front end still stores in the browser keep pointing at the right people.
const userSchema = new mongoose.Schema(
  {
    _id: { type: String, default: () => `U-${new mongoose.Types.ObjectId().toString()}` },
    firstName: { type: String, required: [true, 'Enter a first name.'], trim: true, maxlength: 60 },
    lastName: { type: String, required: [true, 'Enter a last name.'], trim: true, maxlength: 60 },
    email: {
      type: String,
      required: [true, 'Enter an email address.'],
      trim: true,
      lowercase: true,
      unique: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, 'Enter a valid email address.'],
    },
    phone: {
      type: String,
      trim: true,
      default: '',
      validate: {
        validator: (v) => !v || /^\+?[\d\s-]{8,16}$/.test(v),
        message: 'Use digits only, such as +966 5X XXX XXXX.',
      },
    },
    role: { type: String, enum: { values: ROLES, message: 'Choose a role.' }, required: [true, 'Choose a role.'] },
    // null = access to all buildings
    buildingId: { type: String, ref: 'Building', default: null },
    status: {
      type: String,
      enum: { values: USER_STATUSES, message: 'Choose an account status.' },
      default: 'Active',
    },
    // Never returned by queries unless asked for with .select('+passwordHash').
    passwordHash: { type: String, required: true, select: false },
    registeredAt: { type: Date, default: Date.now },
    lastSignIn: { type: Date, default: null },
  },
  {
    timestamps: true,
    toJSON: {
      // Send `id` instead of `_id`, and never send the password hash.
      transform: (_doc, ret) => {
        ret.id = ret._id;
        delete ret._id;
        delete ret.__v;
        delete ret.passwordHash;
        return ret;
      },
    },
  }
);

export const User = mongoose.model('User', userSchema);
