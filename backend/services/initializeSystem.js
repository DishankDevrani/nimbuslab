import Host from "../models/Host.js";
import Settings from "../models/Settings.js";
import SYSTEM_CONFIG from "../config/system.js";

const initializeSystem = async () => {
  const totalVCPU = Math.floor(
    SYSTEM_CONFIG.PHYSICAL_CPU_CORES *
    SYSTEM_CONFIG.CPU_OVERCOMMIT_RATIO
  );

  await Promise.all([Host.init(), Settings.init()]);

  for (let i = 1; i <= SYSTEM_CONFIG.HOST_COUNT; i++) {
    const name = `Host-${String(i).padStart(2, "0")}`;

    await Host.updateOne(
      { name },
      {
        $set: {
          physicalCores: SYSTEM_CONFIG.PHYSICAL_CPU_CORES,
          totalVCPU,
          totalRAM: SYSTEM_CONFIG.RAM_PER_HOST
        },
        $setOnInsert: {
          status: "Active"
        }
      },
      { upsert: true }
    );
  }

  await Settings.updateOne(
    { key: "SYSTEM" },
    {
      $setOnInsert: {
        placementPolicy: SYSTEM_CONFIG.DEFAULT_PLACEMENT_POLICY
      }
    },
    { upsert: true }
  );

  const hostCount = await Host.countDocuments();
  const settings = await Settings.findOne({ key: "SYSTEM" });

  console.log(`Physical hosts initialized: ${hostCount}`);
  console.log(`Placement policy: ${settings.placementPolicy}`);
  console.log("System initialization completed");
};

export default initializeSystem;