import { useEffect, useState } from "react";
import {
  Server,
  Cpu,
  MemoryStick,
  Monitor,
  RefreshCw,
  LoaderCircle,
  Leaf,
  Power,
  Zap
} from "lucide-react";
import { hostAPI } from "../services/api";
import StatCard from "../components/StatCard";
import ResourceBar from "../components/ResourceBar";
import StatusBadge from "../components/StatusBadge";

export default function Hosts() {
  const [hosts, setHosts] = useState([]);
  const [summary, setSummary] = useState({});
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [result, setResult] = useState(null);

  const loadHosts = async () => {
    try {
      const response = await hostAPI.getAll();
      setHosts(response.data.hosts);
      setSummary(response.data.summary);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to retrieve physical hosts"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHosts();

    const interval = setInterval(loadHosts, 10000);

    return () => clearInterval(interval);
  }, []);

  const consolidate = async () => {
    if (!window.confirm(
      "Consolidate running VMs and power off unused hosts?"
    )) return;

    setBusy(true);
    setError("");
    setSuccess("");
    setResult(null);

    try {
      const response = await hostAPI.consolidate();

      setResult(response.data);
      setSuccess(response.data.message);

      await loadHosts();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Consolidation failed"
      );
    } finally {
      setBusy(false);
    }
  };

  const powerOn = async () => {
    setBusy(true);
    setError("");
    setSuccess("");

    try {
      const response = await hostAPI.powerOn();

      setSuccess(response.data.message);
      setResult(null);

      await loadHosts();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to power on hosts"
      );
    } finally {
      setBusy(false);
    }
  };

  const activeHosts = hosts.filter(
    host => host.status === "Active"
  );

  const availableCPU = activeHosts.reduce(
    (sum, host) => sum + host.freeVCPU, 0
  );

  const availableRAM = activeHosts.reduce(
    (sum, host) => sum + host.freeRAM, 0
  );

  const energySavings = hosts.length
    ? ((hosts.length - activeHosts.length) / hosts.length) * 100
    : 0;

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

  return (
    <div className="space-y-7">

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">
            Physical Hosts
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Monitor and optimize physical infrastructure.
          </p>
        </div>

        <button
          onClick={loadHosts}
          disabled={busy}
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

      {success && (
        <div className="rounded-lg bg-emerald-500/10 p-4 text-emerald-400">
          {success}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <StatCard
          title="Active Hosts"
          value={`${activeHosts.length}/${hosts.length}`}
          icon={Server}
          color="green"
        />

        <StatCard
          title="Available vCPU"
          value={availableCPU}
          subtitle="Across active hosts"
          icon={Cpu}
          color="purple"
        />

        <StatCard
          title="Available RAM"
          value={`${availableRAM} GB`}
          subtitle="Across active hosts"
          icon={MemoryStick}
          color="orange"
        />

        <StatCard
          title="Estimated Energy Savings"
          value={`${energySavings.toFixed(1)}%`}
          subtitle="Relative to all hosts active"
          icon={Leaf}
          color="green"
        />

      </div>

      <div className="rounded-xl border border-emerald-500/20 bg-[#0c1424] p-6">

        <div className="flex flex-wrap items-center justify-between gap-5">

          <div className="flex items-center gap-4">
            <div className="rounded-xl bg-emerald-500/10 p-3">
              <Leaf size={28} className="text-emerald-400" />
            </div>

            <div>
              <h2 className="text-lg font-semibold text-white">
                Green Cloud Optimization
              </h2>

              <p className="mt-1 text-sm text-slate-400">
                Consolidate workloads and reduce active host count.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">

            <button
              onClick={consolidate}
              disabled={busy}
              className="flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-500"
            >
              <Zap size={18} />
              {busy ? "Processing..." : "Consolidate Hosts"}
            </button>

            <button
              onClick={powerOn}
              disabled={busy || activeHosts.length === hosts.length}
              className="flex items-center gap-2 rounded-lg border border-slate-700 px-4 py-3 text-sm hover:bg-slate-800"
            >
              <Power size={18} />
              Power On All Hosts
            </button>

          </div>
        </div>

        <p className="mt-4 text-xs text-slate-500">
          Energy savings are simulated assuming equal power consumption
          per active host and zero consumption when powered off.
        </p>

        {result && (
          <div className="mt-5 space-y-4 rounded-xl bg-[#080e1a] p-5">

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">

              {[
                ["Before", result.activeHostsBefore],
                ["After", result.activeHostsAfter],
                ["Migrations", result.migrations.length],
                ["Energy Saved", `${result.energySavingsPercentage}%`]
              ].map(([label, value]) => (
                <div key={label}>
                  <p className="text-xs text-slate-500">
                    {label}
                  </p>

                  <p className="mt-2 text-2xl font-bold text-emerald-400">
                    {value}
                  </p>
                </div>
              ))}

            </div>

            {result.migrations.map((migration, index) => (
              <p key={index} className="text-sm text-slate-400">
                {migration.vm}: {migration.from} → {migration.to}
              </p>
            ))}

            <p className="text-sm text-slate-400">
              Powered off: {result.poweredOff.join(", ") || "None"}
            </p>

          </div>
        )}

      </div>

      <div className="grid gap-5 xl:grid-cols-2">

        {hosts.map(host => (
          <div
            key={host.id}
            className="rounded-xl border border-slate-800 bg-[#0c1424] p-6"
          >

            <div className="mb-6 flex items-center justify-between">

              <div className="flex items-center gap-3">

                <div className="rounded-xl bg-sky-500/10 p-3">
                  <Server size={26} className="text-sky-400" />
                </div>

                <div>
                  <h2 className="text-lg font-semibold text-white">
                    {host.name}
                  </h2>

                  <p className="text-xs text-slate-500">
                    Physical compute node
                  </p>
                </div>

              </div>

              <StatusBadge status={host.status} />

            </div>

            <div className="mb-6 grid grid-cols-3 gap-3">

              {[
                ["Physical cores", host.physicalCores],
                ["Virtual cores", host.totalVCPU],
                ["Total RAM", `${host.totalRAM} GB`]
              ].map(([label, value]) => (
                <div key={label} className="rounded-lg bg-[#080e1a] p-3">
                  <p className="text-xs text-slate-500">
                    {label}
                  </p>

                  <p className="mt-2 text-xl font-bold text-white">
                    {value}
                  </p>
                </div>
              ))}

            </div>

            <div className="space-y-5">

              <ResourceBar
                label="vCPU Allocation"
                used={host.usedVCPU}
                total={host.totalVCPU}
                unit="cores"
              />

              <ResourceBar
                label="RAM Allocation"
                used={host.usedRAM}
                total={host.totalRAM}
                unit="GB"
              />

            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 text-sm">

              <div className="rounded-lg bg-emerald-500/5 p-3 text-emerald-400">
                Free vCPU: {host.status === "Active" ? host.freeVCPU : 0}
              </div>

              <div className="rounded-lg bg-emerald-500/5 p-3 text-emerald-400">
                Free RAM: {host.status === "Active" ? host.freeRAM : 0} GB
              </div>

            </div>

            <div className="mt-5 flex flex-wrap items-center gap-5 border-t border-slate-800 pt-4 text-sm">

              <div className="flex items-center gap-2 text-emerald-400">
                <Monitor size={16} />
                {host.runningVMs} Running
              </div>

              <div className="flex items-center gap-2 text-amber-400">
                <Monitor size={16} />
                {host.stoppedVMs} Stopped
              </div>

            </div>

          </div>
        ))}

      </div>

      <p className="text-xs text-slate-500">
        Automatically refreshes every 10 seconds.
        CPU overcommit: 1.5x. RAM overcommit: Disabled.
        Installed physical cores: {summary.physicalCores || 0}.
      </p>

    </div>
  );
}