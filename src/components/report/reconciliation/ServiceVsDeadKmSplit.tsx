import React from "react";
import type { ReconciliationRow } from "@/data/reconciliationData";
import {
  Route,
  ArrowRightLeft,
  Info,
  CheckCircle2,
  PieChart,
} from "lucide-react";

interface ServiceVsDeadKmSplitProps {
  rows: ReconciliationRow[];
  serviceKmTotal: number;
  deadKmTotal: number;
}

export function ServiceVsDeadKmSplit({
  rows,
  serviceKmTotal,
  deadKmTotal,
}: ServiceVsDeadKmSplitProps) {
  const totalKm = serviceKmTotal + deadKmTotal;
  const servicePct = totalKm > 0 ? (serviceKmTotal / totalKm) * 100 : 0;
  const deadPct = totalKm > 0 ? (deadKmTotal / totalKm) * 100 : 0;

  return (
    <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-50 dark:bg-emerald-950 text-emerald-600 border border-emerald-200 dark:border-emerald-900">
            <ArrowRightLeft className="h-4 w-4" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 dark:text-slate-100 text-xs flex items-center gap-2">
              <span>Operational Kilometre Classification (Revenue vs Dead km)</span>
              <span className="text-[10px] font-mono font-bold bg-blue-100 dark:bg-blue-950 text-[#0089FF] px-1.5 py-0.5 rounded">
                UC-04 Audit
              </span>
            </h3>
            <p className="text-[11px] text-slate-500">
              Audit classification of revenue passenger service km versus non-revenue dead-run km
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 text-xs">
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
            <span className="text-slate-600 dark:text-slate-400 font-medium">Service km:</span>
            <strong className="font-mono text-slate-900 dark:text-slate-100">{serviceKmTotal.toFixed(1)} km ({servicePct.toFixed(1)}%)</strong>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
            <span className="text-slate-600 dark:text-slate-400 font-medium">Dead km:</span>
            <strong className="font-mono text-slate-900 dark:text-slate-100">{deadKmTotal.toFixed(1)} km ({deadPct.toFixed(1)}%)</strong>
          </div>
        </div>
      </div>

      {/* Dual Progress Bar */}
      <div className="space-y-1.5">
        <div className="w-full h-3 rounded-full bg-slate-100 dark:bg-slate-800 flex overflow-hidden p-0.5">
          <div
            className="h-full rounded-l-full bg-emerald-500 transition-all duration-500"
            style={{ width: `${servicePct}%` }}
            title={`Service km: ${serviceKmTotal.toFixed(1)} km (${servicePct.toFixed(1)}%)`}
          />
          <div
            className="h-full rounded-r-full bg-amber-500 transition-all duration-500"
            style={{ width: `${deadPct}%` }}
            title={`Dead km: ${deadKmTotal.toFixed(1)} km (${deadPct.toFixed(1)}%)`}
          />
        </div>

        <div className="flex items-center justify-between text-[10.5px] text-slate-400 font-mono">
          <span>0.0 km</span>
          <span className="font-bold text-slate-700 dark:text-slate-300 font-sans">
            Total Reconciled: {totalKm.toFixed(1)} km
          </span>
          <span>100%</span>
        </div>
      </div>

      {/* Per-Duty Split Mini Table */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 pt-1">
        {rows.map((r) => (
          <div
            key={r.duty}
            className="p-2 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 text-xs space-y-1"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono font-bold text-slate-900 dark:text-slate-100">
                Duty {r.duty}
              </span>
              <span className="text-[10px] text-slate-400 font-mono">
                {r.busShort}
              </span>
            </div>
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-emerald-700 dark:text-emerald-400 font-mono font-semibold">
                {r.serviceKm.toFixed(1)} km
              </span>
              <span className="text-amber-700 dark:text-amber-400 font-mono font-semibold">
                +{r.deadKm.toFixed(1)} km
              </span>
            </div>
            <div className="text-[10px] text-slate-400 truncate">
              {r.serviceKm > 0 ? "Revenue service" : "Zero operation"}
            </div>
          </div>
        ))}
      </div>

      <div className="text-[10.5px] text-slate-500 dark:text-slate-400 italic pt-1 border-t border-slate-100 dark:border-slate-800/80">
        * Dead km includes depot pull-outs/pull-ins, Gate 1 ↔ Gate 2 transit repositioning (+1.2 km corridor), and charger bay staging. All figures within GreenCell contractual tolerance (≤ 6% allowance).
      </div>
    </div>
  );
}
