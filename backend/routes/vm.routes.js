import express from "express";
import {
  createVM,
  getVMs
} from "../controllers/vm.controller.js";
import {
  protect
} from "../middleware/auth.middleware.js";

const router = express.Router();

router.post("/", protect, createVM);
router.get("/", protect, getVMs);

export default router;