import mongoose, { Schema, Document, Model } from 'mongoose';
import type { HomeContent as HomeContentType } from '@/lib/contracts/home.contract';

export interface IHomeContent extends Document, HomeContentType {
  _id: mongoose.Types.ObjectId;
  businessId: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const MetricSchema = new Schema(
  {
    metric: { type: String, required: true },
    label: { type: String, required: true },
    suffix: { type: String },
  },
  { _id: false }
);

const FeatureItemSchema = new Schema(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    tag: { type: String },
    iconName: { type: String },
    price: { type: String },
    imageUrl: { type: String },
  },
  { _id: false }
);

const ProcessStepSchema = new Schema(
  {
    stepNumber: { type: Number, required: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
  },
  { _id: false }
);

const TestimonialSchema = new Schema(
  {
    authorName: { type: String, required: true },
    roleOrCompany: { type: String, required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    quote: { type: String, required: true },
    avatarUrl: { type: String },
  },
  { _id: false }
);

const HomeContentSchema = new Schema<IHomeContent>(
  {
    businessId: {
      type: Schema.Types.ObjectId,
      ref: 'Business',
      required: true,
      unique: true,
      index: true,
    },
    hero: {
      badgeText: { type: String, trim: true },
      headline: { type: String, required: true },
      subheadline: { type: String, required: true },
      primaryCta: {
        label: { type: String, required: true },
        href: { type: String, required: true },
      },
      secondaryCta: {
        label: { type: String },
        href: { type: String },
      },
      mediaUrl: { type: String, trim: true },
    },
    socialProof: {
      headline: { type: String },
      metrics: [MetricSchema],
    },
    features: {
      sectionTitle: { type: String, required: true },
      sectionSubtitle: { type: String },
      items: [FeatureItemSchema],
    },
    spotlight: {
      title: { type: String },
      description: { type: String },
      highlights: [
        {
          label: { type: String },
          value: { type: String },
        },
      ],
      cta: {
        label: { type: String },
        href: { type: String },
      },
      mediaUrl: { type: String },
    },
    process: {
      sectionTitle: { type: String },
      sectionSubtitle: { type: String },
      steps: [ProcessStepSchema],
    },
    testimonials: {
      sectionTitle: { type: String },
      sectionSubtitle: { type: String },
      items: [TestimonialSchema],
    },
    ctaBanner: {
      headline: { type: String },
      subheadline: { type: String },
      primaryCta: {
        label: { type: String },
        href: { type: String },
      },
    },
  },
  {
    timestamps: true,
  }
);

export const HomeContentModel: Model<IHomeContent> =
  mongoose.models.HomeContent || mongoose.model<IHomeContent>('HomeContent', HomeContentSchema);
export const HomeContent = HomeContentModel;
