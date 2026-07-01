import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IProject extends Document {
  slug: string;
  title: string;
  description: string;
  techStack: string[];
  difficulty: 'easy' | 'medium' | 'hard' | 'expert';
  status: 'completed' | 'in_progress' | 'archived' | 'concept';
  repositoryUrl?: string;
  demoUrl?: string;
  version?: string;
  coverAssetId?: mongoose.Types.ObjectId;
  galleryAssetIds: mongoose.Types.ObjectId[];
  order: number;
  published: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ProjectSchema: Schema = new Schema(
  {
    slug: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    techStack: { type: [String], default: [] },
    difficulty: {
      type: String,
      enum: ['easy', 'medium', 'hard', 'expert'],
      required: true,
    },
    status: {
      type: String,
      enum: ['completed', 'in_progress', 'archived', 'concept'],
      required: true,
    },
    repositoryUrl: { type: String },
    demoUrl: { type: String },
    version: { type: String },
    coverAssetId: { type: Schema.Types.ObjectId, ref: 'Asset' },
    galleryAssetIds: [{ type: Schema.Types.ObjectId, ref: 'Asset' }],
    order: { type: Number, default: 0 },
    published: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const Project: Model<IProject> =
  mongoose.models.Project || mongoose.model<IProject>('Project', ProjectSchema);

export default Project;
