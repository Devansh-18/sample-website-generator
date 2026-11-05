import { z } from 'zod';

export const UserRoleSchema = z.enum(['admin', 'super_admin']);
export type UserRole = z.infer<typeof UserRoleSchema>;

export const LoginInputSchema = z.object({
  email: z.string().trim().toLowerCase().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});
export type LoginInput = z.infer<typeof LoginInputSchema>;

export const CreateAdminInputSchema = z.object({
  email: z.string().trim().toLowerCase().email('Please enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters long'),
  name: z.string().trim().min(2, 'Name must be at least 2 characters long'),
  role: UserRoleSchema.default('admin'),
});
export type CreateAdminInput = z.infer<typeof CreateAdminInputSchema>;

export const UserOutputSchema = z.object({
  id: z.string(),
  email: z.string(),
  name: z.string(),
  role: UserRoleSchema,
  createdAt: z.string().or(z.date()),
});
export type UserOutput = z.infer<typeof UserOutputSchema>;

export const AuthSessionPayloadSchema = z.object({
  userId: z.string(),
  email: z.string(),
  name: z.string(),
  role: UserRoleSchema,
});
export type AuthSessionPayload = z.infer<typeof AuthSessionPayloadSchema>;
