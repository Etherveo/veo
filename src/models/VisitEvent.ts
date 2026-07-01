import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IVisitEvent extends Document {
  sessionId: string;
  path: string;
  country?: string;
  durationSeconds?: number;
  createdAt: Date;
}

const VisitEventSchema: Schema = new Schema(
  {
    sessionId: { type: String, required: true },
    path: { type: String, required: true },
    country: { type: String },
    durationSeconds: { type: Number },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

const VisitEvent: Model<IVisitEvent> =
  mongoose.models.VisitEvent || mongoose.model<IVisitEvent>('VisitEvent', VisitEventSchema);

export default VisitEvent;
