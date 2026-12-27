export default function ResourceBar({
  label,
  used,
  total,
  unit = ""
}) {
  const percentage =
    total > 0 ? (used / total) * 100 : 0;

  const color =
    percentage >= 90
      ? "bg-red-500"
      : percentage >= 70
      ? "bg-amber-500"
      : "bg-sky-500";

  return (
    <div className="space-y-2">
      <div className="flex justify-between text-sm">
        <span className="text-slate-400">
          {label}
        </span>

        <span className="font-medium text-slate-200">
          {used} / {total} {unit}
        </span>
      </div>

      <div className="h-2 overflow-hidden rounded-full bg-slate-800">
        <div
          className={`h-full rounded-full transition-all duration-500 ${color}`}
          style={{
            width: `${Math.min(100, Math.max(0, percentage))}%`
          }}
        />
      </div>

      <p className="text-right text-xs text-slate-500">
        {percentage.toFixed(1)}% allocated
      </p>
    </div>
  );
}