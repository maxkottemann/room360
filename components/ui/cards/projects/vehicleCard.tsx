"use client";

import { initials } from "@/components/lists/employeeList";
import type { ProjectVehicle } from "@/services/projectServices/projectService";
import { format, parseISO } from "date-fns";
import { nl } from "date-fns/locale";
import { ChevronDown, Truck, Users } from "lucide-react";
import { useMemo, useState } from "react";

export default function VehicleCard({ rows }: { rows: ProjectVehicle[] }) {
  const [open, setOpen] = useState(false);

  const first = rows[0];

  // days sorted, and the unique crew across all days
  const days = useMemo(
    () => [...rows].sort((a, b) => a.work_date.localeCompare(b.work_date)),
    [rows],
  );
  const crew = useMemo(() => {
    const map = new Map<string, string>();
    rows.forEach((r) => r.employees.forEach((e) => map.set(e.id, e.name)));
    return [...map.values()];
  }, [rows]);

  if (!first) return null;

  const firstDay = parseISO(days[0].work_date);
  const lastDay = parseISO(days[days.length - 1].work_date);

  return (
    <li
      className={`overflow-hidden rounded-xl border bg-white transition-all duration-150 ${
        open ? "border-primary/20" : "border-slate-100 hover:border-primary/20"
      }`}
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className={`group flex w-full cursor-pointer items-center gap-3 px-3 py-3 text-left transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary ${
          open ? "bg-primary/5" : "hover:bg-primary/5"
        }`}
      >
        <span
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors ${
            open ? "bg-primary/10" : "bg-slate-100 group-hover:bg-primary/10"
          }`}
        >
          <Truck
            strokeWidth={1.75}
            aria-hidden="true"
            className={`h-5 w-5 transition-colors ${
              open ? "text-primary" : "text-slate-400 group-hover:text-primary"
            }`}
          />
        </span>

        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex min-w-0 items-center gap-2">
            <p
              className={`truncate text-sm font-semibold transition-colors ${
                open ? "text-primary" : "text-slate-800 group-hover:text-primary"
              }`}
            >
              {first.vehicle_name}
            </p>
            {first.license_plate && (
              <span className="shrink-0 rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold tracking-wider text-slate-500 uppercase tabular-nums">
                {first.license_plate}
              </span>
            )}
          </div>
          <p className="text-xs text-muted tabular-nums">
            {days.length} {days.length === 1 ? "dag" : "dagen"}
            <span aria-hidden="true" className="mx-1.5 text-slate-200">
              ·
            </span>
            {format(firstDay, "d MMM", { locale: nl }).replace(".", "")}
            {days.length > 1 && (
              <>
                <span className="mx-1 text-slate-300">→</span>
                {format(lastDay, "d MMM", { locale: nl }).replace(".", "")}
              </>
            )}
          </p>
        </div>

        {/* crew avatars */}
        {crew.length > 0 && (
          <div className="hidden shrink-0 items-center sm:flex">
            <div className="flex -space-x-2">
              {crew.slice(0, 4).map((name) => (
                <span
                  key={name}
                  title={name}
                  className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/10 text-[10px] font-bold text-primary ring-2 ring-white"
                >
                  {initials(name)}
                </span>
              ))}
            </div>
            {crew.length > 4 && (
              <span className="ml-1.5 text-[10px] font-bold text-slate-400 tabular-nums">
                +{crew.length - 4}
              </span>
            )}
          </div>
        )}

        <ChevronDown
          strokeWidth={1.75}
          aria-hidden="true"
          className={`h-4 w-4 shrink-0 transition-all duration-200 ${
            open ? "rotate-180 text-primary" : "text-slate-300 group-hover:text-primary"
          }`}
        />
      </button>

      {/* per-day details */}
      {open && (
        <div className="border-t border-slate-100 px-3 pt-2.5 pb-3">
          <ul className="flex flex-col gap-1.5">
            {days.map((day) => {
              const d = parseISO(day.work_date);
              return (
                <li
                  key={day.work_date}
                  className="flex items-start gap-3 rounded-lg bg-slate-50 px-3 py-2.5"
                >
                  <div className="w-24 shrink-0">
                    <p className="text-xs font-bold text-slate-800 capitalize">
                      {format(d, "EEEE", { locale: nl })}
                    </p>
                    <p className="text-[11px] text-muted tabular-nums">
                      {format(d, "d MMM yyyy", { locale: nl })}
                    </p>
                  </div>

                  <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5">
                    {day.employees.length === 0 ? (
                      <span className="text-xs text-slate-400">Geen medewerkers</span>
                    ) : (
                      day.employees.map((e, i) => (
                        <>
                          <span
                            key={i}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-100 bg-white py-0.5 pr-2 pl-0.5 text-xs font-medium text-slate-700"
                          >
                            <span className="flex h-5 w-5 items-center justify-center rounded-md bg-primary/10 text-[9px] font-bold text-primary">
                              {initials(e.name)}
                            </span>
                            {e.name}
                          </span>
                        </>
                      ))
                    )}
                  </div>
                </li>
              );
            })}
          </ul>

          {crew.length > 0 && (
            <p className="mt-2.5 flex items-center gap-1 px-1 text-xs text-muted">
              <Users strokeWidth={1.75} className="h-3 w-3 shrink-0" aria-hidden="true" />
              {crew.length} {crew.length === 1 ? "medewerker" : "medewerkers"} in totaal
            </p>
          )}
        </div>
      )}
    </li>
  );
}
