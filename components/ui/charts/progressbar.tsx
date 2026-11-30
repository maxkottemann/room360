export function ProgressBar({ pct, critical }: { pct: number; critical: boolean }) {
  return (
    <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
      <div
        className={`h-full rounded-full transition-all duration-500 ${critical ? "bg-red-400" : pct >= 100 ? "bg-emerald-400" : "bg-primary"}`}
        style={{ width: `${Math.min(pct, 100)}%` }}
      />
    </div>
  );
}
