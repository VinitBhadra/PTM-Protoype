import React, { useState } from "react";
import {
  UNMATCHED_UPLOAD_ROWS,
  REJECTED_UPLOAD_ROWS,
  BUSES_CROSS_REFERENCE,
  type UnmatchedUploadRow,
} from "@/data/masterData";
import {
  UploadCloud,
  FileSpreadsheet,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  CreditCard,
  Bus,
  ArrowRight,
  Download,
  Filter,
  Check,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export function DataUploadTab() {
  const [unmatchedRows, setUnmatchedRows] = useState<UnmatchedUploadRow[]>(
    UNMATCHED_UPLOAD_ROWS
  );
  const [activeSubTab, setActiveSubTab] = useState<"unmatched" | "rejected">(
    "unmatched"
  );
  const [selectedMappings, setSelectedMappings] = useState<Record<string, string>>({});
  const [isUploading, setIsUploading] = useState(false);

  // Stats calculation
  const totalRows = 412;
  const mappedCount = unmatchedRows.filter((r) => r.status === "Mapped").length;
  const initialMatched = 398;
  const currentMatched = initialMatched + mappedCount;
  const remainingUnmatched = unmatchedRows.length - mappedCount;
  const rejectedCount = 5;

  const handleSelectBusForMapping = (sessionId: string, busReg: string) => {
    setSelectedMappings((prev) => ({
      ...prev,
      [sessionId]: busReg,
    }));
  };

  const handleMapSingle = (sessionId: string) => {
    const busReg = selectedMappings[sessionId];
    if (!busReg) {
      toast.error("Please select a bus registration to map this IC card.");
      return;
    }

    const row = unmatchedRows.find((r) => r.sessionId === sessionId);
    setUnmatchedRows((prev) =>
      prev.map((r) =>
        r.sessionId === sessionId
          ? { ...r, status: "Mapped" as const, mappedBusRegistration: busReg }
          : r
      )
    );

    toast.success(`IC Card mapped successfully`, {
      description: `Mapped IC card ${row?.unknownIcCard} to bus ${busReg} (Session ${sessionId}).`,
    });
  };

  const handleSimulateReupload = () => {
    setIsUploading(true);
    setTimeout(() => {
      setIsUploading(false);
      toast.success("Processed charger_sessions_oct.csv", {
        description: "412 rows validated: 398 matched, 9 unmatched, 5 rejected.",
      });
    }, 600);
  };

  return (
    <div className="space-y-4">
      {/* 1. File Upload Dropzone / Banner */}
      <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950 text-[#0089FF] border border-blue-200 dark:border-blue-900">
              <UploadCloud className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-900 dark:text-slate-100 text-sm">
                  charger_sessions_oct.csv
                </span>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 font-bold">
                  Import Validated
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Depot OCPP charging session extract • 412 total records parsed
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleSimulateReupload}
              disabled={isUploading}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-semibold transition-colors shadow-2xs"
            >
              <UploadCloud className="h-3.5 w-3.5 text-slate-500" />
              <span>{isUploading ? "Uploading..." : "Re-Upload CSV"}</span>
            </button>
            <button
              type="button"
              onClick={() => toast.info("Downloading template charger_sessions_template.csv")}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0089FF] hover:bg-[#0070D2] text-white text-xs font-bold transition-colors shadow-2xs"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download Template</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. Validation Result Headline (Required by prompt) */}
      <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Validation & Ingestion Summary
          </span>
          <span className="text-xs font-mono font-bold text-slate-700 dark:text-slate-300">
            File: charger_sessions_oct.csv
          </span>
        </div>

        {/* The Exact Text from prompt */}
        <div className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-slate-100 font-mono tracking-tight">
          412 rows: {currentMatched} matched, {remainingUnmatched} unmatched (unknown IC card), {rejectedCount} rejected (end time before start)
        </div>

        {/* 4 Summary Metric Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
          {/* Total Rows */}
          <div className="p-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <span className="block text-[10.5px] font-bold uppercase tracking-wider text-slate-400">
              Total Ingested
            </span>
            <span className="text-lg font-black font-mono text-slate-900 dark:text-slate-100">
              {totalRows}
            </span>
            <span className="block text-[10px] text-slate-500">100% of rows read</span>
          </div>

          {/* Matched */}
          <div className="p-3 rounded-lg bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60">
            <div className="flex items-center justify-between">
              <span className="block text-[10.5px] font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                Matched to Bus
              </span>
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
            </div>
            <span className="text-lg font-black font-mono text-emerald-700 dark:text-emerald-300">
              {currentMatched}
            </span>
            <span className="block text-[10px] text-emerald-600">
              {((currentMatched / totalRows) * 100).toFixed(1)}% reconciled
            </span>
          </div>

          {/* Unmatched */}
          <div className="p-3 rounded-lg bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60">
            <div className="flex items-center justify-between">
              <span className="block text-[10.5px] font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                Unmatched IC Card
              </span>
              <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
            </div>
            <span className="text-lg font-black font-mono text-amber-700 dark:text-amber-300">
              {remainingUnmatched}
            </span>
            <span className="block text-[10px] text-amber-600">Requires bus mapping</span>
          </div>

          {/* Rejected */}
          <div className="p-3 rounded-lg bg-rose-50/70 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800/60">
            <div className="flex items-center justify-between">
              <span className="block text-[10.5px] font-bold uppercase tracking-wider text-rose-800 dark:text-rose-300">
                Rejected Records
              </span>
              <XCircle className="h-3.5 w-3.5 text-rose-600" />
            </div>
            <span className="text-lg font-black font-mono text-rose-700 dark:text-rose-300">
              {rejectedCount}
            </span>
            <span className="block text-[10px] text-rose-600">end time before start</span>
          </div>
        </div>
      </div>

      {/* 3. Sub-Tab Switcher: Unmatched Queue vs Rejected Records */}
      <div className="flex items-center justify-between pt-1">
        <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-0.5 rounded-lg text-xs">
          <button
            type="button"
            onClick={() => setActiveSubTab("unmatched")}
            className={cn(
              "px-3 py-1.5 rounded-md text-xs font-bold transition-colors flex items-center gap-1.5",
              activeSubTab === "unmatched"
                ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow-2xs"
                : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
            )}
          >
            <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />
            <span>Unmatched IC Card Queue ({remainingUnmatched})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveSubTab("rejected")}
            className={cn(
              "px-3 py-1.5 rounded-md text-xs font-bold transition-colors flex items-center gap-1.5",
              activeSubTab === "rejected"
                ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow-2xs"
                : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
            )}
          >
            <XCircle className="h-3.5 w-3.5 text-rose-500" />
            <span>Rejected Records ({rejectedCount})</span>
          </button>
        </div>

        <span className="text-[11px] text-slate-400">
          {activeSubTab === "unmatched"
            ? "Map unknown IC cards to fleet buses to reconcile charging kWh"
            : "Records failed due to start/end timestamp chronological errors"}
        </span>
      </div>

      {/* 4. Sub-Tab 1: Unmatched Queue with Bus Mapping Controls */}
      {activeSubTab === "unmatched" && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-white dark:bg-slate-900 shadow-2xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/50 text-slate-500 font-semibold text-[11px]">
                  <th className="py-2.5 px-3">Session ID</th>
                  <th className="py-2.5 px-3">Session Timestamp</th>
                  <th className="py-2.5 px-3">Charger & Gun</th>
                  <th className="py-2.5 px-3">Unknown IC Card</th>
                  <th className="py-2.5 px-3 text-right">Energy (kWh)</th>
                  <th className="py-2.5 px-3 text-right">Duration</th>
                  <th className="py-2.5 px-3">Map to Bus Registration</th>
                  <th className="py-2.5 px-3 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {unmatchedRows.map((row) => {
                  const isMapped = row.status === "Mapped";

                  return (
                    <tr
                      key={row.sessionId}
                      className={cn(
                        "hover:bg-slate-50/60 dark:hover:bg-slate-800/30 transition-colors",
                        isMapped && "bg-emerald-50/40 dark:bg-emerald-950/20"
                      )}
                    >
                      {/* Session ID */}
                      <td className="py-2.5 px-3 font-mono font-bold text-slate-900 dark:text-slate-100">
                        {row.sessionId}
                      </td>

                      {/* Timestamp */}
                      <td className="py-2.5 px-3 font-mono text-[11px] text-slate-600 dark:text-slate-400">
                        {row.dateTime}
                      </td>

                      {/* Charger & Gun */}
                      <td className="py-2.5 px-3">
                        <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                          {row.chargerId}
                        </span>
                        <span className="ml-1 text-[10px] text-slate-400 font-mono">
                          ({row.gun})
                        </span>
                      </td>

                      {/* Unknown IC Card */}
                      <td className="py-2.5 px-3">
                        <div className="inline-flex items-center gap-1 font-mono font-bold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/60 px-2 py-0.5 rounded border border-amber-200 dark:border-amber-800">
                          <CreditCard className="h-3 w-3" />
                          <span>{row.unknownIcCard}</span>
                        </div>
                      </td>

                      {/* Energy */}
                      <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900 dark:text-slate-100">
                        {row.energyKwh.toFixed(1)}
                      </td>

                      {/* Duration */}
                      <td className="py-2.5 px-3 text-right font-mono text-slate-600 dark:text-slate-400">
                        {row.durationMinutes} min
                      </td>

                      {/* Mapping Selector */}
                      <td className="py-2.5 px-3">
                        {isMapped ? (
                          <div className="inline-flex items-center gap-1 font-mono font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-100/70 dark:bg-emerald-950 px-2 py-0.5 rounded">
                            <Bus className="h-3 w-3" />
                            <span>{row.mappedBusRegistration}</span>
                          </div>
                        ) : (
                          <select
                            value={selectedMappings[row.sessionId] || ""}
                            onChange={(e) =>
                              handleSelectBusForMapping(row.sessionId, e.target.value)
                            }
                            className="h-7 px-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium text-slate-800 dark:text-slate-200 focus:outline-hidden focus:ring-1 focus:ring-[#0089FF]"
                          >
                            <option value="">Select bus to map...</option>
                            {BUSES_CROSS_REFERENCE.map((b) => (
                              <option key={b.registration} value={b.registration}>
                                {b.registration} (Duty {b.currentDuty})
                              </option>
                            ))}
                          </select>
                        )}
                      </td>

                      {/* Action Button */}
                      <td className="py-2.5 px-3 text-center">
                        {isMapped ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600">
                            <Check className="h-3.5 w-3.5" /> Mapped
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleMapSingle(row.sessionId)}
                            disabled={!selectedMappings[row.sessionId]}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#0089FF] hover:bg-[#0070D2] disabled:opacity-40 disabled:cursor-not-allowed text-white text-[11px] font-bold transition-colors shadow-2xs"
                          >
                            <span>Map to Bus</span>
                            <ArrowRight className="h-3 w-3" />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 5. Sub-Tab 2: Rejected Records Table (5 rows with 'end time before start') */}
      {activeSubTab === "rejected" && (
        <div className="rounded-xl border border-rose-200 dark:border-rose-900/60 overflow-hidden bg-white dark:bg-slate-900 shadow-2xs">
          <div className="p-3 bg-rose-50/60 dark:bg-rose-950/30 border-b border-rose-200 dark:border-rose-900/50 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <XCircle className="h-4 w-4 text-rose-600" />
              <span className="font-bold text-rose-950 dark:text-rose-200 text-xs">
                Rejected Records: 5 rows failed validation rule (end time before start)
              </span>
            </div>
            <span className="text-[10px] text-rose-700 dark:text-rose-300 font-mono">
              Integrity Rule: Session End &gt; Session Start
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-slate-500 font-semibold text-[11px]">
                  <th className="py-2 px-3 text-center">Row #</th>
                  <th className="py-2 px-3">Session ID</th>
                  <th className="py-2 px-3">Start Timestamp</th>
                  <th className="py-2 px-3">End Timestamp</th>
                  <th className="py-2 px-3 text-rose-600 font-bold">Rejection Reason</th>
                  <th className="py-2 px-3">Raw CSV Data Preview</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 font-mono text-[11px]">
                {REJECTED_UPLOAD_ROWS.map((rej) => (
                  <tr key={rej.rowNumber} className="hover:bg-rose-50/20 dark:hover:bg-rose-950/20">
                    <td className="py-2 px-3 text-center text-slate-400">{rej.rowNumber}</td>
                    <td className="py-2 px-3 font-bold text-slate-900 dark:text-slate-100">{rej.sessionId}</td>
                    <td className="py-2 px-3 text-slate-700 dark:text-slate-300">{rej.startTime}</td>
                    <td className="py-2 px-3 text-rose-600 font-bold">{rej.endTime}</td>
                    <td className="py-2 px-3 text-rose-600 font-bold font-sans">
                      {rej.rejectionReason}
                    </td>
                    <td className="py-2 px-3 text-slate-500 text-[10px] truncate max-w-xs">
                      {rej.rawLine}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
