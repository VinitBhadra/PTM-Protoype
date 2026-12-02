import React, { useState } from "react";
import { cn } from "@/lib/utils";
import {
  ShieldCheck,
  Check,
  X,
  AlertTriangle,
  CheckCircle2,
  Lock,
  Unlock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { RejectReasonDialog } from "./RejectReasonDialog";

interface ReadinessApprovalStripProps {
  supervisorApproval: "Pending" | "Approved" | "Rejected";
  operationsApproval: "Pending" | "Approved" | "Rejected";
  busStatus: string;
  onApprove: (type: "supervisor" | "operations") => void;
  onReject: (type: "supervisor" | "operations", reason: string) => void;
  onMarkHold: (reason: string) => void;
  onRelease: () => void;
}

export function ReadinessApprovalStrip({
  supervisorApproval,
  operationsApproval,
  busStatus,
  onApprove,
  onReject,
  onMarkHold,
  onRelease,
}: ReadinessApprovalStripProps) {
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [rejectType, setRejectType] = useState<"supervisor" | "operations">("supervisor");
  const [holdDropdownOpen, setHoldDropdownOpen] = useState(false);

  const triggerReject = (type: "supervisor" | "operations") => {
    setRejectType(type);
    setRejectModalOpen(true);
  };

  const holdReasons = [
    "Vehicle hold: door sensor fault",
    "Battery anomaly / cell voltage spread",
    "Brake inspection pending",
    "Cleaner backlog / unsanitary cabin",
    "Body damage / mirror repair required",
  ];

  return (
    <>
      <div className="space-y-4">
        {/* Dual Sign-Off Approval Box */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-2xs">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-[#0089FF]" />
              Dual Sign-Off Approval Strip
            </h3>
            <span className="text-[11px] font-semibold text-slate-400">
              Both approvals required for dispatch release
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {/* 1. Supervisor Approval */}
            <div className="p-3 rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 flex items-center justify-between gap-3">
              <div>
                <span className="text-xs font-bold text-slate-900 dark:text-slate-100 block">
                  Duty Supervisor
                </span>
                <span
                  className={cn(
                    "text-[11px] font-bold mt-0.5 inline-block",
                    supervisorApproval === "Approved"
                      ? "text-emerald-600 dark:text-emerald-400"
                      : supervisorApproval === "Rejected"
                      ? "text-rose-600 dark:text-rose-400"
                      : "text-amber-600 dark:text-amber-400"
                  )}
                >
                  Status: {supervisorApproval}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <Button
                  size="sm"
                  onClick={() => onApprove("supervisor")}
                  disabled={supervisorApproval === "Approved"}
                  className={cn(
                    "h-8 px-2.5 text-xs font-bold cursor-pointer",
                    supervisorApproval === "Approved"
                      ? "bg-emerald-600 text-white opacity-90 cursor-default"
                      : "bg-emerald-600 hover:bg-emerald-700 text-white"
                  )}
                >
                  <Check className="h-3.5 w-3.5 mr-1" />
                  {supervisorApproval === "Approved" ? "Approved" : "Approve"}
                </Button>

                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => triggerReject("supervisor")}
                  className="h-8 px-2.5 text-xs font-bold text-rose-700 border-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5 mr-1" />
                  Reject
                </Button>
              </div>
            </div>

            {/* 2. Operations Approval */}
            <div className="p-3 rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 flex items-center justify-between gap-3">
              <div>
                <span className="text-xs font-bold text-slate-900 dark:text-slate-100 block">
                  Operations Approval
                </span>
                <span
                  className={cn(
                    "text-[11px] font-bold mt-0.5 inline-block",
                    operationsApproval === "Approved"
                      ? "text-emerald-600 dark:text-emerald-400"
                      : operationsApproval === "Rejected"
                      ? "text-rose-600 dark:text-rose-400"
                      : "text-amber-600 dark:text-amber-400"
                  )}
                >
                  Status: {operationsApproval}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <Button
                  size="sm"
                  onClick={() => onApprove("operations")}
                  disabled={operationsApproval === "Approved"}
                  className={cn(
                    "h-8 px-2.5 text-xs font-bold cursor-pointer",
                    operationsApproval === "Approved"
                      ? "bg-emerald-600 text-white opacity-90 cursor-default"
                      : "bg-emerald-600 hover:bg-emerald-700 text-white"
                  )}
                >
                  <Check className="h-3.5 w-3.5 mr-1" />
                  {operationsApproval === "Approved" ? "Approved" : "Approve"}
                </Button>

                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => triggerReject("operations")}
                  className="h-8 px-2.5 text-xs font-bold text-rose-700 border-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5 mr-1" />
                  Reject
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Operational Control: Mark Hold (reason dropdown) and Release */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-2xs flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-xs font-bold text-slate-900 dark:text-slate-100 block">
              Vehicle Operational Lock & Release
            </span>
            <span className="text-[11px] text-slate-500">
              Current vehicle state: <strong className="text-slate-700 dark:text-slate-300">{busStatus}</strong>
            </span>
          </div>

          <div className="flex items-center gap-2 relative">
            {busStatus === "Hold" ? (
              <Button
                size="sm"
                onClick={onRelease}
                className="h-9 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs cursor-pointer active:scale-95"
              >
                <Unlock className="h-4 w-4 mr-1.5" />
                Release Bus to Service
              </Button>
            ) : (
              <div className="relative">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setHoldDropdownOpen(!holdDropdownOpen)}
                  className="h-9 px-4 border-rose-300 text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 font-bold text-xs shadow-2xs cursor-pointer active:scale-95"
                >
                  <AlertTriangle className="h-4 w-4 mr-1.5 text-rose-600" />
                  Mark Hold (Reason)
                </Button>

                {holdDropdownOpen && (
                  <div className="absolute right-0 bottom-full mb-1.5 w-72 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-xl p-1.5 z-40 space-y-1">
                    <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Select Hold Reason:
                    </div>
                    {holdReasons.map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => {
                          onMarkHold(r);
                          setHoldDropdownOpen(false);
                        }}
                        className="w-full text-left px-2.5 py-2 rounded-lg text-xs font-medium hover:bg-rose-50 dark:hover:bg-rose-950/40 text-slate-800 dark:text-slate-200 hover:text-rose-700 transition-colors cursor-pointer"
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <RejectReasonDialog
        open={rejectModalOpen}
        onClose={() => setRejectModalOpen(false)}
        onConfirm={(reason) => onReject(rejectType, reason)}
        approvalType={rejectType}
      />
    </>
  );
}
