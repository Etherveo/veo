import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IOwner extends Document {
  email: string;
  passwordHash: string;
  pinHash: string;
  sessionVersion: number;
  createdAt: Date;
  updatedAt: Date;
}

const OwnerSchema: Schema = new Schema(
  {
    email: { type: String, required: true, unique: true },
    passwordHash: { type: String, required: true },
    pinHash: { type: String, required: true },
    sessionVersion: { type: Number, default: 1 },
  },
  { timestamps: true }
);

const Owner: Model<IOwner> = mongoose.models.Owner || mongoose.model<IOwner>('Owner', OwnerSchema);

export default Owner;
