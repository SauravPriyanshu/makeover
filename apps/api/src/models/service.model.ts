import mongoose, { Schema } from 'mongoose';

const serviceSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true },
    category: {
      type: String,
      enum: ['bridal', 'party', 'editorial', 'hair-draping', 'academy'],
      required: true,
    },
    name: { type: String, required: true, trim: true },
    summary: { type: String, required: true, trim: true },
    includes: { type: [String], default: [] },
    priceFrom: { type: Number, min: 0 },
    image: { type: String, default: null },
    imageLabel: { type: String, required: true },
    href: { type: String, required: true },
    order: { type: Number, required: true, default: 0, index: true },
    published: { type: Boolean, default: true, index: true },
  },
  { timestamps: true, collection: 'services' },
);

export const ServiceModel = mongoose.model('Service', serviceSchema);
