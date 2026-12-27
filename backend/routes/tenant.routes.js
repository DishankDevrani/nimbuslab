import express from "express";
import {
  getTenants,
  getTenantById
} from "../controllers/tenant.controller.js";
import {
  protect,
  authorize
} from "../middleware/auth.middleware.js";

const router = express.Router();

router.get(
  "/",
  protect,
  authorize("admin"),
  getTenants
);

router.get("/:id", protect, getTenantById);

export default router;