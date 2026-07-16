import { Router } from "express";
import { isAuthenticated, isAuthorized } from "../../middlewares/auth";
import { validator } from "../../middlewares/validator";
import { changePasswordSchema } from "../auth/auth.schema";
import { createUserSchema, updateUserSchema } from "./users.schema";
import {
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
} from "./users.controller";

const router = Router();

router.route("/").get(isAuthenticated, isAuthorized(["admin"]), getUsers);
router
  .route("/")
  .post(isAuthenticated, isAuthorized(["admin"]), validator(createUserSchema), createUser);
router.route("/me").get(isAuthenticated, getMe);
router
  .route("/change-password")
  .post(isAuthenticated, validator(changePasswordSchema), changePassword);
router.route("/recent-activity").get(isAuthenticated, getRecentActivity);
router.route("/me/recent-logs").get(isAuthenticated, getRecentMyLogs);
router.route("/me/logs").get(isAuthenticated, getMyLogs);
router
  .route("/system-logs")
  .get(isAuthenticated, isAuthorized(["admin"]), getSystemLogs);
router
  .route("/:userId")
  .get(isAuthenticated, isAuthorized(["admin"]), getUserById)
  .put(isAuthenticated, isAuthorized(["admin"]), validator(updateUserSchema), updateUser)
  .delete(isAuthenticated, isAuthorized(["admin"]), deleteUser);

export default router;
