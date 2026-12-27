import { useEffect, useState } from "react";
import {
  Plus,
  Play,
  Square,
  Trash2,
  ArrowRightLeft,
  RefreshCw,
  Search,
  X,
  LoaderCircle
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import {
  vmAPI,
  hostAPI,
  tenantAPI,
  settingsAPI
} from "../services/api";
import StatusBadge from "../components/StatusBadge";

const initialForm = {
  name: "",
  vCPU: 2,
  ram: 4,
  osImage: "",
  tenantId: ""
};

const inputClass =
  "w-full rounded-lg border border-slate-700 bg-[#080e1a] px-4 py-3 text-sm text-white";

export default function VirtualMachines() {
  const { isAdmin } = useAuth();

  const [vms, setVMs] = useState([]);
  const [hosts, setHosts] = useState([]);
  const [tenants, setTenants] = useState([]);
  const [settings, setSettings] = useState({});
  const [form, setForm] = useState(initialForm);

  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showCreate, setShowCreate] = useState(false);
  const [migrationVM, setMigrationVM] = useState(null);
  const [targetHostId, setTargetHostId] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const loadData = async () => {
    try {
      const [vmRes, settingsRes, hostRes, tenantRes] =
        await Promise.all([
          vmAPI.getAll(),
          settingsAPI.get(),
          isAdmin ? hostAPI.getAll() : Promise.resolve(null),
          isAdmin ? tenantAPI.getAll() : Promise.resolve(null)
        ]);

      setVMs(vmRes.data.vms);
      setSettings(settingsRes.data);
      setHosts(hostRes?.data.hosts || []);
      setTenants(tenantRes?.data.tenants || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to load virtual machines"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [isAdmin]);

  const openCreate = () => {
    setError("");
    setSuccess("");

    setForm({
      ...initialForm,
      osImage: settings.osImages?.[0] || "",
      tenantId: tenants[0]?._id || ""
    });

    setShowCreate(true);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]:
        name === "vCPU" || name === "ram"
          ? Number(value)
          : value
    }));
  };

  const createVM = async (e) => {
    e.preventDefault();

    setBusy(true);
    setError("");
    setSuccess("");

    try {
      const payload = {
        name: form.name,
        vCPU: form.vCPU,
        ram: form.ram,
        osImage: form.osImage
      };

      if (isAdmin) {
        payload.tenantId = form.tenantId;
      }

      const response = await vmAPI.create(payload);

      setSuccess(
        `VM created successfully on ${response.data.allocatedHost}`
      );

      setShowCreate(false);
      setForm(initialForm);

      await loadData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to create virtual machine"
      );
    } finally {
      setBusy(false);
    }
  };

  const performAction = async (vm, action) => {
    if (
      action === "terminate" &&
      !window.confirm(
        `Permanently terminate ${vm.name}? This cannot be undone.`
      )
    ) {
      return;
    }

    setBusy(true);
    setError("");
    setSuccess("");

    try {
      const response = await vmAPI[action](vm._id);

      setSuccess(response.data.message);

      await loadData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        `Failed to ${action} virtual machine`
      );
    } finally {
      setBusy(false);
    }
  };

  const openMigration = (vm) => {
    setError("");
    setSuccess("");
    setMigrationVM(vm);
    setTargetHostId("");
  };

  const migrateVM = async (e) => {
    e.preventDefault();

    setBusy(true);
    setError("");
    setSuccess("");

    try {
      const response = await vmAPI.migrate(
        migrationVM._id,
        targetHostId
      );

      setSuccess(
        `VM migrated to ${response.data.targetHost}`
      );

      setMigrationVM(null);

      await loadData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Migration failed"
      );
    } finally {
      setBusy(false);
    }
  };

  const filteredVMs = vms.filter((vm) => {
    const matchesSearch =
      `${vm.name} ${vm.osImage} ${vm.tenant?.name || ""}`
        .toLowerCase()
        .includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "All" ||
      vm.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const hourlyCost =
    form.vCPU * (settings.billingRates?.CPU_RATE ?? 3) +
    form.ram * (settings.billingRates?.RAM_RATE ?? 0.5);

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
    <div className="space-y-6">

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">
            Virtual Machines
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Deploy and manage virtual compute instances.
          </p>
        </div>

        <div className="flex gap-3">
          <button
            onClick={loadData}
            disabled={busy}
            className="flex items-center gap-2 rounded-lg border border-slate-700 px-4 py-2 text-sm hover:bg-slate-800"
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <button
            onClick={openCreate}
            disabled={busy}
            className="flex items-center gap-2 rounded-lg bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-500"
          >
            <Plus size={18} />
            Create VM
          </button>
        </div>
      </div>

      {error && !showCreate && !migrationVM && (
        <div className="rounded-lg border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/10 p-4 text-sm text-emerald-400">
          {success}
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">

        {[
          ["Total VMs", vms.length, "text-white"],
          ["Running", vms.filter(v => v.status === "Running").length, "text-emerald-400"],
          ["Stopped", vms.filter(v => v.status === "Stopped").length, "text-amber-400"],
          ["Terminated", vms.filter(v => v.status === "Terminated").length, "text-red-400"]
        ].map(([label, value, color]) => (
          <div
            key={label}
            className="rounded-xl border border-slate-800 bg-[#0c1424] p-5"
          >
            <p className="text-sm text-slate-400">
              {label}
            </p>

            <p className={`mt-3 text-3xl font-bold ${color}`}>
              {value}
            </p>
          </div>
        ))}

      </div>

      <div className="rounded-xl border border-slate-800 bg-[#0c1424]">

        <div className="flex flex-wrap gap-3 border-b border-slate-800 p-5">

          <div className="relative min-w-48 flex-1">
            <Search
              size={18}
              className="absolute left-3 top-3 text-slate-500"
            />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search virtual machines..."
              className="w-full rounded-lg border border-slate-700 bg-[#080e1a] py-2.5 pl-10 pr-4 text-sm"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-slate-700 bg-[#080e1a] px-4 py-2 text-sm"
          >
            <option value="All">All statuses</option>
            <option value="Running">Running</option>
            <option value="Stopped">Stopped</option>
            <option value="Terminated">Terminated</option>
          </select>

        </div>

        <div className="overflow-x-auto">
          <table className="w-full whitespace-nowrap text-left text-sm">

            <thead className="border-b border-slate-800 text-slate-500">
              <tr>
                <th className="p-4">Name</th>
                {isAdmin && <th className="p-4">Tenant</th>}
                <th className="p-4">OS Image</th>
                <th className="p-4">vCPU</th>
                <th className="p-4">RAM</th>
                <th className="p-4">Host</th>
                <th className="p-4">Status</th>
                <th className="p-4">Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredVMs.map((vm) => (
                <tr
                  key={vm._id}
                  className="border-b border-slate-800/60 hover:bg-slate-800/20"
                >
                  <td className="p-4 font-medium text-white">
                    {vm.name}
                  </td>

                  {isAdmin && (
                    <td className="p-4 text-slate-400">
                      {vm.tenant?.name || "Unknown"}
                    </td>
                  )}

                  <td className="p-4 text-slate-400">
                    {vm.osImage}
                  </td>

                  <td className="p-4">{vm.vCPU}</td>
                  <td className="p-4">{vm.ram} GB</td>

                  <td className="p-4 text-slate-400">
                    {vm.host?.name || "—"}
                  </td>

                  <td className="p-4">
                    <StatusBadge status={vm.status} />
                  </td>

                  <td className="p-4">
                    <div className="flex gap-2">

                      {vm.status === "Stopped" && (
                        <button
                          title="Start VM"
                          aria-label="Start VM"
                          disabled={busy}
                          onClick={() => performAction(vm, "start")}
                          className="rounded-lg bg-emerald-500/10 p-2 text-emerald-400 hover:bg-emerald-500/20"
                        >
                          <Play size={16} />
                        </button>
                      )}

                      {vm.status === "Running" && (
                        <button
                          title="Stop VM"
                          aria-label="Stop VM"
                          disabled={busy}
                          onClick={() => performAction(vm, "stop")}
                          className="rounded-lg bg-amber-500/10 p-2 text-amber-400 hover:bg-amber-500/20"
                        >
                          <Square size={16} />
                        </button>
                      )}

                      {isAdmin && vm.status === "Running" && (
                        <button
                          title="Live migrate"
                          aria-label="Live migrate"
                          disabled={busy}
                          onClick={() => openMigration(vm)}
                          className="rounded-lg bg-sky-500/10 p-2 text-sky-400 hover:bg-sky-500/20"
                        >
                          <ArrowRightLeft size={16} />
                        </button>
                      )}

                      {vm.status !== "Terminated" && (
                        <button
                          title="Terminate VM"
                          aria-label="Terminate VM"
                          disabled={busy}
                          onClick={() => performAction(vm, "terminate")}
                          className="rounded-lg bg-red-500/10 p-2 text-red-400 hover:bg-red-500/20"
                        >
                          <Trash2 size={16} />
                        </button>
                      )}

                      {vm.status === "Terminated" && (
                        <span className="text-xs text-slate-600">
                          No actions
                        </span>
                      )}

                    </div>
                  </td>
                </tr>
              ))}

              {filteredVMs.length === 0 && (
                <tr>
                  <td
                    colSpan={isAdmin ? 8 : 7}
                    className="p-10 text-center text-slate-500"
                  >
                    No virtual machines found.
                  </td>
                </tr>
              )}
            </tbody>

          </table>
        </div>
      </div>

      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">

          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-700 bg-[#0c1424] p-6">

            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold text-white">
                Create Virtual Machine
              </h2>

              <button
                disabled={busy}
                onClick={() => setShowCreate(false)}
                className="text-slate-400 hover:text-white"
              >
                <X size={22} />
              </button>
            </div>

            {error && (
              <div className="mb-4 rounded-lg bg-red-500/10 p-3 text-sm text-red-400">
                {error}
              </div>
            )}

            <form onSubmit={createVM} className="space-y-5">

              <div>
                <label className="mb-2 block text-sm text-slate-400">
                  VM Name
                </label>

                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="e.g. Web-Server-01"
                  required
                  className={inputClass}
                />
              </div>

              {isAdmin && (
                <div>
                  <label className="mb-2 block text-sm text-slate-400">
                    Tenant
                  </label>

                  <select
                    name="tenantId"
                    value={form.tenantId}
                    onChange={handleChange}
                    required
                    className={inputClass}
                  >
                    <option value="">Select tenant</option>

                    {tenants.map((tenant) => (
                      <option key={tenant._id} value={tenant._id}>
                        {tenant.name} ({tenant.email})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">

                <div>
                  <label className="mb-2 block text-sm text-slate-400">
                    Virtual CPU
                  </label>

                  <input
                    type="number"
                    name="vCPU"
                    min="1"
                    step="1"
                    value={form.vCPU}
                    onChange={handleChange}
                    required
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-slate-400">
                    RAM (GB)
                  </label>

                  <input
                    type="number"
                    name="ram"
                    min="1"
                    step="1"
                    value={form.ram}
                    onChange={handleChange}
                    required
                    className={inputClass}
                  />
                </div>

              </div>

              <div>
                <label className="mb-2 block text-sm text-slate-400">
                  Operating System
                </label>

                <select
                  name="osImage"
                  value={form.osImage}
                  onChange={handleChange}
                  required
                  className={inputClass}
                >
                  <option value="">Select OS image</option>

                  {settings.osImages?.map((image) => (
                    <option key={image} value={image}>
                      {image}
                    </option>
                  ))}
                </select>
              </div>

              <div className="rounded-xl border border-sky-500/20 bg-sky-500/5 p-4">
                <p className="text-sm text-slate-400">
                  Estimated hourly cost
                </p>

                <p className="mt-2 text-2xl font-bold text-sky-400">
                  ₹{hourlyCost.toFixed(2)}/hr
                </p>

                <p className="mt-2 text-xs text-slate-500">
                  Placement policy: {settings.placementPolicy}
                </p>
              </div>

              <div className="flex gap-3">

                <button
                  type="button"
                  disabled={busy}
                  onClick={() => setShowCreate(false)}
                  className="flex-1 rounded-lg border border-slate-700 py-3 text-sm"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={busy}
                  className="flex-1 rounded-lg bg-sky-600 py-3 text-sm font-semibold text-white hover:bg-sky-500"
                >
                  {busy ? "Deploying..." : "Deploy VM"}
                </button>

              </div>

            </form>
          </div>
        </div>
      )}

      {migrationVM && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">

          <div className="w-full max-w-md rounded-2xl border border-slate-700 bg-[#0c1424] p-6">

            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-xl font-bold text-white">
                Live Migration
              </h2>

              <button
                disabled={busy}
                onClick={() => setMigrationVM(null)}
              >
                <X size={22} />
              </button>
            </div>

            {error && (
              <div className="mb-4 rounded-lg bg-red-500/10 p-3 text-sm text-red-400">
                {error}
              </div>
            )}

            <div className="mb-5 space-y-2 rounded-lg bg-[#080e1a] p-4 text-sm">
              <p>VM: {migrationVM.name}</p>
              <p>Current host: {migrationVM.host?.name}</p>
              <p>
                Required: {migrationVM.vCPU} vCPU,
                {" "}{migrationVM.ram} GB RAM
              </p>
            </div>

            <form onSubmit={migrateVM} className="space-y-5">

              <div>
                <label className="mb-2 block text-sm text-slate-400">
                  Target Host
                </label>

                <select
                  value={targetHostId}
                  onChange={(e) => setTargetHostId(e.target.value)}
                  required
                  className={inputClass}
                >
                  <option value="">Select target host</option>

                  {hosts
                    .filter(
                      (host) =>
                        host.id !== migrationVM.host?._id
                    )
                    .map((host) => (
                      <option key={host.id} value={host.id}>
                        {host.name} — {host.freeVCPU} vCPU,
                        {" "}{host.freeRAM} GB free
                        {host.status !== "Active" ? " (Powered Off)" : ""}
                      </option>
                    ))}
                </select>
              </div>

              <button
                type="submit"
                disabled={busy || !targetHostId}
                className="w-full rounded-lg bg-sky-600 py-3 font-semibold text-white hover:bg-sky-500"
              >
                {busy ? "Migrating..." : "Migrate VM"}
              </button>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}