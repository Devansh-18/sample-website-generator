import mongoose, { Schema, Document, Model } from 'mongoose';
import type { AboutContent as AboutContentType } from '@/lib/contracts/about.contract';

export interface IAboutContent extends Document, AboutContentType {
  _id: mongoose.Types.ObjectId;
  businessId: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const PillarSchema = new Schema(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    iconName: { type: String },
  },
  { _id: false }
);

const ImpactStatSchema = new Schema(
  {
    value: { type: String, required: true },
    label: { type: String, required: true },
    description: { type: String },
  },
  { _id: false }
);

const TeamMemberSchema = new Schema(
  {
    name: { type: String, required: true },
    role: { type: String, required: true },
    bio: { type: String, required: true },
    avatarUrl: { type: String },
  },
  { _id: false }
);

const AboutContentSchema = new Schema<IAboutContent>(
  {
    businessId: {
      type: Schema.Types.ObjectId,
      ref: 'Business',
      required: true,
      unique: true,
      index: true,
    },
    hero: {
      headline: { type: String, required: true },
      missionStatement: { type: String, required: true },
    },
    values: {
      sectionTitle: { type: String },
      pillars: [PillarSchema],
    },
    impactStats: {
      stats: [ImpactStatSchema],
    },
    team: {
      sectionTitle: { type: String },
      sectionSubtitle: { type: String },
      members: [TeamMemberSchema],
    },
  },
  {
    timestamps: true,
  }
);

export const AboutContentModel: Model<IAboutContent> =
  mongoose.models.AboutContent || mongoose.model<IAboutContent>('AboutContent', AboutContentSchema);
export const AboutContent = AboutContentModel;
