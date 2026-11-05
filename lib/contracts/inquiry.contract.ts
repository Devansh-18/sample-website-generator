import { z } from 'zod';

export const CreateInquiryInputSchema = z.object({
  businessSlug: z.string().min(1, 'Business slug is required'),
  name: z.string().min(2, 'Name must be at least 2 characters').trim(),
  email: z.string().trim().toLowerCase().email('Please enter a valid email address'),
  phone: z.string().min(8, 'Phone number is required').trim(),
  message: z.string().min(10, 'Message must be at least 10 characters').trim(),
});
export type CreateInquiryInput = z.infer<typeof CreateInquiryInputSchema>;

export const InquiryOutputSchema = z.object({
  id: z.string(),
  businessId: z.string(),
  name: z.string(),
  email: z.string(),
  phone: z.string(),
  message: z.string(),
  status: z.enum(['new', 'read', 'contacted']),
  createdAt: z.string().or(z.date()),
});
export type InquiryOutput = z.infer<typeof InquiryOutputSchema>;
