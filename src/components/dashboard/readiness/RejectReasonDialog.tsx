import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { AlertTriangle } from "lucide-react";

interface RejectReasonDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: (reason: string) => void;
  approvalType: "supervisor" | "operations";
}

export function RejectReasonDialog({
  open,
  onClose,
  onConfirm,
  approvalType,
}: RejectReasonDialogProps) {
  const [reason, setReason] = useState("");
  const [presetReason, setPresetReason] = useState(
    "Cleaning incomplete or sanitization failed"
  );

  const presets = [
    "Cleaning incomplete or sanitization failed",
    "Tyre pressure / tread depth out of spec",
    "Brake test non-compliant",
    "Exterior / mirror / door physical damage",
    "SOC verification discrepancy",
    "Active diagnostic alert present",
  ];

  const handleConfirm = () => {
    const finalReason = reason.trim() || presetReason;
    onConfirm(finalReason);
    setReason("");
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={(val) => !val && onClose()}>
      <DialogContent className="sm:max-w-md bg-white dark:bg-slate-900 border-[#DFE3EB] dark:border-slate-800">
        <DialogHeader>
          <div className="flex items-center gap-2 text-rose-600 mb-1">
            <AlertTriangle className="h-5 w-5" />
            <DialogTitle className="text-base font-bold text-slate-900 dark:text-slate-100">
              Reject {approvalType === "supervisor" ? "Supervisor" : "Operations"} Approval
            </DialogTitle>
          </div>
          <p className="text-xs text-slate-500">
            A valid rejection reason is mandatory before returning this bus to maintenance or cleaning.
          </p>
        </DialogHeader>

        <div className="space-y-3 py-2">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5 uppercase tracking-wider">
              Quick Select Reason:
            </label>
            <div className="space-y-1">
              {presets.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPresetReason(p)}
                  className={`w-full text-left px-2.5 py-1.5 rounded-lg border text-xs transition-colors cursor-pointer ${
                    presetReason === p
                      ? "border-rose-400 bg-rose-50/60 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 font-semibold"
                      : "border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1 uppercase tracking-wider">
              Additional Remarks (Optional):
            </label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Provide specific notes or inspection photos..."
              rows={2}
              className="w-full text-xs p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-rose-500"
            />
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button variant="ghost" size="sm" onClick={onClose} className="text-xs">
            Cancel
          </Button>
          <Button
            size="sm"
            onClick={handleConfirm}
            className="bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs shadow-xs"
          >
            Confirm Rejection
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
