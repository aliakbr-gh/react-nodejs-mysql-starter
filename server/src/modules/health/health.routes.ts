import { Router } from "express";
import { dbHealth, serverHealth } from "./health.controller";

const router = Router();

router.route("/server").get(serverHealth);
router.route("/db").get(dbHealth);

export default router;
