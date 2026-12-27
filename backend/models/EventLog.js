import mongoose from "mongoose";

const eventLogSchema = new mongoose.Schema(
  {
    vm: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "VM",
      default: null
    },
    tenant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },
    action: {
      type: String,
      enum: [
        "CREATE",
        "START",
        "STOP",
        "TERMINATE",
        "MIGRATE",
        "REJECT",
        "POLICY_CHANGE",
        "HOST_POWER_OFF",
        "HOST_POWER_ON",
        "AUTO_SCALE"
      ],
      required: true
    },
    performedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },
    sourceHost: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Host",
      default: null
    },
    targetHost: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Host",
      default: null
    },
    vCPU: {
      type: Number,
      default: null
    },
    ram: {
      type: Number,
      default: null
    },
    message: {
      type: String,
      required: true
    },
    timestamp: {
      type: Date,
      default: Date.now
    }
  }
);

eventLogSchema.index({ vm: 1, timestamp: 1 });
eventLogSchema.index({ tenant: 1, timestamp: 1 });

export default mongoose.model("EventLog", eventLogSchema);