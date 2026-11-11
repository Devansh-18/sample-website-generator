import mongoose, { Schema, Document, Model } from 'mongoose';
import { BusinessCatalog } from '@/lib/contracts/catalog.contract';

export interface ICatalog extends Document, BusinessCatalog {
  _id: mongoose.Types.ObjectId;
  businessId: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const CatalogCategorySchema = new Schema(
  {
    id: { type: String, required: true },
    name: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const CatalogItemSchema = new Schema(
  {
    id: { type: String, required: true },
    name: { type: String, required: true, trim: true },
    price: { type: String, required: true, trim: true },
    categoryIds: [{ type: String }],
  },
  { _id: false }
);

const CatalogSchema = new Schema<ICatalog>(
  {
    businessId: {
      type: Schema.Types.ObjectId,
      ref: 'Business',
      required: true,
      unique: true,
      index: true,
    },
    categories: { type: [CatalogCategorySchema], default: [] },
    items: { type: [CatalogItemSchema], default: [] },
  },
  {
    timestamps: true,
  }
);

export const CatalogModel: Model<ICatalog> =
  mongoose.models.Catalog || mongoose.model<ICatalog>('Catalog', CatalogSchema);
export const Catalog = CatalogModel;
