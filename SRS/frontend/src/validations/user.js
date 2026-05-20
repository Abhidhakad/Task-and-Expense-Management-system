import { z } from 'zod';

export const userSchema = z.object({
  firstName: z
    .string()
    .min(2, 'First name must be at least 2 characters')
    .max(50, 'First name cannot exceed 50 characters')
    .regex(/^[A-Za-z\s]+$/, 'First name cannot contain special characters or numbers'),
  lastName: z
    .string()
    .min(2, 'Last name must be at least 2 characters')
    .max(50, 'Last name cannot exceed 50 characters')
    .regex(/^[A-Za-z\s]+$/, 'Last name cannot contain special characters or numbers'),
  email: z.string().email('Please enter a valid email address'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .optional()
    .or(z.literal('')),
  role: z.enum(['ADMIN', 'MANAGER', 'EMPLOYEE'], { required_error: 'Role is required' }),
  department: z.string().optional(),
  designation: z.string().optional(),
  phone: z
    .string()
    .regex(/^[\d\s\-+()]{7,20}$/, 'Invalid phone number')
    .optional()
    .or(z.literal('')),
});
