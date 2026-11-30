"use client";

import Button from "@/components/ui/buttons/button";
import Card from "@/components/ui/cards/card";
import { PageHeader } from "@/components/ui/headers/pageheader";
import { useProfile } from "@/context/ProfileContext";
import {
  ArrowRight,
  Blinds,
  Building2,
  CalendarClock,
  CalendarDays,
  ChevronRight,
  ClipboardList,
  Leaf,
  Plus,
  TriangleAlert,
  Truck,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";

/* ------------------------------------------------------------------------- */
/* Mock data (replace with hooks later)                                      */
/* ------------------------------------------------------------------------- */

/** date relative to today, as yyyy-mm-dd */
function inDays(n: number) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

const KPIS = {
  running: 1,
  plannedThisMonth: 4,
  curtainsThisYear: 44,
  co2SavedKg: 65.3,
};

type Status = "active" | "planned";

const UPCOMING: {
  id: string;
  name: string;
  code: string;
  location: string;
  client: string;
  start: string;
  end: string;
  status: Status;
  curtains: number;
  progress?: number;
  vehicle?: string;
}[] = [
  {
    id: "1",
    name: "Hygiënische reiniging bedscheidingen Interne",
    code: "GC-2026-0149",
    location: "Westerpoort – Hoofdlocatie",
    client: "Medisch Centrum Westerpoort",
    start: inDays(-1),
    end: inDays(2),
    status: "active",
    curtains: 10,
    progress: 50,
    vehicle: "Bus 2 – Mercedes eSprinter",
  },
  {
    id: "2",
    name: "Winterwasbeurt hotelkamers 1e etage",
    code: "GC-2026-0151",
    location: "Hotel De Waterkant",
    client: "Hotel De Waterkant",
    start: inDays(0),
    end: inDays(1),
    status: "planned",
    curtains: 10,
    vehicle: "Bus 1 – Renault Master E-Tech",
  },
  {
    id: "3",
    name: "Kwartaalonderhoud polikliniek",
    code: "GC-2026-0153",
    location: "Westerpoort – Polikliniek Oost",
    client: "Medisch Centrum Westerpoort",
    start: inDays(7),
    end: inDays(8),
    status: "planned",
    curtains: 15,
  },
  {
    id: "4",
    name: "Jaarlijkse wasbeurt Afdeling De Eik",
    code: "GC-2026-0156",
    location: "Huize Lindenhof",
    client: "Zorggroep Lindenhof",
    start: inDays(13),
    end: inDays(15),
    status: "planned",
    curtains: 15,
  },
];

const MAINTENANCE_DUE: {
  department: string;
  location: string;
  curtains: number;
  dueInDays: number;
}[] = [
  {
    department: "Spoedeisende hulp",
    location: "Westerpoort – Hoofdlocatie",
    curtains: 9,
    dueInDays: -4,
  },
  {
    department: "Dagbehandeling",
    location: "Westerpoort – Polikliniek Oost",
    curtains: 6,
    dueInDays: 12,
  },
  {
    department: "Cardiologie",
    location: "Westerpoort – Hoofdlocatie",
    curtains: 14,
    dueInDays: 26,
  },
];

/* ------------------------------------------------------------------------- */
/* Helpers                                                                   */
/* ------------------------------------------------------------------------- */

const nf = (n: number, digits = 0) =>
  n.toLocaleString("nl-NL", { minimumFractionDigits: digits, maximumFractionDigits: digits });

function shortDate(value: string) {
  return new Intl.DateTimeFormat("nl-NL", { day: "numeric", month: "short" })
    .format(new Date(`${value}T00:00:00`))
    .replace(".", "");
}

function relativeStart(start: string) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const days = Math.round((new Date(`${start}T00:00:00`).getTime() - today.getTime()) / 86_400_000);
  if (days < 0) return "Bezig";
  if (days === 0) return "Vandaag";
  if (days === 1) return "Morgen";
  return `Over ${days} dagen`;
}

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return "Goedemorgen";
  if (h < 18) return "Goedemiddag";
  return "Goedenavond";
}

/* ------------------------------------------------------------------------- */
/* Page                                                                      */
/* ------------------------------------------------------------------------- */

export default function CurtainDashBoardPage() {
  const { profile } = useProfile();
  const firstName = profile?.name?.trim().split(/\s+/)[0];

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={firstName ? `${greeting()}, ${firstName}` : greeting()}
        description="Dit speelt er vandaag in uw gordijnonderhoud"
        icon={Blinds}
      />

      {/* ---------- KPIs ---------- */}
      <section className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Kpi
          icon={Truck}
          label="Lopende projecten"
          value={nf(KPIS.running)}
          sub="Op dit moment in uitvoering"
        />
        <Kpi
          icon={CalendarDays}
          label="Gepland"
          value={nf(KPIS.plannedThisMonth)}
          sub="Projecten deze maand"
        />
        <Kpi
          icon={Blinds}
          label="Gereinigd"
          value={nf(KPIS.curtainsThisYear)}
          sub="Gordijnen dit jaar"
        />
        <Kpi
          icon={Leaf}
          label="CO₂ bespaard"
          value={nf(KPIS.co2SavedKg, 1)}
          unit="kg"
          sub="Dit jaar"
          href="/curtains/sustainability"
          green
        />
      </section>

      {/* ---------- Planning + maintenance ---------- */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        {/* planning */}
        <div className="xl:col-span-2">
          <Card
            icon={ClipboardList}
            title="Planning"
            subtitle="Lopende en komende projecten"
            actions={
              <Link
                href="/curtains/projects"
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-slate-500 transition-colors hover:bg-primary/5 hover:text-primary"
              >
                Alle projecten
                <ArrowRight strokeWidth={2} className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            }
          >
            <ul className="flex flex-col gap-1.5">
              {UPCOMING.map((p) => (
                <li key={p.id}>
                  <Link
                    href="/curtains/projects"
                    className="group flex items-center gap-3 rounded-xl border border-slate-100 bg-white px-3 py-3 transition-all duration-150 hover:border-primary/20 hover:bg-primary/5"
                  >
                    {/* date block */}
                    <span
                      className={`flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-xl leading-none ${
                        p.status === "active"
                          ? "bg-primary text-white"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      <span className="text-base font-bold tabular-nums">
                        {new Date(`${p.start}T00:00:00`).getDate()}
                      </span>
                      <span className="mt-0.5 text-[9px] font-bold uppercase">
                        {shortDate(p.start).split(" ")[1]}
                      </span>
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex min-w-0 items-center gap-2">
                        <p className="truncate text-sm font-semibold text-slate-800 transition-colors group-hover:text-primary">
                          {p.name}
                        </p>
                        <span className="hidden shrink-0 rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold tracking-wider text-slate-500 uppercase tabular-nums sm:inline">
                          {p.code}
                        </span>
                      </div>
                      <p className="mt-0.5 flex min-w-0 items-center gap-1 text-xs text-muted">
                        <Building2
                          strokeWidth={1.75}
                          className="h-3 w-3 shrink-0"
                          aria-hidden="true"
                        />
                        <span className="truncate">{p.location}</span>
                        <span className="text-slate-200">·</span>
                        <span className="shrink-0 tabular-nums">{p.curtains} gordijnen</span>
                      </p>

                      {p.status === "active" && p.progress != null && (
                        <div className="mt-1.5 flex items-center gap-2">
                          <div className="h-1.5 max-w-48 flex-1 overflow-hidden rounded-full bg-slate-100">
                            <div
                              className="h-full rounded-full bg-primary"
                              style={{ width: `${p.progress}%` }}
                            />
                          </div>
                          <span className="text-[10px] font-bold text-slate-400 tabular-nums">
                            {p.progress}%
                          </span>
                        </div>
                      )}
                    </div>

                    <span
                      className={`shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
                        p.status === "active"
                          ? "bg-primary/10 text-primary"
                          : relativeStart(p.start) === "Vandaag" ||
                              relativeStart(p.start) === "Morgen"
                            ? "bg-amber-50 text-amber-600"
                            : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {relativeStart(p.start)}
                    </span>
                    <ChevronRight
                      strokeWidth={1.75}
                      aria-hidden="true"
                      className="hidden h-4 w-4 shrink-0 text-slate-300 transition-all group-hover:translate-x-0.5 group-hover:text-primary sm:block"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </Card>
        </div>

        {/* maintenance due */}
        <Card
          icon={CalendarClock}
          title="Onderhoud binnenkort"
          subtitle="Volgens de afdelingsfrequentie"
        >
          <ul className="flex flex-col gap-1.5">
            {MAINTENANCE_DUE.map((m) => {
              const overdue = m.dueInDays < 0;
              return (
                <li
                  key={m.department}
                  className={`flex items-start gap-3 rounded-xl border px-3 py-2.5 ${
                    overdue ? "border-amber-100 bg-amber-50/50" : "border-slate-100 bg-white"
                  }`}
                >
                  <span
                    className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                      overdue ? "bg-amber-100" : "bg-slate-100"
                    }`}
                  >
                    {overdue ? (
                      <TriangleAlert
                        strokeWidth={2}
                        className="h-4 w-4 text-amber-600"
                        aria-hidden="true"
                      />
                    ) : (
                      <CalendarClock
                        strokeWidth={1.75}
                        className="h-4 w-4 text-slate-400"
                        aria-hidden="true"
                      />
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-slate-800">{m.department}</p>
                    <p className="truncate text-xs text-muted">
                      {m.location} · {m.curtains} gordijnen
                    </p>
                  </div>
                  <span
                    className={`shrink-0 text-[10px] font-bold tabular-nums ${
                      overdue ? "text-amber-600" : "text-slate-400"
                    }`}
                  >
                    {overdue ? `${Math.abs(m.dueInDays)} d te laat` : `over ${m.dueInDays} d`}
                  </span>
                </li>
              );
            })}
          </ul>

          {profile.role === "company_admin" && (
            <Button
              variant="secondary"
              icon={Plus}
              href="/curtains/projects/new"
              className="w-full"
            >
              Project inplannen
            </Button>
          )}
        </Card>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------------- */

function Kpi({
  icon: Icon,
  label,
  value,
  unit,
  sub,
  href,
  green = false,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  unit?: string;
  sub: string;
  href?: string;
  green?: boolean;
}) {
  const body = (
    <>
      <div className="flex items-center justify-between gap-2">
        <p
          className={`text-[10px] font-bold tracking-widest uppercase ${
            green ? "text-emerald-700/70" : "text-muted"
          }`}
        >
          {label}
        </p>
        <span
          className={`flex h-8 w-8 items-center justify-center rounded-lg ${
            green ? "bg-emerald-100" : "bg-primary/10"
          }`}
        >
          <Icon
            strokeWidth={1.75}
            className={`h-4 w-4 ${green ? "text-emerald-600" : "text-primary"}`}
            aria-hidden="true"
          />
        </span>
      </div>
      <p className="mt-2 text-3xl font-bold tracking-tight text-slate-800 tabular-nums">
        {value}
        {unit && <span className="ml-1 text-sm font-semibold text-slate-400">{unit}</span>}
      </p>
      <p className="mt-0.5 text-xs text-muted">{sub}</p>
    </>
  );

  const className = `rounded-2xl border p-4 shadow-sm transition-all ${
    green ? "border-emerald-100 bg-emerald-50/60" : "border-slate-100 bg-white"
  } ${href ? "hover:-translate-y-0.5 hover:shadow-md" : ""}`;

  return href ? (
    <Link href={href} className={className}>
      {body}
    </Link>
  ) : (
    <div className={className}>{body}</div>
  );
}
