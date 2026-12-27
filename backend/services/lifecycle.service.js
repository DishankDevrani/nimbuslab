import mongoose from "mongoose";
import VM from "../models/VM.js";
import EventLog from "../models/EventLog.js";
import SYSTEM_CONFIG from "../config/system.js";
import { getHostResources } from "./host.service.js";
import {
  canFit,
  firstFit,
  bestFit,
  getRejectionReason
} from "./placement.service.js";
import {
  withAllocationTransaction
} from "./allocation.service.js";

const { RUNNING, STOPPED, TERMINATED } =
  SYSTEM_CONFIG.VM_STATUS;

export const updateVMLifecycle = async (
  vmId,
  action,
  user
) => {
  if (!mongoose.isValidObjectId(vmId)) {
    return {
      success: false,
      statusCode: 400,
      message: "Invalid VM ID"
    };
  }

  if (!["start", "stop", "terminate"].includes(action)) {
    return {
      success: false,
      statusCode: 400,
      message: "Invalid lifecycle action"
    };
  }

  return withAllocationTransaction(
    async (session, settings) => {
      const vm = await VM.findById(vmId).session(session);

      if (!vm) {
        return {
          success: false,
          statusCode: 404,
          message: "Virtual machine not found"
        };
      }

      if (
        user.role !== "admin" &&
        vm.tenant.toString() !== user._id.toString()
      ) {
        return {
          success: false,
          statusCode: 403,
          message: "Access denied"
        };
      }

      if (vm.status === TERMINATED) {
        return {
          success: false,
          statusCode: 409,
          message: "Terminated VMs cannot be modified"
        };
      }

      const logEvent = async (event, message, extra = {}) => {
        await EventLog.create(
          [{
            vm: vm._id,
            tenant: vm.tenant,
            action: event,
            performedBy: user._id,
            vCPU: vm.vCPU,
            ram: vm.ram,
            message,
            ...extra
          }],
          { session }
        );
      };

      if (action === "stop") {
        if (vm.status !== RUNNING) {
          return {
            success: false,
            statusCode: 409,
            message: "Only running VMs can be stopped"
          };
        }

        vm.status = STOPPED;
        vm.cpuUtilization = 0;

        await vm.save({ session });

        await logEvent(
          "STOP",
          `VM ${vm.name} stopped and resources released`,
          { sourceHost: vm.host }
        );

        return {
          success: true,
          statusCode: 200,
          message: "Virtual machine stopped successfully",
          vm
        };
      }

      if (action === "terminate") {
        vm.status = TERMINATED;
        vm.terminatedAt = new Date();
        vm.cpuUtilization = 0;

        await vm.save({ session });

        await logEvent(
          "TERMINATE",
          `VM ${vm.name} permanently terminated`,
          { sourceHost: vm.host }
        );

        return {
          success: true,
          statusCode: 200,
          message: "Virtual machine terminated successfully",
          vm
        };
      }

      if (vm.status !== STOPPED) {
        return {
          success: false,
          statusCode: 409,
          message: "Only stopped VMs can be started"
        };
      }

      const hosts = await getHostResources(session);

      const originalHost = hosts.find(
        (host) =>
          host.id.toString() === vm.host.toString()
      );

      let selectedHost = null;

      if (
        originalHost &&
        canFit(originalHost, vm.vCPU, vm.ram)
      ) {
        selectedHost = originalHost;
      } else {
        selectedHost =
          settings.placementPolicy === "FIRST_FIT"
            ? firstFit(hosts, vm.vCPU, vm.ram)
            : bestFit(hosts, vm.vCPU, vm.ram);
      }

      if (!selectedHost) {
        const reason = getRejectionReason(
          hosts,
          vm.vCPU,
          vm.ram
        );

        await logEvent(
          "REJECT",
          `Restart of VM ${vm.name} rejected: ${reason}`
        );

        return {
          success: false,
          statusCode: 409,
          message: reason
        };
      }

      const previousHost = vm.host;

      const migrated =
        previousHost.toString() !==
        selectedHost.id.toString();

      vm.host = selectedHost.id;
      vm.status = RUNNING;
      vm.cpuUtilization = 0;

      await vm.save({ session });

      if (migrated) {
        await logEvent(
          "MIGRATE",
          `VM ${vm.name} automatically relocated to ${selectedHost.name} during restart`,
          {
            sourceHost: previousHost,
            targetHost: selectedHost.id
          }
        );
      }

      await logEvent(
        "START",
        `VM ${vm.name} started on ${selectedHost.name}`,
        { targetHost: selectedHost.id }
      );

      return {
        success: true,
        statusCode: 200,
        message: migrated
          ? "Virtual machine migrated and started successfully"
          : "Virtual machine started successfully",
        migrated,
        allocatedHost: selectedHost.name,
        vm
      };
    }
  );
};