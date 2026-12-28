import mongoose, { Schema } from 'mongoose';

const sessionSchema = new Schema(
  {
    /** SHA-256 hash of the opaque cookie token so a DB leak cannot hijack live sessions */
    tokenHash: { type: String, required: true, unique: true, index: true },
    adminId: { type: Schema.Types.ObjectId, ref: 'Admin', required: true, index: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    rememberMe: { type: Boolean, default: false },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true, collection: 'sessions' },
);

// MongoDB TTL index automatically purges expired sessions.
sessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const SessionModel = mongoose.model('Session', sessionSchema);
