export default function StatusBadge({ status }) {
  const styles = {
    Running: "bg-emerald-500/10 text-emerald-400",
    Active: "bg-emerald-500/10 text-emerald-400",
    Stopped: "bg-amber-500/10 text-amber-400",
    Terminated: "bg-red-500/10 text-red-400",
    "Powered Off": "bg-slate-700 text-slate-400"
  };

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium ${
        styles[status] || "bg-slate-800 text-slate-400"
      }`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
}