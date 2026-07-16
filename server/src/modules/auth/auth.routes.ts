import { Router } from "express";
import { login } from "./auth.controller";
import { loginSchema } from "./auth.schema";
import { validator } from "../../middlewares/validator";

const router = Router();

router.route("/login").post(validator(loginSchema), login);

export default router;
