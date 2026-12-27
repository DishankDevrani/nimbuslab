import express from "express";

import {
  register,
  login,
  getProfile
} from "../controllers/auth.controller.js";

import {
  protect,
  authorize
} from "../middleware/auth.middleware.js";

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.get("/me", protect, getProfile);

router.get(
  "/admin",
  protect,
  authorize("admin"),
  (req, res) => {
    res.json({
      success: true,
      message: "Admin access granted"
    });
  }
);

export default router;