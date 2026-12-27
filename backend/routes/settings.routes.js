import express from "express";

import {
  getSettings,
  updatePlacementPolicy
} from "../controllers/settings.controller.js";

import {
  protect,
  authorize
} from "../middleware/auth.middleware.js";

const router = express.Router();

router.get("/", protect, getSettings);

router.patch(
  "/placement-policy",
  protect,
  authorize("admin"),
  updatePlacementPolicy
);

export default router;