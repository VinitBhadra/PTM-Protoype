import React, { useState } from "react";
import {
  INITIAL_ALLOCATION_QUEUE,
  type AllocationQueueBus,
} from "@/data/allocationQueueData";
import { AllocationQueueRow } from "./AllocationQueueRow";
import { AllocationOverrideModal } from "./AllocationOverrideModal";
import { DepotLocationMap } from "./DepotLocationMap";
import {
  Info,
  RotateCcw,
} from "lucide-react";
import { toast } from "sonner";

export function AllocationDashboardPage() {
  const [queue, setQueue] = useState<AllocationQueueBus[]>(
    INITIAL_ALLOCATION_QUEUE
  );
  const [selectedBusId, setSelectedBusId] = useState<string | null>(null);
  const [overrideModalBus, setOverrideModalBus] =
    useState<AllocationQueueBus | null>(null);

  const selectedBus = selectedBusId
    ? queue.find((b) => b.id === selectedBusId) ?? null
    : null;

  const handleAccept = (busId: string) => {
    setQueue((prev) =>
      prev.map((bus) =>
        bus.id === busId ? { ...bus, status: "Accepted" as const } : bus
      )
    );
    const bus = queue.find((b) => b.id === busId);
    const bayLabel =
      bus?.status === "Overridden" && bus.overriddenBay
        ? bus.overriddenBay
        : bus?.recommendedCharger;
    toast.success(`Bay allocation confirmed for ${bus?.registration}`, {
      description: `Dispatched bay reservation to ${bayLabel} (${bus?.recommendedLocation}).`,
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
    setSelectedBusId(null);
    toast.info("Queue reset to initial advisory recommendations");
  };

  const acceptedCount = queue.filter((b) => b.status === "Accepted").length;
  const overriddenCount = queue.filter((b) => b.status === "Overridden").length;
  const hasChanges = acceptedCount > 0 || overriddenCount > 0;

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden bg-[#F0F0F0] dark:bg-slate-950 p-[10px] font-sans select-none">
      <div className="relative flex h-full min-h-0 flex-1 flex-col overflow-hidden bg-white dark:bg-slate-900 rounded-xl border border-[#DFE3EB]/80 dark:border-slate-800 shadow-2xs">
      {/* Top Page Title Bar */}
      <div className="flex h-12 shrink-0 items-center justify-between gap-3 px-4 sm:px-5 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2.5 min-w-0">
          <h1 className="text-sm sm:text-[15px] font-semibold text-slate-900 dark:text-slate-100 tracking-tight truncate">
            Allocation Operation
          </h1>
          <span className="text-[10.5px] font-semibold px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950 text-[#0089FF] border border-blue-200/80 dark:border-blue-900 shrink-0">
            UC-02
          </span>
          <span className="hidden lg:inline text-xs text-slate-400">•</span>
          <span className="hidden lg:inline text-xs text-slate-500 dark:text-slate-400 truncate">
            Location-aware charging queue & bay allocation
          </span>
        </div>

        {hasChanges && (
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleResetQueue}
              className="inline-flex items-center gap-1.5 h-7 px-2.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Reset</span>
            </button>
          </div>
        )}
      </div>

      {/* 2-Part Split Screen Body */}
      <div className="flex-1 flex flex-col md:flex-row min-h-0 overflow-hidden">
        {/* PART 1: Left Queue Sidebar Panel */}
        <aside className="w-full md:w-[330px] lg:w-[355px] xl:w-[375px] shrink-0 bg-white dark:bg-slate-900 border-b md:border-b-0 md:border-r border-slate-200 dark:border-slate-800 flex flex-col md:h-full max-h-[45vh] md:max-h-none min-h-0">
          {/* Pinned Queue Header & Advisory Notice */}
          <div className="px-4 pt-4 pb-3 space-y-3 border-b border-slate-100 dark:border-slate-800/80 shrink-0">
            {/* Advisory Notice */}
            <div className="flex items-start gap-2 p-2.5 rounded-lg bg-blue-50/80 dark:bg-blue-950/40 border border-blue-200/80 dark:border-blue-900 text-[11px]">
              <Info className="h-3.5 w-3.5 text-[#0089FF] shrink-0 mt-0.5" />
              <div className="leading-snug">
                <span className="font-semibold text-slate-900 dark:text-slate-100">
                  Recommendations are advisory; the operator confirms.
                </span>
                <span className="block text-slate-500 dark:text-slate-400 mt-0.5">
                  Evaluates energy deficit, departure time, hold status, bay availability & transfer penalty.
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                Charging Priority Queue <span className="text-rose-500">*</span>
              </label>
              <span className="text-[11px] font-medium text-slate-400">
                {queue.length} Vehicles
              </span>
            </div>
          </div>

          {/* Independently Scrollable Queue List */}
          <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2.5 min-h-0">
            {queue.map((bus) => (
              <AllocationQueueRow
                key={bus.id}
                bus={bus}
                isSelected={selectedBus?.id === bus.id}
                onSelect={() => setSelectedBusId(bus.id)}
              />
            ))}

            <p className="text-[11px] text-slate-400 dark:text-slate-500 pt-1 pb-2 text-center">
              Showing all {queue.length} priority-ranked vehicles • Select any bus to inspect details & routing
            </p>
          </div>
        </aside>

        {/* PART 2: Right Full-Bleed Interactive Map + Floating Details Panel */}
        <section className="flex-1 relative min-h-[360px] md:h-full min-w-0 overflow-hidden flex flex-col">
          <DepotLocationMap
            selectedBus={selectedBus}
            onSelectBus={(b) => setSelectedBusId(b.id)}
            onClearSelection={() => setSelectedBusId(null)}
            allBuses={queue}
            onAccept={handleAccept}
            onOpenOverride={(b) => setOverrideModalBus(b)}
          />
        </section>
      </div>
      </div>

      {/* Override Reason Modal */}
      <AllocationOverrideModal
        bus={overrideModalBus}
        isOpen={Boolean(overrideModalBus)}
        onClose={() => setOverrideModalBus(null)}
        onConfirmOverride={handleConfirmOverride}
      />
    </div>
  );
}
