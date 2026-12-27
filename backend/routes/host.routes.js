import express from "express";
import { getHosts } from "../controllers/host.controller.js";
import {
  consolidate,
  powerOn
} from "../controllers/consolidation.controller.js";
import {
  protect,
  authorize
} from "../middleware/auth.middleware.js";

const router = express.Router();

router.get(
  "/",
  protect,
  authorize("admin"),
  getHosts
);

router.post(
  "/consolidate",
  protect,
  authorize("admin"),
  consolidate
);

router.post(
  "/power-on",
  protect,
  authorize("admin"),
  powerOn
);

export default router;