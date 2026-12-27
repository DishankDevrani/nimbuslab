import Host from "../models/Host.js";
import VM from "../models/VM.js";
import EventLog from "../models/EventLog.js";
import { getHostResources } from "./host.service.js";
import { withAllocationTransaction } from "./allocation.service.js";

export const consolidateHosts = async (user) => {
  return withAllocationTransaction(async (session) => {
    const hosts = await getHostResources(session);

    const activeHosts = hosts
      .filter(host => host.status === "Active")
      .sort((a, b) =>
        (b.cpuUtilization + b.ramUtilization) -
        (a.cpuUtilization + a.ramUtilization)
      );

    const before = activeHosts.length;
    const migrations = [];
    const poweredOff = [];

    for (let i = activeHosts.length - 1; i > 0; i--) {
      const source = activeHosts[i];

      const runningVMs = await VM.find({
        host: source.id,
        status: "Running"
      }).session(session);

      runningVMs.sort((a, b) =>
        (b.vCPU / source.totalVCPU + b.ram / source.totalRAM) -
        (a.vCPU / source.totalVCPU + a.ram / source.totalRAM)
      );

      const targets = activeHosts
        .slice(0, i)
        .filter(host => host.status === "Active")
        .map(host => ({ ...host }));

      const plan = [];
      let possible = true;

      for (const vm of runningVMs) {
        const target = targets.find(host =>
          host.freeVCPU >= vm.vCPU &&
          host.freeRAM >= vm.ram
        );

        if (!target) {
          possible = false;
          break;
        }

        target.freeVCPU -= vm.vCPU;
        target.freeRAM -= vm.ram;

        plan.push({ vm, target });
      }

      if (!possible) continue;

      for (const { vm, target } of plan) {
        vm.host = target.id;
        await vm.save({ session });

        const actualTarget = activeHosts.find(
          host => host.id.toString() === target.id.toString()
        );

        actualTarget.freeVCPU -= vm.vCPU;
        actualTarget.freeRAM -= vm.ram;

        await EventLog.create([{
          vm: vm._id,
          tenant: vm.tenant,
          action: "MIGRATE",
          performedBy: user._id,
          sourceHost: source.id,
          targetHost: target.id,
          vCPU: vm.vCPU,
          ram: vm.ram,
          message: `${vm.name} migrated from ${source.name} to ${target.name} during consolidation`
        }], { session });

        migrations.push({
          vm: vm.name,
          from: source.name,
          to: target.name
        });
      }

      await Host.updateOne(
        { _id: source.id },
        { $set: { status: "Powered Off" } },
        { session }
      );

      source.status = "Powered Off";

      await EventLog.create([{
        action: "HOST_POWER_OFF",
        performedBy: user._id,
        sourceHost: source.id,
        message: `${source.name} powered off after consolidation`
      }], { session });

      poweredOff.push(source.name);
    }

    const after = before - poweredOff.length;

    return {
      success: true,
      message: "Resource consolidation completed",
      activeHostsBefore: before,
      activeHostsAfter: after,
      migrations,
      poweredOff,
      energySavingsPercentage:
        hosts.length > 0
          ? Number(
              (((hosts.length - after) / hosts.length) * 100).toFixed(2)
            )
          : 0
    };
  });
};

export const powerOnHosts = async (user) => {
  return withAllocationTransaction(async (session) => {
    const hosts = await Host.find({
      status: "Powered Off"
    }).session(session);

    for (const host of hosts) {
      host.status = "Active";
      await host.save({ session });

      await EventLog.create([{
        action: "HOST_POWER_ON",
        performedBy: user._id,
        targetHost: host._id,
        message: `${host.name} powered on by administrator`
      }], { session });
    }

    return {
      success: true,
      message: `${hosts.length} hosts powered on`,
      poweredOn: hosts.map(host => host.name)
    };
  });
};