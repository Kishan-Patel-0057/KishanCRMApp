import type { DEAL_STAGES, LEAD_STATUSES, ROLES, TASK_PRIORITIES, TASK_STATUSES } from "./constants.js";

export type Role = (typeof ROLES)[keyof typeof ROLES];
export type LeadStatus = (typeof LEAD_STATUSES)[number];
export type DealStage = (typeof DEAL_STAGES)[number];
export type TaskStatus = (typeof TASK_STATUSES)[number];
export type TaskPriority = (typeof TASK_PRIORITIES)[number];

export interface User {
  id: string;
  fullName: string;
  email: string;
  role: Role;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Company {
  id: string;
  name: string;
  industry: string | null;
  website: string | null;
  phone: string | null;
  ownerId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Contact {
  id: string;
  firstName: string;
  lastName: string;
  email: string | null;
  phone: string | null;
  title: string | null;
  companyId: string | null;
  ownerId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Lead {
  id: string;
  firstName: string;
  lastName: string;
  email: string | null;
  phone: string | null;
  companyName: string | null;
  source: string | null;
  status: LeadStatus;
  ownerId: string | null;
  convertedContactId: string | null;
  convertedCompanyId: string | null;
  convertedDealId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Deal {
  id: string;
  name: string;
  value: number;
  stage: DealStage;
  expectedCloseDate: string | null;
  companyId: string | null;
  contactId: string | null;
  ownerId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Task {
  id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string | null;
  ownerId: string | null;
  leadId: string | null;
  contactId: string | null;
  dealId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Note {
  id: string;
  body: string;
  authorId: string;
  leadId: string | null;
  contactId: string | null;
  companyId: string | null;
  dealId: string | null;
  taskId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface DashboardSummary {
  totalLeads: number;
  openDeals: number;
  pipelineValue: number;
  overdueTasks: number;
  upcomingTasks: Task[];
  dealsByStage: Array<{ stage: string; count: number; value: number }>;
}

export interface ReportFilter {
  ownerId?: string;
  fromDate?: string;
  toDate?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  page: number;
  pageSize: number;
  total: number;
}

export interface MutationResponse<T> {
  message: string;
  data: T;
}

export interface ValidationErrorResponse {
  message: string;
  issues: Array<{
    path: string;
    message: string;
  }>;
}

export interface AuthSessionResponse {
  token: string;
  user: User;
}

export interface NavigationItem {
  to: string;
  label: string;
}

export interface EntityFieldConfig {
  name: string;
  label: string;
  type?: string;
  options?: string[];
}

export interface EntityViewConfig {
  title: string;
  description: string;
  path: string;
  fields: EntityFieldConfig[];
}

export interface SettingsSection {
  title: string;
  items: string[];
}

export interface DemoCredential {
  label: string;
  email: string;
  password: string;
}

export interface UiConfig {
  brandName: string;
  brandTagline: string;
  navigation: NavigationItem[];
  entities: Record<string, EntityViewConfig>;
  settingsSections: SettingsSection[];
  demoCredentials: DemoCredential[];
}
