import express from "express";
import {
  createVM,
  getVMs,
  getVMById,
  updateVM
} from "../controllers/vm.controller.js";
import {
  protect
} from "../middleware/auth.middleware.js";

const router = express.Router();

router.post("/", protect, createVM);
router.get("/", protect, getVMs);
router.get("/:id", protect, getVMById);
router.patch("/:id", protect, updateVM);

export default router;