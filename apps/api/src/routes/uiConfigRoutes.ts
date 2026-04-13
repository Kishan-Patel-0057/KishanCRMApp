import { Router } from "express";
import { uiConfigService } from "../services/uiConfigService.js";

export const uiConfigRouter = Router();

uiConfigRouter.get("/", (_request, response) => {
  response.json(uiConfigService.getConfig());
});
