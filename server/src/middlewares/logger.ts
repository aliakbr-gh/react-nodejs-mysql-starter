import fs from "node:fs";
import path from "node:path";
import type { NextFunction, Request, Response } from "express";
import { prisma } from "../database/database";
import { CONFIG } from "../config";

const ENABLE_FILE_LOGS = CONFIG.ENABLE_FILE_LOGS;
const PROJECT_ROOT = process.cwd();
const LOG_DIR = path.resolve(PROJECT_ROOT, "logs");

if (ENABLE_FILE_LOGS && !fs.existsSync(LOG_DIR)) {
  fs.mkdirSync(LOG_DIR, { recursive: true });
}

export const logger = () => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const start = Date.now();

    res.on("finish", async () => {
      try {
        const duration = Date.now() - start;
        const userId = req.user?.userId ?? null;
        const ip =
          req.ip ||
          (req.headers["x-forwarded-for"] as string | undefined) ||
          req.socket?.remoteAddress ||
          null;

        const method = req.method;
        const endpoint = req.originalUrl;
        const status = res.statusCode;
        const userAgent = req.headers["user-agent"] || null;

        const logEntry = `${new Date().toISOString()} | ${ip} | ${method} ${endpoint} | ${status} | user: ${userId} | ${duration}ms`;

        if (status >= 500) {
          console.error(logEntry);
        } else if (status >= 400) {
          console.warn(logEntry);
        } else {
          console.log(logEntry);
        }

        try {
          await prisma.logs.create({
            data: {
              endpoint,
              httpMethod: method,
              ipAddress: String(ip ?? ""),
              userAgent: userAgent ? String(userAgent) : null,
              userId,
              requestData: req.body ? JSON.stringify(req.body) : null,
            },
          });
        } catch (err) {
          const message = err instanceof Error ? err.message : String(err);
          console.error("Failed to save log in DB:", message);
        }

        if (ENABLE_FILE_LOGS) {
          const logFile = path.join(
            LOG_DIR,
            `${new Date().toISOString().split("T")[0]}.log`
          );

          fs.appendFile(logFile, logEntry + "\n", (err) => {
            if (err) {
              console.error("Failed to write log file:", err.message);
            }
          });
        }
      } catch (error) {
        console.error("Logger middleware error:", error);
      }
    });

    next();
  };
};
