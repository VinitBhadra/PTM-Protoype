import React, { useState } from "react";
import { DUTIES_MASTER, type DutyMaster } from "@/data/masterData";
import { CalendarClock, Search, Clock, Zap } from "lucide-react";
import { cn } from "@/lib/utils";

export function DutiesTab() {
  const [duties] = useState<DutyMaster[]>(DUTIES_MASTER);
  const [searchQuery, setSearchQuery] = useState("");

  const filtered = duties.filter(
    (d) =>
      d.dutyNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.serviceRef.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.route.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (d.assignedBus && d.assignedBus.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="space-y-4">
      {/* Search and Summary */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2 max-w-sm flex-1">
          <div className="relative w-full">
            <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search duty number, service ref, route, bus..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-8.5 pl-8 pr-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-[#0089FF]/30"
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-500 font-semibold">
            {duties.length} Scheduled Operating Duties
          </span>
        </div>
      </div>

      {/* Duties Master Table */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-white dark:bg-slate-900 shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/50 text-slate-500 font-semibold text-[11px]">
                <th className="py-2.5 px-3">Duty & Service Ref</th>
                <th className="py-2.5 px-3">Route</th>
                <th className="py-2.5 px-3">Shift & Hours</th>
                <th className="py-2.5 px-3 text-right">Planned Distance</th>
                <th className="py-2.5 px-3 text-center">Min Required SOC</th>
                <th className="py-2.5 px-3">Assigned Vehicle</th>
                <th className="py-2.5 px-3 text-center">Criticality</th>
                <th className="py-2.5 px-3 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {filtered.map((d) => (
                <tr
                  key={d.dutyNumber}
                  className="hover:bg-slate-50/60 dark:hover:bg-slate-800/30 transition-colors"
                >
                  {/* Duty & Service Ref */}
                  <td className="py-2.5 px-3">
                    <div className="flex items-center gap-1.5">
                      <CalendarClock className="h-3.5 w-3.5 text-[#0089FF]" />
                      <span className="font-mono font-bold text-slate-900 dark:text-slate-100 text-xs">
                        Duty {d.dutyNumber}
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-400 font-mono">
                      Ref: {d.serviceRef}
                    </span>
                  </td>

                  {/* Route */}
                  <td className="py-2.5 px-3 font-semibold text-slate-800 dark:text-slate-200">
                    Route {d.route}
                  </td>

                  {/* Shift & Hours */}
                  <td className="py-2.5 px-3">
                    <div className="font-medium text-slate-700 dark:text-slate-300">
                      {d.shift}
                    </div>
                    <span className="text-[10px] text-slate-400 font-mono">
                      {d.scheduledStart} – {d.scheduledEnd}
                    </span>
                  </td>

                  {/* Planned Distance */}
                  <td className="py-2.5 px-3 text-right">
                    <span className="font-mono font-bold text-slate-900 dark:text-slate-100 text-xs">
                      {d.plannedKm} km
                    </span>
                    <span className="block text-[10px] text-slate-400">
                      +{d.deadKmAllowance} km dead-run
                    </span>
                  </td>

                  {/* Min Required SOC */}
                  <td className="py-2.5 px-3 text-center">
                    <span className="inline-flex items-center gap-1 font-mono font-bold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60 px-2 py-0.5 rounded border border-amber-200 dark:border-amber-900">
                      <Zap className="h-3 w-3" />
                      {d.minSocRequired}%
                    </span>
                  </td>

                  {/* Assigned Vehicle */}
                  <td className="py-2.5 px-3 font-mono font-bold text-[#0089FF]">
                    {d.assignedBus || "Unassigned"}
                  </td>

                  {/* Criticality */}
                  <td className="py-2.5 px-3 text-center">
                    <span className={cn(
                      "inline-block px-2 py-0.5 rounded text-[10px] font-bold",
                      d.criticality === "High"
                        ? "bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300"
                        : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
                    )}>
                      {d.criticality}
                    </span>
                  </td>

                  {/* Status */}
                  <td className="py-2.5 px-3 text-center">
                    <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                      {d.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
