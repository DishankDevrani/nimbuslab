import mongoose from "mongoose";
import User from "../models/User.js";
import VM from "../models/VM.js";

export const getTenants = async (req, res) => {
  try {
    const tenants = await User.find({
      role: "tenant"
    }).select("name email role createdAt").lean();

    const vms = await VM.find().lean();

    const result = tenants.map((tenant) => {
      const tenantVMs = vms.filter(
        (vm) =>
          vm.tenant.toString() === tenant._id.toString()
      );

      return {
        ...tenant,
        totalVMs: tenantVMs.length,
        runningVMs: tenantVMs.filter(
          (vm) => vm.status === "Running"
        ).length,
        stoppedVMs: tenantVMs.filter(
          (vm) => vm.status === "Stopped"
        ).length,
        terminatedVMs: tenantVMs.filter(
          (vm) => vm.status === "Terminated"
        ).length
      };
    });

    res.json({
      success: true,
      count: result.length,
      tenants: result
    });
  } catch (error) {
    console.error("Tenant retrieval failed:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve tenants"
    });
  }
};

export const getTenantById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid tenant ID"
      });
    }

    if (
      req.user.role !== "admin" &&
      req.user._id.toString() !== id
    ) {
      return res.status(403).json({
        success: false,
        message: "Access denied"
      });
    }

    const tenant = await User.findOne({
      _id: id,
      role: "tenant"
    }).select("name email role createdAt");

    if (!tenant) {
      return res.status(404).json({
        success: false,
        message: "Tenant not found"
      });
    }

    const vms = await VM.find({
      tenant: id
    }).populate("host", "name status");

    res.json({
      success: true,
      tenant,
      totalVMs: vms.length,
      runningVMs: vms.filter(
        (vm) => vm.status === "Running"
      ).length,
      stoppedVMs: vms.filter(
        (vm) => vm.status === "Stopped"
      ).length,
      terminatedVMs: vms.filter(
        (vm) => vm.status === "Terminated"
      ).length,
      vms
    });
  } catch (error) {
    console.error("Tenant retrieval failed:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve tenant"
    });
  }
};