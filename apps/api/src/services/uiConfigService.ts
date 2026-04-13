import type { UiConfig } from "@crmapp/shared";

export const uiConfigService = {
  getConfig(): UiConfig {
    return {
      brandName: "CRM App",
      brandTagline: "",
      navigation: [
        { to: "/", label: "Dashboard" },
        { to: "/leads", label: "Leads" },
        { to: "/contacts", label: "Contacts" },
        { to: "/companies", label: "Companies" },
        { to: "/deals", label: "Deals" },
        { to: "/tasks", label: "Tasks" },
        { to: "/notes", label: "Notes" },
        { to: "/reports", label: "Reports" },
        { to: "/settings", label: "Settings" },
      ],
      entities: {
        leads: {
          title: "Leads",
          description: "Capture unqualified demand and move it toward conversion.",
          path: "leads",
          fields: [
            { name: "firstName", label: "First name" },
            { name: "lastName", label: "Last name" },
            { name: "email", label: "Email", type: "email" },
            { name: "companyName", label: "Company" },
            { name: "source", label: "Source", type: "select", options: ["Website", "Referral", "Cold call", "Email", "Social media", "Event", "Other"] },
            { name: "status", label: "Status", type: "select", options: ["new", "qualified", "nurturing", "converted", "lost"] },
          ],
        },
        contacts: {
          title: "Contacts",
          description: "Manage people tied to accounts and active opportunities.",
          path: "contacts",
          fields: [
            { name: "firstName", label: "First name" },
            { name: "lastName", label: "Last name" },
            { name: "email", label: "Email", type: "email" },
            { name: "phone", label: "Phone" },
            { name: "title", label: "Title" },
          ],
        },
        companies: {
          title: "Companies",
          description: "Track business accounts, ownership, and account context.",
          path: "companies",
          fields: [
            { name: "name", label: "Company name" },
            { name: "industry", label: "Industry", type: "select", options: ["Technology", "Retail", "Manufacturing", "Healthcare", "Finance", "Education", "Logistics", "Real estate", "Media", "Other"] },
            { name: "website", label: "Website", type: "url" },
            { name: "phone", label: "Phone" },
          ],
        },
        deals: {
          title: "Deals",
          description: "Monitor value, close dates, and stage movement in the pipeline.",
          path: "deals",
          fields: [
            { name: "name", label: "Deal name" },
            { name: "value", label: "Value", type: "number" },
            { name: "stage", label: "Stage", type: "select", options: ["discovery", "proposal", "negotiation", "won", "lost"] },
            { name: "expectedCloseDate", label: "Expected close date", type: "date" },
          ],
        },
        tasks: {
          title: "Tasks",
          description: "Keep follow-ups on time and visible across the team.",
          path: "tasks",
          fields: [
            { name: "title", label: "Task title" },
            { name: "description", label: "Description" },
            { name: "status", label: "Status", type: "select", options: ["todo", "in_progress", "done"] },
            { name: "priority", label: "Priority", type: "select", options: ["low", "medium", "high"] },
            { name: "dueDate", label: "Due date", type: "date" },
          ],
        },
        notes: {
          title: "Notes",
          description: "Log customer context and timeline activity against records.",
          path: "notes",
          fields: [
            { name: "body", label: "Body" },
            { name: "authorId", label: "Author ID" },
            { name: "leadId", label: "Lead ID" },
            { name: "dealId", label: "Deal ID" },
          ],
        },
      },
      settingsSections: [
        {
          title: "Planned admin controls",
          items: [
            "User management and role assignment",
            "Pipeline stage configuration",
            "Lead source taxonomy",
            "Notification defaults",
          ],
        },
      ],
      demoCredentials: [
        {
          label: "Admin",
          email: "admin@crmapp.local",
          password: "Admin@123",
        },
        {
          label: "Sales Rep",
          email: "rep@crmapp.local",
          password: "Rep@1234",
        },
      ],
    };
  },
};

