import React, { useState } from "react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  type PilotBus,
  getStatusColor,
} from "@/data/depotDashboardData";
import { cn } from "@/lib/utils";
import {
  CheckCircle2,
  Clock,
  AlertTriangle,
  XCircle,
  BatteryCharging,
  Route,
  User,
  ShieldCheck,
  Check,
  X,
  History,
  FileCheck2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

interface BusReadinessSheetProps {
  bus: PilotBus | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdateBus?: (updatedBus: PilotBus) => void;
}

export function BusReadinessSheet({
  bus,
  isOpen,
  onClose,
  onUpdateBus,
}: BusReadinessSheetProps) {
  if (!bus) return null;

  const [currentBus, setCurrentBus] = useState<PilotBus>(bus);
  const [holdDropdownOpen, setHoldDropdownOpen] = useState(false);
  const [selectedHoldReason, setSelectedHoldReason] = useState(
    "Vehicle hold: door sensor fault"
  );

  // Sync state when props change
  React.useEffect(() => {
    if (bus) setCurrentBus(bus);
  }, [bus]);

  const colors = getStatusColor(currentBus.status);

  // Handle approvals
  const handleApprove = (type: "supervisor" | "operations") => {
    const updated = {
      ...currentBus,
      readiness: {
        ...currentBus.readiness,
        [type === "supervisor" ? "supervisorApproval" : "operationsApproval"]:
          "Approved",
      },
    };

    // If both approved and cleaning done, promote status to Ready
    if (
      (type === "operations" &&
        updated.readiness.supervisorApproval === "Approved") ||
      (type === "supervisor" &&
        updated.readiness.operationsApproval === "Approved")
    ) {
      if (updated.status !== "Charging" && updated.status !== "Dispatched") {
        updated.status = "Ready";
      }
    }

    setCurrentBus(updated);
    if (onUpdateBus) onUpdateBus(updated);
    toast.success(`${type === "supervisor" ? "Supervisor" : "Operations"} approval recorded`);
  };

  const handleReject = (type: "supervisor" | "operations") => {
    const updated = {
      ...currentBus,
      readiness: {
        ...currentBus.readiness,
        [type === "supervisor" ? "supervisorApproval" : "operationsApproval"]:
          "Rejected",
      },
    };
    setCurrentBus(updated);
    if (onUpdateBus) onUpdateBus(updated);
    toast.error(`${type === "supervisor" ? "Supervisor" : "Operations"} approval rejected`);
  };

  const handleMarkHold = (reason: string) => {
    const updated: PilotBus = {
      ...currentBus,
      status: "Hold",
      statusDetail: `Hold (${reason})`,
      nextAction: "Awaiting maintenance release",
      readiness: {
        ...currentBus.readiness,
        holdReason: reason,
        timeline: [
          ...currentBus.readiness.timeline,
          {
            time: "Just now",
            event: `Marked Hold: ${reason}`,
            type: "warning",
          },
        ],
      },
    };
    setCurrentBus(updated);
    setHoldDropdownOpen(false);
    if (onUpdateBus) onUpdateBus(updated);
    toast.warning(`Bus ${currentBus.registration} placed on HOLD`, {
      description: reason,
    });
  };

  const handleRelease = () => {
    const updated: PilotBus = {
      ...currentBus,
      status: currentBus.soc >= currentBus.requiredSoc ? "Ready" : "Not Ready",
      statusDetail: "Released from hold",
      nextAction:
        currentBus.soc >= currentBus.requiredSoc
          ? "Ready for dispatch release"
          : "Complete cleaning and approve",
      readiness: {
        ...currentBus.readiness,
        holdReason: undefined,
        supervisorApproval: "Approved",
        timeline: [
          ...currentBus.readiness.timeline,
          {
            time: "Just now",
            event: "Released from Hold by Operations Manager",
            type: "success",
          },
        ],
      },
    };
    setCurrentBus(updated);
    if (onUpdateBus) onUpdateBus(updated);
    toast.success(`Bus ${currentBus.registration} released from hold`);
  };

  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <SheetContent
        side="right"
        className="w-full sm:max-w-xl p-0 flex flex-col bg-white dark:bg-slate-900 overflow-hidden border-l border-[#DFE3EB] dark:border-slate-800"
      >
        {/* 1. Header Bar */}
        <SheetHeader className="p-4 sm:p-5 border-b border-[#DFE3EB]/90 dark:border-slate-800 bg-[#FAFBFD] dark:bg-slate-950/60 shrink-0">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2">
                <SheetTitle className="text-base sm:text-lg font-bold font-mono text-slate-900 dark:text-slate-100">
                  {currentBus.registration}
                </SheetTitle>
                <span
                  className={cn(
                    "px-2 py-0.5 rounded-full border text-[11px] font-bold shrink-0",
                    colors.badge
                  )}
                >
                  {currentBus.status}
                </span>
              </div>
              <div className="flex items-center gap-2 mt-1 text-xs text-slate-500 dark:text-slate-400">
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  Duty {currentBus.duty}
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <Route className="h-3 w-3 text-slate-400" />
                  Route {currentBus.route}
                </span>
                <span>•</span>
                <span>Departs {currentBus.nextDeparture}</span>
              </div>
            </div>
          </div>
        </SheetHeader>

        {/* 2. Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5">
          {/* SOC Gauge vs Required SOC */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-4">
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <BatteryCharging className="h-4 w-4 text-[#0089FF]" />
                Current SOC vs Next Duty Requirement
              </span>
              <span className="text-[11px] font-bold text-slate-500">
                Req: {currentBus.requiredSoc}% (incl. 20% reserve)
              </span>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex-1">
                <div className="h-2.5 w-full rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                  <div
                    className={cn(
                      "h-full transition-all duration-300",
                      currentBus.soc >= currentBus.requiredSoc
                        ? "bg-emerald-500"
                        : "bg-[#0089FF]"
                    )}
                    style={{ width: `${Math.min(100, currentBus.soc)}%` }}
                  />
                </div>
              </div>
              <span className="text-base font-black text-slate-900 dark:text-slate-100 font-mono">
                {currentBus.soc}%
              </span>
            </div>
          </div>

          {/* Readiness Checklist */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 flex items-center gap-1.5">
                <FileCheck2 className="h-3.5 w-3.5" />
                Readiness Inspection Checklist
              </h3>
              <span className="text-[11px] text-slate-500">
                {currentBus.readiness.checklist.filter((i) => i.status === "done").length} of{" "}
                {currentBus.readiness.checklist.length} Completed
              </span>
            </div>

            <div className="space-y-2">
              {currentBus.readiness.checklist.map((item) => (
                <div
                  key={item.id}
                  className={cn(
                    "p-3 rounded-lg border text-xs flex items-center justify-between transition-colors",
                    item.status === "done"
                      ? "border-emerald-200/80 bg-emerald-50/30 dark:border-emerald-900/40 dark:bg-emerald-950/20"
                      : item.status === "issue"
                      ? "border-rose-200 bg-rose-50/40 dark:border-rose-900/40 dark:bg-rose-950/20"
                      : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
                  )}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {item.status === "done" ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                    ) : item.status === "issue" ? (
                      <AlertTriangle className="h-4 w-4 text-rose-600 shrink-0" />
                    ) : (
                      <Clock className="h-4 w-4 text-amber-500 shrink-0" />
                    )}
                    <div>
                      <span className="font-semibold text-slate-900 dark:text-slate-100 block">
                        {item.label}
                      </span>
                      {item.completedBy && (
                        <span className="text-[10px] text-slate-400 block mt-0.5">
                          {item.completedBy}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span
                      className={cn(
                        "inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase",
                        item.status === "done"
                          ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/60 dark:text-emerald-300"
                          : item.status === "issue"
                          ? "bg-rose-100 text-rose-700 dark:bg-rose-900/60 dark:text-rose-300"
                          : "bg-amber-100 text-amber-700 dark:bg-amber-900/60 dark:text-amber-300"
                      )}
                    >
                      {item.status === "done" ? "Done" : item.status === "issue" ? "Issue" : "Pending"}
                    </span>
                    {item.timestamp && (
                      <span className="block text-[10px] text-slate-400 mt-0.5">
                        {item.timestamp}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Approval Strip */}
          <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-[#0089FF]" />
              Dual Sign-Off Approval Strip
            </h3>

            {/* Supervisor Approval */}
            <div className="flex items-center justify-between p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
              <div>
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block">
                  Duty Supervisor Approval
                </span>
                <span
                  className={cn(
                    "text-[11px] font-semibold",
                    currentBus.readiness.supervisorApproval === "Approved"
                      ? "text-emerald-600"
                      : currentBus.readiness.supervisorApproval === "Rejected"
                      ? "text-rose-600"
                      : "text-amber-600"
                  )}
                >
                  Status: {currentBus.readiness.supervisorApproval}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleApprove("supervisor")}
                  disabled={currentBus.readiness.supervisorApproval === "Approved"}
                  className="h-7 px-2 text-xs font-semibold text-emerald-700 border-emerald-300 hover:bg-emerald-50"
                >
                  <Check className="h-3 w-3 mr-1" /> Approve
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleReject("supervisor")}
                  className="h-7 px-2 text-xs font-semibold text-rose-700 border-rose-300 hover:bg-rose-50"
                >
                  <X className="h-3 w-3 mr-1" /> Reject
                </Button>
              </div>
            </div>

            {/* Operations Approval */}
            <div className="flex items-center justify-between p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
              <div>
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block">
                  Operations Manager Approval
                </span>
                <span
                  className={cn(
                    "text-[11px] font-semibold",
                    currentBus.readiness.operationsApproval === "Approved"
                      ? "text-emerald-600"
                      : currentBus.readiness.operationsApproval === "Rejected"
                      ? "text-rose-600"
                      : "text-amber-600"
                  )}
                >
                  Status: {currentBus.readiness.operationsApproval}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleApprove("operations")}
                  disabled={currentBus.readiness.operationsApproval === "Approved"}
                  className="h-7 px-2 text-xs font-semibold text-emerald-700 border-emerald-300 hover:bg-emerald-50"
                >
                  <Check className="h-3 w-3 mr-1" /> Approve
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleReject("operations")}
                  className="h-7 px-2 text-xs font-semibold text-rose-700 border-rose-300 hover:bg-rose-50"
                >
                  <X className="h-3 w-3 mr-1" /> Reject
                </Button>
              </div>
            </div>
          </div>

          {/* Hold / Release Action Strip */}
          <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block">
                Operational Control
              </span>
              <span className="text-[10px] text-slate-400">
                Change vehicle release or hold status
              </span>
            </div>

            <div className="flex items-center gap-2">
              {currentBus.status === "Hold" ? (
                <Button
                  size="sm"
                  onClick={handleRelease}
                  className="h-8 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 mr-1.5" /> Release to Service
                </Button>
              ) : (
                <div className="relative">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setHoldDropdownOpen(!holdDropdownOpen)}
                    className="h-8 border-rose-300 text-rose-700 hover:bg-rose-50 font-semibold text-xs"
                  >
                    <AlertTriangle className="h-3.5 w-3.5 mr-1.5" /> Mark Hold
                  </Button>

                  {holdDropdownOpen && (
                    <div className="absolute right-0 bottom-full mb-1 w-60 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-xl p-1 z-30 space-y-0.5">
                      <div className="px-2 py-1 text-[10px] font-bold uppercase text-slate-400">
                        Select Hold Reason:
                      </div>
                      {[
                        "Vehicle hold: door sensor fault",
                        "Battery anomaly / cell imbalance",
                        "Brake inspection pending",
                        "Cleaning backlog",
                        "Other depot exception",
                      ].map((reason) => (
                        <button
                          key={reason}
                          type="button"
                          onClick={() => handleMarkHold(reason)}
                          className="w-full text-left px-2 py-1.5 rounded text-xs hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 transition-colors"
                        >
                          {reason}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Status Timeline */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2.5 flex items-center gap-1.5">
              <History className="h-3.5 w-3.5" />
              Event Timeline
            </h3>
            <div className="space-y-2 border-l-2 border-slate-200 dark:border-slate-800 ml-2 pl-3">
              {currentBus.readiness.timeline.map((event, idx) => (
                <div key={idx} className="relative text-xs">
                  <div className="absolute -left-[19px] top-1 h-2 w-2 rounded-full bg-[#0089FF]" />
                  <span className="font-semibold text-slate-800 dark:text-slate-200 block">
                    {event.event}
                  </span>
                  <span className="text-[10px] text-slate-400 block mt-0.5">
                    {event.time}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
