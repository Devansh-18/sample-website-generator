import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IBusinessType extends Document {
  _id: mongoose.Types.ObjectId;
  name: string;
  slug: string;
  createdAt: Date;
  updatedAt: Date;
}

const BusinessTypeSchema = new Schema<IBusinessType>(
  {
    name: {
      type: String,
      required: [true, 'Business type name is required'],
      unique: true,
      trim: true,
    },
    slug: {
      type: String,
      required: [true, 'Slug is required'],
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

export const BusinessType: Model<IBusinessType> =
  mongoose.models.BusinessType || mongoose.model<IBusinessType>('BusinessType', BusinessTypeSchema);

