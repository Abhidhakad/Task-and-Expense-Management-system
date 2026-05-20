import { z } from 'zod';

export const expenseSchema = z.object({
  title: z
    .string()
    .min(3, 'Expense title must be at least 3 characters')
    .max(200, 'Expense title cannot exceed 200 characters'),
  description: z.string().max(2000).optional(),
  amount: z
    .number()
    .positive('Amount must be greater than 0')
    .refine((val) => val !== 0, 'Amount cannot be zero'),
  category: z.enum(
    [
      'TRAVEL', 'FOOD', 'OFFICE_SUPPLIES', 'EQUIPMENT',
      'TRANSPORTATION', 'ACCOMMODATION', 'UTILITIES',
      'SOFTWARE', 'HARDWARE', 'OTHER',
    ],
    { required_error: 'Category is required' }
  ),
  expenseDate: z.string().min(1, 'Expense date is required'),
  projectId: z.string().optional().nullable(),
  taskId: z.string().optional().nullable(),
});
