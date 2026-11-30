"use client";

import Card from "@/components/ui/cards/card";
import { PageHeader } from "@/components/ui/headers/pageheader";
import Select from "@/components/ui/inputs/select";
import { useProfile } from "@/context/ProfileContext";
import { useClients } from "@/hooks/clientHooks";
import { useLocationsWithClient } from "@/hooks/locationHooks";
import { supabase } from "@/lib/browserClient";
import { useCurtainSustainabilityData } from "@/modules/curtains/hooks/curtainSustainabilityHooks";
import { useQuery } from "@tanstack/react-query";
import {
  Bath,
  Car,
  ClipboardList,
  Droplets,
  FlaskConical,
  Info,
  Leaf,
  Package,
  RotateCcw,
  Route,
  Ruler,
  Truck,
  Waves,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { useState } from "react";

/* ------------------------------------------------------------------------- */
/* Period presets                                                            */
/* ------------------------------------------------------------------------- */

type PeriodKey = "this_year" | "last_12" | "last_year" | "this_quarter" | "custom";

const PERIODS: { key: PeriodKey; label: string }[] = [
  { key: "this_year", label: "Dit jaar" },
  { key: "this_quarter", label: "Dit kwartaal" },
  { key: "last_12", label: "Laatste 12 mnd" },
  { key: "last_year", label: "Vorig jaar" },
  { key: "custom", label: "Aangepast" },
];

/** yyyy-mm-dd in local time (toISOString would shift a day in NL) */
function iso(d: Date) {
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

function periodRange(key: Exclude<PeriodKey, "custom">) {
  const now = new Date();
  const y = now.getFullYear();
  switch (key) {
    case "this_year":
      return { start: `${y}-01-01`, end: `${y}-12-31` };
    case "last_year":
      return { start: `${y - 1}-01-01`, end: `${y - 1}-12-31` };
    case "this_quarter": {
      const q = Math.floor(now.getMonth() / 3);
      return { start: iso(new Date(y, q * 3, 1)), end: iso(new Date(y, q * 3 + 3, 0)) };
    }
    case "last_12": {
      const start = new Date(now);
      start.setFullYear(y - 1);
      start.setDate(start.getDate() + 1);
      return { start: iso(start), end: iso(now) };
    }
  }
}

/* ------------------------------------------------------------------------- */
/* Categories                                                                */
/* ------------------------------------------------------------------------- */

type Sustainability = {
  project_count: number;
  total_m2: number;
  total_km: number;
  co2_new_kg: number;
  co2_old_kg: number;
  water_new: number;
  water_old: number;
  waste_water_new: number;
  waste_water_old: number;
  chemical_new: number;
  chemical_old: number;
  electricity_new: number;
  electricity_old: number;
  packaging_new: number;
  packaging_old: number;
};

/* Adjust the units to how your cleaning_methods values are stored */
const CATEGORIES: {
  key: string;
  label: string;
  unit: string;
  icon: LucideIcon;
  now: keyof Sustainability;
  old: keyof Sustainability;
  digits: number;
}[] = [
  {
    key: "co2",
    label: "CO₂ transport",
    unit: "kg",
    icon: Leaf,
    now: "co2_new_kg",
    old: "co2_old_kg",
    digits: 1,
  },
  {
    key: "water",
    label: "Water",
    unit: "L",
    icon: Droplets,
    now: "water_new",
    old: "water_old",
    digits: 0,
  },
  {
    key: "waste",
    label: "Afvalwater",
    unit: "L",
    icon: Waves,
    now: "waste_water_new",
    old: "waste_water_old",
    digits: 0,
  },
  {
    key: "chem",
    label: "Chemicaliën",
    unit: "L",
    icon: FlaskConical,
    now: "chemical_new",
    old: "chemical_old",
    digits: 1,
  },
  {
    key: "elec",
    label: "Elektriciteit",
    unit: "kWh",
    icon: Zap,
    now: "electricity_new",
    old: "electricity_old",
    digits: 0,
  },
  {
    key: "pack",
    label: "Verpakking",
    unit: "kg",
    icon: Package,
    now: "packaging_new",
    old: "packaging_old",
    digits: 1,
  },
];

/* Rough, commonly used reference values for the comparisons */
const CAR_G_PER_KM = 120; // average petrol car
const BATH_LITRES = 150;

const nf = (n: number, digits = 0) =>
  n.toLocaleString("nl-NL", { minimumFractionDigits: digits, maximumFractionDigits: digits });

const savingPct = (now: number, old: number) =>
  old > 0 ? Math.max(0, Math.round(((old - now) / old) * 100)) : 0;

/* ------------------------------------------------------------------------- */
/* Page                                                                      */
/* ------------------------------------------------------------------------- */

export default function SustainabilityPage() {
  const [period, setPeriod] = useState<PeriodKey>("this_year");
  const [custom, setCustom] = useState(periodRange("this_year"));
  const [clientId, setClientId] = useState<string>("");
  const [locationId, setLocationId] = useState<string>("");

  const { profile } = useProfile();

  const range = period === "custom" ? custom : periodRange(period);

  const { data, isPending, isFetching, error } = useCurtainSustainabilityData({
    start: range.start,
    end: range.end,
    clientId: clientId || null,
    locationId: locationId || null,
  });

  const { data: clients } = useClients("curtains");

  // locations, narrowed to the selected client (RLS limits them to your company)
  const { data: locations } = useLocationsWithClient("curtains");

  const s: Sustainability | undefined = Array.isArray(data) ? data[0] : data;
  const hasFilters = period !== "this_year" || clientId || locationId;

  function resetFilters() {
    setPeriod("this_year");
    setClientId("");
    setLocationId("");
  }

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Duurzaamheid"
        description="De milieu-impact van uw gordijnreiniging vergeleken met traditioneel"
        icon={Leaf}
      />

      {/* ---------- Filters ---------- */}
      <section className="flex flex-col gap-3 rounded-2xl border border-slate-100 bg-white p-3 shadow-sm sm:p-4">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center">
          {/* period presets */}
          <div
            role="radiogroup"
            aria-label="Periode"
            className="flex flex-wrap gap-1 rounded-xl bg-slate-100 p-1"
          >
            {PERIODS.map((p) => {
              const active = p.key === period;
              return (
                <button
                  key={p.key}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => {
                    if (p.key === "custom" && period !== "custom") setCustom(range);
                    setPeriod(p.key);
                  }}
                  className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                    active
                      ? "bg-white text-primary shadow-sm"
                      : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  {p.label}
                </button>
              );
            })}
          </div>

          <div
            className={`grid flex-1 ${profile.role !== "company_admin" ? "grid-cols-1" : "grid-cols-1 sm:grid-cols-2"} grid-cols-1 gap-2 xl:ml-auto xl:max-w-lg`}
          >
            <Select
              options={(locations ?? []).map((l: { id: string; name: string }) => ({
                value: l.id,
                label: l.name,
              }))}
              value={locationId}
              onChange={setLocationId}
              placeholder="Alle locaties"
              clearable
            />
          </div>
          {profile.role === "company_admin" && (
            <Select
              options={(clients ?? []).map((c) => ({ value: c.id, label: c.name }))}
              value={clientId}
              onChange={(v) => {
                setClientId(v);
                setLocationId(""); // location belongs to the previous client
              }}
              placeholder="Alle klanten"
              clearable
            />
          )}

          {hasFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 self-start rounded-xl px-3 py-2 text-xs font-semibold text-slate-500 transition-colors hover:bg-primary/5 hover:text-primary xl:self-center"
            >
              <RotateCcw strokeWidth={2} className="h-3.5 w-3.5" aria-hidden="true" />
              Reset
            </button>
          )}
        </div>

        {period === "custom" && (
          <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
            <DateInput
              label="Van"
              value={custom.start}
              max={custom.end}
              onChange={(v) => setCustom((c) => ({ ...c, start: v }))}
            />
            <span className="text-slate-300">→</span>
            <DateInput
              label="Tot en met"
              value={custom.end}
              min={custom.start}
              onChange={(v) => setCustom((c) => ({ ...c, end: v }))}
            />
          </div>
        )}
      </section>

      {/* ---------- Content ---------- */}
      {isPending ? (
        <Skeleton />
      ) : error ? (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-500">
          De duurzaamheidsgegevens konden niet worden geladen.
        </p>
      ) : !s || Number(s.project_count) === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-14 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50">
            <Leaf strokeWidth={1.75} className="h-6 w-6 text-emerald-600" aria-hidden="true" />
          </span>
          <p className="mt-3 text-sm font-semibold text-slate-800">Geen afgeronde projecten</p>
          <p className="mt-0.5 text-xs text-muted">
            Er zijn geen afgeronde projecten in deze periode voor deze selectie.
          </p>
        </div>
      ) : (
        <div className={`flex flex-col gap-8 transition-opacity ${isFetching ? "opacity-60" : ""}`}>
          <section className="flex flex-col gap-3">
            <SectionTitle title="Overzicht" />
            <Hero s={s} />
          </section>

          <section className="flex flex-col gap-3">
            <SectionTitle
              title="Besparing per onderdeel"
              sub="Onze methode vergeleken met traditioneel"
            />
            <CategoryList s={s} />
          </section>

          <section className="flex flex-col gap-3">
            <Equivalents s={s} />
            <Method />
          </section>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------------- */
/* Pieces                                                                    */
/* ------------------------------------------------------------------------- */

function SectionTitle({ title, sub }: { title: string; sub?: string }) {
  return (
    <div className="flex items-end justify-between gap-3 px-1">
      <div>
        <h2 className="text-[10px] font-bold tracking-widest text-slate-400 uppercase">{title}</h2>
        {sub && <p className="mt-0.5 text-xs text-muted">{sub}</p>}
      </div>
    </div>
  );
}

function Hero({ s }: { s: Sustainability }) {
  const co2Saved = Math.max(0, Number(s.co2_old_kg) - Number(s.co2_new_kg));
  const waterSaved = Math.max(0, Number(s.water_old) - Number(s.water_new));
  const co2Pct = savingPct(Number(s.co2_new_kg), Number(s.co2_old_kg));
  const waterPct = savingPct(Number(s.water_new), Number(s.water_old));

  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-700 text-white shadow-sm">
      <Leaf
        strokeWidth={1}
        aria-hidden="true"
        className="pointer-events-none absolute -top-6 -right-6 h-44 w-44 text-white/10"
      />

      {/* the two headline numbers */}
      <div className="grid grid-cols-1 gap-6 p-5 sm:grid-cols-2 sm:p-6">
        <HeroFigure
          label="CO₂ bespaard"
          value={nf(co2Saved, 1)}
          unit="kg"
          note={co2Pct > 0 ? `${co2Pct}% minder uitstoot` : undefined}
        />
        <HeroFigure
          label="Water bespaard"
          value={nf(waterSaved)}
          unit="L"
          note={waterPct > 0 ? `${waterPct}% minder water` : undefined}
        />
      </div>

      {/* context strip */}
      <dl className="grid grid-cols-3 border-t border-white/15 bg-black/5">
        <HeroContext icon={ClipboardList} label="Projecten" value={nf(Number(s.project_count))} />
        <HeroContext icon={Ruler} label="Gereinigd" value={`${nf(Number(s.total_m2))} m²`} />
        <HeroContext icon={Route} label="Gereden" value={`${nf(Number(s.total_km))} km`} />
      </dl>
    </div>
  );
}

function HeroFigure({
  label,
  value,
  unit,
  note,
}: {
  label: string;
  value: string;
  unit: string;
  note?: string;
}) {
  return (
    <div>
      <p className="text-[10px] font-bold tracking-widest text-white/70 uppercase">{label}</p>
      <p className="mt-1 text-4xl font-bold tracking-tight tabular-nums">
        {value}
        <span className="ml-1.5 text-lg font-semibold text-white/70">{unit}</span>
      </p>
      {note && <p className="mt-0.5 text-sm font-semibold text-white/80">{note}</p>}
    </div>
  );
}

function HeroContext({
  icon: Icon,
  label,
  value,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-2 px-5 py-3 sm:px-6 [&:not(:first-child)]:border-l [&:not(:first-child)]:border-white/15">
      <Icon
        strokeWidth={1.75}
        className="hidden h-4 w-4 shrink-0 text-white/60 sm:block"
        aria-hidden="true"
      />
      <div className="min-w-0">
        <dt className="text-[10px] font-bold tracking-widest text-white/60 uppercase">{label}</dt>
        <dd className="truncate text-sm font-bold tabular-nums">{value}</dd>
      </div>
    </div>
  );
}

function CategoryList({ s }: { s: Sustainability }) {
  return (
    <ul className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
      {CATEGORIES.map((c) => {
        const now = Number(s[c.now] ?? 0);
        const old = Number(s[c.old] ?? 0);
        const saved = Math.max(0, old - now);
        const pct = savingPct(now, old);
        const nowWidth = old > 0 ? Math.min(100, (now / old) * 100) : 0;

        return (
          <li
            key={c.key}
            className="grid grid-cols-[auto_1fr_auto] items-center gap-x-4 gap-y-2 px-4 py-3.5 sm:grid-cols-[auto_10rem_1fr_7rem_auto] sm:px-5"
          >
            {/* icon + label */}
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50">
              <c.icon
                strokeWidth={1.75}
                className="h-4.5 w-4.5 text-emerald-600"
                aria-hidden="true"
              />
            </span>
            <p className="text-sm font-semibold text-slate-800">{c.label}</p>

            {/* bar: green = ours, grey track = traditional */}
            <div className="order-last col-span-3 sm:order-none sm:col-span-1">
              <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-emerald-500 transition-[width] duration-500"
                  style={{ width: `${nowWidth}%` }}
                />
              </div>
              <p className="mt-1 text-[11px] text-muted tabular-nums">
                {nf(now, c.digits)} {c.unit} i.p.v. {nf(old, c.digits)} {c.unit}
              </p>
            </div>

            {/* saved */}
            <p className="hidden text-right text-sm font-bold text-slate-800 tabular-nums sm:block">
              −{nf(saved, c.digits)}
              <span className="ml-1 text-xs font-semibold text-slate-400">{c.unit}</span>
            </p>

            <span
              className={`justify-self-end rounded-lg px-2 py-1 text-xs font-bold tabular-nums ${
                pct > 0 ? "bg-emerald-50 text-emerald-600" : "bg-slate-100 text-slate-400"
              }`}
            >
              {pct > 0 ? `−${pct}%` : "0%"}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

function Equivalents({ s }: { s: Sustainability }) {
  const co2SavedKg = Math.max(0, Number(s.co2_old_kg) - Number(s.co2_new_kg));
  const waterSavedL = Math.max(0, Number(s.water_old) - Number(s.water_new));
  const carKm = (co2SavedKg * 1000) / CAR_G_PER_KM;
  const baths = waterSavedL / BATH_LITRES;

  const items = [
    { icon: Car, value: nf(carKm), unit: "km", text: "niet met de auto gereden" },
    {
      icon: Bath,
      value: nf(baths),
      unit: "",
      text: baths === 1 ? "vol bad water bespaard" : "volle baden water bespaard",
    },
    { icon: Truck, value: nf(Number(s.total_km)), unit: "km", text: "gereden met onze bussen" },
  ];

  return (
    <Card icon={Leaf} title="Wat betekent dit?" subtitle="De besparing in herkenbare termen">
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        {items.map((it) => (
          <div key={it.text} className="rounded-xl bg-slate-50 px-4 py-3">
            <it.icon strokeWidth={1.75} className="h-5 w-5 text-primary" aria-hidden="true" />
            <p className="mt-2 text-2xl font-bold text-slate-800 tabular-nums">
              {it.value}
              {it.unit && (
                <span className="ml-1 text-xs font-semibold text-slate-400">{it.unit}</span>
              )}
            </p>
            <p className="text-xs text-muted">{it.text}</p>
          </div>
        ))}
      </div>
    </Card>
  );
}

function Method() {
  return (
    <details className="group rounded-xl px-1 text-xs text-slate-500">
      <summary className="inline-flex cursor-pointer list-none items-center gap-1.5 font-semibold text-slate-400 transition-colors hover:text-primary">
        <Info strokeWidth={2} className="h-3.5 w-3.5" aria-hidden="true" />
        Hoe berekenen we dit?
      </summary>
      <ul className="mt-2 flex max-w-3xl list-disc flex-col gap-1 pl-5 leading-relaxed">
        <li>Alleen afgeronde projecten met een einddatum in de gekozen periode tellen mee.</li>
        <li>
          Water, afvalwater, chemicaliën, elektriciteit en verpakking: verbruik per m² van de
          gebruikte reinigingsmethode, vergeleken met de traditionele methode.
        </li>
        <li>
          CO₂: gereden kilometers × uitstoot per km van het ingezette voertuig, vergeleken met een
          traditioneel voertuig.
        </li>
        <li>
          Vergelijkingen zijn indicatief: {CAR_G_PER_KM} g CO₂/km per auto, {BATH_LITRES} L per bad.
        </li>
      </ul>
    </details>
  );
}

function DateInput({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  value: string;
  min?: string;
  max?: string;
  onChange: (v: string) => void;
}) {
  return (
    <label className="flex items-center gap-2 text-xs font-semibold text-slate-500">
      {label}
      <input
        type="date"
        value={value}
        min={min}
        max={max}
        onChange={(e) => e.target.value && onChange(e.target.value)}
        className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-800 shadow-sm transition-all outline-none hover:border-primary focus:border-primary focus:shadow-[0_0_0_3px_rgba(15,23,42,0.08)]"
      />
    </label>
  );
}

function Skeleton() {
  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
        <div className="h-40 animate-pulse rounded-2xl bg-slate-100 lg:col-span-2" />
        <div className="h-40 animate-pulse rounded-2xl bg-slate-100" />
      </div>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="h-40 animate-pulse rounded-2xl bg-slate-100" />
        ))}
      </div>
    </div>
  );
}
