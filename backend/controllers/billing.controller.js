import mongoose from "mongoose";
import User from "../models/User.js";
import {
  calculateTenantBill
} from "../services/billing.service.js";

export const getTenantBill = async (req, res) => {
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
    }).select("name email");

    if (!tenant) {
      return res.status(404).json({
        success: false,
        message: "Tenant not found"
      });
    }

    const bill = await calculateTenantBill(
      tenant._id
    );

    res.json({
      success: true,
      tenant,
      bill
    });
  } catch (error) {
    console.error(
      "Billing calculation failed:",
      error.message
    );

    res.status(500).json({
      success: false,
      message: "Failed to calculate tenant bill"
    });
  }
};

export const getAllBills = async (req, res) => {
  try {
    const tenants = await User.find({
      role: "tenant"
    }).select("name email").lean();

    const bills = [];

    for (const tenant of tenants) {
      const bill = await calculateTenantBill(
        tenant._id
      );

      bills.push({
        tenant,
        bill
      });
    }

    const totalRevenue = bills.reduce(
      (total, entry) =>
        total + entry.bill.summary.totalBill,
      0
    );

    const currentHourlyRevenue = bills.reduce(
      (total, entry) =>
        total + entry.bill.summary.currentHourlyRate,
      0
    );

    res.json({
      success: true,
      currency: "INR",
      totalTenants: tenants.length,
      totalRevenue: Number(
        totalRevenue.toFixed(2)
      ),
      currentHourlyRevenue: Number(
        currentHourlyRevenue.toFixed(2)
      ),
      bills
    });
  } catch (error) {
    console.error(
      "Billing retrieval failed:",
      error.message
    );

    res.status(500).json({
      success: false,
      message: "Failed to retrieve tenant bills"
    });
  }
};