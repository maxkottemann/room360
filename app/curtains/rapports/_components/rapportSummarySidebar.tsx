"use client";

import Button from "@/components/ui/buttons/button";
import { useFinishedCurtainProjectSummaryData } from "@/modules/curtains/hooks/curtainRapportHooks";
import { Summary } from "@/types/types";
import {
  Blinds,
  CalendarDays,
  ClipboardList,
  FileChartColumn,
  FileText,
  Leaf,
  Route,
  Ruler,
  type LucideIcon,
} from "lucide-react";

/* The function currently returns CO₂ in grams. If you change it to return kg, set this to 1. */

const nf = (n: number, digits = 0) =>
  n.toLocaleString("nl-NL", { minimumFractionDigits: digits, maximumFractionDigits: digits });

/* Where the full report lives */
const reportHref = (projectId: string) => `/curtains/rapports/${projectId}`;

export default function CurtainRapportSummarySidebar({ projectId }: { projectId: string | null }) {
  const { data: rapportData, isPending, error } = useFinishedCurtainProjectSummaryData(projectId);

  // supabase.rpc returns an array of rows; take the first
  const summary: Summary | undefined = Array.isArray(rapportData) ? rapportData[0] : rapportData;

  return (
    <aside className="flex flex-col gap-4 lg:sticky lg:top-6">
      <section className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
        {/* header */}
        <header className="flex items-center gap-4 px-5 pt-4">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10">
            <FileText strokeWidth={1.75} className="h-6 w-6 text-primary" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 className="truncate text-base leading-tight font-bold text-slate-800">
              Samenvatting
            </h2>
            <p className="mt-0.5 truncate text-sm leading-tight text-muted">Afgerond project</p>
          </div>
        </header>

        <div className="px-5 pt-4 pb-5">
          {!projectId ? (
            <EmptyState
              icon={ClipboardList}
              title="Kies een project"
              text="Selecteer een afgerond project om de samenvatting te zien."
            />
          ) : isPending ? (
            <div className="flex flex-col gap-3">
              <div className="grid grid-cols-2 gap-2">
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} className="h-[72px] animate-pulse rounded-xl bg-slate-100" />
                ))}
              </div>
              <div className="h-36 animate-pulse rounded-xl bg-slate-100" />
            </div>
          ) : error ? (
            <p
              role="alert"
              className="rounded-xl bg-red-50 px-3 py-2.5 text-xs font-medium text-red-500"
            >
              De samenvatting kon niet worden geladen.
            </p>
          ) : !summary ? (
            <EmptyState
              icon={ClipboardList}
              title="Nog niet afgerond"
              text="De samenvatting verschijnt zodra dit project is afgerond."
            />
          ) : (
            <SummaryContent summary={summary} />
          )}
        </div>
      </section>

      {/* only when there is a finished project to report on */}
      {projectId && summary && (
        <div className="flex flex-col gap-2">
          <Button
            href={reportHref(projectId)}
            icon={FileChartColumn}
            size="lg"
            className="w-full py-3.5! text-base shadow-md shadow-primary/20"
          >
            Bekijk volledig rapport
          </Button>
          <p className="px-1 text-center text-xs text-muted">
            Inclusief alle gordijnen, werkdagen en CO₂-gegevens
          </p>
        </div>
      )}
    </aside>
  );
}

function SummaryContent({ summary }: { summary: Summary }) {
  const m2 = Number(summary.total_m2 ?? 0);
  const items = Number(summary.finished_item_count ?? 0);
  const km = Number(summary.total_km ?? 0);
  const days = Number(summary.days_count ?? 0);
  const co2Now = Number(summary.new_co2 ?? 0) / 1000;
  const co2Old = Number(summary.old_co2 ?? 0) / 1000;
  const saved = Math.max(0, co2Old - co2Now);
  const pct = co2Old > 0 ? Math.round((saved / co2Old) * 100) : 0;
  const max = Math.max(co2Now, co2Old, 0.0001);

  return (
    <div className="flex flex-col gap-4">
      {/* key figures */}
      <div className="grid grid-cols-2 gap-2">
        <Stat icon={Ruler} label="Gereinigd" value={nf(m2, 1)} unit="m²" />
        <Stat icon={Blinds} label="Gordijnen" value={nf(items)} />
        <Stat icon={CalendarDays} label="Werkdagen" value={nf(days)} />
        <Stat icon={Route} label="Gereden" value={nf(km)} unit="km" />
      </div>

      {/* CO₂ */}
      <div className="rounded-xl border border-emerald-100 bg-emerald-50/40 p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="flex items-center gap-1.5 text-[10px] font-bold tracking-widest text-emerald-700/70 uppercase">
              <Leaf strokeWidth={2} className="h-3 w-3" aria-hidden="true" />
              CO₂ bespaard
            </p>
            <p className="mt-1 text-2xl font-bold tracking-tight text-slate-800 tabular-nums">
              {nf(saved, 2)}
              <span className="ml-1 text-sm font-semibold text-slate-400">kg</span>
            </p>
          </div>
          {pct > 0 && (
            <span className="rounded-lg bg-emerald-100 px-2 py-1 text-xs font-bold text-emerald-700 tabular-nums">
              −{pct}%
            </span>
          )}
        </div>

        {co2Old > 0 && (
          <div className="mt-3 flex flex-col gap-2.5">
            <Bar label="Dit project" value={co2Now} max={max} barClass="bg-emerald-500" strong />
            <Bar label="Traditioneel" value={co2Old} max={max} barClass="bg-slate-300" />
          </div>
        )}
      </div>

      {/* averages */}
      {items > 0 && days > 0 && (
        <dl className="flex flex-col gap-1.5 rounded-xl bg-slate-50 px-3 py-2.5 text-xs">
          <div className="flex items-center justify-between gap-3">
            <dt className="text-muted">Gemiddeld per gordijn</dt>
            <dd className="font-semibold text-slate-700 tabular-nums">{nf(m2 / items, 2)} m²</dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-muted">Gordijnen per werkdag</dt>
            <dd className="font-semibold text-slate-700 tabular-nums">{nf(items / days, 1)}</dd>
          </div>
        </dl>
      )}
    </div>
  );
}

function Stat({
  icon: Icon,
  label,
  value,
  unit,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  unit?: string;
}) {
  return (
    <div className="rounded-xl border border-slate-100 bg-white px-3 py-2.5">
      <p className="flex items-center gap-1.5 text-[10px] font-bold tracking-widest text-slate-400 uppercase">
        <Icon strokeWidth={2} className="h-3 w-3" aria-hidden="true" />
        {label}
      </p>
      <p className="mt-1 text-lg font-bold text-slate-800 tabular-nums">
        {value}
        {unit && <span className="ml-1 text-xs font-semibold text-slate-400">{unit}</span>}
      </p>
    </div>
  );
}

function Bar({
  label,
  value,
  max,
  barClass,
  strong = false,
}: {
  label: string;
  value: number;
  max: number;
  barClass: string;
  strong?: boolean;
}) {
  return (
    <div>
      <div className="mb-1 flex items-baseline justify-between text-xs">
        <span className={strong ? "font-semibold text-slate-700" : "font-semibold text-slate-500"}>
          {label}
        </span>
        <span className={`font-bold tabular-nums ${strong ? "text-slate-800" : "text-slate-400"}`}>
          {nf(value, 2)} kg
        </span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-white">
        <div
          className={`h-full rounded-full transition-[width] duration-500 ${barClass}`}
          style={{ width: `${(value / max) * 100}%` }}
        />
      </div>
    </div>
  );
}

function EmptyState({
  icon: Icon,
  title,
  text,
}: {
  icon: LucideIcon;
  title: string;
  text: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 px-6 py-8 text-center">
      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100">
        <Icon strokeWidth={1.75} className="h-4 w-4 text-slate-400" aria-hidden="true" />
      </span>
      <p className="mt-3 text-sm font-semibold text-slate-800">{title}</p>
      <p className="mt-0.5 text-xs text-muted">{text}</p>
    </div>
  );
}
