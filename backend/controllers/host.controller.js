import { getHostResources } from "../services/host.service.js";

export const getHosts = async (req, res) => {
  try {
    const hosts = await getHostResources();

    const summary = hosts.reduce(
      (total, host) => {
        total.physicalCores += host.physicalCores;
        total.totalVCPU += host.totalVCPU;
        total.usedVCPU += host.usedVCPU;
        total.freeVCPU += host.freeVCPU;
        total.totalRAM += host.totalRAM;
        total.usedRAM += host.usedRAM;
        total.freeRAM += host.freeRAM;
        total.runningVMs += host.runningVMs;
        total.stoppedVMs += host.stoppedVMs;

        if (host.status === "Active") {
          total.activeHosts++;
        } else {
          total.poweredOffHosts++;
        }

        return total;
      },
      {
        totalHosts: hosts.length,
        activeHosts: 0,
        poweredOffHosts: 0,
        physicalCores: 0,
        totalVCPU: 0,
        usedVCPU: 0,
        freeVCPU: 0,
        totalRAM: 0,
        usedRAM: 0,
        freeRAM: 0,
        runningVMs: 0,
        stoppedVMs: 0
      }
    );

    res.json({
      success: true,
      summary,
      hosts
    });
  } catch (error) {
    console.error("Host retrieval failed:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve host resources"
    });
  }
};