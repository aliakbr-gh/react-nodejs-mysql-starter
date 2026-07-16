import jwt, { type SignOptions } from "jsonwebtoken";
import { CONFIG } from "../../config";
import { prisma } from "../../database/database";
import { asyncHandler } from "../../utils/asyncHandler";

const login = asyncHandler(async (req, res) => {
  const { username, password } = req.body as {
    username: string;
    password: string;
  };

  const user = await prisma.user.findUnique({
    where: { username },
    select: {
      userId: true,
      username: true,
      name: true,
      password: true,
      role: true,
      isActive: true,
    },
  });

  if (!user) {
    return res.error("Invalid username or password", 401);
  }

  if (!user.isActive) {
    return res.error("Account inactive. Please contact admin.", 401);
  }

  if (user.password !== password) {
    return res.error("Invalid username or password", 401);
  }

  const secret = CONFIG.JWT_SECRET;

  if (!secret) {
    return res.error("JWT secret is not configured", 500);
  }

  const signOptions: SignOptions = {
    expiresIn: (CONFIG.JWT_EXPIRES_IN || "1d") as SignOptions["expiresIn"],
  };

  const token = jwt.sign(
    {
      userId: user.userId,
      username: user.username,
      role: user.role,
    },
    secret,
    signOptions
  );

  await prisma.user.update({
    where: { userId: user.userId },
    data: { lastLogin: new Date() },
  });

  return res.success("Login successful", 200, {
    token,
    user: {
      userId: user.userId,
      username: user.username,
      name: user.name,
      role: user.role,
    },
  });
});

export { login };
