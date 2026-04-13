import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { dashboardService } from "../services/dashboardService.js";

export const dashboardRouter = Router();

dashboardRouter.use(requireAuth);

dashboardRouter.get("/", asyncHandler(async (_request, response) => {
  const data = await dashboardService.getSummary();
  return response.json(data);
}));
