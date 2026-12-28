import mongoose, { Schema } from 'mongoose';

const testimonialSchema = new Schema(
  {
    key: { type: String, unique: true, sparse: true },
    name: { type: String, required: true, trim: true },
    occasion: { type: String, required: true, trim: true },
    quote: { type: String, required: true, trim: true },
    image: { type: String, default: null },
    imageLabel: { type: String, default: 'Client portrait' },
    consentConfirmed: { type: Boolean, required: true, default: false },
    published: { type: Boolean, default: false, index: true },
    isDummy: { type: Boolean, default: false },
  },
  { timestamps: true, collection: 'testimonials' },
);

// Hard database-level consent guard: refuse to publish unless consentConfirmed is true.
testimonialSchema.pre('validate', function enforceTestimonialConsent() {
  if (this.published && !this.consentConfirmed) {
    this.invalidate(
      'consentConfirmed',
      'A testimonial cannot be published without confirmed consent.',
    );
  }
});

export const TestimonialModel = mongoose.model('Testimonial', testimonialSchema);
