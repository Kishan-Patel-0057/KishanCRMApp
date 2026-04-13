import type { EntityConfig } from "../repositories/baseRepository.js";

export const entityConfigs: Record<string, EntityConfig> = {
  leads: {
    table: "leads",
    select: [
      "id",
      "first_name AS \"firstName\"",
      "last_name AS \"lastName\"",
      "email",
      "phone",
      "company_name AS \"companyName\"",
      "source",
      "status",
      "owner_id AS \"ownerId\"",
      "converted_contact_id AS \"convertedContactId\"",
      "converted_company_id AS \"convertedCompanyId\"",
      "converted_deal_id AS \"convertedDealId\"",
      "created_at AS \"createdAt\"",
      "updated_at AS \"updatedAt\""
    ],
    searchableColumns: ["first_name", "last_name", "email", "company_name"],
    defaultSort: "created_at",
  },
  contacts: {
    table: "contacts",
    select: [
      "id",
      "first_name AS \"firstName\"",
      "last_name AS \"lastName\"",
      "email",
      "phone",
      "title",
      "company_id AS \"companyId\"",
      "owner_id AS \"ownerId\"",
      "created_at AS \"createdAt\"",
      "updated_at AS \"updatedAt\""
    ],
    searchableColumns: ["first_name", "last_name", "email", "title"],
    defaultSort: "created_at",
  },
  companies: {
    table: "companies",
    select: [
      "id",
      "name",
      "industry",
      "website",
      "phone",
      "owner_id AS \"ownerId\"",
      "created_at AS \"createdAt\"",
      "updated_at AS \"updatedAt\""
    ],
    searchableColumns: ["name", "industry", "website"],
    defaultSort: "created_at",
  },
  deals: {
    table: "deals",
    select: [
      "id",
      "name",
      "value",
      "stage",
      "expected_close_date AS \"expectedCloseDate\"",
      "company_id AS \"companyId\"",
      "contact_id AS \"contactId\"",
      "owner_id AS \"ownerId\"",
      "created_at AS \"createdAt\"",
      "updated_at AS \"updatedAt\""
    ],
    searchableColumns: ["name", "stage"],
    defaultSort: "created_at",
  },
  tasks: {
    table: "tasks",
    select: [
      "id",
      "title",
      "description",
      "status",
      "priority",
      "due_date AS \"dueDate\"",
      "owner_id AS \"ownerId\"",
      "lead_id AS \"leadId\"",
      "contact_id AS \"contactId\"",
      "deal_id AS \"dealId\"",
      "created_at AS \"createdAt\"",
      "updated_at AS \"updatedAt\""
    ],
    searchableColumns: ["title", "description", "status", "priority"],
    defaultSort: "due_date",
  },
  notes: {
    table: "notes",
    select: [
      "id",
      "body",
      "author_id AS \"authorId\"",
      "lead_id AS \"leadId\"",
      "contact_id AS \"contactId\"",
      "company_id AS \"companyId\"",
      "deal_id AS \"dealId\"",
      "task_id AS \"taskId\"",
      "created_at AS \"createdAt\"",
      "updated_at AS \"updatedAt\""
    ],
    searchableColumns: ["body"],
    defaultSort: "created_at",
  },
};

