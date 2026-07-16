import { CONFIG } from "../../config";
import { prisma } from "../../database/database";
import { asyncHandler } from "../../utils/asyncHandler";

const serverHealth = asyncHandler(async (_, res) => {
  const uptime = process.uptime();
  const memoryUsage = process.memoryUsage();
  const cpuUsage = process.cpuUsage();
  const timestamp = new Date().toISOString();

  res.success(`${CONFIG.APP_NAME} Server is running`, 200, {
    timestamp,
    uptime: `${Math.floor(uptime)}s`,
    nodeVersion: process.version,
    env: process.env.NODE_ENV || "development",
    memoryUsage: {
      rss: memoryUsage.rss,
      heapTotal: memoryUsage.heapTotal,
      heapUsed: memoryUsage.heapUsed,
      external: memoryUsage.external,
    },
    cpuUsage: {
      user: cpuUsage.user,
      system: cpuUsage.system,
    },
    processId: process.pid,
    platform: process.platform,
    arch: process.arch,
  })
});

const dbHealth = asyncHandler(async (_, res) => {
  let dbStatus = "unknown";

  try {
    await prisma.$queryRaw`SELECT 1`;
    dbStatus = "connected";
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    dbStatus = "error: " + message;
  }

  if (dbStatus === "connected") {
    res.success(dbStatus === "connected"
      ? "Database is connected"
      : "Database connection failed", 200, {
      timestamp: new Date().toISOString(),
      dbStatus,
    })
  } else {
    res.error(dbStatus, 500, {
      timestamp: new Date().toISOString(),
      dbStatus,
    })
  }
});

export { dbHealth, serverHealth };
