import { ArrowUpRight, ArrowDownRight } from "lucide-react";

export default function StatsCard({ title, value, icon: Icon, description, trend, type = "indigo" }) {
  const colorSchemes = {
    indigo: {
      bg: "bg-indigo-50 dark:bg-indigo-950/20",
      text: "text-indigo-600 dark:text-indigo-400",
      border: "border-indigo-500",
      glow: "shadow-indigo-500/5 dark:shadow-indigo-500/10"
    },
    emerald: {
      bg: "bg-emerald-50 dark:bg-emerald-950/20",
      text: "text-emerald-600 dark:text-emerald-400",
      border: "border-emerald-500",
      glow: "shadow-emerald-500/5 dark:shadow-emerald-500/10"
    },
    rose: {
      bg: "bg-rose-50 dark:bg-rose-950/20",
      text: "text-rose-600 dark:text-rose-400",
      border: "border-rose-500",
      glow: "shadow-rose-500/5 dark:shadow-rose-500/10"
    },
    amber: {
      bg: "bg-amber-50 dark:bg-amber-950/20",
      text: "text-amber-600 dark:text-amber-400",
      border: "border-amber-500",
      glow: "shadow-amber-500/5 dark:shadow-amber-500/10"
    }
  };

  const scheme = colorSchemes[type] || colorSchemes.indigo;

  return (
    <div className={`bg-white dark:bg-slate-800 rounded-2xl border-l-4 ${scheme.border} p-6 shadow-md hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 dark:border-slate-700/80`}>
      <div className="flex justify-between items-start">
        <div className="space-y-2">
          <p className="text-sm font-semibold tracking-wide text-slate-500 dark:text-slate-455 uppercase">
            {title}
          </p>
          <h3 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            {value}
          </h3>
        </div>
        <div className={`p-3 rounded-xl ${scheme.bg} ${scheme.text} shrink-0`}>
          <Icon className="h-6 w-6" />
        </div>
      </div>

      {/* Footer info (e.g. trend/details) */}
      {(description || trend) && (
        <div className="mt-4 flex items-center gap-2">
          {trend && (
            <span className={`inline-flex items-center gap-0.5 text-xs font-semibold px-2 py-0.5 rounded-full
              ${trend.positive ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400" : "bg-rose-100 text-rose-800 dark:bg-rose-950/40 dark:text-rose-400"}
            `}>
              {trend.positive ? <ArrowUpRight className="h-3.5 w-3.5" /> : <ArrowDownRight className="h-3.5 w-3.5" />}
              {trend.value}
            </span>
          )}
          {description && (
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
              {description}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
