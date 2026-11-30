"use client";

import { formatDate } from "@/lib/format";
import type { BasicProjectitem, BasicProjectList } from "@/services/projectServices/projectService";
import { Building2, CalendarDays, Check, ClipboardList, User } from "lucide-react";
import type { ReactNode } from "react";
import Pagination from "../nav/pagenation";
import ProjectStatusBadge from "../ui/indicators/projectStatusBadge";

interface ProjectSelectorProps {
  total: number;
  projects: BasicProjectList;
  onSelect: (project: BasicProjectitem) => void;
  selectedProjectId: string | null;
  page: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  isFetching?: boolean;
  /** e.g. "max-h-96" inside a modal; the pagination stays visible */
  maxHeight?: string;
  /** card title, defaults to "Projecten" */
  title?: string;
  /** optional row under the header, e.g. a SearchInput or status filter */
  toolbar?: ReactNode;
}

export default function ProjectSelector({
  total,
  projects,
  onSelect,
  selectedProjectId,
  page,
  pageSize,
  onPageChange,
  isFetching,
  maxHeight,
  title = "Projecten",
  toolbar,
}: ProjectSelectorProps) {
  return (
    <section
      className={`flex flex-col gap-3 rounded-2xl border border-slate-100 bg-white p-3 shadow-sm transition-opacity sm:p-4 ${
        isFetching ? "opacity-70" : ""
      }`}
    >
      {/* Header */}
      <header className="flex items-center justify-between gap-4 px-1">
        <div className="flex items-center gap-2.5">
          <h2 className="text-base font-bold text-slate-800">{title}</h2>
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

      {toolbar && <div className="flex flex-col gap-2 sm:flex-row sm:items-center">{toolbar}</div>}

      {projects.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-white px-6 py-8 text-center">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100">
            <ClipboardList
              strokeWidth={1.75}
              className="h-4 w-4 text-slate-400"
              aria-hidden="true"
            />
          </span>
          <p className="mt-3 text-sm font-semibold text-slate-800">Geen projecten gevonden</p>
          <p className="mt-0.5 text-xs text-muted">Pas de zoekterm of filters aan.</p>
        </div>
      ) : (
        <ul
          role="listbox"
          aria-label="Projecten"
          className={`flex flex-col gap-1.5 overflow-y-auto ${maxHeight ?? ""}`}
        >
          {projects.map((project) => {
            const isSelected = project.id === selectedProjectId;
            const isCancelled = project.status === "cancelled";

            return (
              <li key={project.id}>
                <button
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => onSelect(project)}
                  className={`group flex w-full cursor-pointer items-center gap-3 rounded-xl border px-3 py-3 text-left transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                    isSelected
                      ? "border-primary/20 bg-primary/10"
                      : "border-slate-100 bg-white hover:border-primary/20 hover:bg-primary/5"
                  } ${isCancelled && !isSelected ? "opacity-60" : ""}`}
                >
                  <span
                    aria-hidden="true"
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors ${
                      isSelected ? "bg-primary/20" : "bg-slate-100 group-hover:bg-primary/10"
                    }`}
                  >
                    <ClipboardList
                      strokeWidth={1.75}
                      className={`h-5 w-5 transition-colors ${
                        isSelected ? "text-primary" : "text-slate-400 group-hover:text-primary"
                      }`}
                    />
                  </span>

                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <div className="flex min-w-0 items-center gap-2">
                      <p
                        className={`truncate text-sm font-semibold transition-colors ${
                          isSelected ? "text-primary" : "text-slate-800 group-hover:text-primary"
                        }`}
                      >
                        {project.name}
                      </p>

                      {project.project_code && (
                        <span
                          title="Projectcode"
                          className={`shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-bold tracking-wider uppercase tabular-nums ${
                            isSelected
                              ? "bg-primary/20 text-primary"
                              : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          {project.project_code}
                        </span>
                      )}
                    </div>

                    <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-muted">
                      <span className="flex min-w-0 items-center gap-1">
                        <Building2
                          strokeWidth={1.75}
                          className="h-3 w-3 shrink-0"
                          aria-hidden="true"
                        />
                        <span className="truncate">{project.location_name ?? "—"}</span>
                      </span>

                      {project.client_name && (
                        <span className="hidden min-w-0 items-center gap-1 xl:flex">
                          <User
                            strokeWidth={1.75}
                            className="h-3 w-3 shrink-0"
                            aria-hidden="true"
                          />
                          <span className="truncate">{project.client_name}</span>
                        </span>
                      )}

                      <span className="flex items-center gap-1 tabular-nums">
                        <CalendarDays
                          strokeWidth={1.75}
                          className="h-3 w-3 shrink-0"
                          aria-hidden="true"
                        />
                        {formatDate(project.start_date)}
                        <span className="text-slate-300">→</span>
                        {formatDate(project.end_date)}
                      </span>
                    </div>
                  </div>

                  <div className="hidden shrink-0 sm:block">
                    <ProjectStatusBadge status={project.status} />
                  </div>

                  {isSelected ? (
                    <Check
                      strokeWidth={2}
                      className="h-4 w-4 shrink-0 text-primary"
                      aria-hidden="true"
                    />
                  ) : (
                    <span aria-hidden="true" className="h-4 w-4 shrink-0" />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {total > pageSize && (
        <Pagination
          page={page}
          pageSize={pageSize}
          total={total}
          onChange={onPageChange}
          disabled={isFetching}
        />
      )}
    </section>
  );
}
