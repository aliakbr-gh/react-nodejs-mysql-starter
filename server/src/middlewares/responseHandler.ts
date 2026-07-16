import type { Request, Response, NextFunction } from "express";

export const responseHandler = (
    _req: Request,
    res: Response,
    next: NextFunction
): void => {
    res.success = function <T>(
        message = "Success",
        statusCode = 200,
        data: T | null = null,
    ): Response {
        return this.status(statusCode).json({
            success: true,
            message,
            data,
        });
    };

    res.error = function (
        message = "Something went wrong",
        statusCode = 500,
        error: unknown = null
    ): Response {
        return this.status(statusCode).json({
            success: false,
            message,
            error,
        });
    };

    next();
};