import React, { useState } from "react";
import {
  INITIAL_ALLOCATION_QUEUE,
  type AllocationQueueBus,
} from "@/data/allocationQueueData";
import { AllocationQueueRow } from "./AllocationQueueRow";
import { AllocationOverrideModal } from "./AllocationOverrideModal";
import { DepotLocationMap } from "./DepotLocationMap";
import {
  Route,
  Zap,
  Info,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Sparkles,
  SlidersHorizontal,
  Compass,
  ArrowRight,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export function AllocationDashboardPage() {
  const [queue, setQueue] = useState<AllocationQueueBus[]>(
    INITIAL_ALLOCATION_QUEUE
  );
  const [selectedBusId, setSelectedBusId] = useState<string>("0412");
  const [overrideModalBus, setOverrideModalBus] =
    useState<AllocationQueueBus | null>(null);

  // Selected bus for map
  const selectedBus =
    queue.find((b) => b.id === selectedBusId) || queue[0];

  // Actions
  const handleAccept = (busId: string) => {
    setQueue((prev) =>
      prev.map((bus) =>
        bus.id === busId
          ? { ...bus, status: "Accepted" as const }
          : bus
      )
    );
    const bus = queue.find((b) => b.id === busId);
    toast.success(`Bay allocation confirmed for ${bus?.registration}`, {
      description: `Dispatched bay reservation to ${bus?.recommendedCharger} (${bus?.recommendedLocation}).`,
    });
  };

  const handleConfirmOverride = (
    busId: string,
    reason: "charger busy" | "operator decision" | "bus issue" | "other",
    selectedCharger: string,
    notes: string
  ) => {
    setQueue((prev) =>
      prev.map((bus) =>
        bus.id === busId
          ? {
              ...bus,
              status: "Overridden" as const,
              overriddenBay: selectedCharger,
              overrideReason: reason,
              overrideNotes: notes,
            }
          : bus
      )
    );
  };

  const handleResetQueue = () => {
    setQueue(INITIAL_ALLOCATION_QUEUE);
    toast.info("Queue reset to initial recommendations");
  };

  // Stats
  const acceptedCount = queue.filter((b) => b.status === "Accepted").length;
  const overriddenCount = queue.filter((b) => b.status === "Overridden").length;

  return (
    <div className="flex flex-col min-h-screen bg-slate-50/60 dark:bg-slate-950 font-sans select-none p-4 sm:p-6 space-y-4">
      {/* 1. Header Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950 text-[#0089FF] border border-blue-200/80 dark:border-blue-900 shadow-2xs">
            <Route className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
                Allocation Operation
              </h1>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-950 text-[#0089FF] border border-blue-200 dark:border-blue-900">
                UC-02
              </span>
            </div>
            <p className="text-xs text-slate-500 font-medium">
              Dashboard • Location-aware charging queue & bay allocation
            </p>
          </div>
        </div>

        {/* Quick KPI Chips */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Chip 1: Queue Count */}
          <div className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 text-xs font-bold shadow-2xs">
            <Zap className="h-3.5 w-3.5 text-amber-500" />
            <span>3 Buses in Queue</span>
          </div>

          {/* Chip 2: Accepted / Confirmed */}
          <div className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg border border-emerald-200 dark:border-emerald-800 bg-emerald-50/80 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200 text-xs font-bold">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
            <span>{acceptedCount} Confirmed</span>
          </div>

          {/* Reset Queue Action */}
          {(acceptedCount > 0 || overriddenCount > 0) && (
            <button
              type="button"
              onClick={handleResetQueue}
              className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 text-xs font-semibold transition-colors shadow-2xs"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* 2. Advisory Banner (Required by prompt) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-blue-50/90 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-900 text-xs shadow-2xs">
        <div className="flex items-start sm:items-center gap-2.5">
          <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-blue-100 dark:bg-blue-900/60 text-[#0089FF] mt-0.5 sm:mt-0">
            <Info className="h-4 w-4" />
          </div>
          <div>
            <div className="font-bold text-blue-950 dark:text-blue-100 text-xs">
              Recommendations are advisory; the operator confirms
            </div>
            <div className="text-blue-800/80 dark:text-blue-300 text-[11px] mt-0.5">
              Automated allocation calculates energy deficit, scheduled departure time, vehicle hold status, connector availability, and location transfer penalties.
            </div>
          </div>
        </div>

        {/* UC-02 Badge */}
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-blue-200 dark:border-blue-800 text-slate-800 dark:text-slate-200 font-semibold text-[11px] shrink-0 self-start sm:self-auto shadow-2xs">
          <Sparkles className="h-3.5 w-3.5 text-[#0089FF]" />
          <span>Location-aware allocation before routing (UC-02)</span>
        </div>
      </div>

      {/* 3. Main Workspace: Queue Rows (Left) & A/B Depot Map (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left Column: Priority-ranked Queue (7 or 8 cols) */}
        <div className="lg:col-span-7 xl:col-span-8 space-y-3">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Charging Priority Queue ({queue.length} Vehicles)
            </h2>
            <span className="text-[11px] text-slate-400">
              Click a row to inspect its depot routing
            </span>
          </div>

          <div className="space-y-3">
            {queue.map((bus) => (
              <AllocationQueueRow
                key={bus.id}
                bus={bus}
                isSelected={selectedBus.id === bus.id}
                onSelect={() => setSelectedBusId(bus.id)}
                onAccept={handleAccept}
                onOpenOverride={(b) => setOverrideModalBus(b)}
              />
            ))}
          </div>
        </div>

        {/* Right Column: Small A/B Location Map (5 or 4 cols) */}
        <div className="lg:col-span-5 xl:col-span-4 sticky top-4">
          <DepotLocationMap
            selectedBus={selectedBus}
            onSelectBus={(b) => setSelectedBusId(b.id)}
            allBuses={queue}
          />
        </div>
      </div>

      {/* 4. Override Reason Modal */}
      <AllocationOverrideModal
        bus={overrideModalBus}
        isOpen={Boolean(overrideModalBus)}
        onClose={() => setOverrideModalBus(null)}
        onConfirmOverride={handleConfirmOverride}
      />
    </div>
  );
}
