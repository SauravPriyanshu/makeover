import mongoose, { Schema } from 'mongoose';

const batchSchema = new Schema(
  {
    id: { type: String, required: true },
    startDate: { type: String, required: true },
    seats: { type: Number, required: true, min: 0 },
    schedule: { type: String, required: true },
  },
  { _id: false },
);

const courseSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true },
    title: { type: String, required: true, trim: true },
    level: { type: String, required: true },
    duration: { type: String, required: true },
    fee: { type: Number, required: true, min: 0 },
    isDummyPrice: { type: Boolean, default: false },
    summary: { type: String, required: true },
    highlights: { type: [String], default: [] },
    syllabus: { type: [String], default: [] },
    batches: { type: [batchSchema], default: [] },
    order: { type: Number, default: 0 },
    published: { type: Boolean, default: true, index: true },
  },
  { timestamps: true, collection: 'courses' },
);

export const CourseModel = mongoose.model('Course', courseSchema);
