import dotenv from "dotenv";
import path from "node:path";

const result = dotenv.config({
    path: path.resolve(process.cwd(), ".env"),
});

if (result.error) {
    throw new Error(`Failed to load .env file: ${result.error.message}`);
}

export const CONFIG = {
    APP_NAME: "Lab360",
    APP_PORT: Number(process.env.APP_PORT),
    CORS_ORIGIN: process.env.CORS_ORIGIN,
    DB_HOST: process.env.DB_HOST,
    DB_PORT: Number(process.env.DB_PORT),
    DB_USER: process.env.DB_USER,
    DB_PASSWORD: process.env.DB_PASSWORD,
    DB_NAME: process.env.DB_NAME,
    JWT_SECRET: process.env.JWT_SECRET,
    JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN,
    ENABLE_FILE_LOGS: true,
} as const;