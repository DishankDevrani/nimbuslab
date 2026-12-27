import { useEffect, useState } from "react";
import {
  Settings as SettingsIcon,
  CheckCircle2,
  Save,
  Server,
  Cpu,
  MemoryStick,
  LoaderCircle
} from "lucide-react";
import { settingsAPI } from "../services/api";
import StatCard from "../components/StatCard";

export default function Settings() {
  const [settings, setSettings] = useState(null);
  const [policy, setPolicy] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadSettings = async () => {
    try {
      const response = await settingsAPI.get();

      setSettings(response.data);
      setPolicy(response.data.placementPolicy);
      setError("");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to load system settings"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  const savePolicy = async () => {
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const response =
        await settingsAPI.updatePolicy(policy);

      setSuccess(response.data.message);

      await loadSettings();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to update placement policy"
      );
    } finally {
      setSaving(false);
    }
  };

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

      <div>
        <h1 className="text-3xl font-bold text-white">
          System Settings
        </h1>

        <p className="mt-2 text-sm text-slate-400">
          Configure infrastructure allocation policies.
        </p>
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

      <div className="rounded-xl border border-slate-800 bg-[#0c1424] p-6">

        <div className="mb-6 flex items-center gap-3">
          <SettingsIcon
            size={24}
            className="text-sky-400"
          />

          <div>
            <h2 className="text-lg font-semibold text-white">
              VM Placement Policy
            </h2>

            <p className="text-sm text-slate-500">
              Active policy: {settings?.placementPolicy || "Unavailable"}
            </p>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">

          {[
            {
              value: "BEST_FIT",
              title: "Best-Fit",
              description:
                "Selects the suitable host with the smallest combined normalized remaining CPU and RAM capacity after allocation."
            },
            {
              value: "FIRST_FIT",
              title: "First-Fit",
              description:
                "Selects the first active host with sufficient available CPU and RAM."
            }
          ].map((item) => (
            <button
              key={item.value}
              onClick={() => setPolicy(item.value)}
              disabled={saving}
              className={`rounded-xl border p-5 text-left ${
                policy === item.value
                  ? "border-sky-500 bg-sky-500/10"
                  : "border-slate-700 bg-[#080e1a] hover:border-slate-500"
              }`}
            >
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-white">
                  {item.title}
                </h3>

                {policy === item.value && (
                  <CheckCircle2
                    size={20}
                    className="text-sky-400"
                  />
                )}
              </div>

              <p className="mt-3 text-sm leading-relaxed text-slate-400">
                {item.description}
              </p>
            </button>
          ))}

        </div>

        <button
          onClick={savePolicy}
          disabled={
            saving ||
            !settings ||
            policy === settings.placementPolicy
          }
          className="mt-6 flex items-center gap-2 rounded-lg bg-sky-600 px-5 py-3 text-sm font-semibold text-white hover:bg-sky-500"
        >
          <Save size={18} />
          {saving ? "Saving..." : "Save Placement Policy"}
        </button>

        <p className="mt-4 text-xs text-slate-500">
          Policy changes apply to future allocations.
          Existing running VMs are not automatically relocated.
        </p>

      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <StatCard
          title="Physical Hosts"
          value={4}
          icon={Server}
        />

        <StatCard
          title="CPU Overcommit"
          value="1.5x"
          icon={Cpu}
          color="purple"
        />

        <StatCard
          title="Physical CPU / Host"
          value={16}
          icon={Cpu}
        />

        <StatCard
          title="RAM / Host"
          value="32 GB"
          icon={MemoryStick}
          color="orange"
        />

      </div>

      <div className="rounded-xl border border-slate-800 bg-[#0c1424] p-6">

        <h2 className="mb-5 text-lg font-semibold text-white">
          Operating System Catalog
        </h2>

        <div className="grid gap-3 sm:grid-cols-2">

          {settings?.osImages?.map((image) => (
            <div
              key={image}
              className="flex items-center gap-3 rounded-lg border border-slate-800 bg-[#080e1a] p-4"
            >
              <Server
                size={20}
                className="text-sky-400"
              />

              <span className="text-sm text-white">
                {image}
              </span>
            </div>
          ))}

        </div>
      </div>

    </div>
  );
}