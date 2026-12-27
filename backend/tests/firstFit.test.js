import assert from "node:assert/strict";

import {
  firstFit,
  getRejectionReason
} from "../services/placement.service.js";

const hosts = [
  {
    name: "Host-01",
    status: "Active",
    freeVCPU: 2,
    freeRAM: 12
  },
  {
    name: "Host-02",
    status: "Active",
    freeVCPU: 8,
    freeRAM: 4
  },
  {
    name: "Host-03",
    status: "Active",
    freeVCPU: 12,
    freeRAM: 16
  },
  {
    name: "Host-04",
    status: "Active",
    freeVCPU: 24,
    freeRAM: 32
  }
];

assert.equal(firstFit(hosts, 2, 4)?.name, "Host-01");
console.log("Test 1 passed: First available host");

assert.equal(firstFit(hosts, 4, 8)?.name, "Host-03");
console.log("Test 2 passed: Skip insufficient hosts");

assert.equal(firstFit(hosts, 24, 32)?.name, "Host-04");
console.log("Test 3 passed: Exact capacity allocation");

assert.equal(firstFit(hosts, 25, 8), null);
console.log("Test 4 passed: Insufficient CPU rejection");

assert.equal(firstFit(hosts, 4, 33), null);
console.log("Test 5 passed: Insufficient RAM rejection");

assert.equal(firstFit(hosts, 25, 33), null);
console.log("Test 6 passed: Insufficient CPU and RAM");

const poweredOffHosts = [
  {
    name: "Host-01",
    status: "Powered Off",
    freeVCPU: 24,
    freeRAM: 32
  },
  hosts[2]
];

assert.equal(
  firstFit(poweredOffHosts, 4, 8)?.name,
  "Host-03"
);
console.log("Test 7 passed: Skip powered-off hosts");

assert.equal(
  getRejectionReason(hosts, 25, 8),
  "Insufficient vCPU capacity on all active hosts"
);
console.log("Test 8 passed: Correct CPU rejection reason");

assert.equal(
  getRejectionReason(hosts, 4, 33),
  "Insufficient RAM capacity on all active hosts"
);
console.log("Test 9 passed: Correct RAM rejection reason");

assert.equal(
  getRejectionReason(hosts.slice(0, 2), 4, 8),
  "No single active host has sufficient vCPU and RAM"
);
console.log("Test 10 passed: Fragmented resource rejection");

console.log("\nAll First-Fit tests passed successfully");