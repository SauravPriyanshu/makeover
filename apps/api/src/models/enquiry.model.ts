import mongoose, { Schema } from 'mongoose';

const enquirySchema = new Schema(
  {
    type: {
      type: String,
      enum: ['bridal', 'party', 'editorial', 'academy', 'general'],
      required: true,
      index: true,
    },
    details: { type: Schema.Types.Mixed, required: true },
    lookIds: { type: [String], default: [] },
    referenceImageUrl: { type: String, default: null },
    referenceImagePublicId: { type: String, default: null },
    status: {
      type: String,
      enum: ['new', 'contacted', 'closed'],
      default: 'new',
      index: true,
    },
    consentAt: { type: Date, required: true },
    idempotencyKey: { type: String, required: true, unique: true, index: true },
  },
  { timestamps: true, collection: 'enquiries' },
);

export const EnquiryModel = mongoose.model('Enquiry', enquirySchema);
