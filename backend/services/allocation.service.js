import mongoose from "mongoose";
import Settings from "../models/Settings.js";

export const withAllocationTransaction = async (operation) => {
  const session = await mongoose.startSession();

  try {
    return await session.withTransaction(async () => {
      const settings = await Settings.findOneAndUpdate(
        { key: "SYSTEM" },
        { $inc: { allocationVersion: 1 } },
        { new: true, session }
      );

      if (!settings) {
        throw new Error("System settings not initialized");
      }

      return operation(session, settings);
    });
  } finally {
    await session.endSession();
  }
};