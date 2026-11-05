import mongoose, { Schema, Document, Model } from 'mongoose';
import { BusinessContent } from '@/lib/contracts/business.contract';

export interface IBusiness extends Document {
  _id: mongoose.Types.ObjectId;
  slug: string;
  name: string;
  businessType?: string;
  createdBy: mongoose.Types.ObjectId;
  content?: BusinessContent;
  createdAt: Date;
  updatedAt: Date;
}

const BusinessSchema = new Schema<IBusiness>(
  {
    slug: {
      type: String,
      required: [true, 'Slug is required'],
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Business name is required'],
      trim: true,
    },
    businessType: {
      type: String,
      trim: true,
      index: true,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'createdBy reference is required'],
      index: true,
    },
    content: {
      type: Schema.Types.Mixed,
      default: {},
    },
  },
  {
    timestamps: true,
  }
);

export const Business: Model<IBusiness> =
  mongoose.models.Business || mongoose.model<IBusiness>('Business', BusinessSchema);
