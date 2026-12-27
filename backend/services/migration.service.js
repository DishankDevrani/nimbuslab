import mongoose from "mongoose";
import VM from "../models/VM.js";
import EventLog from "../models/EventLog.js";
import SYSTEM_CONFIG from "../config/system.js";
import { getHostResources } from "./host.service.js";
import { canFit } from "./placement.service.js";
import {
  withAllocationTransaction
} from "./allocation.service.js";

export const migrateVirtualMachine = async (
  vmId,
  targetHostId,
  user
) => {
  if (user.role !== "admin") {
    return {
      success: false,
      statusCode: 403,
      message: "Only administrators can migrate VMs"
    };
  }

  if (
    !mongoose.isValidObjectId(vmId) ||
    !mongoose.isValidObjectId(targetHostId)
  ) {
    return {
      success: false,
      statusCode: 400,
      message: "Invalid VM or target host ID"
    };
  }

  return withAllocationTransaction(async (session) => {
    const vm = await VM.findById(vmId).session(session);

    if (!vm) {
      return {
        success: false,
        statusCode: 404,
        message: "Virtual machine not found"
      };
    }

    if (vm.status !== SYSTEM_CONFIG.VM_STATUS.RUNNING) {
      return {
        success: false,
        statusCode: 409,
        message: "Only running VMs can be live migrated"
      };
    }

    if (vm.host.toString() === targetHostId.toString()) {
      return {
        success: false,
        statusCode: 400,
        message: "VM is already on the target host"
      };
    }

    const hosts = await getHostResources(session);

    const sourceHost = hosts.find(
      (host) => host.id.toString() === vm.host.toString()
    );

    const targetHost = hosts.find(
      (host) =>
        host.id.toString() === targetHostId.toString()
    );

    if (!targetHost) {
      return {
        success: false,
        statusCode: 404,
        message: "Target host not found"
      };
    }

    if (!canFit(targetHost, vm.vCPU, vm.ram)) {
      const reasons = [];

      if (targetHost.status !== "Active") {
        reasons.push("Target host is powered off");
      }

      if (targetHost.freeVCPU < vm.vCPU) {
        reasons.push(
          `Insufficient vCPU: required ${vm.vCPU}, available ${targetHost.freeVCPU}`
        );
      }

      if (targetHost.freeRAM < vm.ram) {
        reasons.push(
          `Insufficient RAM: required ${vm.ram} GB, available ${targetHost.freeRAM} GB`
        );
      }

      const reason = reasons.join("; ");

      await EventLog.create(
        [{
          vm: vm._id,
          tenant: vm.tenant,
          action: "REJECT",
          performedBy: user._id,
          sourceHost: vm.host,
          targetHost: targetHost.id,
          vCPU: vm.vCPU,
          ram: vm.ram,
          message: `Migration of ${vm.name} rejected: ${reason}`
        }],
        { session }
      );

      return {
        success: false,
        statusCode: 409,
        message: reason
      };
    }

    const previousHost = vm.host;

    vm.host = targetHost.id;

    await vm.save({ session });

    await EventLog.create(
      [{
        vm: vm._id,
        tenant: vm.tenant,
        action: "MIGRATE",
        performedBy: user._id,
        sourceHost: previousHost,
        targetHost: targetHost.id,
        vCPU: vm.vCPU,
        ram: vm.ram,
        message: `VM ${vm.name} live migrated from ${sourceHost?.name || previousHost} to ${targetHost.name}`
      }],
      { session }
    );

    return {
      success: true,
      statusCode: 200,
      message: "Virtual machine migrated successfully",
      sourceHost: sourceHost?.name || previousHost.toString(),
      targetHost: targetHost.name,
      vm
    };
  });
};