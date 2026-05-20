import { z } from 'zod';

export const projectSchema = z.object({
  name: z
    .string()
    .min(3, 'Project name must be at least 3 characters')
    .max(200, 'Project name cannot exceed 200 characters'),
  description: z.string().max(2000).optional(),
  status: z.enum(['PLANNING', 'ACTIVE', 'ON_HOLD', 'COMPLETED', 'CANCELLED']),
  startDate: z.string().optional().nullable(),
  endDate: z.string().optional().nullable(),
  budget: z
    .number()
    .positive('Budget must be positive')
    .optional()
    .nullable(),
  managerId: z.string().optional().nullable(),
}).refine(
  (data) => {
    if (data.startDate && data.endDate) {
      return new Date(data.endDate) >= new Date(data.startDate);
    }
    return true;
  },
  { message: 'End date cannot be before start date', path: ['endDate'] }
);
