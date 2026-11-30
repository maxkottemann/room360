"use client";

import Card from "@/components/ui/cards/card";
import { useProjectVehicles } from "@/hooks/projectHooks";
import type { ProjectVehicle } from "@/services/projectServices/projectService";
import { Truck } from "lucide-react";
import { useMemo } from "react";
import VehicleCard from "./vehicleCard";

export default function ProjectVehicleCard({ projectId }: { projectId: string }) {
  const { data: rows = [], isPending, error } = useProjectVehicles(projectId);

  // group the day rows per vehicle
  const groups = useMemo(() => {
    const map = new Map<string, ProjectVehicle[]>();
    for (const row of rows) {
      const key = row.vehicle_id ?? row.vehicle_name;
      map.set(key, [...(map.get(key) ?? []), row]);
    }
    return [...map.entries()];
  }, [rows]);

  const vehicleCount = groups.length;
  const totalDays = rows.length;

  const subtitle = isPending
    ? "Laden…"
    : `${vehicleCount} ${vehicleCount === 1 ? "voertuig" : "voertuigen"} · ${totalDays} ${
        totalDays === 1 ? "inzetdag" : "inzetdagen"
      }`;

  return (
    <Card icon={Truck} title="Voertuigen" subtitle={subtitle}>
      {isPending ? (
        <div className="flex flex-col gap-1.5">
          {[0, 1].map((i) => (
            <div key={i} className="h-16 animate-pulse rounded-xl bg-slate-100" />
          ))}
        </div>
      ) : error ? (
        <p
          role="alert"
          className="rounded-xl bg-red-50 px-3 py-2.5 text-xs font-medium text-red-500"
        >
          Voertuigen konden niet worden geladen.
        </p>
      ) : vehicleCount === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 px-6 py-8 text-center">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100">
            <Truck strokeWidth={1.75} className="h-4 w-4 text-slate-400" aria-hidden="true" />
          </span>
          <p className="mt-3 text-sm font-semibold text-slate-800">Geen voertuigen ingepland</p>
          <p className="mt-0.5 text-xs text-muted">
            Voor dit project zijn nog geen voertuigen gekoppeld.
          </p>
        </div>
      ) : (
        <ul className="flex flex-col gap-1.5">
          {groups.map(([key, vehicleRows]) => (
            <VehicleCard key={key} rows={vehicleRows} />
          ))}
        </ul>
      )}
    </Card>
  );
}
