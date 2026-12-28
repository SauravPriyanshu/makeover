import mongoose, { Schema } from 'mongoose';

const hotspotSchema = new Schema(
  {
    id: { type: String, required: true },
    x: { type: Number, required: true, min: 0, max: 100 },
    y: { type: Number, required: true, min: 0, max: 100 },
    label: { type: String, required: true },
    text: { type: String, required: true },
  },
  { _id: false },
);

const lookSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, index: true, trim: true },
    title: { type: String, required: true, trim: true },
    image: { type: String, default: null },
    beforeImage: { type: String, default: null },
    imageLabel: { type: String, required: true, trim: true },
    beforeLabel: { type: String, default: null },
    alt: { type: String, required: true, trim: true },
    beforeAlt: { type: String, default: null },
    aspect: {
      type: String,
      enum: ['portrait', 'editorial', 'landscape', 'square'],
      default: 'portrait',
    },
    categories: { type: [String], required: true, index: true },
    occasions: { type: [String], required: true, index: true },
    style: { type: String, required: true, trim: true },
    finish: { type: String, required: true, trim: true },
    hair: { type: String, required: true, trim: true },
    note: { type: String, required: true, trim: true },
    hotspots: { type: [hotspotSchema], default: [] },
    featured: { type: Boolean, default: false, index: true },
    published: { type: Boolean, default: false, index: true },
    consentConfirmed: { type: Boolean, required: true, default: false },
    createdDate: { type: String, required: true },
    isDummy: { type: Boolean, default: false },
  },
  { timestamps: true, collection: 'looks' },
);

// Hard database-level consent guard: refuse to publish unless consentConfirmed is true.
lookSchema.pre('validate', function enforceLookConsent() {
  if (this.published && !this.consentConfirmed) {
    this.invalidate('consentConfirmed', 'A look cannot be published without confirmed consent.');
  }
});

export const LookModel = mongoose.model('Look', lookSchema);
