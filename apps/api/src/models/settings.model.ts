import mongoose, { Schema } from 'mongoose';

const settingsSchema = new Schema(
  {
    singletonKey: { type: String, default: 'studio', unique: true },
    brand: { type: String, required: true },
    tagline: { type: String, required: true },
    phone: { type: String, required: true },
    whatsapp: { type: String, required: true },
    instagramHandle: { type: String, required: true },
    instagramUrl: { type: String, required: true },
    email: { type: String },
    city: { type: String, required: true },
    areas: { type: [String], required: true },
    hours: { type: String, required: true },
    isPlaceholder: { type: Boolean, default: true },
  },
  { timestamps: true, collection: 'settings' },
);

export const SettingsModel = mongoose.model('Settings', settingsSchema);
