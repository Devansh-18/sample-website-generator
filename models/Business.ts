import mongoose, { Schema, Document, Model } from 'mongoose';
import { ContactInfo } from '@/lib/contracts/contact.contract';

export interface IBusiness extends Document {
  _id: mongoose.Types.ObjectId;
  slug: string;
  name: string;
  businessType?: string;
  tagline?: string;
  category?: string;
  logoUrl?: string;
  contact?: ContactInfo;
  createdBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const AddressSchema = new Schema(
  {
    street: { type: String, trim: true },
    city: { type: String, trim: true },
    state: { type: String, trim: true },
    zip: { type: String, trim: true },
    country: { type: String, trim: true },
  },
  { _id: false }
);

const BusinessHourSchema = new Schema(
  {
    day: { type: String, required: true },
    open: { type: String, required: true },
    close: { type: String, required: true },
    isClosed: { type: Boolean, default: false },
  },
  { _id: false }
);

const SocialLinkSchema = new Schema(
  {
    platform: { type: String, required: true },
    url: { type: String, required: true },
  },
  { _id: false }
);

const ContactSchema = new Schema(
  {
    email: { type: String, trim: true },
    phone: { type: String, trim: true },
    whatsapp: { type: String, trim: true },
    address: { type: AddressSchema },
    hours: { type: [BusinessHourSchema], default: [] },
    socials: { type: [SocialLinkSchema], default: [] },
  },
  { _id: false }
);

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
    tagline: {
      type: String,
      trim: true,
    },
    category: {
      type: String,
      default: 'General Business',
      trim: true,
    },
    logoUrl: {
      type: String,
      trim: true,
    },
    contact: {
      type: ContactSchema,
      default: () => ({}),
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'createdBy reference is required'],
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

export const Business: Model<IBusiness> =
  mongoose.models.Business || mongoose.model<IBusiness>('Business', BusinessSchema);
