import { useEffect, useState } from "react";
import {
  Users,
  Monitor,
  RefreshCw,
  LoaderCircle,
  X,
  IndianRupee
} from "lucide-react";
import { tenantAPI } from "../services/api";
import StatCard from "../components/StatCard";
import StatusBadge from "../components/StatusBadge";

export default function Tenants() {
  const [tenants, setTenants] = useState([]);
  const [selected, setSelected] = useState(null);
  const [bill, setBill] = useState(null);

  const [loading, setLoading] = useState(true);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [error, setError] = useState("");

  const loadTenants = async () => {
    setError("");

    try {
      const response = await tenantAPI.getAll();
      setTenants(response.data.tenants);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to retrieve tenants"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTenants();
  }, []);

  const viewTenant = async (id) => {
    setDetailsLoading(true);
    setError("");
    setSelected(null);
    setBill(null);

    try {
      const [tenantRes, billRes] = await Promise.all([
        tenantAPI.getById(id),
        tenantAPI.getBill(id)
      ]);

      setSelected(tenantRes.data);
      setBill(billRes.data.bill);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to retrieve tenant details"
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  const totalVMs = tenants.reduce(
    (sum, tenant) => sum + tenant.totalVMs,
    0
  );

  const runningVMs = tenants.reduce(
    (sum, tenant) => sum + tenant.runningVMs,
    0
  );

  const stoppedVMs = tenants.reduce(
    (sum, tenant) => sum + tenant.stoppedVMs,
    0
  );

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
            Tenant Management
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Monitor tenant accounts and resource consumption.
          </p>
        </div>

        <button
          onClick={loadTenants}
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

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <StatCard
          title="Total Tenants"
          value={tenants.length}
          icon={Users}
        />

        <StatCard
          title="Total VMs"
          value={totalVMs}
          icon={Monitor}
          color="purple"
        />

        <StatCard
          title="Running VMs"
          value={runningVMs}
          icon={Monitor}
          color="green"
        />

        <StatCard
          title="Stopped VMs"
          value={stoppedVMs}
          icon={Monitor}
          color="orange"
        />

      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-800 bg-[#0c1424]">

        <table className="w-full whitespace-nowrap text-left text-sm">

          <thead className="border-b border-slate-800 text-slate-500">
            <tr>
              <th className="p-4">Tenant</th>
              <th className="p-4">Email</th>
              <th className="p-4">Total VMs</th>
              <th className="p-4">Running</th>
              <th className="p-4">Stopped</th>
              <th className="p-4">Terminated</th>
              <th className="p-4">Actions</th>
            </tr>
          </thead>

          <tbody>
            {tenants.map((tenant) => (
              <tr
                key={tenant._id}
                className="border-b border-slate-800/60"
              >

                <td className="p-4">
                  <div className="flex items-center gap-3">

                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-sky-500/15 font-semibold text-sky-400">
                      {tenant.name.charAt(0).toUpperCase()}
                    </div>

                    <span className="font-medium text-white">
                      {tenant.name}
                    </span>

                  </div>
                </td>

                <td className="p-4 text-slate-400">
                  {tenant.email}
                </td>

                <td className="p-4">
                  {tenant.totalVMs}
                </td>

                <td className="p-4 text-emerald-400">
                  {tenant.runningVMs}
                </td>

                <td className="p-4 text-amber-400">
                  {tenant.stoppedVMs}
                </td>

                <td className="p-4 text-red-400">
                  {tenant.terminatedVMs}
                </td>

                <td className="p-4">
                  <button
                    disabled={detailsLoading}
                    onClick={() => viewTenant(tenant._id)}
                    className="rounded-lg bg-sky-500/10 px-3 py-2 text-xs font-medium text-sky-400 hover:bg-sky-500/20"
                  >
                    View Details
                  </button>
                </td>

              </tr>
            ))}

            {tenants.length === 0 && (
              <tr>
                <td
                  colSpan={7}
                  className="p-10 text-center text-slate-500"
                >
                  No tenants registered.
                </td>
              </tr>
            )}
          </tbody>

        </table>
      </div>

      {detailsLoading && (
        <div className="flex items-center justify-center gap-3 p-6 text-slate-400">
          <LoaderCircle
            size={20}
            className="animate-spin text-sky-400"
          />
          Loading tenant details...
        </div>
      )}

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">

          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-slate-700 bg-[#0c1424] p-6">

            <div className="mb-6 flex items-center justify-between">

              <div>
                <h2 className="text-xl font-bold text-white">
                  {selected.tenant.name}
                </h2>

                <p className="mt-1 text-sm text-slate-400">
                  {selected.tenant.email}
                </p>
              </div>

              <button onClick={() => setSelected(null)}>
                <X size={22} />
              </button>

            </div>

            <div className="mb-6 grid gap-4 sm:grid-cols-3">

              <StatCard
                title="Virtual Machines"
                value={selected.totalVMs}
                icon={Monitor}
              />

              <StatCard
                title="Current Bill"
                value={`₹${Number(bill?.summary.totalBill || 0).toFixed(2)}`}
                icon={IndianRupee}
                color="green"
              />

              <StatCard
                title="Hourly Rate"
                value={`₹${Number(bill?.summary.currentHourlyRate || 0).toFixed(2)}`}
                icon={IndianRupee}
                color="purple"
              />

            </div>

            <h3 className="mb-4 font-semibold text-white">
              Tenant Virtual Machines
            </h3>

            <div className="overflow-x-auto">

              <table className="w-full whitespace-nowrap text-left text-sm">

                <thead className="border-b border-slate-800 text-slate-500">
                  <tr>
                    <th className="p-3">Name</th>
                    <th className="p-3">vCPU</th>
                    <th className="p-3">RAM</th>
                    <th className="p-3">Host</th>
                    <th className="p-3">Status</th>
                  </tr>
                </thead>

                <tbody>
                  {selected.vms.map((vm) => (
                    <tr
                      key={vm._id}
                      className="border-b border-slate-800/60"
                    >
                      <td className="p-3 text-white">
                        {vm.name}
                      </td>

                      <td className="p-3">
                        {vm.vCPU}
                      </td>

                      <td className="p-3">
                        {vm.ram} GB
                      </td>

                      <td className="p-3">
                        {vm.host?.name || "—"}
                      </td>

                      <td className="p-3">
                        <StatusBadge status={vm.status} />
                      </td>
                    </tr>
                  ))}

                  {selected.vms.length === 0 && (
                    <tr>
                      <td
                        colSpan={5}
                        className="p-6 text-center text-slate-500"
                      >
                        This tenant has no virtual machines.
                      </td>
                    </tr>
                  )}
                </tbody>

              </table>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}