import mongoose from "mongoose";
import SYSTEM_CONFIG from "../config/system.js";

const settingsSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      default: "SYSTEM",
      unique: true
    },
    placementPolicy: {
      type: String,
      enum: SYSTEM_CONFIG.PLACEMENT_POLICIES,
      default: SYSTEM_CONFIG.DEFAULT_PLACEMENT_POLICY
    },
    allocationVersion: {
      type: Number,
      default: 0
    }
  },
  {
    timestamps: true
  }
);

export default mongoose.model("Settings", settingsSchema);