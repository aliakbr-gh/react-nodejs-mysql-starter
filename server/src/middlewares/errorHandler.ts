import type { ErrorRequestHandler } from "express";

interface AppError extends Error {
    statusCode?: number;
    status?: string;
    errors?: unknown;
}

export const errorHandler: ErrorRequestHandler = (
    err: AppError,
    _req,
    res,
    _next
) => {
    const statusCode = err.statusCode ?? 500;

    console.error(err);

    res.status(statusCode).json({
        success: false,
        message: err.message || "Internal server error",
        statusCode,
        data: null,
        error:
            statusCode === 500
                ? "Internal Server Error"
                : err.status || err.name,
        ...(err.errors !== undefined && { errors: err.errors }),
    });
};