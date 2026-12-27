import { useEffect, useState } from "react";
import {
  Server,
  Cpu,
  MemoryStick,
  Monitor,
  IndianRupee,
  Activity,
  RefreshCw,
  LoaderCircle
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from "recharts";
import { useAuth } from "../context/AuthContext";
import {
  hostAPI,
  vmAPI,
  tenantAPI,
  settingsAPI
} from "../services/api";
import StatCard from "../components/StatCard";
import ResourceBar from "../components/ResourceBar";
import StatusBadge from "../components/StatusBadge";

export default function Dashboard() {
  const { user, isAdmin } = useAuth();

  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const loadData = async () => {
    setRefreshing(true);

    try {
      const [vmRes, settingsRes, hostRes, billRes] =
        await Promise.all([
          vmAPI.getAll(),
          settingsAPI.get(),
          isAdmin ? hostAPI.getAll() : Promise.resolve(null),
          isAdmin
            ? tenantAPI.getAllBills()
            : tenantAPI.getBill(user.id)
        ]);

      setData({
        vms: vmRes.data.vms,
        settings: settingsRes.data,
        hosts: hostRes?.data.hosts || [],
        summary: hostRes?.data.summary || {},
        billing: billRes.data
      });

      setError("");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to load dashboard"
      );
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();

    const interval = setInterval(loadData, 30000);

    return () => clearInterval(interval);
  }, [user.id, isAdmin]);

  const money = (value) =>
    `₹${Number(value || 0).toFixed(2)}`;

  if (!data && !error) {
    return (
      <div className="flex h-80 items-center justify-center">
        <LoaderCircle
          className="animate-spin text-sky-400"
          size={32}
        />
      </div>
    );
  }

  const vms = data?.vms || [];
  const hosts = data?.hosts || [];
  const summary = data?.summary || {};

  const running = vms.filter(
    (vm) => vm.status === "Running"
  );

  const stopped = vms.filter(
    (vm) => vm.status === "Stopped"
  );

  const usedCPU = running.reduce(
    (total, vm) => total + vm.vCPU,
    0
  );

  const usedRAM = running.reduce(
    (total, vm) => total + vm.ram,
    0
  );

  const chartData = hosts.map((host) => ({
    name: host.name,
    CPU: host.cpuUtilization,
    RAM: host.ramUtilization
  }));

  const totalBill = isAdmin
    ? data?.billing.totalRevenue
    : data?.billing.bill?.summary.totalBill;

  const hourlyRate = isAdmin
    ? data?.billing.currentHourlyRevenue
    : data?.billing.bill?.summary.currentHourlyRate;

  return (
    <div className="space-y-7">

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">
            Overview
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Welcome, {user.name}. Monitor your cloud infrastructure.
          </p>
        </div>

        <button
          onClick={loadData}
          disabled={refreshing}
          className="flex items-center gap-2 rounded-lg border border-slate-700 px-4 py-2 text-sm hover:bg-slate-800"
        >
          <RefreshCw
            size={16}
            className={refreshing ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {error && (
        <div className="rounded-lg bg-red-500/10 p-4 text-red-400">
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <StatCard
          title={isAdmin ? "Physical Hosts" : "Virtual Machines"}
          value={isAdmin ? summary.totalHosts || 0 : vms.length}
          subtitle={isAdmin
            ? `${summary.activeHosts || 0} active hosts`
            : `${stopped.length} stopped VMs`}
          icon={isAdmin ? Server : Monitor}
        />

        <StatCard
          title="Running VMs"
          value={running.length}
          subtitle={`${vms.length} total virtual machines`}
          icon={Monitor}
          color="green"
        />

        <StatCard
          title="Allocated vCPU"
          value={isAdmin
            ? `${summary.usedVCPU || 0}/${summary.totalVCPU || 0}`
            : usedCPU}
          subtitle={isAdmin
            ? `${summary.freeVCPU || 0} vCPU available`
            : "Virtual CPU cores in use"}
          icon={Cpu}
          color="purple"
        />

        <StatCard
          title="Allocated RAM"
          value={isAdmin
            ? `${summary.usedRAM || 0}/${summary.totalRAM || 0} GB`
            : `${usedRAM} GB`}
          subtitle={isAdmin
            ? `${summary.freeRAM || 0} GB available`
            : "Memory currently allocated"}
          icon={MemoryStick}
          color="orange"
        />

        <StatCard
          title={isAdmin ? "Total Revenue" : "Current Bill"}
          value={money(totalBill)}
          subtitle="Cumulative simulated charges"
          icon={IndianRupee}
          color="green"
        />

        <StatCard
          title="Hourly Rate"
          value={money(hourlyRate)}
          subtitle="Current running VM charges"
          icon={Activity}
          color="purple"
        />

        <StatCard
          title="Placement Policy"
          value={data?.settings.placementPolicy === "FIRST_FIT"
            ? "First-Fit"
            : "Best-Fit"}
          subtitle="Active allocation algorithm"
          icon={Cpu}
        />

        <StatCard
          title="Stopped VMs"
          value={stopped.length}
          subtitle="No active resource allocation"
          icon={Monitor}
          color="orange"
        />

      </div>

      {isAdmin && (
        <div className="grid gap-5 xl:grid-cols-2">

          <div className="rounded-xl border border-slate-800 bg-[#0c1424] p-6">
            <h2 className="mb-6 text-lg font-semibold text-white">
              Infrastructure Utilization
            </h2>

            <div className="space-y-7">
              <ResourceBar
                label="Virtual CPU"
                used={summary.usedVCPU || 0}
                total={summary.totalVCPU || 0}
                unit="cores"
              />

              <ResourceBar
                label="Memory"
                used={summary.usedRAM || 0}
                total={summary.totalRAM || 0}
                unit="GB"
              />
            </div>

            <div className="mt-6 rounded-lg bg-slate-800/50 p-4 text-sm text-slate-400">
              Physical CPU cores: {summary.physicalCores || 0}
              <br />
              CPU overcommit ratio: 1.5x
              <br />
              RAM overcommit: Disabled
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-[#0c1424] p-6">
            <h2 className="mb-6 text-lg font-semibold text-white">
              Host Resource Allocation
            </h2>

            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#1e293b"
                  />

                  <XAxis
                    dataKey="name"
                    stroke="#94a3b8"
                    fontSize={12}
                  />

                  <YAxis
                    domain={[0, 100]}
                    stroke="#94a3b8"
                    fontSize={12}
                    tickFormatter={(value) => `${value}%`}
                  />

                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0c1424",
                      border: "1px solid #334155",
                      borderRadius: "8px"
                    }}
                    formatter={(value) => `${value}%`}
                  />

                  <Legend />

                  <Bar
                    dataKey="CPU"
                    fill="#38bdf8"
                    radius={[4, 4, 0, 0]}
                  />

                  <Bar
                    dataKey="RAM"
                    fill="#a78bfa"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

        </div>
      )}

      <div className="rounded-xl border border-slate-800 bg-[#0c1424] p-6">
        <h2 className="mb-5 text-lg font-semibold text-white">
          Recent Virtual Machines
        </h2>

        <div className="overflow-x-auto">
          <table className="w-full whitespace-nowrap text-left text-sm">
            <thead className="border-b border-slate-800 text-slate-500">
              <tr>
                <th className="p-3">Name</th>
                <th className="p-3">Operating System</th>
                <th className="p-3">vCPU</th>
                <th className="p-3">RAM</th>
                <th className="p-3">Status</th>
              </tr>
            </thead>

            <tbody>
              {vms.slice(0, 5).map((vm) => (
                <tr
                  key={vm._id}
                  className="border-b border-slate-800/60"
                >
                  <td className="p-3 font-medium text-white">
                    {vm.name}
                  </td>

                  <td className="p-3 text-slate-400">
                    {vm.osImage}
                  </td>

                  <td className="p-3">{vm.vCPU}</td>
                  <td className="p-3">{vm.ram} GB</td>

                  <td className="p-3">
                    <StatusBadge status={vm.status} />
                  </td>
                </tr>
              ))}

              {vms.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="p-8 text-center text-slate-500"
                  >
                    No virtual machines found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}