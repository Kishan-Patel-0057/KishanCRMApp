import bcrypt from "bcryptjs";
import { Router } from "express";
import { createUserSchema, updateUserSchema } from "@crmapp/shared";
import { isAdmin, requireAuth } from "../middleware/auth.js";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { validateBody } from "../middleware/validate.js";
import { userRepository } from "../repositories/userRepository.js";

export const userRouter = Router();

userRouter.use(requireAuth);

userRouter.get("/", asyncHandler(async (_request, response) => {
  const users = await userRepository.listUsers();
  return response.json({ data: users });
}));

userRouter.post("/", isAdmin, validateBody(createUserSchema), asyncHandler(async (request, response) => {
  const existingUser = await userRepository.findByEmail(request.body.email);

  if (existingUser) {
    return response.status(409).json({ message: "A user with this email already exists" });
  }

  const passwordHash = await bcrypt.hash(request.body.password, 10);
  const user = await userRepository.createUser({
    fullName: request.body.fullName,
    email: request.body.email,
    passwordHash,
    role: request.body.role,
    isActive: request.body.isActive,
  });

  return response.status(201).json({
    message: "User created",
    data: user,
  });
}));

userRouter.put("/:id", isAdmin, validateBody(updateUserSchema), asyncHandler(async (request, response) => {
  const userId = String(request.params.id);

  if (request.auth!.sub === userId) {
    return response.status(403).json({ message: "You cannot edit your own account" });
  }

  const existingUser = await userRepository.findByEmail(request.body.email);
  if (existingUser && existingUser.id !== userId) {
    return response.status(409).json({ message: "A user with this email already exists" });
  }

  const user = await userRepository.updateUser(userId, {
    fullName: request.body.fullName,
    email: request.body.email,
    role: request.body.role,
    isActive: request.body.isActive,
  });

  if (!user) {
    return response.status(404).json({ message: "User not found" });
  }

  return response.json({ message: "User updated", data: user });
}));

userRouter.delete("/:id", isAdmin, asyncHandler(async (request, response) => {
  const userId = String(request.params.id);

  if (request.auth!.sub === userId) {
    return response.status(403).json({ message: "You cannot delete your own account" });
  }

  const deleted = await userRepository.deleteUser(userId);
  if (!deleted) {
    return response.status(404).json({ message: "User not found" });
  }
  return response.json({ message: "User deleted" });
}));
