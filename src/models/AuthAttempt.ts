import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IAuthAttempt extends Document {
  key: string;
  count: number;
  lockedUntil: Date | null;
  expiresAt: Date;
}

const AuthAttemptSchema: Schema = new Schema({
  key: { type: String, required: true, unique: true },
  count: { type: Number, default: 1 },
  lockedUntil: { type: Date, default: null },
  expiresAt: { type: Date, required: true },
});

// TTL index to automatically delete records after 1 hour (set at creation time + 1 hr)
AuthAttemptSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const AuthAttempt: Model<IAuthAttempt> =
  mongoose.models.AuthAttempt || mongoose.model<IAuthAttempt>('AuthAttempt', AuthAttemptSchema);

export default AuthAttempt;
