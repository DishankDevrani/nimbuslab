import { useEffect, useState } from "react";
import {
  Activity,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  LoaderCircle
} from "lucide-react";
import { eventAPI } from "../services/api";
import { useAuth } from "../context/AuthContext";

const eventColors = {
  CREATE: "bg-emerald-500/10 text-emerald-400",
  START: "bg-emerald-500/10 text-emerald-400",
  STOP: "bg-amber-500/10 text-amber-400",
  TERMINATE: "bg-red-500/10 text-red-400",
  MIGRATE: "bg-sky-500/10 text-sky-400",
  REJECT: "bg-red-500/10 text-red-400",
  POLICY_CHANGE: "bg-violet-500/10 text-violet-400",
  HOST_POWER_OFF: "bg-slate-700 text-slate-400",
  HOST_POWER_ON: "bg-emerald-500/10 text-emerald-400",
  AUTO_SCALE: "bg-violet-500/10 text-violet-400"
};

export default function Events() {
  const { isAdmin } = useAuth();

  const [events, setEvents] = useState([]);
  const [action, setAction] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadEvents = async () => {
    setLoading(true);

    try {
      const params = {
        page,
        limit: 20
      };

      if (action) {
        params.action = action;
      }

      const response = await eventAPI.getAll(params);

      setEvents(response.data.events);
      setTotal(response.data.total);
      setTotalPages(
        Math.max(1, response.data.totalPages)
      );
      setError("");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to retrieve activity logs"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEvents();
  }, [page, action]);

  return (
    <div className="space-y-6">

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">
            Activity Logs
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Audit infrastructure operations and lifecycle events.
          </p>
        </div>

        <button
          onClick={loadEvents}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg border border-slate-700 px-4 py-2 text-sm hover:bg-slate-800"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {error && (
        <div className="rounded-lg bg-red-500/10 p-4 text-red-400">
          {error}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-800 bg-[#0c1424] p-5">

        <div className="flex items-center gap-3">
          <Activity className="text-sky-400" size={24} />

          <div>
            <p className="text-sm text-slate-400">
              Matching Events
            </p>

            <p className="text-2xl font-bold text-white">
              {total}
            </p>
          </div>
        </div>

        <select
          value={action}
          onChange={(e) => {
            setAction(e.target.value);
            setPage(1);
          }}
          className="rounded-lg border border-slate-700 bg-[#080e1a] px-4 py-3 text-sm"
        >
          <option value="">All events</option>

          {Object.keys(eventColors).map((event) => (
            <option key={event} value={event}>
              {event.replaceAll("_", " ")}
            </option>
          ))}
        </select>

      </div>

      <div className="rounded-xl border border-slate-800 bg-[#0c1424]">

        {loading ? (
          <div className="flex h-64 items-center justify-center">
            <LoaderCircle
              size={28}
              className="animate-spin text-sky-400"
            />
          </div>
        ) : (
          <div className="overflow-x-auto">

            <table className="w-full text-left text-sm">

              <thead className="border-b border-slate-800 text-slate-500">
                <tr>
                  <th className="p-4">Event</th>
                  <th className="p-4">Description</th>
                  {isAdmin && (
                    <th className="p-4">Tenant</th>
                  )}
                  <th className="p-4">Performed By</th>
                  <th className="p-4">Timestamp</th>
                </tr>
              </thead>

              <tbody>
                {events.map((event) => (
                  <tr
                    key={event._id}
                    className="border-b border-slate-800/60"
                  >
                    <td className="whitespace-nowrap p-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          eventColors[event.action] ||
                          "bg-slate-800 text-slate-400"
                        }`}
                      >
                        {event.action}
                      </span>
                    </td>

                    <td className="min-w-64 p-4 text-slate-300">
                      {event.message}
                    </td>

                    {isAdmin && (
                      <td className="whitespace-nowrap p-4 text-slate-400">
                        {event.tenant?.name || "System"}
                      </td>
                    )}

                    <td className="whitespace-nowrap p-4 text-slate-400">
                      {event.performedBy?.name || "System"}
                    </td>

                    <td className="whitespace-nowrap p-4 text-xs text-slate-400">
                      {new Date(event.timestamp).toLocaleString()}
                    </td>
                  </tr>
                ))}

                {events.length === 0 && (
                  <tr>
                    <td
                      colSpan={isAdmin ? 5 : 4}
                      className="p-10 text-center text-slate-500"
                    >
                      No activity logs found.
                    </td>
                  </tr>
                )}
              </tbody>

            </table>
          </div>
        )}

        <div className="flex items-center justify-between border-t border-slate-800 p-4">

          <p className="text-sm text-slate-500">
            Page {page} of {totalPages}
          </p>

          <div className="flex gap-2">

            <button
              disabled={page <= 1 || loading}
              onClick={() => setPage(page - 1)}
              className="rounded-lg border border-slate-700 p-2 hover:bg-slate-800"
            >
              <ChevronLeft size={18} />
            </button>

            <button
              disabled={page >= totalPages || loading}
              onClick={() => setPage(page + 1)}
              className="rounded-lg border border-slate-700 p-2 hover:bg-slate-800"
            >
              <ChevronRight size={18} />
            </button>

          </div>
        </div>

      </div>
    </div>
  );
}