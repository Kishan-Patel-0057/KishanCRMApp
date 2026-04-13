import type { NextFunction, Request, Response } from "express";
import type { ZodTypeAny } from "zod";

export const validateBody = (schema: ZodTypeAny) => (request: Request, _response: Response, next: NextFunction) => {
  request.body = schema.parse(request.body);
  next();
};

export const validateQuery = (schema: ZodTypeAny) => (request: Request, _response: Response, next: NextFunction) => {
  request.query = schema.parse(request.query);
  next();
};

