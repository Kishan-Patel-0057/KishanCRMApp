import dotenv from "dotenv";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const currentDir = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: resolve(currentDir, "../../../../.env") });

const getEnv = (key: string, fallback?: string): string => {
  const value = process.env[key] ?? fallback;

  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }

  return value;
};

export const env = {
  nodeEnv: process.env.NODE_ENV ?? "development",
  port: Number(process.env.PORT ?? "4000"),
  jwtSecret: getEnv("JWT_SECRET", "change-me"),
  databaseUrl: getEnv("DATABASE_URL", "postgres://postgres:postgres@localhost:5432/crmapp"),
  clientOrigin: process.env.CLIENT_ORIGIN ?? "http://localhost:5173",
};
