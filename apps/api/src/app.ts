import cors from "cors";
import express from "express";
import { env } from "./config/env.js";
import { errorHandler } from "./middleware/error.js";
import { authRouter } from "./routes/authRoutes.js";
import { crudRouter } from "./routes/crudRoutes.js";
import { dashboardRouter } from "./routes/dashboardRoutes.js";
import { reportRouter } from "./routes/reportRoutes.js";
import { uiConfigRouter } from "./routes/uiConfigRoutes.js";
import { userRouter } from "./routes/userRoutes.js";

export const app = express();

app.use(
  cors({
    origin: env.clientOrigin,
  }),
);
app.use(express.json());

app.get("/health", (_request, response) => response.json({ ok: true }));
app.use("/api/ui-config", uiConfigRouter);
app.use("/api/auth", authRouter);
app.use("/api/users", userRouter);
app.use("/api/dashboard", dashboardRouter);
app.use("/api/reports", reportRouter);
app.use("/api", crudRouter);
app.use(errorHandler);
