
import { z } from "zod";
import { TASK_CATEGORIES } from "../config/constants.js";

const dueDateSchema = z
  .string()
  .refine(
    (value) => !Number.isNaN(Date.parse(value)),
    "Please provide a valid due date"
  )
  .nullable();

export const createTaskSchema = z.object({
  title: z.string().trim().min(1).max(200),
  category: z.enum(TASK_CATEGORIES),
  dueDate: dueDateSchema.optional(),
});

export const updateTaskSchema = z
  .object({
    title: z.string().trim().min(1).max(200).optional(),
    category: z.enum(TASK_CATEGORIES).optional(),
    dueDate: dueDateSchema.optional(),
  })
  .refine(
    (data) => Object.keys(data).length > 0,
    "At least one field must be provided"
  );

export const taskQuerySchema = z.object({
  category: z.enum(TASK_CATEGORIES).optional(),
  status: z.enum(["completed", "pending"]).optional(),
  search: z.string().trim().max(100).optional(),
  sort: z.enum(["createdAt", "dueDate", "title", "order"]).default("createdAt"),
});

export const reorderTasksSchema = z.object({
  taskIds: z
    .array(z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid task ID"))
    .min(1)
    .max(500)
    .refine(
      (ids) => new Set(ids).size === ids.length,
      "Duplicate task IDs are not allowed"
    ),
});
