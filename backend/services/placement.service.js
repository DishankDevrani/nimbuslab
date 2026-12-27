import { getHostResources } from "./host.service.js";

export const canFit = (host, vCPU, ram) => {
  return (
    host.status === "Active" &&
    host.freeVCPU >= vCPU &&
    host.freeRAM >= ram
  );
};

export const firstFit = (hosts, vCPU, ram) => {
  for (const host of hosts) {
    if (canFit(host, vCPU, ram)) {
      return host;
    }
  }

  return null;
};

export const getRejectionReason = (hosts, vCPU, ram) => {
  const activeHosts = hosts.filter(
    (host) => host.status === "Active"
  );

  if (activeHosts.length === 0) {
    return "No active physical hosts available";
  }

  const cpuFits = activeHosts.some(
    (host) => host.freeVCPU >= vCPU
  );

  const ramFits = activeHosts.some(
    (host) => host.freeRAM >= ram
  );

  if (!cpuFits && !ramFits) {
    return "Insufficient vCPU and RAM capacity on all active hosts";
  }

  if (!cpuFits) {
    return "Insufficient vCPU capacity on all active hosts";
  }

  if (!ramFits) {
    return "Insufficient RAM capacity on all active hosts";
  }

  return "No single active host has sufficient vCPU and RAM";
};

export const findFirstFitHost = async (vCPU, ram) => {
  if (
    !Number.isInteger(vCPU) ||
    !Number.isInteger(ram) ||
    vCPU <= 0 ||
    ram <= 0
  ) {
    return {
      success: false,
      reason: "vCPU and RAM must be positive integers"
    };
  }

  const hosts = await getHostResources();

  const selectedHost = firstFit(hosts, vCPU, ram);

  if (!selectedHost) {
    return {
      success: false,
      reason: getRejectionReason(hosts, vCPU, ram)
    };
  }

  return {
    success: true,
    policy: "FIRST_FIT",
    host: selectedHost
  };
};