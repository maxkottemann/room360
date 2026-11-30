import Card from "@/components/ui/cards/card";
import type { LucideIcon } from "lucide-react";
import { DonutChart } from "../charts/donutchart";

type Group = { label: string; count: number };

interface DistributionCardProps {
  title: string;
  subtitle: string;
  icon: LucideIcon;
  items: Group[] | undefined;
  colors: string[];
  /** word under the total in the middle, e.g. "Gordijnen" */
  centerSub?: string;
}

export default function DistributionCard({
  title,
  subtitle,
  icon,
  items,
  colors,
  centerSub = "Totaal",
}: DistributionCardProps) {
  // biggest group first, colours always matched to the same index as the legend
  const segments = [...(items ?? [])]
    .sort((a, b) => b.count - a.count)
    .map((g, i) => ({ label: g.label, value: g.count, color: colors[i % colors.length] }));

  const total = segments.reduce((sum, s) => sum + s.value, 0);

  return (
    <Card title={title} subtitle={subtitle} icon={icon}>
      {total === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-200 px-4 py-6 text-center text-xs text-slate-400">
          Nog geen gegevens
        </p>
      ) : (
        <div className="flex flex-1 items-center gap-4 xl:gap-5">
          <DonutChart segments={segments} centerLabel={String(total)} centerSub={centerSub} />

          <ul className="scrollbar-styled max-h-50 flex-1 space-y-2 overflow-y-auto">
            {segments.map((s) => (
              <li key={s.label} className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="h-2.5 w-2.5 shrink-0 rounded-sm"
                  style={{ backgroundColor: s.color }}
                />
                <span className="min-w-0 flex-1 truncate text-xs text-slate-600">{s.label}</span>
                <span className="shrink-0 text-xs font-semibold text-slate-800 tabular-nums">
                  {s.value}
                </span>
                <span className="w-9 shrink-0 text-right text-[10px] font-bold text-slate-400 tabular-nums">
                  {Math.round((s.value / total) * 100)}%
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Card>
  );
}
