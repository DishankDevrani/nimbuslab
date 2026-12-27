import { getHostResources } from "./host.service.js";
import Settings from "../models/Settings.js";
import SYSTEM_CONFIG from "../config/system.js";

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

export const bestFit = (hosts, vCPU, ram) => {
  let selectedHost = null;
  let bestScore = Infinity;

  for (const host of hosts) {
    if (!canFit(host, vCPU, ram)) {
      continue;
    }

    const remainingCPU =
      (host.freeVCPU - vCPU) / host.totalVCPU;

    const remainingRAM =
      (host.freeRAM - ram) / host.totalRAM;

    const score = remainingCPU + remainingRAM;

    if (score < bestScore) {
      bestScore = score;
      selectedHost = host;
    }
  }

  return selectedHost;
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

export const getActivePolicy = async () => {
  const settings = await Settings.findOne({
    key: "SYSTEM"
  });

  return (
    settings?.placementPolicy ||
    SYSTEM_CONFIG.DEFAULT_PLACEMENT_POLICY
  );
};

export const findPlacementHost = async (
  vCPU,
  ram,
  policy = null
) => {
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

  const activePolicy = policy || await getActivePolicy();

  if (!SYSTEM_CONFIG.PLACEMENT_POLICIES.includes(activePolicy)) {
    return {
      success: false,
      reason: "Invalid placement policy"
    };
  }

  const hosts = await getHostResources();

  const selectedHost =
    activePolicy === "FIRST_FIT"
      ? firstFit(hosts, vCPU, ram)
      : bestFit(hosts, vCPU, ram);

  if (!selectedHost) {
    return {
      success: false,
      policy: activePolicy,
      reason: getRejectionReason(hosts, vCPU, ram)
    };
  }

  return {
    success: true,
    policy: activePolicy,
    host: selectedHost
  };
};

export const findFirstFitHost = async (vCPU, ram) => {
  return findPlacementHost(vCPU, ram, "FIRST_FIT");
};

export const findBestFitHost = async (vCPU, ram) => {
  return findPlacementHost(vCPU, ram, "BEST_FIT");
};