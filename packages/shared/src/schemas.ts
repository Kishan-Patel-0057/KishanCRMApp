import { z } from "zod";
import { DEAL_STAGES, LEAD_STATUSES, ROLES, TASK_PRIORITIES, TASK_STATUSES } from "./constants.js";

export const roleSchema = z.enum([ROLES.ADMIN, ROLES.SALES_REP]);

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

export const userSchema = z.object({
  fullName: z.string().min(2),
  email: z.string().email(),
  role: roleSchema.default(ROLES.SALES_REP),
  isActive: z.boolean().default(true),
});

export const createUserSchema = userSchema.extend({
  password: z.string().min(8),
});

export const updateUserSchema = z.object({
  fullName: z.string().min(2),
  email: z.string().email(),
  role: roleSchema,
  isActive: z.boolean(),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
    .regex(/[0-9]/, "Password must contain at least one digit")
    .regex(/[^A-Za-z0-9]/, "Password must contain at least one special character"),
});

export const companySchema = z.object({
  name: z.string().min(2),
  industry: z.string().nullish(),
  website: z.string().url().nullish().or(z.literal("")),
  phone: z.string().nullish(),
  ownerId: z.string().uuid().nullish(),
});

export const contactSchema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  email: z.string().email().nullish().or(z.literal("")),
  phone: z.string().nullish(),
  title: z.string().nullish(),
  companyId: z.string().uuid().nullish(),
  ownerId: z.string().uuid().nullish(),
});

export const leadSchema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  email: z.string().email().nullish().or(z.literal("")),
  phone: z.string().nullish(),
  companyName: z.string().nullish(),
  source: z.string().nullish(),
  status: z.enum(LEAD_STATUSES).default("new"),
  ownerId: z.string().uuid().nullish(),
});

export const dealSchema = z.object({
  name: z.string().min(2),
  value: z.coerce.number().min(0),
  stage: z.enum(DEAL_STAGES).default("discovery"),
  expectedCloseDate: z.string().nullish(),
  companyId: z.string().uuid().nullish(),
  contactId: z.string().uuid().nullish(),
  ownerId: z.string().uuid().nullish(),
});

export const taskSchema = z.object({
  title: z.string().min(2),
  description: z.string().nullish(),
  status: z.enum(TASK_STATUSES).default("todo"),
  priority: z.enum(TASK_PRIORITIES).default("medium"),
  dueDate: z.string().nullish(),
  ownerId: z.string().uuid().nullish(),
  leadId: z.string().uuid().nullish(),
  contactId: z.string().uuid().nullish(),
  dealId: z.string().uuid().nullish(),
});

export const noteSchema = z.object({
  body: z.string().min(3),
  authorId: z.string().uuid(),
  leadId: z.string().uuid().nullish(),
  contactId: z.string().uuid().nullish(),
  companyId: z.string().uuid().nullish(),
  dealId: z.string().uuid().nullish(),
  taskId: z.string().uuid().nullish(),
});

export const listQuerySchema = z.object({
  page: z.coerce.number().min(1).default(1),
  pageSize: z.coerce.number().min(1).max(100).default(10),
  search: z.string().optional(),
  sortBy: z.string().optional(),
  sortOrder: z.enum(["asc", "desc"]).default("desc"),
});
