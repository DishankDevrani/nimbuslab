import Settings from "../models/Settings.js";
import EventLog from "../models/EventLog.js";
import SYSTEM_CONFIG from "../config/system.js";
import {
  withAllocationTransaction
} from "../services/allocation.service.js";

export const getSettings = async (req, res) => {
  try {
    const settings = await Settings.findOne({
      key: "SYSTEM"
    });

    res.json({
      success: true,
      placementPolicy:
        settings?.placementPolicy ||
        SYSTEM_CONFIG.DEFAULT_PLACEMENT_POLICY,
      availablePolicies:
        SYSTEM_CONFIG.PLACEMENT_POLICIES,
      osImages: SYSTEM_CONFIG.OS_IMAGES,
      billingRates: SYSTEM_CONFIG.BILLING
    });
  } catch (error) {
    console.error("Settings retrieval failed:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve settings"
    });
  }
};

export const updatePlacementPolicy = async (req, res) => {
  try {
    const { placementPolicy } = req.body || {};

    if (
      !SYSTEM_CONFIG.PLACEMENT_POLICIES.includes(
        placementPolicy
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid placement policy",
        availablePolicies:
          SYSTEM_CONFIG.PLACEMENT_POLICIES
      });
    }

    const result = await withAllocationTransaction(
      async (session, settings) => {
        const previousPolicy = settings.placementPolicy;

        if (previousPolicy === placementPolicy) {
          return {
            success: true,
            message: "Placement policy is already active",
            placementPolicy
          };
        }

        settings.placementPolicy = placementPolicy;

        await settings.save({ session });

        await EventLog.create(
          [{
            action: "POLICY_CHANGE",
            performedBy: req.user._id,
            message: `Placement policy changed from ${previousPolicy} to ${placementPolicy}`
          }],
          { session }
        );

        return {
          success: true,
          message: "Placement policy updated successfully",
          previousPolicy,
          placementPolicy
        };
      }
    );

    res.json(result);
  } catch (error) {
    console.error("Policy update failed:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to update placement policy"
    });
  }
};