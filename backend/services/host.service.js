import Host from "../models/Host.js";
import VM from "../models/VM.js";
import SYSTEM_CONFIG from "../config/system.js";

export const getHostResources = async (session = null) => {
  const hosts = await Host.find()
    .sort({ name: 1 })
    .session(session)
    .lean();

  const vms = await VM.find({
    status: {
      $in: [
        SYSTEM_CONFIG.VM_STATUS.RUNNING,
        SYSTEM_CONFIG.VM_STATUS.STOPPED
      ]
    }
  }).session(session).lean();

  return hosts.map((host) => {
    const hostVMs = vms.filter(
      (vm) => vm.host.toString() === host._id.toString()
    );

    const runningVMs = hostVMs.filter(
      (vm) => vm.status === SYSTEM_CONFIG.VM_STATUS.RUNNING
    );

    const stoppedVMs = hostVMs.filter(
      (vm) => vm.status === SYSTEM_CONFIG.VM_STATUS.STOPPED
    );

    const usedVCPU = runningVMs.reduce(
      (total, vm) => total + vm.vCPU,
      0
    );

    const usedRAM = runningVMs.reduce(
      (total, vm) => total + vm.ram,
      0
    );

    return {
      id: host._id,
      name: host.name,
      status: host.status,
      physicalCores: host.physicalCores,
      totalVCPU: host.totalVCPU,
      usedVCPU,
      freeVCPU: host.totalVCPU - usedVCPU,
      totalRAM: host.totalRAM,
      usedRAM,
      freeRAM: host.totalRAM - usedRAM,
      cpuUtilization: Number(
        ((usedVCPU / host.totalVCPU) * 100).toFixed(2)
      ),
      ramUtilization: Number(
        ((usedRAM / host.totalRAM) * 100).toFixed(2)
      ),
      runningVMs: runningVMs.length,
      stoppedVMs: stoppedVMs.length,
      totalVMs: hostVMs.length
    };
  });
};