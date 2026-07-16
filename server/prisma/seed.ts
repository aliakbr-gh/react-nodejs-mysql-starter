import dotenv from "dotenv";
import path from "node:path";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient, UserRole } from "../src/generated/prisma/client";

dotenv.config({
  path: path.resolve(process.cwd(), ".env"),
});

const adapter = new PrismaMariaDb({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  connectionLimit: 5,
});

const prisma = new PrismaClient({ adapter });

async function main(): Promise<void> {
  const adminUsername = "admin";

  await prisma.user.upsert({
    where: {
      username: adminUsername,
    },
    update: {
      name: "Administrator",
      password: "admin123",
      role: UserRole.admin,
      isActive: true,
    },
    create: {
      username: adminUsername,
      name: "Administrator",
      password: "admin123",
      role: UserRole.admin,
      isActive: true,
    },
  });

  console.log('Seeded admin user: username="admin", password="admin123"');
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
