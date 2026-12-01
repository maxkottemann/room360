"use client";

import { useCurtainItemsByRoomId } from "@/modules/curtains/hooks/curtainItemhooks";
import { Blinds, Flame, TriangleAlert } from "lucide-react";

/* Unit of the stored measurements, shown after the size */
const UNIT = "m";

/* item_status values that need attention; "good" shows nothing */
const CONDITION_ALERT: Record<string, string> = {
  damaged: "Schade",
  worn: "Versleten",
  replace: "Vervangen",
};

/* PostgREST returns a to-one relation as an object (or an array on older setups) */
function one<T>(value: T | T[] | null | undefined): T | undefined {
  return Array.isArray(value) ? value[0] : (value ?? undefined);
}

function formatSize(h?: number | null, w?: number | null) {
  if (h == null || w == null) return null;
  const f = (n: number) => n.toLocaleString("nl-NL", { maximumFractionDigits: 2 });
  return `${f(h)} × ${f(w)} ${UNIT}`;
}

function formatDay(value?: string | null) {
  if (!value) return null;
  return new Intl.DateTimeFormat("nl-NL", { day: "numeric", month: "short", year: "numeric" })
    .format(new Date(value))
    .replace(".", "");
}

export default function LocationCurtainItemList({ roomId }: { roomId: string }) {
  const { data: items, isPending, error } = useCurtainItemsByRoomId(roomId);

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
        const d = one(item.curtain_details);
        const type = one(d?.curtain_types);
        const material = one(d?.curtain_materials);

        const size = formatSize(d?.height, d?.lower_width);
        const meta = [type?.name, size, material?.name, d?.color].filter(Boolean);
        const lastClean = formatDay(item.last_maintenance);
        const alert = CONDITION_ALERT[item.status];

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
                <p className="truncate text-sm font-medium text-slate-800">{item.name}</p>
                {item.qr_code_id && (
                  <span className="hidden shrink-0 text-[10px] font-semibold text-slate-400 tabular-nums sm:inline">
                    {item.qr_code_id}
                  </span>
                )}
              </div>
              {meta.length > 0 && (
                <p className="truncate text-xs text-muted tabular-nums">{meta.join(" · ")}</p>
              )}
            </div>

            {material?.fire_class && (
              <span
                title="Brandklasse"
                className="hidden shrink-0 items-center gap-1 rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-500 sm:inline-flex"
              >
                <Flame strokeWidth={2} className="h-3 w-3" aria-hidden="true" />
                {material.fire_class}
              </span>
            )}

            {alert ? (
              <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-amber-50 px-1.5 py-0.5 text-[10px] font-bold text-amber-600">
                <TriangleAlert strokeWidth={2} className="h-3 w-3" aria-hidden="true" />
                {alert}
              </span>
            ) : (
              <span
                title="Laatst gereinigd"
                className={`shrink-0 text-[10px] font-semibold tabular-nums ${
                  lastClean ? "text-slate-400" : "text-slate-300"
                }`}
              >
                {lastClean ?? "Nog niet gereinigd"}
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );
}
