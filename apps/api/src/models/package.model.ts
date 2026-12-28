import mongoose, { Schema } from 'mongoose';

const packageFeatureSchema = new Schema(
  {
    label: { type: String, required: true },
    value: { type: String, enum: ['yes', 'no', 'optional'], required: true },
  },
  { _id: false },
);

const packageSchema = new Schema(
  {
    serviceSlug: { type: String, required: true, index: true, trim: true },
    name: { type: String, required: true, trim: true },
    tagline: { type: String, required: true, trim: true },
    priceFrom: { type: Number, min: 0 },
    isDummyPrice: { type: Boolean, default: false },
    featured: { type: Boolean, default: false },
    features: { type: [packageFeatureSchema], default: [] },
    order: { type: Number, default: 0 },
    published: { type: Boolean, default: true, index: true },
  },
  { timestamps: true, collection: 'packages' },
);

packageSchema.index({ serviceSlug: 1, name: 1 }, { unique: true });

export const PackageModel = mongoose.model('Package', packageSchema);
