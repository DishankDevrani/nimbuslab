import { useEffect, useState } from "react";
import {
  IndianRupee,
  Clock,
  Cpu,
  MemoryStick,
  RefreshCw,
  LoaderCircle
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { tenantAPI } from "../services/api";
import StatCard from "../components/StatCard";
import StatusBadge from "../components/StatusBadge";

const money = (value) =>
  `₹${Number(value || 0).toFixed(2)}`;

export default function Billing() {
  const { user, isAdmin } = useAuth();

  const [data, setData] = useState(null);
  const [selected, setSelected] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadBilling = async () => {
    try {
      const response = isAdmin
        ? await tenantAPI.getAllBills()
        : await tenantAPI.getBill(user.id);

      setData(response.data);
      setError("");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to retrieve billing information"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBilling();

    const interval = setInterval(loadBilling, 30000);

    return () => clearInterval(interval);
  }, [user.id, isAdmin]);

  if (loading) {
    return (
      <div className="flex h-80 items-center justify-center">
        <LoaderCircle
          size={32}
          className="animate-spin text-sky-400"
        />
      </div>
    );
  }

  const entries = isAdmin
    ? data?.bills || []
    : data ? [data] : [];

  const visibleEntries = selected
    ? entries.filter(
        (entry) => entry.tenant._id === selected
      )
    : entries;

  const totalBill = visibleEntries.reduce(
    (sum, entry) =>
      sum + entry.bill.summary.totalBill,
    0
  );

  const hourlyRate = visibleEntries.reduce(
    (sum, entry) =>
      sum + entry.bill.summary.currentHourlyRate,
    0
  );

  const cpuCost = visibleEntries.reduce(
    (sum, entry) =>
      sum + entry.bill.summary.totalCPUCost,
    0
  );

  const ramCost = visibleEntries.reduce(
    (sum, entry) =>
      sum + entry.bill.summary.totalRAMCost,
    0
  );

  return (
    <div className="space-y-6">

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">
            Billing and Usage
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Track resource consumption and simulated cloud charges.
          </p>
        </div>

        <button
          onClick={loadBilling}
          className="flex items-center gap-2 rounded-lg border border-slate-700 px-4 py-2 text-sm hover:bg-slate-800"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="rounded-lg bg-red-500/10 p-4 text-red-400">
          {error}
        </div>
      )}

      {isAdmin && (
        <select
          value={selected}
          onChange={(e) => setSelected(e.target.value)}
          className="rounded-lg border border-slate-700 bg-[#0c1424] px-4 py-3 text-sm"
        >
          <option value="">All tenants</option>

          {entries.map((entry) => (
            <option
              key={entry.tenant._id}
              value={entry.tenant._id}
            >
              {entry.tenant.name}
            </option>
          ))}
        </select>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <StatCard
          title={isAdmin ? "Total Revenue" : "Total Bill"}
          value={money(totalBill)}
          icon={IndianRupee}
          color="green"
        />

        <StatCard
          title="Current Hourly Rate"
          value={money(hourlyRate)}
          icon={Clock}
          color="purple"
        />

        <StatCard
          title="CPU Charges"
          value={money(cpuCost)}
          icon={Cpu}
        />

        <StatCard
          title="RAM Charges"
          value={money(ramCost)}
          icon={MemoryStick}
          color="orange"
        />

      </div>

      <div className="rounded-xl border border-slate-800 bg-[#0c1424] p-6">
        <h2 className="mb-4 text-lg font-semibold text-white">
          Pricing Model
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">

          <div className="rounded-lg bg-[#080e1a] p-4">
            <p className="text-sm text-slate-400">
              Virtual CPU
            </p>
            <p className="mt-2 text-2xl font-bold text-sky-400">
              ₹3 / vCPU-hour
            </p>
          </div>

          <div className="rounded-lg bg-[#080e1a] p-4">
            <p className="text-sm text-slate-400">
              Memory
            </p>
            <p className="mt-2 text-2xl font-bold text-violet-400">
              ₹0.50 / GB-hour
            </p>
          </div>

        </div>

        <p className="mt-4 text-sm text-slate-500">
          Charges are calculated from actual running periods.
          Stopped and terminated VMs do not accumulate additional charges.
          All charges are simulated.
        </p>
      </div>

      {visibleEntries.map(({ tenant, bill }) => (
        <div
          key={tenant._id}
          className="rounded-xl border border-slate-800 bg-[#0c1424]"
        >

          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 p-5">
            <div>
              <h2 className="font-semibold text-white">
                {tenant.name}
              </h2>

              <p className="text-xs text-slate-500">
                {tenant.email}
              </p>
            </div>

            <p className="text-xl font-bold text-emerald-400">
              {money(bill.summary.totalBill)}
            </p>
          </div>

          <div className="overflow-x-auto">

            <table className="w-full whitespace-nowrap text-left text-sm">

              <thead className="border-b border-slate-800 text-slate-500">
                <tr>
                  {[
                    "Virtual Machine",
                    "Status",
                    "vCPU",
                    "RAM",
                    "Running Hours",
                    "Hourly Rate",
                    "CPU Cost",
                    "RAM Cost",
                    "Total"
                  ].map((heading) => (
                    <th key={heading} className="p-4">
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {bill.breakdown.map((vm) => (
                  <tr
                    key={vm.vmId}
                    className="border-b border-slate-800/60"
                  >
                    <td className="p-4 font-medium text-white">
                      {vm.name}
                    </td>

                    <td className="p-4">
                      <StatusBadge status={vm.status} />
                    </td>

                    <td className="p-4">{vm.vCPU}</td>
                    <td className="p-4">{vm.ram} GB</td>

                    <td className="p-4">
                      {vm.runningHours.toFixed(4)}
                    </td>

                    <td className="p-4">
                      {money(vm.hourlyRate)}
                    </td>

                    <td className="p-4">
                      {money(vm.cpuCost)}
                    </td>

                    <td className="p-4">
                      {money(vm.ramCost)}
                    </td>

                    <td className="p-4 font-semibold text-emerald-400">
                      {money(vm.totalCost)}
                    </td>
                  </tr>
                ))}

                {bill.breakdown.length === 0 && (
                  <tr>
                    <td
                      colSpan={9}
                      className="p-8 text-center text-slate-500"
                    >
                      No billable virtual machines.
                    </td>
                  </tr>
                )}
              </tbody>

            </table>
          </div>

          <div className="border-t border-slate-800 p-5">
            <details>
              <summary className="cursor-pointer text-sm text-sky-400">
                View individual running periods
              </summary>

              <div className="mt-4 space-y-4">

                {bill.breakdown.map((vm) => (
                  <div
                    key={vm.vmId}
                    className="rounded-lg bg-[#080e1a] p-4"
                  >
                    <h3 className="mb-3 font-medium text-white">
                      {vm.name}
                    </h3>

                    {vm.periods.map((period, index) => (
                      <div
                        key={index}
                        className="mb-2 text-xs text-slate-400"
                      >
                        {new Date(period.startedAt).toLocaleString()}
                        {" → "}
                        {period.endedAt
                          ? new Date(period.endedAt).toLocaleString()
                          : "Currently running"}
                        {" · "}
                        {period.durationHours.toFixed(4)} hours
                      </div>
                    ))}

                    {vm.periods.length === 0 && (
                      <p className="text-xs text-slate-500">
                        No running periods.
                      </p>
                    )}
                  </div>
                ))}

              </div>
            </details>
          </div>

        </div>
      ))}

      <p className="text-xs text-slate-500">
        Billing automatically refreshes every 30 seconds.
      </p>

    </div>
  );
}
