export default function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  color = "sky"
}) {
  const colors = {
    sky: "bg-sky-500/10 text-sky-400",
    green: "bg-emerald-500/10 text-emerald-400",
    purple: "bg-violet-500/10 text-violet-400",
    orange: "bg-orange-500/10 text-orange-400",
    red: "bg-red-500/10 text-red-400"
  };

  return (
    <div className="rounded-xl border border-slate-800 bg-[#0c1424] p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-400">
          {title}
        </p>

        {Icon && (
          <div className={`rounded-lg p-2.5 ${colors[color]}`}>
            <Icon size={21} />
          </div>
        )}
      </div>

      <h3 className="mt-4 text-3xl font-bold text-white">
        {value}
      </h3>

      {subtitle && (
        <p className="mt-2 text-xs text-slate-500">
          {subtitle}
        </p>
      )}
    </div>
  );
}