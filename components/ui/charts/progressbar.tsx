import { ChevronDownIcon, ChevronRightIcon, Layers } from "lucide-react";
import { useState } from "react";

export function ProgressBar({ pct, critical }: { pct: number; critical: boolean }) {
  return (
    <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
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
        className="cursor-pointer bg-slate-50/80 transition-colors hover:bg-slate-100/60"
        onClick={() => setOpen((p) => !p)}
      >
        <td colSpan={4} className="px-5 py-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Layers className="h-3.5 w-3.5 text-slate-400" />
              <span className="text-xs font-bold text-slate-600">{title}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold text-slate-400">{count} vloeren</span>
              {open ? (
                <ChevronDownIcon className="h-3.5 w-3.5 text-slate-400" />
              ) : (
                <ChevronRightIcon className="h-3.5 w-3.5 text-slate-400" />
              )}
            </div>
          </div>
        </td>
      </tr>
      {open && children}
    </>
  );
}
