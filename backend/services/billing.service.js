import VM from "../models/VM.js";
import EventLog from "../models/EventLog.js";
import SYSTEM_CONFIG from "../config/system.js";

const round = (value) =>
  Number(value.toFixed(2));

export const calculateTenantBill = async (tenantId) => {
  const now = new Date();

  const vms = await VM.find({
    tenant: tenantId
  }).lean();

  const events = await EventLog.find({
    tenant: tenantId,
    action: {
      $in: ["CREATE", "START", "STOP", "TERMINATE"]
    },
    timestamp: { $lte: now }
  })
    .sort({ timestamp: 1, _id: 1 })
    .lean();

  const { CPU_RATE, RAM_RATE } =
    SYSTEM_CONFIG.BILLING;

  const eventsByVM = new Map();

  for (const event of events) {
    if (!event.vm) continue;

    const id = event.vm.toString();

    if (!eventsByVM.has(id)) {
      eventsByVM.set(id, []);
    }

    eventsByVM.get(id).push(event);
  }

  let totalCPUCost = 0;
  let totalRAMCost = 0;
  let totalRunningHours = 0;

  const breakdown = vms.map((vm) => {
    const vmEvents =
      eventsByVM.get(vm._id.toString()) || [];

    let runningSince = null;
    let runningMilliseconds = 0;

    const periods = [];

    for (const event of vmEvents) {
      const eventTime = new Date(event.timestamp);

      if (
        event.action === "CREATE" ||
        event.action === "START"
      ) {
        if (runningSince === null) {
          runningSince = eventTime;
        }
      }

      if (
        event.action === "STOP" ||
        event.action === "TERMINATE"
      ) {
        if (runningSince !== null) {
          const duration = Math.max(
            0,
            eventTime - runningSince
          );

          runningMilliseconds += duration;

          periods.push({
            startedAt: runningSince,
            endedAt: eventTime,
            durationHours: duration / 3600000
          });

          runningSince = null;
        }
      }
    }

    if (runningSince !== null) {
      const duration = Math.max(
        0,
        now - runningSince
      );

      runningMilliseconds += duration;

      periods.push({
        startedAt: runningSince,
        endedAt: null,
        durationHours: duration / 3600000
      });
    }

    const runningHours =
      runningMilliseconds / 3600000;

    const hourlyRate =
      vm.vCPU * CPU_RATE +
      vm.ram * RAM_RATE;

    const cpuCost =
      runningHours * vm.vCPU * CPU_RATE;

    const ramCost =
      runningHours * vm.ram * RAM_RATE;

    totalCPUCost += cpuCost;
    totalRAMCost += ramCost;
    totalRunningHours += runningHours;

    return {
      vmId: vm._id,
      name: vm.name,
      status: vm.status,
      vCPU: vm.vCPU,
      ram: vm.ram,
      osImage: vm.osImage,
      runningHours: Number(
        runningHours.toFixed(6)
      ),
      hourlyRate: round(hourlyRate),
      cpuCost: round(cpuCost),
      ramCost: round(ramCost),
      totalCost: round(cpuCost + ramCost),
      periods
    };
  });

  const currentHourlyRate = vms
    .filter(
      (vm) =>
        vm.status === SYSTEM_CONFIG.VM_STATUS.RUNNING
    )
    .reduce(
      (total, vm) =>
        total +
        vm.vCPU * CPU_RATE +
        vm.ram * RAM_RATE,
      0
    );

  return {
    tenantId,
    currency: "INR",
    generatedAt: now,
    rates: {
      cpuPerHour: CPU_RATE,
      ramPerGBHour: RAM_RATE
    },
    summary: {
      totalVMs: vms.length,
      runningVMs: vms.filter(
        (vm) => vm.status === "Running"
      ).length,
      stoppedVMs: vms.filter(
        (vm) => vm.status === "Stopped"
      ).length,
      terminatedVMs: vms.filter(
        (vm) => vm.status === "Terminated"
      ).length,
      totalRunningHours: Number(
        totalRunningHours.toFixed(6)
      ),
      currentHourlyRate: round(currentHourlyRate),
      totalCPUCost: round(totalCPUCost),
      totalRAMCost: round(totalRAMCost),
      totalBill: round(
        totalCPUCost + totalRAMCost
      )
    },
    breakdown
  };
};