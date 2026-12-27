const SYSTEM_CONFIG = {
  HOST_COUNT: 4,
  PHYSICAL_CPU_CORES: 16,
  RAM_PER_HOST: 32,
  CPU_OVERCOMMIT_RATIO: 1.5,

  DEFAULT_PLACEMENT_POLICY: "BEST_FIT",

  PLACEMENT_POLICIES: [
    "BEST_FIT",
    "FIRST_FIT"
  ],

  BILLING: {
    CPU_RATE: 3,
    RAM_RATE: 0.5
  },

  OS_IMAGES: [
    "Ubuntu 24.04 LTS",
    "Debian 12",
    "Windows Server 2022",
    "Rocky Linux 9"
  ],

  VM_STATUS: {
    RUNNING: "Running",
    STOPPED: "Stopped",
    TERMINATED: "Terminated"
  }
};

export default SYSTEM_CONFIG;