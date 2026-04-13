export const ROLES = {
  ADMIN: "admin",
  SALES_REP: "sales_rep",
} as const;

export const LEAD_STATUSES = ["new", "qualified", "nurturing", "converted", "lost"] as const;
export const DEAL_STAGES = ["discovery", "proposal", "negotiation", "won", "lost"] as const;
export const TASK_STATUSES = ["todo", "in_progress", "done"] as const;
export const TASK_PRIORITIES = ["low", "medium", "high"] as const;

export const ENTITY_LABELS = {
  leads: "Leads",
  contacts: "Contacts",
  companies: "Companies",
  deals: "Deals",
  tasks: "Tasks",
  notes: "Notes",
} as const;

