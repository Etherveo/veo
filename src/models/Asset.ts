import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ISource {
  provider: 'catbox' | 'quax' | 'uguu' | 'image2url' | 'pasters';
  url: string;
  uploadedAt: Date;
  status: 'ok' | 'dead';
}

export interface IAsset extends Document {
  originalFileName: string;
  mimeType: string;
  sizeBytes: number;
  kind: 'image' | 'file' | 'text';
  sources: ISource[];
  createdAt: Date;
}

const SourceSchema: Schema = new Schema(
  {
    provider: {
      type: String,
      enum: ['catbox', 'quax', 'uguu', 'image2url', 'pasters'],
      required: true,
    },
    url: { type: String, required: true },
    uploadedAt: { type: Date, required: true },
    status: { type: String, enum: ['ok', 'dead'], default: 'ok' },
  },
  { _id: false }
);

const AssetSchema: Schema = new Schema({
  originalFileName: { type: String, required: true },
  mimeType: { type: String, required: true },
  sizeBytes: { type: Number, required: true },
  kind: { type: String, enum: ['image', 'file', 'text'], required: true },
  sources: { type: [SourceSchema], required: true },
  createdAt: { type: Date, default: Date.now },
});

const Asset: Model<IAsset> =
  mongoose.models.Asset || mongoose.model<IAsset>('Asset', AssetSchema);

export default Asset;
