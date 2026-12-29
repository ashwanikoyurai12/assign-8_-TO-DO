import { z } from 'zod';

const titleRule = z.string().trim().min(1, 'Title is required')
  .max(100, 'Title cannot exceed 100 characters');

const dueDateRule = z.union([
  z.string().datetime({ offset: true }).transform(value => new Date(value)),
  z.string().date().transform(value => new Date(`${value}T00:00:00.000Z`)),
  z.null()
]).optional();

export const createTaskSchema = z.object({
  title: titleRule,
  description: z.string().trim().optional(),
  isCompleted: z.boolean().optional(),
  dueDate: dueDateRule
}).strict();

export const updateTaskSchema = z.object({
  title: titleRule.optional(),
  description: z.string().trim().optional(),
  isCompleted: z.boolean().optional(),
  dueDate: dueDateRule
}).strict().refine(data => Object.keys(data).length > 0, {
  message: 'Provide at least one field to update'
});

export function validate(schema, payload) {
  const result = schema.safeParse(payload);
  if (!result.success) {
    const error = new Error('Request validation failed');
    error.status = 400;
    error.details = result.error.flatten().fieldErrors;
    throw error;
  }
  return result.data;
}