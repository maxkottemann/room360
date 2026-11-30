export function StatCard({
  label,
  value,
  sub,
}: {
  label: string;
  value: string | number;
  sub?: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-100 bg-white px-4 py-4 shadow-sm xl:px-6 xl:py-5">
      <p className="mb-2 text-[10px] font-bold tracking-[0.12em] text-slate-400 uppercase">
        {label}
      </p>
      <p className="text-2xl leading-tight font-bold text-primary xl:text-3xl">{value}</p>
      {sub && <p className="mt-1 text-xs leading-relaxed text-slate-400">{sub}</p>}
    </div>
  );
}
