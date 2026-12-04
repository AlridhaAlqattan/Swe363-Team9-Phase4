import mongoose from 'mongoose';
import { BUILDING_CATEGORIES } from '../constants.js';
import { normalizeBuildingNumber } from '../utils/buildingNumber.js';

// Buildings keep string IDs ("bld-1") so existing reports still match them.
const buildingSchema = new mongoose.Schema(
  {
    _id: { type: String, default: () => `bld-${new mongoose.Types.ObjectId().toString()}` },
    name: { type: String, required: [true, 'Enter a building name.'], trim: true, maxlength: 120 },
    number: { type: String, required: [true, 'Enter a building number, such as B-12.'], trim: true },
    category: {
      type: String,
      enum: { values: BUILDING_CATEGORIES, message: 'Choose a category.' },
      required: [true, 'Choose a category.'],
    },
    contactId: { type: String, ref: 'User', default: null },
    updatedBy: { type: String, ref: 'User', default: null },
    // Lower-case name and normalised number, used only to block duplicates.
    nameKey: { type: String, unique: true, select: false },
    numberKey: { type: String, unique: true, select: false },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret) => {
        ret.id = ret._id;
        delete ret._id;
        delete ret.__v;
        delete ret.nameKey;
        delete ret.numberKey;
        return ret;
      },
    },
  }
);

// Keep the duplicate-check keys up to date whenever a building is saved.
buildingSchema.pre('validate', function setKeys() {
  if (this.number) this.number = normalizeBuildingNumber(this.number);
  this.nameKey = (this.name || '').trim().toLowerCase();
  this.numberKey = this.number || '';
});

export const Building = mongoose.model('Building', buildingSchema);
