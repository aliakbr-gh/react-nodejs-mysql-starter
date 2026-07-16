import { prisma } from "../../database/database";
import { asyncHandler } from "../../utils/asyncHandler";

const userSelect = {
  userId: true,
  username: true,
  name: true,
  role: true,
  isActive: true,
  lastLogin: true,
  createdAt: true,
  updatedAt: true,
} as const;

const USER_SEARCH_FIELDS = ["username", "name"] as const;

const getMe = asyncHandler(async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { userId: req.user!.userId },
    select: userSelect,
  });

  if (!user) {
    return res.error("User not found", 404);
  }

  return res.success("User profile fetched successfully", 200, user);
});

const getUsers = asyncHandler(async (req, res) => {
  const page = Math.max(Number(req.query.page ?? 1) || 1, 1);
  const limit = Math.min(Math.max(Number(req.query.limit ?? 10) || 10, 1), 100);
  const skip = (page - 1) * limit;
  const search = String(req.query.search ?? "").trim();
  const searchFilter = search
    ? {
      OR: USER_SEARCH_FIELDS.map((field) => ({
        [field]: {
          contains: search,
        },
      })),
    }
    : {};

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
      where: searchFilter,
      select: userSelect,
    }),
    prisma.user.count({
      where: searchFilter,
    }),
  ]);

  return res.success("Users fetched successfully", 200, {
    users,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(Math.ceil(total / limit), 1),
    },
  });
});

const getUserById = asyncHandler(async (req, res) => {
  const userId = Number(req.params.userId);

  if (!Number.isInteger(userId) || userId <= 0) {
    return res.error("Invalid user id", 400);
  }

  const user = await prisma.user.findUnique({
    where: { userId },
    select: userSelect,
  });

  if (!user) {
    return res.error("User not found", 404);
  }

  return res.success("User fetched successfully", 200, user);
});

const createUser = asyncHandler(async (req, res) => {
  const { username, name, password, role, isActive = true } = req.body as {
    username: string;
    name: string;
    password: string;
    role: "admin" | "receptionist" | "lab_technician" | "doctor";
    isActive?: boolean;
  };

  const existingUser = await prisma.user.findUnique({
    where: { username },
    select: { userId: true },
  });

  if (existingUser) {
    return res.error("Username already exists", 400);
  }

  const user = await prisma.user.create({
    data: {
      username,
      name,
      password,
      role,
      isActive,
    },
    select: userSelect,
  });

  return res.success("User created successfully", 201, user);
});

const updateUser = asyncHandler(async (req, res) => {
  const userId = Number(req.params.userId);

  if (!Number.isInteger(userId) || userId <= 0) {
    return res.error("Invalid user id", 400);
  }

  const { username, name, role, isActive } = req.body as {
    username: string;
    name: string;
    role: "admin" | "receptionist" | "lab_technician" | "doctor";
    isActive: boolean;
  };

  const existingUser = await prisma.user.findUnique({
    where: { userId },
    select: { userId: true },
  });

  if (!existingUser) {
    return res.error("User not found", 404);
  }

  const usernameOwner = await prisma.user.findFirst({
    where: { username, userId: { not: userId } },
    select: { userId: true },
  });

  if (usernameOwner) {
    return res.error("Username already exists", 400);
  }

  const user = await prisma.user.update({
    where: { userId },
    data: {
      username,
      name,
      role,
      isActive,
    },
    select: userSelect,
  });

  return res.success("User updated successfully", 200, user);
});

const deleteUser = asyncHandler(async (req, res) => {
  const userId = Number(req.params.userId);

  if (!Number.isInteger(userId) || userId <= 0) {
    return res.error("Invalid user id", 400);
  }

  if (req.user!.userId === userId) {
    return res.error("You cannot delete your own account", 400);
  }

  const existingUser = await prisma.user.findUnique({
    where: { userId },
    select: { userId: true },
  });

  if (!existingUser) {
    return res.error("User not found", 404);
  }

  await prisma.user.delete({
    where: { userId },
  });

  return res.success("User deleted successfully", 200, null);
});

const getMyLogs = asyncHandler(async (req, res) => {
  const logs = await prisma.logs.findMany({
    where: { userId: req.user!.userId },
    orderBy: { timestamp: "desc" },
    take: 100,
    select: {
      logId: true,
      timestamp: true,
      endpoint: true,
      httpMethod: true,
      ipAddress: true,
      userAgent: true,
      requestData: true,
    },
  });

  return res.success("User logs fetched successfully", 200, {
    count: logs.length,
    logs,
  });
});

const getRecentMyLogs = asyncHandler(async (req, res) => {
  const logs = await prisma.logs.findMany({
    where: { userId: req.user!.userId },
    orderBy: { timestamp: "desc" },
    take: 5,
    select: {
      logId: true,
      timestamp: true,
      endpoint: true,
      httpMethod: true,
      ipAddress: true,
      userAgent: true,
      requestData: true,
    },
  });

  return res.success("Recent activity fetched successfully", 200, {
    count: logs.length,
    logs,
  });
});

const getRecentActivity = asyncHandler(async (_req, res) => {
  const logs = await prisma.logs.findMany({
    orderBy: { timestamp: "desc" },
    take: 5,
    select: {
      timestamp: true,
      endpoint: true,
      httpMethod: true,
      userId: true,
      user: {
        select: {
          userId: true,
          username: true,
          name: true,
          role: true,
        },
      },
    },
  });

  return res.success("Recent activity fetched successfully", 200, {
    count: logs.length,
    logs,
  });
});

const getSystemLogs = asyncHandler(async (_req, res) => {
  const logs = await prisma.logs.findMany({
    orderBy: { timestamp: "desc" },
    take: 100,
    select: {
      logId: true,
      timestamp: true,
      endpoint: true,
      httpMethod: true,
      ipAddress: true,
      userAgent: true,
      userId: true,
      requestData: true,
    },
  });

  return res.success("System logs fetched successfully", 200, {
    count: logs.length,
    logs,
  });
});

const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body as {
    currentPassword: string;
    newPassword: string;
  };

  const user = await prisma.user.findUnique({
    where: { userId: req.user!.userId },
    select: {
      userId: true,
      password: true,
    },
  });

  if (!user) {
    return res.error("User not found", 404);
  }

  if (user.password !== currentPassword) {
    return res.error("Current password is incorrect", 400);
  }

  await prisma.user.update({
    where: { userId: user.userId },
    data: { password: newPassword },
  });

  return res.success("Password changed successfully", 200, null);
});

export {
  createUser,
  changePassword,
  deleteUser,
  getMe,
  getUserById,
  getUsers,
  getMyLogs,
  getRecentActivity,
  getRecentMyLogs,
  getSystemLogs,
  updateUser,
};
