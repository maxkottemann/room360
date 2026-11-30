"use client";

import { formatDate } from "@/lib/format";
import type { BasicProjectitem, BasicProjectList } from "@/services/projectServices/projectService";
import { Building2, CalendarDays, ChevronRight, FolderKanban, User } from "lucide-react";
import Pagination from "../nav/pagenation";
import ProjectStatusBadge from "../ui/indicators/projectStatusBadge";

interface BasicProjectListProps {
  total: number;
  projects: BasicProjectList;
  onSelect: (project: BasicProjectitem) => void;
  page: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  isFetching?: boolean;
}

const DAY = 86_400_000;

function toLocalDate(value: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(`${value}T00:00:00`) : new Date(value);
}

function startOfToday() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

function timing(start: string, end: string) {
  const today = startOfToday().getTime();
  const s = toLocalDate(start).getTime();
  const e = toLocalDate(end).getTime();

  if (today < s) {
    const days = Math.round((s - today) / DAY);
    return { kind: "upcoming" as const, label: days === 1 ? "Morgen" : `Over ${days} dagen` };
  }
  if (today > e) {
    return { kind: "past" as const, label: `Afgelopen ${formatDate(end)}` };
  }
  const total = Math.max(e - s, DAY);
  const pct = Math.min(100, Math.max(0, Math.round(((today - s) / total) * 100)));
  return { kind: "running" as const, label: `${pct}% van de periode`, pct };
}

const GRID =
  "md:grid md:grid-cols-[minmax(0,2.4fr)_minmax(0,1.5fr)_minmax(0,1.3fr)_9rem_1rem] md:items-center md:gap-6";

export default function ProjectListBasic({
  total,
  projects,
  onSelect,
  page,
  pageSize,
  onPageChange,
  isFetching,
}: BasicProjectListProps) {
  if (projects.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-12 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
          <FolderKanban strokeWidth={1.75} className="h-6 w-6 text-primary" aria-hidden="true" />
        </span>
        <p className="mt-3 text-sm font-semibold text-slate-800">Geen projecten gevonden</p>
        <p className="mt-0.5 text-xs text-muted">
          Pas de filters aan of maak een nieuw project aan.
        </p>
      </div>
    );
  }

  return (
    <section
      className={`flex flex-col gap-3 rounded-2xl border border-slate-100 bg-white p-3 shadow-sm transition-opacity sm:p-4 ${
        isFetching ? "opacity-70" : ""
      }`}
    >
      {/* Header */}
      <header className="flex items-center justify-between gap-4 px-1">
        <div className="flex items-center gap-2.5">
          <h2 className="text-base font-bold text-slate-800">Projecten</h2>
          <span className="rounded-lg bg-primary/10 px-2 py-0.5 text-xs font-bold text-primary tabular-nums">
            {total.toLocaleString("nl-NL")}
          </span>
        </div>
        {projects.length < total && (
          <p className="text-xs text-muted tabular-nums">
            {projects.length} van {total.toLocaleString("nl-NL")} getoond
          </p>
        )}
      </header>

      {/* Column headers (desktop) */}
      <div
        className={`hidden px-3 text-[10px] font-bold tracking-widest text-slate-300 uppercase ${GRID}`}
      >
        <span>Project</span>
        <span>Locatie</span>
        <span>Periode</span>
        <span>Status</span>
        <span />
      </div>

      <ul className="flex flex-col gap-1.5">
        {projects.map((project) => {
          const t = timing(project.start_date, project.end_date);
          const isCancelled = project.status === "cancelled";

          return (
            <li key={project.id}>
              <button
                type="button"
                onClick={() => onSelect(project)}
                className={`group w-full cursor-pointer rounded-xl border border-slate-100 bg-white px-3 py-3 text-left transition-all duration-150 hover:border-primary/20 hover:bg-primary/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${GRID} ${
                  isCancelled ? "opacity-60" : ""
                }`}
              >
                {/* Project */}
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    aria-hidden="true"
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors ${
                      isCancelled ? "bg-slate-100" : "bg-slate-100 group-hover:bg-primary/10"
                    }`}
                  >
                    <FolderKanban
                      strokeWidth={1.75}
                      className={`h-5 w-5 transition-colors ${
                        isCancelled ? "text-slate-300" : "text-slate-400 group-hover:text-primary"
                      }`}
                    />
                  </span>

                  <div className="flex min-w-0 flex-1 items-center gap-2">
                    <p className="truncate text-sm font-semibold text-slate-800 transition-colors group-hover:text-primary">
                      {project.name}
                    </p>

                    {project.project_code && (
                      <span
                        title="Projectcode"
                        className="shrink-0 rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold tracking-wider text-slate-500 uppercase tabular-nums"
                      >
                        {project.project_code}
                      </span>
                    )}

                    {project.internal_id && (
                      <span
                        title="Intern ID"
                        className="hidden shrink-0 rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-400 tabular-nums sm:inline-block"
                      >
                        #{project.internal_id}
                      </span>
                    )}
                  </div>

                  {/* Mobile: status + chevron on the right */}
                  <div className="flex shrink-0 items-center gap-2 md:hidden">
                    <ProjectStatusBadge status={project.status} />
                    <ChevronRight
                      strokeWidth={1.75}
                      className="h-4 w-4 text-slate-300"
                      aria-hidden="true"
                    />
                  </div>
                </div>

                {/* Location */}
                <div className="mt-2 min-w-0 pl-13 md:mt-0 md:pl-0">
                  <p className="flex min-w-0 items-center gap-1 text-sm text-slate-700">
                    <Building2
                      strokeWidth={1.75}
                      className="h-3.5 w-3.5 shrink-0 text-slate-400"
                      aria-hidden="true"
                    />
                    <span className="truncate">{project.location_name ?? "—"}</span>
                  </p>
                  {project.client_name && (
                    <p className="mt-0.5 flex min-w-0 items-center gap-1 text-xs text-muted">
                      <User strokeWidth={1.75} className="h-3 w-3 shrink-0" aria-hidden="true" />
                      <span className="truncate">{project.client_name}</span>
                    </p>
                  )}
                </div>

                {/* Period */}
                <div className="mt-2 min-w-0 pl-13 md:mt-0 md:pl-0">
                  <p className="flex items-center gap-1.5 truncate text-sm text-slate-700 tabular-nums">
                    <CalendarDays
                      strokeWidth={1.75}
                      className="h-3.5 w-3.5 shrink-0 text-slate-400"
                      aria-hidden="true"
                    />
                    <span>{formatDate(project.start_date)}</span>
                    <span className="text-slate-300">→</span>
                    <span>{formatDate(project.end_date)}</span>
                  </p>

                  {t.kind === "running" && project.status === "active" && !isCancelled ? (
                    <div className="mt-1.5 flex items-center gap-2">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-primary transition-[width] duration-300"
                          style={{ width: `${t.pct}%` }}
                        />
                      </div>
                      <span className="shrink-0 text-[10px] font-bold text-slate-400 tabular-nums">
                        {t.pct}%
                      </span>
                    </div>
                  ) : (
                    t.kind === "upcoming" &&
                    !isCancelled && <p className="mt-0.5 text-xs text-muted">{t.label}</p>
                  )}
                </div>

                {/* Status (desktop) */}
                <div className="hidden md:block">
                  <ProjectStatusBadge status={project.status} />
                </div>

                {/* Chevron (desktop) */}
                <ChevronRight
                  strokeWidth={1.75}
                  aria-hidden="true"
                  className="hidden h-4 w-4 text-slate-300 transition-all group-hover:translate-x-0.5 group-hover:text-primary md:block"
                />
              </button>
            </li>
          );
        })}
      </ul>

      <Pagination
        page={page}
        pageSize={pageSize}
        total={total}
        onChange={onPageChange}
        disabled={isFetching}
      />
    </section>
  );
}
