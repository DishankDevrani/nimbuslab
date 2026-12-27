import express from "express";
import {
  getEvents
} from "../controllers/event.controller.js";
import {
  protect
} from "../middleware/auth.middleware.js";

const router = express.Router();

router.get("/", protect, getEvents);

export default router;