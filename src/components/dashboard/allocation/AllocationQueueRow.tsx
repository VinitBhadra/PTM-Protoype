import React from "react";
import type { AllocationQueueBus } from "@/data/allocationQueueData";
import {
  CheckCircle2,
  Clock,
  Info,
  MapPin,
  SlidersHorizontal,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface AllocationQueueRowProps {
  bus: AllocationQueueBus;
  isSelected: boolean;
  onSelect: () => void;
}

export function AllocationQueueRow({
  bus,
  isSelected,
  onSelect,
}: AllocationQueueRowProps) {
  const isAccepted = bus.status === "Accepted";
  const isOverridden = bus.status === "Overridden";

  const socColor =
    bus.soc >= 70
      ? "bg-emerald-500"
      : bus.soc >= 40
      ? "bg-amber-500"
      : "bg-rose-500";

  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        "w-full text-left flex flex-col gap-2 p-3 rounded-lg border transition-all duration-150 cursor-pointer select-none",
        isSelected
          ? "border-[#0089FF] bg-blue-50/40 dark:bg-blue-950/30 ring-1 ring-[#0089FF]/25 shadow-xs"
          : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50/60 dark:hover:bg-slate-800/40"
      )}
    >
      {/* Top Row: Rank, Registration, Status */}
      <div className="flex items-center justify-between gap-2 w-full">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className={cn(
              "inline-flex items-center justify-center h-5 px-2 rounded-full font-mono text-[10px] font-bold shrink-0",
              bus.priorityRank === 1
                ? "bg-rose-100 text-rose-700 dark:bg-rose-950/80 dark:text-rose-300"
                : bus.priorityRank === 2
                ? "bg-amber-100 text-amber-700 dark:bg-amber-950/80 dark:text-amber-300"
                : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
            )}
          >
            #{bus.priorityRank}
          </span>
          <span className="font-mono font-bold text-xs text-slate-900 dark:text-slate-100 truncate">
            {bus.registration}
          </span>
        </div>

        {isAccepted ? (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 text-[10px] font-semibold border border-emerald-200 dark:border-emerald-800 shrink-0">
            <CheckCircle2 className="h-3 w-3 text-emerald-600" />
            Reserved
          </span>
        ) : isOverridden ? (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-300 text-[10px] font-semibold border border-amber-200 dark:border-amber-800 shrink-0">
            <SlidersHorizontal className="h-3 w-3 text-amber-600" />
            Overridden
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950 text-[#0089FF] dark:text-blue-300 text-[10px] font-semibold border border-blue-200 dark:border-blue-900 shrink-0">
            <Info className="h-3 w-3" />
            Advisory
          </span>
        )}
      </div>

      {/* Middle Row: Duty & Departure + SOC bar */}
      <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
        <div className="flex items-center gap-1.5 truncate">
          <Clock className="h-3 w-3 text-slate-400 shrink-0" />
          <span className="truncate">
            Duty <strong className="text-slate-700 dark:text-slate-200">{bus.nextDuty}</strong> • {bus.departureTime}
          </span>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <div className="w-12 h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className={cn("h-full rounded-full", socColor)}
              style={{ width: `${bus.soc}%` }}
            />
          </div>
          <span className="font-mono font-bold text-[11px] text-slate-800 dark:text-slate-200">
            {bus.soc}%
          </span>
        </div>
      </div>

      {/* Bottom Row: Assigned Charger + Gate / Transit */}
      <div className="flex items-center justify-between gap-2 text-[11px] pt-1 border-t border-slate-100 dark:border-slate-800/80">
        <div className="flex items-center gap-1 text-slate-700 dark:text-slate-200 font-semibold truncate">
          <Zap className="h-3 w-3 text-[#0089FF] shrink-0" />
          <span className="truncate">
            {isOverridden ? bus.overriddenBay : bus.recommendedCharger}
          </span>
        </div>
        <span className="inline-flex items-center gap-1 text-[10px] font-medium text-slate-500 dark:text-slate-400 shrink-0">
          <MapPin className="h-2.5 w-2.5 text-slate-400" />
          {bus.locationNote ? "+1.2 km • Gate 2" : "Gate 1 • 0.0 km"}
        </span>
      </div>
    </button>
  );
}
