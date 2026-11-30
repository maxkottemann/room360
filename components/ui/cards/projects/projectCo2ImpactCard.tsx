"use client";

import { useProjectCo2Data } from "@/hooks/projectHooks";
import { formatNumber2Decimals } from "@/lib/format";
import { calculateSavingsPCT } from "@/lib/sustainability/co2";
import { Leaf, Route } from "lucide-react";

// CO₂ values per km in grams → show in kg

export default function ProjectCo2ImpactCard({ projectId }: { projectId: string }) {
  const { data: co2, isPending, error } = useProjectCo2Data(projectId);

  const distance = Number(co2?.total_distance ?? 0);
  const now = Number(co2?.co2 ?? 0) / 1000;
  const old = Number(co2?.co2_old ?? 0) / 1000;
  const saved = Math.max(0, old - now);
  const pct = old > 0 ? calculateSavingsPCT(now, old) : 0;

  const max = Math.max(now, old, 1);

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
      {/* header — same layout as Card, with a green tile */}
      <header className="flex items-center gap-4 px-5 pt-4">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50">
          <Leaf strokeWidth={1.75} className="h-6 w-6 text-emerald-600" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h2 className="truncate text-base leading-tight font-bold text-slate-800">CO₂-impact</h2>
          <p className="mt-0.5 truncate text-sm leading-tight text-muted">
            Transport voor dit project
          </p>
        </div>
      </header>

      <div className="px-5 pt-4 pb-5">
        {isPending ? (
          <div className="flex flex-col gap-3">
            <div className="h-10 w-32 animate-pulse rounded-lg bg-slate-100" />
            <div className="h-2 animate-pulse rounded-full bg-slate-100" />
            <div className="h-2 animate-pulse rounded-full bg-slate-100" />
          </div>
        ) : error ? (
          <p
            role="alert"
            className="rounded-xl bg-red-50 px-3 py-2.5 text-xs font-medium text-red-500"
          >
            CO₂-gegevens konden niet worden geladen.
          </p>
        ) : distance === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 px-6 py-8 text-center">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100">
              <Route strokeWidth={1.75} className="h-4 w-4 text-slate-400" aria-hidden="true" />
            </span>
            <p className="mt-3 text-sm font-semibold text-slate-800">Nog geen ritten</p>
            <p className="mt-0.5 text-xs text-muted">
              De CO₂-impact verschijnt zodra er afstanden zijn geregistreerd.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-5">
            {/* headline */}
            <div className="flex items-end justify-between gap-3">
              <div>
                <p className="text-[10px] font-bold tracking-widest text-muted uppercase">
                  Bespaard
                </p>
                <p className="mt-1 text-3xl font-bold tracking-tight text-slate-800 tabular-nums">
                  {formatNumber2Decimals(saved)}
                  <span className="ml-1 text-base font-semibold text-slate-400">kg CO₂</span>
                </p>
              </div>
              {pct > 0 && (
                <span className="mb-1 inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2 py-1 text-xs font-semibold text-emerald-600 tabular-nums">
                  <Leaf strokeWidth={1.75} className="h-3.5 w-3.5" aria-hidden="true" />−
                  {pct.toLocaleString("nl-NL", { maximumFractionDigits: 0 })}%
                </span>
              )}
            </div>

            {/* comparison */}
            <div className="flex flex-col gap-3">
              <div>
                <div className="mb-1.5 flex items-baseline justify-between text-xs">
                  <span className="font-semibold text-slate-700">Dit project</span>
                  <span className="font-bold text-slate-800 tabular-nums">
                    {formatNumber2Decimals(now)} kg
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-emerald-500 transition-[width] duration-500"
                    style={{ width: `${(now / max) * 100}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-baseline justify-between text-xs">
                  <span className="font-semibold text-slate-500">Traditioneel</span>
                  <span className="font-bold text-slate-400 tabular-nums">
                    {formatNumber2Decimals(old)} kg
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-slate-300 transition-[width] duration-500"
                    style={{ width: `${(old / max) * 100}%` }}
                  />
                </div>
              </div>
            </div>

            {/* footer */}
            <p className="flex items-center gap-1.5 rounded-xl bg-slate-50 px-3 py-2.5 text-xs text-muted">
              <Route strokeWidth={1.75} className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="font-semibold text-slate-700 tabular-nums">
                {distance.toLocaleString("nl-NL")} km
              </span>
              afgelegd
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
