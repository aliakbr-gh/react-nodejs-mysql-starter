process.on("uncaughtException", (err) => {
  console.error("UNCAUGHT EXCEPTION! Shutting down...");
  console.error(err);
  process.exit(1);
});

process.on("unhandledRejection", (reason, promise) => {
  console.error("UNHANDLED REJECTION! Shutting down...");
  console.error(reason);
  process.exit(1);
});

import express from "express";
import cors from "cors";
import { limiter } from "./middlewares/limiter";
import { CONFIG } from "./config";
import { errorHandler } from "./middlewares/errorHandler";
import { responseHandler } from "./middlewares/responseHandler";
import { logger } from "./middlewares/logger";
import { prisma } from "./database/database";

import healthRoutes from "./modules/health/health.routes";
import authRoutes from "./modules/auth/auth.routes";
import userRoutes from "./modules/users/users.routes";

const app = express();

app.use(
  cors({
    origin: CONFIG.CORS_ORIGIN,
    credentials: true,
  })
);
app.use(responseHandler);
app.use(limiter);
app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: true, limit: "16kb" }));
app.use(express.static("public"));

app.use(logger());

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/users", userRoutes);
app.use("/api/v1/health", healthRoutes);
app.use((req, res) => {
  res.error(`Route not found: ${req.method} ${req.originalUrl}`, 404, "ROUTE_NOT_FOUND");
});

app.use(errorHandler);

const server = async (): Promise<void> => {
  try {
      await prisma.$connect();

      console.log(`Database "${CONFIG.DB_NAME}" connected`);

      app.listen(CONFIG.APP_PORT, () => {
          console.log(
              `${CONFIG.APP_NAME} Server is running at port ${CONFIG.APP_PORT}`
          );
      });
  } catch (error) {
      console.error(`Database ${CONFIG.DB_NAME} connection failed`);
      console.error(error);
      process.exit(1);
  }
};

server();
