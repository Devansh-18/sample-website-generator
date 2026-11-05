import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IMedia extends Document {
  _id: mongoose.Types.ObjectId;
  publicId: string;
  provider: 'cloudinary';
  url: string;
  secureUrl: string;
  format: string;
  width?: number;
  height?: number;
  bytes: number;
  alt?: string;
  businessTypes: string[];
  uploadedBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const MediaSchema = new Schema<IMedia>(
  {
    publicId: {
      type: String,
      required: [true, 'publicId is required'],
      unique: true,
      index: true,
    },
    provider: {
      type: String,
      enum: ['cloudinary'],
      default: 'cloudinary',
    },
    url: {
      type: String,
      required: [true, 'URL is required'],
    },
    secureUrl: {
      type: String,
      required: [true, 'Secure URL is required'],
    },
    format: {
      type: String,
      required: [true, 'Format is required'],
    },
    width: {
      type: Number,
    },
    height: {
      type: Number,
    },
    bytes: {
      type: Number,
      required: [true, 'Bytes size is required'],
    },
    alt: {
      type: String,
      trim: true,
    },
    businessTypes: {
      type: [String],
      default: [],
      index: true,
    },
    uploadedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'uploadedBy reference is required'],
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

export const Media: Model<IMedia> =
  mongoose.models.Media || mongoose.model<IMedia>('Media', MediaSchema);
