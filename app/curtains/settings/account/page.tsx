"use client";

import Card from "@/components/ui/cards/card";
import { useProfile } from "@/context/ProfileContext";
import { Lock, Mail, User, UserCircle } from "lucide-react";
import type { LucideIcon } from "lucide-react";

const ROLE_LABELS: Record<string, string> = {
  super_admin: "Super admin",
  company_admin: "Beheerder",
  company_employee: "Medewerker",
  client_admin: "Klantbeheerder",
};

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export default function SettingsAccountPage() {
  const { profile } = useProfile();
  const role = ROLE_LABELS[profile.role] ?? profile.role;

  return (
    <Card icon={UserCircle} title="Mijn account" subtitle="De gegevens waarmee u bent ingelogd">
      {/* who */}
      <div className="flex items-center gap-4">
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary/10 text-lg font-bold text-primary">
          {initials(profile.name ?? "")}
        </span>
        <div className="min-w-0">
          <p className="truncate text-base font-bold text-slate-800">{profile.name}</p>
          <span className="mt-1 inline-block rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold tracking-wider text-slate-500 uppercase">
            {role}
          </span>
        </div>
      </div>

      {/* locked fields */}
      <dl className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <LockedField icon={User} label="Naam" value={profile.name} />
        <LockedField icon={Mail} label="E-mailadres" value={profile.email} />
      </dl>

      <p className="flex items-center gap-1.5 text-xs text-muted">
        <Lock strokeWidth={2} className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        Deze gegevens kunnen alleen door een beheerder worden gewijzigd.
      </p>
    </Card>
  );
}

function LockedField({
  icon: Icon,
  label,
  value,
}: {
  icon: LucideIcon;
  label: string;
  value?: string | null;
}) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5">
      <Icon strokeWidth={1.75} className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
      <div className="min-w-0 flex-1">
        <dt className="text-[10px] font-bold tracking-widest text-slate-400 uppercase">{label}</dt>
        <dd className="truncate text-sm font-medium text-slate-700 select-all">{value || "—"}</dd>
      </div>
      <Lock
        strokeWidth={2}
        className="h-3.5 w-3.5 shrink-0 text-slate-300"
        aria-label="Vergrendeld"
      />
    </div>
  );
}
