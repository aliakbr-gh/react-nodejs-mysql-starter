import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { prisma } from "../database/database";

type JWTPayload = {
  userId?: number;
  user_id?: number;
};

export const isAuthenticated = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const token = req.headers.authorization?.split(" ")[1];

  if (!token) {
    res.error(
      "Unauthenticated! Please log in to access this resource.",
      401
    );
    return;
  }

  try {
    const secret = process.env.JWT_SECRET;

    if (!secret) {
      res.error("JWT secret is not configured.", 500);
      return;
    }

    const decoded = jwt.verify(token, secret) as JWTPayload;
    const userId = decoded.userId ?? decoded.user_id;

    if (!userId) {
      res.error("Invalid or expired token", 401);
      return;
    }

    const user = await prisma.user.findUnique({
      where: { userId },
      select: {
        userId: true,
        username: true,
        role: true,
        isActive: true,
      },
    });

    if (!user) {
      res.error("User not found", 401);
      return;
    }

    if (!user.isActive) {
      res.error("Account inactive. Please contact admin.", 401);
      return;
    }

    req.user = {
      userId: user.userId,
      username: user.username,
      role: user.role,
    };

    next();
  } catch {
    res.error("Invalid or expired token", 401);
  }
};

export const isAuthorized = (roles: string[] = []) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.error("Unauthenticated! Please log in.", 401);
      return;
    }

    if (!roles.includes(req.user.role)) {
      res.error("You do not have permission to access this resource.", 403);
      return;
    }

    next();
  };
};
