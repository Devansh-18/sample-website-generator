import { z } from 'zod';

export const CatalogItemSchema = z.object({
  id: z.string().min(1, 'Item ID is required'),
  name: z.string().min(1, 'Item name is required').trim(),
  price: z.string().min(1, 'Price is required').trim(),
  categoryIds: z.array(z.string()).default([]),
});
export type CatalogItem = z.infer<typeof CatalogItemSchema>;

export const CatalogCategorySchema = z.object({
  id: z.string().min(1, 'Category ID is required'),
  name: z.string().min(1, 'Category name is required').trim(),
});
export type CatalogCategory = z.infer<typeof CatalogCategorySchema>;

export const BusinessCatalogSchema = z.object({
  categories: z.array(CatalogCategorySchema).default([]),
  items: z.array(CatalogItemSchema).default([]),
});
export type BusinessCatalog = z.infer<typeof BusinessCatalogSchema>;
export type Catalog = BusinessCatalog;

