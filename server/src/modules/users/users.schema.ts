import { z } from "zod";

const userRoleSchema = z.enum([
  "admin",
  "receptionist",
  "lab_technician",
  "doctor",
]);

const createUserSchema = z.object({
  username: z.string().min(1, "Username is required").max(50, "Username is too long"),
  name: z.string().min(1, "Name is required").max(100, "Name is too long"),
  password: z.string().min(1, "Password is required"),
  role: userRoleSchema,
  isActive: z.boolean().optional(),
});

const updateUserSchema = z.object({
  username: z.string().min(1, "Username is required").max(50, "Username is too long"),
  name: z.string().min(1, "Name is required").max(100, "Name is too long"),
  role: userRoleSchema,
  isActive: z.boolean(),
});

export { createUserSchema, updateUserSchema };
