"use client";
import { useCurtainProjectItemsByRoomId } from "@/modules/curtains/hooks/curtainProjectHooks";
import { Blinds } from "lucide-react";

/* Unit of the stored measurements, shown after the size */
const UNIT = "m";

/* Map your project_item_status values here; unknown values fall back to grey */
const STATUS: Record<string, { label: string; className: string }> = {
  planned: { label: "Gepland", className: "bg-slate-100 text-slate-500" },
  done: { label: "Uitgevoerd", className: "bg-emerald-50 text-emerald-600" },
  skipped: { label: "Overgeslagen", className: "bg-amber-50 text-amber-600" },
};

function formatSize(h?: number | null, w?: number | null) {
  if (h == null || w == null) return null;
  const f = (n: number) => n.toLocaleString("nl-NL", { maximumFractionDigits: 2 });
  return `${f(h)} × ${f(w)} ${UNIT}`;
}

export default function ProjectCurtainItemList({
  roomId,
  projectId,
}: {
  roomId: string;
  projectId: string;
}) {
  const { data: items, isPending, error } = useCurtainProjectItemsByRoomId(projectId, roomId);

  if (isPending) {
    return (
      <div className="flex flex-col gap-1">
        {[0, 1].map((i) => (
          <div key={i} className="h-9 animate-pulse rounded-md bg-slate-100" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <p
        role="alert"
        className="rounded-md bg-red-50 px-2.5 py-1.5 text-xs font-medium text-red-500"
      >
        Gordijnen konden niet worden geladen.
      </p>
    );
  }

  if (!items?.length) {
    return <p className="py-1 text-xs text-slate-400">Geen gordijnen in deze ruimte.</p>;
  }

  return (
    <ul className="flex flex-col gap-0.5">
      {items.map((item) => {
        // one-to-one relation: PostgREST returns an object (or an array on older setups)
        const raw = item.project_item_curtain_details;
        const d = Array.isArray(raw) ? raw[0] : raw;

        const size = formatSize(d?.height, d?.lower_width);
        const meta = [d?.curtain_type_name, size, d?.material_name].filter(Boolean);
        const status = STATUS[item.status] ?? {
          label: item.status,
          className: "bg-slate-100 text-slate-500",
        };

        return (
          <li
            key={item.id}
            className="flex items-center gap-2.5 rounded-md px-2 py-1.5 transition-colors hover:bg-slate-50"
          >
            <Blinds
              strokeWidth={1.75}
              className="h-4 w-4 shrink-0 text-slate-400"
              aria-hidden="true"
            />

            <div className="min-w-0 flex-1">
              <div className="flex min-w-0 items-center gap-1.5">
                <p className="truncate text-sm font-medium text-slate-800">{item.item_name}</p>
                {item.planned_quantity > 1 && (
                  <span className="shrink-0 text-xs font-semibold text-slate-400 tabular-nums">
                    ×{item.planned_quantity}
                  </span>
                )}
              </div>
              {meta.length > 0 && (
                <p className="truncate text-xs text-muted tabular-nums">{meta.join(" · ")}</p>
              )}
            </div>

            {d?.fire_class && (
              <span
                title="Brandklasse"
                className="hidden shrink-0 rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold tracking-wider text-slate-500 uppercase sm:inline-block"
              >
                {d.fire_class}
              </span>
            )}

            <span
              className={`shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-bold ${status.className}`}
            >
              {status.label}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
