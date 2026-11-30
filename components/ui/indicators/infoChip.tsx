import { LucideIcon } from "lucide-react";

export function InfoChip({
  Icon,
  label,
  value,
}: {
  Icon: LucideIcon;
  label: string;
  value?: string;
}) {
  if (!value) return null;
  return (
    <div className="inline-flex items-center gap-2.5 rounded-xl border border-slate-100 bg-white px-4 py-2.5 shadow-sm">
      <span className="shrink-0 text-slate-400">
        {Icon && <Icon strokeWidth={1.75} className="h-4 w-4 shrink-0" aria-hidden="true" />}
      </span>
      <div className="flex flex-col">
        <span className="text-[10px] font-bold tracking-widest text-slate-400 uppercase">
          {label}
        </span>
        <span className="text-sm font-bold text-slate-800">{value}</span>
      </div>
    </div>
  );
}
