import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IOtpCode extends Document {
  purpose: 'reset_password' | 'reset_pin';
  codeHash: string;
  attempts: number;
  consumed: boolean;
  expiresAt: Date;
}

const OtpCodeSchema: Schema = new Schema({
  purpose: { type: String, enum: ['reset_password', 'reset_pin'], required: true },
  codeHash: { type: String, required: true },
  attempts: { type: Number, default: 0 },
  consumed: { type: Boolean, default: false },
  expiresAt: { type: Date, required: true },
});

// TTL index to automatically delete records after they expire (10 minutes)
OtpCodeSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const OtpCode: Model<IOtpCode> =
  mongoose.models.OtpCode || mongoose.model<IOtpCode>('OtpCode', OtpCodeSchema);

export default OtpCode;
