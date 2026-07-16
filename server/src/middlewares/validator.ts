import type { NextFunction, Request, Response } from "express";
import type { ZodTypeAny } from "zod";

const validator = (schema: ZodTypeAny) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      const messages = result.error.issues.map((issue) => issue.message);
      res.error(messages, 400, "Validation failed");
      return;
    }

    req.body = result.data;
    next();
  };
};

export { validator };
