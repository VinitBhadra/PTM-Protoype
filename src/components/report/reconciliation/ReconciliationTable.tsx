import React from "react";
import type { ReconciliationRow } from "@/data/reconciliationData";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  AlertTriangle,
  CheckCircle2,
  HelpCircle,
  Radio,
  Gauge,
  SlidersHorizontal,
  Bus,
  Info,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface ReconciliationTableProps {
  rows: ReconciliationRow[];
  varianceThreshold: number;
  onRaiseException: (row: ReconciliationRow) => void;
}

export function ReconciliationTable({
  rows,
  varianceThreshold,
  onRaiseException,
}: ReconciliationTableProps) {
  // Totals calculation
  const totalPlanned = rows.reduce((acc, r) => acc + r.plannedKm, 0);
  const totalGps = rows.reduce((acc, r) => acc + r.gpsKm, 0);
  const totalOdometer = rows.reduce((acc, r) => acc + r.odometerKm, 0);
  const totalFinal = rows.reduce((acc, r) => acc + r.finalKm, 0);
  const totalVariance = totalFinal - totalPlanned;

  return (
    <TooltipProvider delayDuration={150}>
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-white dark:bg-slate-900 shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/50 text-slate-500 font-semibold text-[11px]">
                <th className="py-2.5 px-3">Duty & Route</th>
                <th className="py-2.5 px-3">Vehicle</th>
                <th className="py-2.5 px-3 text-right">Planned km</th>
                <th className="py-2.5 px-3 text-right">GPS km</th>
                <th className="py-2.5 px-3 text-right">Odometer km</th>
                <th className="py-2.5 px-3 text-right">Final km</th>
                <th className="py-2.5 px-3">Source Used</th>
                <th className="py-2.5 px-3 text-right">Variance</th>
                <th className="py-2.5 px-3 text-center">Status</th>
                <th className="py-2.5 px-3 text-center">Row Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {rows.map((row) => {
                // Red highlight beyond configurable threshold (default 5 km)
                const isOverThreshold = Math.abs(row.variance) > varianceThreshold;
                const isException = row.status === "Exception";

                return (
                  <tr
                    key={row.id}
                    className={cn(
                      "hover:bg-slate-50/60 dark:hover:bg-slate-800/30 transition-colors",
                      isOverThreshold && "bg-rose-50/25 dark:bg-rose-950/15"
                    )}
                  >
                    {/* Duty & Route */}
                    <td className="py-2.5 px-3">
                      <div className="flex items-center gap-1.5 font-mono font-bold text-slate-900 dark:text-slate-100 text-xs">
                        <span>{row.duty}</span>
                        <span className="text-[10px] text-slate-400 font-sans font-normal">
                          ({row.serviceRef})
                        </span>
                      </div>
                      <span className="text-[10.5px] text-slate-500">
                        Route {row.route}
                      </span>
                    </td>

                    {/* Vehicle */}
                    <td className="py-2.5 px-3">
                      <div className="flex items-center gap-1.5 font-mono text-slate-800 dark:text-slate-200 font-semibold">
                        <Bus className="h-3 w-3 text-slate-400" />
                        <span>{row.bus}</span>
                      </div>
                    </td>

                    {/* Planned km */}
                    <td className="py-2.5 px-3 text-right font-mono text-slate-700 dark:text-slate-300">
                      {row.plannedKm.toFixed(1)}
                    </td>

                    {/* GPS km */}
                    <td className="py-2.5 px-3 text-right font-mono text-slate-700 dark:text-slate-300">
                      {row.gpsKm.toFixed(1)}
                    </td>

                    {/* Odometer km */}
                    <td className="py-2.5 px-3 text-right font-mono text-slate-700 dark:text-slate-300">
                      {row.odometerKm.toFixed(1)}
                    </td>

                    {/* Final km */}
                    <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900 dark:text-slate-100">
                      {row.finalKm.toFixed(1)}
                    </td>

                    {/* Source Used Badge & Tooltip */}
                    <td className="py-2.5 px-3">
                      {row.tooltip ? (
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <button
                              type="button"
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded font-mono text-[11px] font-bold border border-amber-200 dark:border-amber-900 bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 cursor-help"
                            >
                              <Gauge className="h-3 w-3 text-amber-600" />
                              <span>{row.sourceUsed}</span>
                              <Info className="h-2.5 w-2.5 text-amber-500 ml-0.5" />
                            </button>
                          </TooltipTrigger>
                          <TooltipContent side="top" className="max-w-xs font-sans text-xs bg-slate-900 text-white p-2.5 shadow-xl">
                            <p className="font-semibold">{row.tooltip}</p>
                            <span className="text-[10px] text-slate-400 block mt-1">
                              * Precedence: GPS fallback triggered when telemetry blackout &gt; 10 min.
                            </span>
                          </TooltipContent>
                        </Tooltip>
                      ) : (
                        <span
                          className={cn(
                            "inline-flex items-center gap-1 px-2 py-0.5 rounded font-mono text-[10.5px] font-semibold border",
                            row.sourceUsed === "GPS"
                              ? "bg-blue-50 text-[#0089FF] border-blue-200 dark:bg-blue-950/60 dark:border-blue-900 dark:text-blue-300"
                              : row.sourceUsed === "Odometer fallback"
                              ? "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:border-amber-900 dark:text-amber-300"
                              : "bg-slate-100 text-slate-500 border-slate-200 dark:bg-slate-800 dark:border-slate-700"
                          )}
                        >
                          {row.sourceUsed === "GPS" && <Radio className="h-3 w-3 text-[#0089FF]" />}
                          {row.sourceUsed === "Odometer fallback" && <Gauge className="h-3 w-3 text-amber-600" />}
                          <span>{row.sourceUsed}</span>
                        </span>
                      )}
                    </td>

                    {/* Variance (Red Highlight beyond configurable threshold 5 km) */}
                    <td className="py-2.5 px-3 text-right">
                      <span
                        className={cn(
                          "font-mono font-bold text-xs inline-block px-1.5 py-0.5 rounded",
                          isOverThreshold
                            ? "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300 font-extrabold ring-1 ring-rose-300 dark:ring-rose-800"
                            : "text-emerald-600 dark:text-emerald-400"
                        )}
                      >
                        {row.variance > 0 ? `+${row.variance.toFixed(1)}` : row.variance.toFixed(1)}
                      </span>
                    </td>

                    {/* Status */}
                    <td className="py-2.5 px-3 text-center">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border",
                          row.status === "OK"
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950 dark:border-emerald-800 dark:text-emerald-300"
                            : "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950 dark:border-rose-900 dark:text-rose-300"
                        )}
                      >
                        {row.status === "OK" ? (
                          <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                        ) : (
                          <AlertTriangle className="h-3 w-3 text-rose-600" />
                        )}
                        <span>{row.status}</span>
                      </span>
                    </td>

                    {/* Row Action: Raise Exception */}
                    <td className="py-2.5 px-3 text-center">
                      <button
                        type="button"
                        onClick={() => onRaiseException(row)}
                        className={cn(
                          "inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-bold transition-colors shadow-2xs",
                          isException
                            ? "bg-amber-100 hover:bg-amber-200 text-amber-900 dark:bg-amber-950/80 dark:hover:bg-amber-900 dark:text-amber-200 border border-amber-300 dark:border-amber-800"
                            : "bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700"
                        )}
                      >
                        <AlertTriangle className="h-3 w-3 text-amber-600" />
                        <span>Raise exception</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>

            {/* Total Row matching sample dataset */}
            <tfoot>
              <tr className="border-t-2 border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 font-bold text-xs">
                <td className="py-2.5 px-3 text-slate-900 dark:text-slate-100">
                  Total
                </td>
                <td className="py-2.5 px-3 text-slate-500 font-mono">
                  {rows.length} Duties
                </td>
                <td className="py-2.5 px-3 text-right font-mono text-slate-900 dark:text-slate-100">
                  {totalPlanned.toFixed(1)}
                </td>
                <td className="py-2.5 px-3 text-right font-mono text-slate-700 dark:text-slate-300">
                  {totalGps.toFixed(1)}
                </td>
                <td className="py-2.5 px-3 text-right font-mono text-slate-700 dark:text-slate-300">
                  {totalOdometer.toFixed(1)}
                </td>
                <td className="py-2.5 px-3 text-right font-mono text-slate-900 dark:text-slate-100 font-extrabold text-sm">
                  {totalFinal.toFixed(1)}
                </td>
                <td className="py-2.5 px-3 text-[11px] text-slate-500">
                  Reconciliation Closed
                </td>
                <td className="py-2.5 px-3 text-right font-mono text-rose-600 dark:text-rose-400 font-extrabold">
                  {totalVariance.toFixed(1)}
                </td>
                <td className="py-2.5 px-3 text-center">
                  <span className="font-mono text-[10.5px] px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-200 font-bold">
                    76.3% completion
                  </span>
                </td>
                <td className="py-2.5 px-3 text-center text-[10px] text-slate-400">
                  3 Exceptions
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </TooltipProvider>
  );
}
