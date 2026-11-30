import { PIE_COLORS } from "@/lib/constants";
import { formatNumber2Decimals } from "@/lib/format";

export function PieChart({
  data,
  minSlicePct = 0.015,
  label,
  measure,
}: {
  data: { label: string; value: number }[];
  minSlicePct?: number;
  label: string;
  measure?: string;
}) {
  const total = data.reduce((s, d) => s + d.value, 0);
  if (total === 0) return null;

  const rawPcts = data.map((d) => d.value / total);

  const belowMin = rawPcts.map((p) => p < minSlicePct);
  const reservedForMin = belowMin.filter(Boolean).length * minSlicePct;
  const remainingBudget = 1 - reservedForMin;
  const sumOfAboveMin = rawPcts.reduce((s, p, i) => (belowMin[i] ? s : s + p), 0);

  const visualPcts = rawPcts.map((p, i) =>
    belowMin[i] ? minSlicePct : sumOfAboveMin > 0 ? (p / sumOfAboveMin) * remainingBudget : 0,
  );

  const cx = 80,
    cy = 80,
    r = 68,
    hole = 44;
  let angle = -Math.PI / 2;

  const slices = data.map((d, i) => {
    const pct = visualPcts[i];
    const sweep = pct * 2 * Math.PI;

    const safesweep = pct >= 0.999 ? sweep - 0.0000001 : sweep;

    const x1 = cx + r * Math.cos(angle),
      y1 = cy + r * Math.sin(angle);
    const x2 = cx + r * Math.cos(angle + safesweep),
      y2 = cy + r * Math.sin(angle + safesweep);
    const hx1 = cx + hole * Math.cos(angle),
      hy1 = cy + hole * Math.sin(angle);
    const hx2 = cx + hole * Math.cos(angle + safesweep),
      hy2 = cy + hole * Math.sin(angle + safesweep);
    const large = safesweep > Math.PI ? 1 : 0;
    const path = `M ${hx1} ${hy1} L ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2} L ${hx2} ${hy2} A ${hole} ${hole} 0 ${large} 0 ${hx1} ${hy1} Z`;
    const result = {
      path,
      color: PIE_COLORS[i % PIE_COLORS.length],
      realPct: rawPcts[i], // the TRUE percentage — used for the legend, never the visual one
    };
    angle += safesweep;
    return result;
  });

  return (
    <div className="overflow-hidden bg-white">
      <div className="flex items-center gap-3 border-b border-slate-50 px-5 py-5"></div>
      <div className="space-y-4 p-5">
        <div className="flex justify-center">
          <svg width="160" height="160" viewBox="0 0 160 160">
            {slices.map((s, i) => (
              <path key={i} d={s.path} fill={s.color} stroke="white" strokeWidth="1.5" />
            ))}
            <text x="80" y="74" textAnchor="middle" fill="#94a3b8" fontSize="10" fontWeight="600">
              {label}
            </text>
            <text x="80" y="91" textAnchor="middle" fill="#154273" fontSize="17" fontWeight="800">
              {formatNumber2Decimals(total)}
            </text>
          </svg>
        </div>
        <div className="space-y-2.5">
          {data.map((d, i) => (
            <div key={d.label} className="flex items-center gap-2.5">
              <div
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ background: PIE_COLORS[i % PIE_COLORS.length] }}
              />
              <p className="min-w-0 flex-1 truncate text-xs font-semibold text-slate-600">
                {d.label}
              </p>

              <span className="w-20 shrink-0 text-right text-xs font-bold text-slate-700 tabular-nums">
                {formatNumber2Decimals(d.value ?? d.value)}
                {measure}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
