import express from "express";
import { getHosts } from "../controllers/host.controller.js";
import {
  protect,
  authorize
} from "../middleware/auth.middleware.js";

const router = express.Router();

router.get("/", protect, authorize("admin"), getHosts);

export default router;