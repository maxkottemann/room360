"use client";

import ErrorState from "@/components/states/ErrorState";
import LoadingState from "@/components/states/loadingState";
import Card from "@/components/ui/cards/card";
import DistributionCard from "@/components/ui/cards/distributionCard";
import { DonutChart } from "@/components/ui/charts/donutchart";
import { PieChart } from "@/components/ui/charts/piechart";
import { SubPageHeader } from "@/components/ui/headers/pageheader";
import { useProject } from "@/hooks/projectHooks";
import { useUniqueStoriesFromCompletedProjecItems } from "@/hooks/rapportHooks/rapportHooks";
import { PIE_COLORS } from "@/lib/constants";
import { formatDate, formatNumber2Decimals } from "@/lib/format";
import {
  useFinishedCurtainProjectSummaryData,
  useFinishedCurtainsGroupedToCleaningMethod,
  useFinishedCurtainsGroupedToCurtainType,
  useFinishedCurtainsGroupedToDate,
} from "@/modules/curtains/hooks/curtainRapportHooks";
import { Summary } from "@/types/types";
import {
  BadgeCheck,
  Blinds,
  Building2,
  CalendarDays,
  ClipboardList,
  Leaf,
  CalendarCheck,
  PenLine,
  Printer,
  Route,
  Ruler,
  User,
  type LucideIcon,
  Sparkles,
} from "lucide-react";
import { useParams } from "next/navigation";
import ProjectCurtainStoryList from "../../projects/[id]/_components/projectCurtainStoryList";
import RapportCurtainStoryList from "./_components/RapportCurtainStorylist";

/* The summary function returns CO₂ in grams. Set to 1 if it returns kg. */
const CO2_DIVISOR = 1000;

const nf = (n: number, digits = 0) =>
  n.toLocaleString("nl-NL", { minimumFractionDigits: digits, maximumFractionDigits: digits });

export default function RapportDetailPage() {
  const params = useParams();
  const id = typeof params.id === "string" ? params.id : undefined;
  const { data: project, isPending, error } = useProject(id);

  const {
    data: rapportData,
    isPending: dataPending,
    error: dataError,
  } = useFinishedCurtainProjectSummaryData(id ?? null);

  const { data: itemsGroupedToCleaningMethod } = useFinishedCurtainsGroupedToCleaningMethod(id);
  const { data: itemsGroupedToCurtainType } = useFinishedCurtainsGroupedToCurtainType(id);
  const { data: itemsGroupedToDate } = useFinishedCurtainsGroupedToDate(id);

  const { data: stories } = useUniqueStoriesFromCompletedProjecItems(id);

  const dateItemGroupedFormatted = itemsGroupedToDate?.map((d) => ({
    ...d,
    label: formatDate(d.label) ?? "",
  }));

  if (isPending) return <LoadingState />;
  if (error || !project || !id || !stories) return <ErrorState />;

  // supabase.rpc returns an array of rows
  const summary = Array.isArray(rapportData) ? rapportData[0] : rapportData;

  return (
    <div className="flex flex-col gap-5">
      <SubPageHeader
        title="Projectrapport"
        description="Overzicht van de uitgevoerde werkzaamheden"
        icon={ClipboardList}
        fallbackHref="/curtains/rapports"
      />

      {/* ---------- Report header ---------- */}
      <section className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm print:shadow-none">
        <div className="h-1.5 bg-gradient-to-r from-primary/70 to-primary" />

        <div className="flex flex-col gap-6 p-5 sm:p-6 lg:flex-row lg:items-start lg:justify-between">
          {/* title */}
          <div className="min-w-0">
            <p className="text-[10px] font-bold tracking-widest text-muted uppercase">
              Projectrapport
            </p>
            <h1 className="mt-1 text-2xl leading-tight font-bold text-slate-800">{project.name}</h1>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              {project.project_code && (
                <span className="rounded-md bg-slate-100 px-2 py-1 text-[11px] font-bold tracking-wider text-slate-500 uppercase tabular-nums">
                  {project.project_code}
                </span>
              )}
              {summary ? (
                <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-1 text-[11px] font-bold text-emerald-600">
                  <BadgeCheck strokeWidth={2} className="h-3.5 w-3.5" aria-hidden="true" />
                  Afgerond
                </span>
              ) : (
                <span className="rounded-md bg-amber-50 px-2 py-1 text-[11px] font-bold text-amber-600">
                  Nog niet afgerond
                </span>
              )}
            </div>

            {project.description && (
              <p className="mt-3 max-w-2xl text-sm text-slate-500">{project.description}</p>
            )}
          </div>

          {/* signed seal */}
          {project.signed_at && (
            <div className="flex shrink-0 items-center gap-3 rounded-xl border border-emerald-100 bg-emerald-50/50 px-4 py-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100">
                <PenLine
                  strokeWidth={1.75}
                  className="h-5 w-5 text-emerald-600"
                  aria-hidden="true"
                />
              </span>
              <div>
                <p className="text-[10px] font-bold tracking-widest text-emerald-700/70 uppercase">
                  Ondertekend
                </p>
                <p className="text-sm font-bold text-slate-800">{formatDate(project.signed_at)}</p>
              </div>
            </div>
          )}
        </div>

        <dl className="grid grid-cols-1 gap-px border-t border-slate-100 bg-slate-100 sm:grid-cols-2 xl:grid-cols-4">
          <Meta icon={User} label="Klant" value={project.client_name ?? "—"} />
          <Meta
            icon={Building2}
            label="Locatie"
            value={project.location_name ?? "—"}
            sub={project.location_address ?? undefined}
          />
          <Meta
            icon={CalendarDays}
            label="Periode"
            value={`${formatDate(project.start_date)} – ${formatDate(project.end_date)}`}
          />
          <Meta
            icon={CalendarCheck}
            label="Afgerond op"
            value={project.signed_at ? formatDate(project.signed_at) : formatDate(project.end_date)}
          />
        </dl>
      </section>

      {dataPending ? (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className="h-[104px] animate-pulse rounded-2xl bg-slate-100" />
          ))}
        </div>
      ) : dataError ? (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-500">
          De kerncijfers konden niet worden geladen.
        </p>
      ) : summary ? (
        <KeyFigures summary={summary} />
      ) : (
        <p className="rounded-xl border border-dashed border-slate-200 bg-white px-4 py-6 text-center text-sm text-muted">
          De kerncijfers verschijnen zodra dit project is afgerond.
        </p>
      )}
      <div className="grid-cols-3 gap-5 lg:grid">
        <DistributionCard
          title="Gordijntypes"
          subtitle="Verdeling per gordijntype"
          icon={Blinds}
          items={itemsGroupedToCurtainType}
          colors={PIE_COLORS}
          centerSub="Gordijnen"
        />

        <DistributionCard
          title="Reinigingsmethodes"
          subtitle="Verdeling per reinigingsmethode"
          icon={Sparkles}
          items={itemsGroupedToCleaningMethod}
          colors={PIE_COLORS}
          centerSub="Gordijnen"
        />
        <DistributionCard
          title="Werkdagen"
          subtitle="Verdeling per dag"
          icon={CalendarDays}
          items={dateItemGroupedFormatted}
          colors={PIE_COLORS}
          centerSub="Gordijnen"
        />
      </div>
      <RapportCurtainStoryList projectId={id} stories={stories} />
    </div>
  );
}

function KeyFigures({ summary }: { summary: Summary }) {
  const co2Now = Number(summary.new_co2 ?? 0) / CO2_DIVISOR;
  const co2Old = Number(summary.old_co2 ?? 0) / CO2_DIVISOR;
  const saved = Math.max(0, co2Old - co2Now);
  const pct = co2Old > 0 ? Math.round((saved / co2Old) * 100) : 0;

  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
      <Figure icon={Ruler} label="Gereinigd" value={nf(Number(summary.total_m2), 1)} unit="m²" />
      <Figure icon={Blinds} label="Gordijnen" value={nf(Number(summary.finished_item_count))} />
      <Figure icon={CalendarDays} label="Werkdagen" value={nf(Number(summary.days_count))} />
      <Figure icon={Route} label="Gereden" value={nf(Number(summary.total_km))} unit="km" />

      {/* CO₂ highlight */}
      <div className="col-span-2 flex flex-col justify-between rounded-2xl border border-emerald-100 bg-emerald-50/60 p-4 shadow-sm md:col-span-1 print:shadow-none">
        <div className="flex items-center justify-between gap-2">
          <p className="flex items-center gap-1.5 text-[10px] font-bold tracking-widest text-emerald-700/70 uppercase">
            <Leaf strokeWidth={2} className="h-3.5 w-3.5" aria-hidden="true" />
            CO₂ bespaard
          </p>
          {pct > 0 && (
            <span className="rounded-md bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700 tabular-nums">
              −{pct}%
            </span>
          )}
        </div>
        <p className="mt-2 text-3xl font-bold tracking-tight text-slate-800 tabular-nums">
          {nf(saved, 1)}
          <span className="ml-1 text-sm font-semibold text-slate-400">kg</span>
        </p>
        <p className="mt-0.5 text-xs text-muted tabular-nums">
          {nf(co2Now, 1)} kg i.p.v. {nf(co2Old, 1)} kg
        </p>
      </div>
    </div>
  );
}

function Figure({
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
    <div className="flex flex-col justify-between rounded-2xl border border-slate-100 bg-white p-4 shadow-sm print:shadow-none">
      <div className="flex items-center gap-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10">
          <Icon strokeWidth={1.75} className="h-4 w-4 text-primary" aria-hidden="true" />
        </span>
        <p className="text-[10px] font-bold tracking-widest text-muted uppercase">{label}</p>
      </div>
      <p className="mt-3 text-3xl font-bold tracking-tight text-slate-800 tabular-nums">
        {value}
        {unit && <span className="ml-1 text-sm font-semibold text-slate-400">{unit}</span>}
      </p>
    </div>
  );
}

function Meta({
  icon: Icon,
  label,
  value,
  sub,
}: {
  icon: LucideIcon;
  label: string;
  value: string | null;
  sub?: string;
}) {
  return (
    <div className="flex items-start gap-3 bg-white px-5 py-4 sm:px-6">
      <Icon
        strokeWidth={1.75}
        className="mt-0.5 h-4 w-4 shrink-0 text-slate-400"
        aria-hidden="true"
      />
      <div className="min-w-0">
        <dt className="text-[10px] font-bold tracking-widest text-muted uppercase">{label}</dt>
        <dd className="mt-0.5 truncate text-sm font-semibold text-slate-800">{value}</dd>
        {sub && <dd className="truncate text-xs text-muted">{sub}</dd>}
      </div>
    </div>
  );
}
