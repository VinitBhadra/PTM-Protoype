import React, { useState } from "react";
import {
  INITIAL_RECONCILIATION_ROWS,
  INITIAL_RECONCILIATION_CONFIG,
  RECONCILIATION_SUMMARY,
  type ReconciliationRow,
} from "@/data/reconciliationData";
import { ReconciliationSummaryChips } from "./ReconciliationSummaryChips";
import { ReconciliationTable } from "./ReconciliationTable";
import { SourcePrecedenceDrawer } from "./SourcePrecedenceDrawer";
import { RaiseExceptionModal } from "./RaiseExceptionModal";
import { ServiceVsDeadKmSplit } from "./ServiceVsDeadKmSplit";
import {
  Scale,
  Calendar,
  Building2,
  SlidersHorizontal,
  Download,
  RotateCcw,
  Sparkles,
  Info,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export function KmReconciliationReport() {
  const [rows, setRows] = useState<ReconciliationRow[]>(
    INITIAL_RECONCILIATION_ROWS
  );
  const [precedenceOrder, setPrecedenceOrder] = useState<
    Array<"GPS" | "Odometer" | "Manual">
  >(INITIAL_RECONCILIATION_CONFIG.precedenceOrder);
  const [varianceThreshold, setVarianceThreshold] = useState<number>(
    INITIAL_RECONCILIATION_CONFIG.varianceThresholdKm
  );
  const [gpsGapThreshold, setGpsGapThreshold] = useState<number>(
    INITIAL_RECONCILIATION_CONFIG.gpsGapThresholdMinutes
  );

  // Modals & Drawers
  const [isPrecedenceOpen, setIsPrecedenceOpen] = useState(false);
  const [selectedExceptionRow, setSelectedExceptionRow] =
    useState<ReconciliationRow | null>(null);

  // Dynamic summary stats
  const plannedTotal = rows.reduce((acc, r) => acc + r.plannedKm, 0);
  const finalTotal = rows.reduce((acc, r) => acc + r.finalKm, 0);
  const varianceTotal = finalTotal - plannedTotal;
  const completionPct = plannedTotal > 0 ? (finalTotal / plannedTotal) * 100 : 0;
  const exceptionsCount = rows.filter((r) => r.status === "Exception").length;
  const serviceKmTotal = rows.reduce((acc, r) => acc + r.serviceKm, 0);
  const deadKmTotal = rows.reduce((acc, r) => acc + r.deadKm, 0);

  // Apply new precedence rules
  const handleApplyPrecedence = (
    newOrder: Array<"GPS" | "Odometer" | "Manual">,
    newVarianceThreshold: number,
    newGpsGapThreshold: number
  ) => {
    setPrecedenceOrder(newOrder);
    setVarianceThreshold(newVarianceThreshold);
    setGpsGapThreshold(newGpsGapThreshold);
  };

  // Submit exception
  const handleSubmitException = (
    dutyId: string,
    reasonCode: string,
    notes: string,
    payable: boolean
  ) => {
    setRows((prev) =>
      prev.map((r) =>
        r.duty === dutyId
          ? {
              ...r,
              exceptionReason: `${reasonCode}: ${notes}`,
            }
          : r
      )
    );
  };

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden bg-[#F0F0F0] dark:bg-slate-950 p-[10px] font-sans select-none">
      <div className="relative flex h-full min-h-0 flex-1 flex-col overflow-y-auto bg-white dark:bg-slate-900 rounded-xl border border-[#DFE3EB]/80 dark:border-slate-800 shadow-2xs p-4 sm:p-5 space-y-4">
      {/* 1. Header Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950 text-[#0089FF] border border-blue-200/80 dark:border-blue-900 shadow-2xs">
            <Scale className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
                Reconciliation (Planned vs Actual km)
              </h1>
              <span className="text-[10.5px] font-bold px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-950 text-[#0089FF] border border-blue-200 dark:border-blue-900">
                UC-04 Audit
              </span>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-500 font-medium mt-0.5">
              <span className="flex items-center gap-1 font-semibold text-slate-700 dark:text-slate-300">
                <Calendar className="h-3 w-3 text-slate-400" />
                21 October 2026
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <Building2 className="h-3 w-3 text-slate-400" />
                Patna BSRTC Depot
              </span>
            </div>
          </div>
        </div>

        {/* Global Toolbar Actions */}
        <div className="flex items-center gap-2">
          {/* Source Precedence Drawer Trigger */}
          <button
            type="button"
            onClick={() => setIsPrecedenceOpen(true)}
            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 text-xs font-semibold transition-colors shadow-2xs"
          >
            <SlidersHorizontal className="h-3.5 w-3.5 text-slate-500" />
            <span>Source Precedence</span>
          </button>

          <button
            type="button"
            onClick={() => toast.success("Exported reconciliation worksheet to CSV")}
            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 text-xs font-semibold transition-colors shadow-2xs"
          >
            <Download className="h-3.5 w-3.5 text-slate-500" />
            <span>Export</span>
          </button>
        </div>
      </div>

      {/* 2. Top Summary KPI Chips & UC-04 Callout */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs">
        <ReconciliationSummaryChips
          plannedKm={plannedTotal}
          finalKm={finalTotal}
          varianceKm={varianceTotal}
          completionPct={completionPct}
          exceptionsCount={exceptionsCount}
        />

        <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400 self-start lg:self-auto font-medium">
          <Sparkles className="h-3.5 w-3.5 text-[#0089FF]" />
          <span>Variance reproducible from sources (UC-04)</span>
          <span className="text-[10px] text-slate-400 font-mono px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800">
            Threshold: ±{varianceThreshold} km
          </span>
        </div>
      </div>

      {/* 3. Main Reconciliation Worksheet Table */}
      <ReconciliationTable
        rows={rows}
        varianceThreshold={varianceThreshold}
        onRaiseException={(row) => setSelectedExceptionRow(row)}
      />

      {/* 4. Bottom Section: Split of service km versus dead km */}
      <ServiceVsDeadKmSplit
        rows={rows}
        serviceKmTotal={serviceKmTotal}
        deadKmTotal={deadKmTotal}
      />
      </div>

      {/* 5. Source Precedence Drawer */}
      <SourcePrecedenceDrawer
        isOpen={isPrecedenceOpen}
        onClose={() => setIsPrecedenceOpen(false)}
        currentOrder={precedenceOrder}
        varianceThreshold={varianceThreshold}
        gpsGapThreshold={gpsGapThreshold}
        onApply={handleApplyPrecedence}
      />

      {/* 6. Raise Exception Modal */}
      <RaiseExceptionModal
        row={selectedExceptionRow}
        isOpen={Boolean(selectedExceptionRow)}
        onClose={() => setSelectedExceptionRow(null)}
        onSubmitException={handleSubmitException}
      />
    </div>
  );
}
