import mongoose from "mongoose";
import SYSTEM_CONFIG from "../config/system.js";

const hostSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true
    },
    physicalCores: {
      type: Number,
      default: SYSTEM_CONFIG.PHYSICAL_CPU_CORES
    },
    totalVCPU: {
      type: Number,
      default: Math.floor(
        SYSTEM_CONFIG.PHYSICAL_CPU_CORES *
        SYSTEM_CONFIG.CPU_OVERCOMMIT_RATIO
      )
    },
    totalRAM: {
      type: Number,
      default: SYSTEM_CONFIG.RAM_PER_HOST
    },
    status: {
      type: String,
      enum: ["Active", "Powered Off"],
      default: "Active"
    }
  },
  {
    timestamps: true
  }
);

export default mongoose.model("Host", hostSchema);