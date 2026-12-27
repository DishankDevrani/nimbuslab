import assert from "node:assert/strict";

import {
  firstFit,
  bestFit
} from "../services/placement.service.js";

const hosts = [
  {
    name: "Host-01",
    status: "Active",
    totalVCPU: 24,
    totalRAM: 32,
    freeVCPU: 24,
    freeRAM: 32
  },
  {
    name: "Host-02",
    status: "Active",
    totalVCPU: 24,
    totalRAM: 32,
    freeVCPU: 8,
    freeRAM: 12
  },
  {
    name: "Host-03",
    status: "Active",
    totalVCPU: 24,
    totalRAM: 32,
    freeVCPU: 12,
    freeRAM: 16
  },
  {
    name: "Host-04",
    status: "Active",
    totalVCPU: 24,
    totalRAM: 32,
    freeVCPU: 4,
    freeRAM: 8
  }
];

assert.equal(firstFit(hosts, 4, 8)?.name, "Host-01");
console.log("Test 1 passed: First-Fit comparison");

assert.equal(bestFit(hosts, 4, 8)?.name, "Host-04");
console.log("Test 2 passed: Exact Best-Fit allocation");

assert.equal(bestFit(hosts, 6, 10)?.name, "Host-02");
console.log("Test 3 passed: Minimum remaining resources");

assert.equal(bestFit(hosts, 10, 14)?.name, "Host-03");
console.log("Test 4 passed: Skip insufficient hosts");

assert.equal(bestFit(hosts, 25, 8), null);
console.log("Test 5 passed: Insufficient CPU");

assert.equal(bestFit(hosts, 4, 33), null);
console.log("Test 6 passed: Insufficient RAM");

const poweredOffHosts = hosts.map((host) => ({
  ...host,
  status: host.name === "Host-04"
    ? "Powered Off"
    : "Active"
}));

assert.equal(
  bestFit(poweredOffHosts, 4, 8)?.name,
  "Host-02"
);

console.log("Test 7 passed: Ignore powered-off hosts");

assert.equal(
  bestFit([
    hosts[0],
    { ...hosts[0], name: "Host-05" }
  ], 4, 8)?.name,
  "Host-01"
);

console.log("Test 8 passed: Deterministic tie handling");

console.log("\nAll Best-Fit tests passed successfully");