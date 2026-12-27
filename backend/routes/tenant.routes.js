import express from "express";
import {
  getTenants,
  getTenantById
} from "../controllers/tenant.controller.js";
import {
  getTenantBill,
  getAllBills
} from "../controllers/billing.controller.js";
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

router.get(
  "/bills",
  protect,
  authorize("admin"),
  getAllBills
);

router.get(
  "/:id/bill",
  protect,
  getTenantBill
);

router.get(
  "/:id",
  protect,
  getTenantById
);

export default router;