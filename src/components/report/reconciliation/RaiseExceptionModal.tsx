import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertTriangle,
  FileSpreadsheet,
  Check,
  Paperclip,
  Radio,
  FileCheck2,
} from "lucide-react";
import { toast } from "sonner";
import type { ReconciliationRow } from "@/data/reconciliationData";

interface RaiseExceptionModalProps {
  row: ReconciliationRow | null;
  isOpen: boolean;
  onClose: () => void;
  onSubmitException: (
    dutyId: string,
    reasonCode: string,
    notes: string,
    payable: boolean
  ) => void;
}

export function RaiseExceptionModal({
  row,
  isOpen,
  onClose,
  onSubmitException,
}: RaiseExceptionModalProps) {
  const [reasonCode, setReasonCode] = useState<string>("RC-08");
  const [notes, setNotes] = useState<string>("");
  const [payable, setPayable] = useState<boolean>(true);

  useEffect(() => {
    if (row) {
      if (row.duty === "113A") {
        setReasonCode("RC-08");
        setNotes("GPS telemetry gap 18 min on Bailey Road; odometer fallback 80.0 km applied per precedence rule.");
        setPayable(true);
      } else if (row.duty === "115A") {
        setReasonCode("RC-02");
        setNotes("Vehicle hold: door sensor fault logged; trip terminated early at Gandhi Maidan.");
        setPayable(false);
      } else if (row.duty === "116A") {
        setReasonCode("RC-01");
        setNotes("Inspection not cleared (deep cleaning pending); duty unserved.");
        setPayable(false);
      } else {
        setReasonCode("RC-09");
        setNotes(`Operational shortfall of ${Math.abs(row.variance).toFixed(1)} km.`);
        setPayable(true);
      }
    }
  }, [row]);

  if (!row) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmitException(row.duty, reasonCode, notes, payable);
    toast.success(`Exception logged for Duty ${row.duty}`, {
      description: `Reason: ${reasonCode} • Shortfall: ${Math.abs(row.variance).toFixed(1)} km • Forwarded to Operations Manager`,
    });
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md font-sans text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl rounded-2xl p-5">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-50 dark:bg-amber-950 text-amber-600 border border-amber-200 dark:border-amber-900">
              <AlertTriangle className="h-4 w-4" />
            </div>
            <div>
              <DialogTitle className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Raise Reconciliation Exception
              </DialogTitle>
              <DialogDescription className="text-xs text-slate-500">
                Pre-filled from reconciliation audit for 21 Oct 2026 (UC-04)
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          {/* Pre-filled Row Metrics Summary */}
          <div className="grid grid-cols-3 gap-2 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-center">
            <div>
              <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Duty / Bus
              </span>
              <span className="font-mono font-bold text-slate-900 dark:text-slate-100 text-xs">
                {row.duty} ({row.busShort})
              </span>
            </div>
            <div>
              <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Planned vs Final
              </span>
              <span className="font-mono font-bold text-slate-800 dark:text-slate-200 text-xs">
                {row.plannedKm.toFixed(1)} → {row.finalKm.toFixed(1)} km
              </span>
            </div>
            <div>
              <span className="block text-[10px] font-bold uppercase tracking-wider text-rose-500">
                Variance
              </span>
              <span className="font-mono font-extrabold text-rose-600 dark:text-rose-400 text-xs">
                {row.variance > 0 ? `+${row.variance.toFixed(1)}` : row.variance.toFixed(1)} km
              </span>
            </div>
          </div>

          {/* Reason Code Selection */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-800 dark:text-slate-200">
              Operational Reason Code <span className="text-rose-500">*</span>
            </label>
            <select
              value={reasonCode}
              onChange={(e) => setReasonCode(e.target.value)}
              className="w-full h-8.5 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-[#0089FF]/30"
            >
              <option value="RC-08">RC-08 — Data gap (GPS) [GPS log required]</option>
              <option value="RC-01">RC-01 — Vehicle breakdown [Maintenance photo required]</option>
              <option value="RC-02">RC-02 — Vehicle hold: door sensor fault [Technical]</option>
              <option value="RC-03">RC-03 — Charger unavailable [Charger log required]</option>
              <option value="RC-05">RC-05 — Driver absent [Duty supervisor log]</option>
              <option value="RC-06">RC-06 — Conductor delay [Trip exception]</option>
              <option value="RC-07">RC-07 — Route diversion or traffic [Control room log]</option>
              <option value="RC-09">RC-09 — Other [Operations Manager approval required]</option>
            </select>
          </div>

          {/* Justification Notes */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-800 dark:text-slate-200">
              Investigation Findings & Operational Justification
            </label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Provide investigation details or telemetry cross-reference..."
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-[#0089FF]/30"
            />
          </div>

          {/* Payable Treatment Toggle */}
          <div className="flex items-center justify-between p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40">
            <div>
              <span className="font-bold text-slate-800 dark:text-slate-200 text-xs">
                Billing Settlement Status
              </span>
              <p className="text-[10.5px] text-slate-500">
                {payable
                  ? "Shortfall deemed excused; payable under GreenCell SLA contract"
                  : "Non-payable operational penalty; deducted from monthly billing"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setPayable(!payable)}
              className={`px-2.5 py-1 rounded-md text-[11px] font-bold border transition-colors ${
                payable
                  ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border-emerald-300"
                  : "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300 border-rose-300"
              }`}
            >
              {payable ? "Payable" : "Non-payable"}
            </button>
          </div>

          <DialogFooter className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 rounded-lg bg-[#0089FF] hover:bg-[#0070D2] text-white text-xs font-bold transition-colors shadow-2xs"
            >
              Submit Exception
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
