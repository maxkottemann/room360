"use client";

import { useCompletedCurtainProjectItemsByRoomId } from "@/modules/curtains/hooks/curtainProjectHooks";
import { CheckCircle2, Flame, ThermometerSun, TriangleAlert } from "lucide-react";

/* Unit of the stored measurements, shown after the size */
const UNIT = "m";

/* status_after values that mean "needs attention" (from your item_status enum) */
const CONDITION_ALERT: Record<string, string> = {
  damaged: "Schade",
  worn: "Versleten",
  replace: "Vervangen",
};

const nf = (n: number, digits = 2) => n.toLocaleString("nl-NL", { maximumFractionDigits: digits });

function formatSize(h?: number | null, w?: number | null) {
  if (h == null || w == null) return null;
  return `${nf(h)} × ${nf(w)} ${UNIT}`;
}

function formatDay(value?: string | null) {
  if (!value) return null;
  return new Intl.DateTimeFormat("nl-NL", { day: "numeric", month: "short" })
    .format(new Date(value))
    .replace(".", "");
}

export default function RapportCurtainItemList({
  roomId,
  projectId,
}: {
  roomId: string;
  projectId: string;
}) {
  const {
    data: items,
    isPending,
    error,
  } = useCompletedCurtainProjectItemsByRoomId(projectId, roomId);

  if (isPending) {
    return (
      <div className="flex flex-col gap-1">
        {[0, 1].map((i) => (
          <div key={i} className="h-11 animate-pulse rounded-lg bg-slate-100" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <p
        role="alert"
        className="rounded-lg bg-red-50 px-2.5 py-1.5 text-xs font-medium text-red-500"
      >
        Gordijnen konden niet worden geladen.
      </p>
    );
  }

  if (!items?.length) {
    return (
      <p className="py-1 text-xs text-slate-400">Geen uitgevoerde gordijnen in deze ruimte.</p>
    );
  }

  return (
    <ul className="flex flex-col gap-1">
      {items.map((item) => {
        // one-to-one relation: PostgREST returns an object (or an array on older setups)
        const raw = item.project_item_curtain_details;
        const d = Array.isArray(raw) ? raw[0] : raw;

        const qty = Number(item.quantity ?? item.planned_quantity ?? 1);
        const area = item.area_m2 != null ? Number(item.area_m2) * qty : null;
        const size = formatSize(d?.height, d?.lower_width);
        const meta = [d?.curtain_type_name, d?.material_name, d?.color].filter(Boolean);
        const performed = formatDay(item.performed_at);
        const alert = item.status_after ? CONDITION_ALERT[item.status_after] : undefined;

        return (
          <li
            key={item.id}
            className="flex items-start gap-2.5 rounded-lg border border-slate-100 bg-white px-2.5 py-2 print:break-inside-avoid"
          >
            <CheckCircle2
              strokeWidth={2}
              className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500"
              aria-label="Uitgevoerd"
            />

            {/* name + details */}
            <div className="min-w-0 flex-1">
              <div className="flex min-w-0 items-center gap-1.5">
                <p className="truncate text-sm font-semibold text-slate-800">{item.item_name}</p>
                {qty > 1 && (
                  <span className="shrink-0 rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-500 tabular-nums">
                    ×{qty}
                  </span>
                )}
                {alert && (
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-amber-50 px-1.5 py-0.5 text-[10px] font-bold text-amber-600">
                    <TriangleAlert strokeWidth={2} className="h-3 w-3" aria-hidden="true" />
                    {alert}
                  </span>
                )}
              </div>

              {meta.length > 0 && (
                <p className="mt-0.5 truncate text-xs text-muted">{meta.join(" · ")}</p>
              )}

              {/* compliance line: fire class + wash temperature */}
              {(d?.fire_class || d?.max_wash_temp_c) && (
                <div className="mt-1 flex flex-wrap items-center gap-1.5">
                  {d?.fire_class && (
                    <span
                      title="Brandklasse"
                      className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-500"
                    >
                      <Flame strokeWidth={2} className="h-3 w-3" aria-hidden="true" />
                      {d.fire_class}
                    </span>
                  )}
                  {d?.max_wash_temp_c != null && (
                    <span
                      title="Maximale wastemperatuur van het materiaal"
                      className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-500 tabular-nums"
                    >
                      <ThermometerSun strokeWidth={2} className="h-3 w-3" aria-hidden="true" />
                      max {d.max_wash_temp_c}°C
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* size, area and date on the right */}
            <div className="shrink-0 text-right">
              {size && <p className="text-xs font-semibold text-slate-700 tabular-nums">{size}</p>}
              {area != null && <p className="text-[11px] text-muted tabular-nums">{nf(area)} m²</p>}
              {performed && (
                <p className="mt-0.5 text-[10px] font-bold tracking-wider text-emerald-600 uppercase">
                  {performed}
                </p>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
