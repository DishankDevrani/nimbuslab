import mongoose from "mongoose";
import VM from "../models/VM.js";
import {
  createVirtualMachine
} from "../services/vm.service.js";
import {
  updateVMLifecycle
} from "../services/lifecycle.service.js";
import {
  migrateVirtualMachine
} from "../services/migration.service.js";

export const createVM = async (req, res) => {
  try {
    const result = await createVirtualMachine(
      req.body || {},
      req.user
    );

    const { statusCode, ...response } = result;

    res.status(statusCode).json(response);
  } catch (error) {
    console.error("VM creation failed:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to create virtual machine"
    });
  }
};

export const getVMs = async (req, res) => {
  try {
    const filter =
      req.user.role === "admin"
        ? {}
        : { tenant: req.user._id };

    const vms = await VM.find(filter)
      .populate("tenant", "name email")
      .populate("host", "name status")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: vms.length,
      vms
    });
  } catch (error) {
    console.error("VM retrieval failed:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve virtual machines"
    });
  }
};

export const getVMById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid VM ID"
      });
    }

    const filter = {
      _id: id
    };

    if (req.user.role !== "admin") {
      filter.tenant = req.user._id;
    }

    const vm = await VM.findOne(filter)
      .populate("tenant", "name email")
      .populate("host", "name status");

    if (!vm) {
      return res.status(404).json({
        success: false,
        message: "Virtual machine not found"
      });
    }

    res.json({
      success: true,
      vm
    });
  } catch (error) {
    console.error("VM retrieval failed:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve virtual machine"
    });
  }
};

export const updateVM = async (req, res) => {
  try {
    const { action, targetHostId } = req.body || {};

    let result;

    if (action === "migrate") {
      result = await migrateVirtualMachine(
        req.params.id,
        targetHostId,
        req.user
      );
    } else {
      result = await updateVMLifecycle(
        req.params.id,
        action,
        req.user
      );
    }

    const { statusCode, ...response } = result;

    res.status(statusCode).json(response);
  } catch (error) {
    console.error("VM update failed:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to update virtual machine"
    });
  }
};