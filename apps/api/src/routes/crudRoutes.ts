import { Router } from "express";
import { companySchema, contactSchema, dealSchema, leadSchema, listQuerySchema, noteSchema, taskSchema } from "@crmapp/shared";
import { requireAuth } from "../middleware/auth.js";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { validateBody, validateQuery } from "../middleware/validate.js";
import { crmService } from "../services/crmService.js";

const schemas = {
  leads: leadSchema,
  contacts: contactSchema,
  companies: companySchema,
  deals: dealSchema,
  tasks: taskSchema,
  notes: noteSchema,
};

export const crudRouter = Router();

crudRouter.use(requireAuth);

for (const entity of Object.keys(schemas)) {
  const schema = schemas[entity as keyof typeof schemas];

  crudRouter.get(`/${entity}`, validateQuery(listQuerySchema), asyncHandler(async (request, response) => {
    const result = await crmService.list(entity, request.query as never);
    return response.json({
      data: result.data,
      page: Number(request.query.page),
      pageSize: Number(request.query.pageSize),
      total: result.total,
    });
  }));

  crudRouter.get(`/${entity}/:id`, asyncHandler(async (request, response) => {
    const record = await crmService.get(entity, String(request.params.id));

    if (!record) {
      return response.status(404).json({ message: `${entity.slice(0, -1)} not found` });
    }

    return response.json(record);
  }));

  crudRouter.post(`/${entity}`, validateBody(schema), asyncHandler(async (request, response) => {
    const record = await crmService.create(entity, normalizePayload(request.body));
    return response.status(201).json({ message: `${entity.slice(0, -1)} created`, data: record });
  }));

  crudRouter.put(`/${entity}/:id`, validateBody(schema.partial()), asyncHandler(async (request, response) => {
    const record = await crmService.update(entity, String(request.params.id), normalizePayload(request.body));

    if (!record) {
      return response.status(404).json({ message: `${entity.slice(0, -1)} not found` });
    }

    return response.json({ message: `${entity.slice(0, -1)} updated`, data: record });
  }));

  crudRouter.delete(`/${entity}/:id`, asyncHandler(async (request, response) => {
    const record = await crmService.remove(entity, String(request.params.id));

    if (!record) {
      return response.status(404).json({ message: `${entity.slice(0, -1)} not found` });
    }

    return response.json({ message: `${entity.slice(0, -1)} deleted`, data: record });
  }));
}

const normalizePayload = (payload: Record<string, unknown>) =>
  Object.fromEntries(
    Object.entries(payload).map(([key, value]) => [
      key.replace(/[A-Z]/g, (match) => `_${match.toLowerCase()}`),
      value === "" ? null : value,
    ]),
  );
