import VM from "../models/VM.js";
import User from "../models/User.js";
import EventLog from "../models/EventLog.js";
import SYSTEM_CONFIG from "../config/system.js";
import { getHostResources } from "./host.service.js";
import {
  firstFit,
  bestFit,
  getRejectionReason
} from "./placement.service.js";
import {
  withAllocationTransaction
} from "./allocation.service.js";

export const createVirtualMachine = async (data, user) => {
  const { name, vCPU, ram, osImage, tenantId } = data;

  if (typeof name !== "string" || !name.trim()) {
    return {
      success: false,
      statusCode: 400,
      message: "VM name is required"
    };
  }

  if (
    !Number.isInteger(vCPU) ||
    !Number.isInteger(ram) ||
    vCPU <= 0 ||
    ram <= 0
  ) {
    return {
      success: false,
      statusCode: 400,
      message: "vCPU and RAM must be positive integers"
    };
  }

  if (!SYSTEM_CONFIG.OS_IMAGES.includes(osImage)) {
    return {
      success: false,
      statusCode: 400,
      message: "Invalid OS image",
      availableImages: SYSTEM_CONFIG.OS_IMAGES
    };
  }

  if (
    user.role === "tenant" &&
    tenantId &&
    tenantId !== user._id.toString()
  ) {
    return {
      success: false,
      statusCode: 403,
      message: "You cannot create VMs for another tenant"
    };
  }

  if (
    user.role === "admin" &&
    (
      typeof tenantId !== "string" ||
      !/^[a-fA-F0-9]{24}$/.test(tenantId)
    )
  ) {
    return {
      success: false,
      statusCode: 400,
      message: "A valid tenant ID is required"
    };
  }

  const ownerId =
    user.role === "admin" ? tenantId : user._id;

  return withAllocationTransaction(
    async (session, settings) => {
      const tenant = await User.findOne({
        _id: ownerId,
        role: "tenant"
      }).session(session);

      if (!tenant) {
        return {
          success: false,
          statusCode: 404,
          message: "Tenant not found"
        };
      }

      const hosts = await getHostResources(session);

      const policy = settings.placementPolicy;

      const selectedHost =
        policy === "FIRST_FIT"
          ? firstFit(hosts, vCPU, ram)
          : bestFit(hosts, vCPU, ram);

      if (!selectedHost) {
        const reason = getRejectionReason(
          hosts,
          vCPU,
          ram
        );

        await EventLog.create(
          [{
            tenant: ownerId,
            action: "REJECT",
            performedBy: user._id,
            vCPU,
            ram,
            message: `VM ${name.trim()} rejected: ${reason}`
          }],
          { session }
        );

        return {
          success: false,
          statusCode: 409,
          message: reason,
          placementPolicy: policy
        };
      }

      const [vm] = await VM.create(
        [{
          name: name.trim(),
          tenant: ownerId,
          host: selectedHost.id,
          vCPU,
          ram,
          osImage,
          status: SYSTEM_CONFIG.VM_STATUS.RUNNING
        }],
        { session }
      );

      await EventLog.create(
        [{
          vm: vm._id,
          tenant: ownerId,
          action: "CREATE",
          performedBy: user._id,
          targetHost: selectedHost.id,
          vCPU,
          ram,
          message: `VM ${vm.name} created on ${selectedHost.name} using ${policy}`
        }],
        { session }
      );

      return {
        success: true,
        statusCode: 201,
        message: "Virtual machine created successfully",
        placementPolicy: policy,
        allocatedHost: selectedHost.name,
        vm
      };
    }
  );
};