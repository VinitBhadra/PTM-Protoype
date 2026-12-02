import React from "react";
import {
  CalendarClock,
  CheckCircle2,
  TrendingDown,
  AlertTriangle,
  Percent,
  Compass,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface ReconciliationSummaryChipsProps {
  plannedKm: number;
  finalKm: number;
  varianceKm: number;
  completionPct: number;
  exceptionsCount: number;
}

export function ReconciliationSummaryChips({
  plannedKm,
  finalKm,
  varianceKm,
  completionPct,
  exceptionsCount,
}: ReconciliationSummaryChipsProps) {
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      {/* 1. Planned 553.0 km */}
      <div className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 text-xs font-bold shadow-2xs">
        <CalendarClock className="h-3.5 w-3.5 text-slate-500" />
        <span className="text-slate-500 font-medium">Planned:</span>
        <span className="font-mono text-slate-900 dark:text-slate-100">{plannedKm.toFixed(1)} km</span>
      </div>

      {/* 2. Final 421.7 km */}
      <div className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-blue-200/90 dark:border-blue-800 bg-blue-50/80 dark:bg-blue-950/40 text-[#0089FF] dark:text-blue-200 text-xs font-bold">
        <Compass className="h-3.5 w-3.5 text-[#0089FF]" />
        <span className="text-blue-700/80 dark:text-blue-300 font-medium">Final:</span>
        <span className="font-mono">{finalKm.toFixed(1)} km</span>
      </div>

      {/* 3. Variance -131.3 km */}
      <div className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-rose-200/90 dark:border-rose-800 bg-rose-50/80 dark:bg-rose-950/40 text-rose-800 dark:text-rose-200 text-xs font-bold">
        <TrendingDown className="h-3.5 w-3.5 text-rose-600" />
        <span className="text-rose-700/80 dark:text-rose-300 font-medium">Variance:</span>
        <span className="font-mono">{varianceKm > 0 ? `+${varianceKm.toFixed(1)}` : varianceKm.toFixed(1)} km</span>
      </div>

      {/* 4. Completion 76.3% */}
      <div className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-emerald-200/90 dark:border-emerald-800 bg-emerald-50/80 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200 text-xs font-bold">
        <Percent className="h-3.5 w-3.5 text-emerald-600" />
        <span className="text-emerald-700/80 dark:text-emerald-300 font-medium">Completion:</span>
        <span className="font-mono">{completionPct.toFixed(1)}%</span>
      </div>

      {/* 5. Exceptions 3 */}
      <div className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-amber-200/90 dark:border-amber-800 bg-amber-50/80 dark:bg-amber-950/40 text-amber-800 dark:text-amber-200 text-xs font-bold">
        <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
        <span className="text-amber-700/80 dark:text-amber-300 font-medium">Exceptions:</span>
        <span className="font-mono">{exceptionsCount}</span>
      </div>
    </div>
  );
}
