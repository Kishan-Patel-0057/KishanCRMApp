import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { ROLES, type Role } from "@crmapp/shared";
import { env } from "../config/env.js";

export interface JwtPayload {
  sub: string;
  role: Role;
  email: string;
}

export const signToken = (payload: JwtPayload) =>
  jwt.sign(payload, env.jwtSecret, {
    expiresIn: "8h",
  });

export const requireAuth = (request: Request, response: Response, next: NextFunction) => {
  const header = request.headers.authorization;

  if (!header?.startsWith("Bearer ")) {
    return response.status(401).json({ message: "Authentication required" });
  }

  const token = header.replace("Bearer ", "");

  try {
    request.auth = jwt.verify(token, env.jwtSecret) as JwtPayload;
    return next();
  } catch {
    return response.status(401).json({ message: "Invalid or expired token" });
  }
};

export const requireRole = (...roles: Role[]) => (request: Request, response: Response, next: NextFunction) => {
  if (!request.auth) {
    return response.status(401).json({ message: "Authentication required" });
  }

  if (!roles.includes(request.auth.role)) {
    return response.status(403).json({ message: "Forbidden" });
  }

  return next();
};

export const isAdmin = requireRole(ROLES.ADMIN);

