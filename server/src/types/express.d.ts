import type { Response } from "express";

declare global {
    namespace Express {
        interface AuthUser {
            userId: number;
            username: string;
            role: string;
        }

        interface Request {
            user?: AuthUser;
        }

        interface Response {
            success<T>(
                message?: string | string[],
                statusCode?: number,
                data?: T | null
            ): Response;

            error(
                message?: string | string[],
                statusCode?: number,
                error?: unknown
            ): Response;
        }
    }
}

export { };
