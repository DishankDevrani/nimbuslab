import mongoose from "mongoose";
import SYSTEM_CONFIG from "../config/system.js";

const vmSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    tenant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    host: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Host",
      required: true,
      index: true
    },
    vCPU: {
      type: Number,
      required: true,
      min: 1,
      validate: Number.isInteger
    },
    ram: {
      type: Number,
      required: true,
      min: 1,
      validate: Number.isInteger
    },
    osImage: {
      type: String,
      enum: SYSTEM_CONFIG.OS_IMAGES,
      required: true
    },
    status: {
      type: String,
      enum: Object.values(SYSTEM_CONFIG.VM_STATUS),
      default: SYSTEM_CONFIG.VM_STATUS.RUNNING
    },
    cpuUtilization: {
      type: Number,
      min: 0,
      max: 100,
      default: 0
    },
    terminatedAt: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true
  }
);

vmSchema.index({ host: 1, status: 1 });

export default mongoose.model("VM", vmSchema);