import { Square3Stack3DIcon } from "@heroicons/react/20/solid";
import { ChevronDownIcon, ChevronRightIcon } from "lucide-react";
import { useState } from "react";

export function ProgressBar({
  pct,
  critical,
}: {
  pct: number;
  critical: boolean;
}) {
  return (
    <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
      <div
        className={`h-full rounded-full transition-all duration-500 ${critical ? "bg-red-400" : pct >= 100 ? "bg-emerald-400" : "bg-primary"}`}
        style={{ width: `${Math.min(pct, 100)}%` }}
      />
    </div>
  );
}

function CollapsibleTableGroup({
  title,
  count,
  children,
}: {
  title: string;
  count: number;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <tr
        className="bg-slate-50/80 cursor-pointer hover:bg-slate-100/60 transition-colors"
        onClick={() => setOpen((p) => !p)}
      >
        <td colSpan={4} className="px-5 py-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Square3Stack3DIcon className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-xs font-bold text-slate-600">{title}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold text-slate-400">
                {count} vloeren
              </span>
              {open ? (
                <ChevronDownIcon className="w-3.5 h-3.5 text-slate-400" />
              ) : (
                <ChevronRightIcon className="w-3.5 h-3.5 text-slate-400" />
              )}
            </div>
          </div>
        </td>
      </tr>
      {open && children}
    </>
  );
}
