import mongoose from "mongoose";
import EventLog from "../models/EventLog.js";

export const getEvents = async (req, res) => {
  try {
    const filter = {};

    if (req.user.role !== "admin") {
      filter.tenant = req.user._id;
    }

    const { action, vmId, tenantId } = req.query;

    if (action) {
      if (
        typeof action !== "string" ||
        !EventLog.schema.path("action").enumValues.includes(action)
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid event action"
        });
      }

      filter.action = action;
    }

    if (vmId) {
      if (
        typeof vmId !== "string" ||
        !mongoose.isValidObjectId(vmId)
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid VM ID"
        });
      }

      filter.vm = vmId;
    }

    if (tenantId) {
      if (
        typeof tenantId !== "string" ||
        !mongoose.isValidObjectId(tenantId)
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid tenant ID"
        });
      }

      if (
        req.user.role !== "admin" &&
        req.user._id.toString() !== tenantId
      ) {
        return res.status(403).json({
          success: false,
          message: "Access denied"
        });
      }

      filter.tenant = tenantId;
    }

    const page = Math.max(
      1,
      parseInt(req.query.page, 10) || 1
    );

    const limit = Math.min(
      100,
      Math.max(1, parseInt(req.query.limit, 10) || 20)
    );

    const [events, total] = await Promise.all([
      EventLog.find(filter)
        .populate("vm", "name status")
        .populate("tenant", "name email")
        .populate("performedBy", "name role")
        .populate("sourceHost", "name")
        .populate("targetHost", "name")
        .sort({ timestamp: -1, _id: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),

      EventLog.countDocuments(filter)
    ]);

    res.json({
      success: true,
      count: events.length,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      events
    });
  } catch (error) {
    console.error("Event retrieval failed:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve event logs"
    });
  }
};