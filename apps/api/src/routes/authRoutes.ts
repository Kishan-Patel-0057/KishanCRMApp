import bcrypt from "bcryptjs";
import { Router } from "express";
import { changePasswordSchema, loginSchema } from "@crmapp/shared";
import { requireAuth } from "../middleware/auth.js";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { validateBody } from "../middleware/validate.js";
import { authService } from "../services/authService.js";
import { userRepository } from "../repositories/userRepository.js";

export const authRouter = Router();

authRouter.post("/login", validateBody(loginSchema), asyncHandler(async (request, response) => {
  const result = await authService.login(request.body.email, request.body.password);

  if (!result) {
    return response.status(401).json({ message: "Invalid email or password" });
  }

  return response.json(result);
}));

authRouter.post("/logout", (_request, response) => response.json({ message: "Logged out" }));

authRouter.put("/change-password", requireAuth, validateBody(changePasswordSchema), asyncHandler(async (request, response) => {
  const userId = request.auth!.sub;

  const user = await userRepository.findById(userId);
  if (!user || !user.isActive) {
    return response.status(404).json({ message: "User not found" });
  }

  const passwordMatches = await bcrypt.compare(request.body.currentPassword, user.passwordHash);
  if (!passwordMatches) {
    return response.status(400).json({ message: "Current password is incorrect" });
  }

  const newHash = await bcrypt.hash(request.body.newPassword, 10);
  try {
    await userRepository.updatePassword(userId, newHash);
  } catch {
    return response.status(404).json({ message: "User not found" });
  }

  return response.json({ message: "Password updated" });
}));
