import React, { useState } from "react";
import {
  INITIAL_PILOT_BUSES,
  type PilotBus,
  getStatusColor,
} from "@/data/depotDashboardData";
import { SocReadinessGauge } from "./SocReadinessGauge";
import { ReadinessChecklist } from "./ReadinessChecklist";
import { ReadinessApprovalStrip } from "./ReadinessApprovalStrip";
import { ReadinessTimeline } from "./ReadinessTimeline";
import { cn } from "@/lib/utils";
import {
  Bus,
  Clock,
  Route,
  RefreshCw,
  ChevronDown,
  ArrowLeft,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  ShieldCheck,
  User,
} from "lucide-react";
import { toast } from "sonner";
import { Link } from "@tanstack/react-router";

export function BusReadinessPage() {
  // Pilot buses state, defaulting to BR-01PU-0414
  const [buses, setBuses] = useState<PilotBus[]>(INITIAL_PILOT_BUSES);
  const [selectedBusId, setSelectedBusId] = useState<string>("0414");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [busDropdownOpen, setBusDropdownOpen] = useState(false);

  const currentBus =
    buses.find((b) => b.id === selectedBusId) || buses[5]; // 0414 is index 5

  const colors = getStatusColor(currentBus.status);

  // Handle refresh
  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
      toast.success("Readiness status refreshed", {
        description: "Checked live telematics, cleaning log, and OBD diagnostics.",
      });
    }, 400);
  };

  // Toggle checklist item
  const handleToggleChecklistItem = (
    itemId: string,
    newStatus: "done" | "pending" | "issue"
  ) => {
    const updatedChecklist = currentBus.readiness.checklist.map((item) => {
      if (item.id === itemId) {
        return {
          ...item,
          status: newStatus,
          timestamp: newStatus === "done" ? "Just now" : item.timestamp,
          completedBy:
            newStatus === "done" ? "Duty Supervisor" : item.completedBy,
        };
      }
      return item;
    });

    // Check if cleaning is done now
    const cleaningItem = updatedChecklist.find((i) => i.id === "cleaning");
    let nextStatus = currentBus.status;
    let nextDetail = currentBus.statusDetail;

    if (cleaningItem?.status === "done" && currentBus.status === "Not Ready") {
      nextDetail = "Cleaning completed; supervisor approval pending";
    }

    const updatedBus: PilotBus = {
      ...currentBus,
      status: nextStatus,
      statusDetail: nextDetail,
      readiness: {
        ...currentBus.readiness,
        checklist: updatedChecklist,
      },
    };

    setBuses((prev) =>
      prev.map((b) => (b.id === updatedBus.id ? updatedBus : b))
    );
    toast.info(`Updated "${itemId}" status to ${newStatus}`);
  };

  // Handle approvals
  const handleApprove = (type: "supervisor" | "operations") => {
    const isSupervisor = type === "supervisor";
    const nextSupervisor = isSupervisor
      ? "Approved"
      : currentBus.readiness.supervisorApproval;
    const nextOperations = !isSupervisor
      ? "Approved"
      : currentBus.readiness.operationsApproval;

    // If both approved, set bus to Ready!
    let nextStatus = currentBus.status;
    let nextDetail = currentBus.statusDetail;
    let nextAction = currentBus.nextAction;

    if (nextSupervisor === "Approved" && nextOperations === "Approved") {
      nextStatus = "Ready";
      nextDetail = "Dual approval complete; ready for dispatch";
      nextAction = "Assign driver and generate duty memo";
    }

    const updatedBus: PilotBus = {
      ...currentBus,
      status: nextStatus,
      statusDetail: nextDetail,
      nextAction: nextAction,
      readiness: {
        ...currentBus.readiness,
        supervisorApproval: nextSupervisor,
        operationsApproval: nextOperations,
        timeline: [
          ...currentBus.readiness.timeline,
          {
            time: "Just now",
            event: `${isSupervisor ? "Duty Supervisor" : "Operations Manager"} approval granted`,
            type: "success",
          },
        ],
      },
    };

    setBuses((prev) =>
      prev.map((b) => (b.id === updatedBus.id ? updatedBus : b))
    );
    toast.success(
      `${isSupervisor ? "Supervisor" : "Operations"} approval recorded successfully`
    );
  };

  const handleReject = (type: "supervisor" | "operations", reason: string) => {
    const isSupervisor = type === "supervisor";
    const updatedBus: PilotBus = {
      ...currentBus,
      status: "Not Ready",
      statusDetail: `Approval rejected: ${reason}`,
      nextAction: `Resolve rejection: ${reason}`,
      readiness: {
        ...currentBus.readiness,
        [isSupervisor ? "supervisorApproval" : "operationsApproval"]: "Rejected",
        timeline: [
          ...currentBus.readiness.timeline,
          {
            time: "Just now",
            event: `Rejected by ${isSupervisor ? "Supervisor" : "Operations"}: ${reason}`,
            type: "warning",
          },
        ],
      },
    };

    setBuses((prev) =>
      prev.map((b) => (b.id === updatedBus.id ? updatedBus : b))
    );
    toast.error(`Approval rejected`, { description: reason });
  };

  const handleMarkHold = (reason: string) => {
    const updatedBus: PilotBus = {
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
            event: `Placed on Hold: ${reason}`,
            type: "warning",
          },
        ],
      },
    };

    setBuses((prev) =>
      prev.map((b) => (b.id === updatedBus.id ? updatedBus : b))
    );
    toast.warning(`Bus placed on HOLD`, { description: reason });
  };

  const handleRelease = () => {
    const updatedBus: PilotBus = {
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
            event: "Released from Hold by Duty Supervisor",
            type: "success",
          },
        ],
      },
    };

    setBuses((prev) =>
      prev.map((b) => (b.id === updatedBus.id ? updatedBus : b))
    );
    toast.success(`Bus ${currentBus.registration} released to active service`);
  };

  return (
    <div className="flex min-h-screen w-full flex-col bg-[#F8FAFC] dark:bg-slate-950 font-sans">
      {/* 1. Header (48px standard Trakzee SaaS header) */}
      <header className="flex h-[48px] min-h-[48px] items-center justify-between border-b border-[#DFE3EB]/90 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 sm:px-5 shrink-0 select-none shadow-2xs z-10">
        <div className="flex items-center gap-3">
          <Link
            to="/depot-dashboard"
            className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#DFE3EB] dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
            title="Back to Depot Control Board"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>

          <div className="flex items-baseline gap-2">
            <h1 className="text-[15px] sm:text-base font-bold text-slate-900 dark:text-slate-100 tracking-tight">
              Bus Readiness Detail & Checklist
            </h1>
            <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950 text-[#0089FF] text-[11px] font-bold border border-blue-200 dark:border-blue-900">
              <User className="h-3 w-3" />
              Duty Supervisor
            </span>
          </div>
        </div>

        {/* Right Header Controls */}
        <div className="flex items-center gap-2">
          {/* Pilot Bus Switcher Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setBusDropdownOpen(!busDropdownOpen)}
              className="inline-flex h-8 items-center gap-2 rounded-lg border border-[#DFE3EB] dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-xs font-bold font-mono text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer shadow-2xs"
            >
              <Bus className="h-3.5 w-3.5 text-[#0089FF]" />
              <span>{currentBus.registration}</span>
              <ChevronDown className="h-3 w-3 text-slate-400" />
            </button>

            {busDropdownOpen && (
              <div className="absolute right-0 top-full mt-1 w-64 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl p-1 z-30 space-y-0.5">
                <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Switch Pilot Bus:
                </div>
                {buses.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => {
                      setSelectedBusId(b.id);
                      setBusDropdownOpen(false);
                    }}
                    className={cn(
                      "w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-xs font-mono transition-colors",
                      b.id === currentBus.id
                        ? "bg-blue-50 dark:bg-blue-950/50 text-[#0089FF] font-bold"
                        : "text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                    )}
                  >
                    <span>{b.registration}</span>
                    <span className="text-[10px] font-sans font-semibold text-slate-400">
                      {b.status}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Refresh Button */}
          <button
            type="button"
            onClick={handleRefresh}
            title="Refresh readiness data"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#DFE3EB] dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 transition-all hover:bg-slate-50 dark:hover:bg-slate-700 hover:border-[#0089FF]/50 cursor-pointer select-none shadow-2xs active:scale-95"
          >
            <RefreshCw
              className={cn(
                "h-3.5 w-3.5",
                isRefreshing && "animate-spin text-[#0089FF]"
              )}
            />
          </button>
        </div>
      </header>

      {/* 2. Main Content Container */}
      <main className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
        {/* Top Header Card: Bus, Duty 116A, Route R-06, Status, Countdown */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="text-xl sm:text-2xl font-black font-mono tracking-tight text-slate-900 dark:text-slate-100">
                {currentBus.registration}
              </span>
              <span
                className={cn(
                  "px-2.5 py-0.5 rounded-full border text-xs font-bold",
                  colors.badge
                )}
              >
                {currentBus.status}
              </span>
              {currentBus.statusDetail && (
                <span className="text-xs text-slate-500 font-medium">
                  ({currentBus.statusDetail})
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-slate-600 dark:text-slate-400">
              <span className="font-bold text-slate-800 dark:text-slate-200">
                Duty {currentBus.duty}
              </span>
              <span>•</span>
              <span className="flex items-center gap-1 font-semibold text-slate-700 dark:text-slate-300">
                <Route className="h-3.5 w-3.5 text-slate-400" />
                Route {currentBus.route}
              </span>
              <span>•</span>
              <span>Planned: <strong>{currentBus.plannedKm} km</strong></span>
              <span>•</span>
              <span className="flex items-center gap-1 text-orange-600 dark:text-orange-400 font-bold">
                <Clock className="h-3.5 w-3.5" />
                Departs {currentBus.nextDeparture} ({currentBus.countdown})
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                Last Telemetry Sync
              </span>
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                {currentBus.lastUpdated}
              </span>
            </div>
          </div>
        </div>

        {/* Grid: Left 2 columns for Gauge + Checklist + Approval; Right 1 column for Timeline */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Left Column (2 Cols wide on desktop): Gauge + Checklist + Dual Sign-Off */}
          <div className="lg:col-span-2 space-y-5">
            {/* SOC Gauge Card */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-2xs">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    State of Charge (SOC) vs Next Duty Threshold
                  </h3>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Duty 116A scheduled km: 84 km • Minimum required SOC: 72% (includes 20% emergency reserve)
                  </p>
                </div>
              </div>

              <div className="pt-3">
                <SocReadinessGauge
                  currentSoc={currentBus.soc}
                  requiredSoc={currentBus.requiredSoc}
                />
              </div>
            </div>

            {/* Checklist Card */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-2xs">
              <ReadinessChecklist
                items={currentBus.readiness.checklist}
                onToggleItem={handleToggleChecklistItem}
              />
            </div>

            {/* Approval Strip & Operational Control */}
            <ReadinessApprovalStrip
              supervisorApproval={currentBus.readiness.supervisorApproval}
              operationsApproval={currentBus.readiness.operationsApproval}
              busStatus={currentBus.status}
              onApprove={handleApprove}
              onReject={handleReject}
              onMarkHold={handleMarkHold}
              onRelease={handleRelease}
            />
          </div>

          {/* Right Column (1 Col wide): Timeline */}
          <div className="space-y-5">
            <ReadinessTimeline
              timeline={currentBus.readiness.timeline}
              busRegistration={currentBus.registration}
            />

            {/* Diagnostic Alert Box */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-2xs">
              <div className="flex items-center gap-2 mb-2">
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                  OBD Diagnostics Status
                </h3>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                {currentBus.readiness.diagnosticAlerts === "None"
                  ? "No active Diagnostic Trouble Codes (DTCs). Telematics health OK."
                  : currentBus.readiness.diagnosticAlerts}
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
