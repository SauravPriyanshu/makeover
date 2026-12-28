import mongoose, { Schema } from 'mongoose';

const adminSchema = new Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
  },
  { timestamps: true, collection: 'admins' },
);

export const AdminModel = mongoose.model('Admin', adminSchema);
