import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { reportService } from "../services/reportService.js";

export const reportRouter = Router();

reportRouter.use(requireAuth);

reportRouter.get("/", asyncHandler(async (_request, response) => {
  const data = await reportService.getSummary();
  return response.json(data);
}));
