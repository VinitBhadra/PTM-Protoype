import React from "react";
import type { AllocationQueueBus } from "@/data/allocationQueueData";
import { WhyRecommendationPopover } from "./WhyRecommendationPopover";
import {
  Clock,
  BatteryCharging,
  Zap,
  MapPin,
  CheckCircle2,
  SlidersHorizontal,
  AlertCircle,
  ShieldCheck,
  ChevronRight,
  Info,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface AllocationQueueRowProps {
  bus: AllocationQueueBus;
  isSelected: boolean;
  onSelect: () => void;
  onAccept: (busId: string) => void;
  onOpenOverride: (bus: AllocationQueueBus) => void;
}

export function AllocationQueueRow({
  bus,
  isSelected,
  onSelect,
  onAccept,
  onOpenOverride,
}: AllocationQueueRowProps) {
  const isAccepted = bus.status === "Accepted";
  const isOverridden = bus.status === "Overridden";

  // Battery bar color
  const socColor =
    bus.soc >= 70
      ? "bg-emerald-500"
      : bus.soc >= 40
      ? "bg-amber-500"
      : "bg-rose-500";

  return (
    <div
      onClick={onSelect}
      className={cn(
        "group relative flex flex-col p-4 rounded-xl border transition-all duration-200 cursor-pointer text-xs select-none",
        isSelected
          ? "border-[#0089FF] bg-blue-50/20 dark:bg-blue-950/20 shadow-md ring-1 ring-[#0089FF]/30"
          : "border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700 shadow-2xs"
      )}
    >
      {/* 1. Top Bar: Priority Rank, Bus Identity, Status Badge, and Departure Countdown */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 pb-2.5 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2.5">
          {/* Priority Rank Chip */}
          <div
            className={cn(
              "flex items-center justify-center h-6 px-2.5 rounded-full font-mono text-xs font-black",
              bus.priorityRank === 1
                ? "bg-rose-100 text-rose-700 dark:bg-rose-950/80 dark:text-rose-300 ring-1 ring-rose-300 dark:ring-rose-800"
                : bus.priorityRank === 2
                ? "bg-amber-100 text-amber-700 dark:bg-amber-950/80 dark:text-amber-300 ring-1 ring-amber-300 dark:ring-amber-800"
                : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
            )}
          >
            Rank #{bus.priorityRank}
          </div>

          {/* Registration & Route */}
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono font-black text-sm text-slate-900 dark:text-slate-100 tracking-tight">
                {bus.registration}
              </span>
              <span className="text-[11px] font-semibold text-slate-500">
                Duty <strong className="text-slate-700 dark:text-slate-300">{bus.nextDuty}</strong> • Route {bus.route} ({bus.plannedKm} km)
              </span>
            </div>
          </div>
        </div>

        {/* Right side: Status and Next Departure */}
        <div className="flex items-center gap-2.5">
          {/* Departure pill */}
          <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium text-[11px]">
            <Clock className="h-3 w-3 text-slate-400" />
            <span>Departs <strong>{bus.departureTime}</strong></span>
            <span className="text-slate-400 font-mono">({bus.departureCountdown})</span>
          </div>

          {/* Status Badge */}
          {isAccepted ? (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold border border-emerald-200 dark:border-emerald-800">
              <CheckCircle2 className="h-3 w-3 text-emerald-600" />
              Bay Reserved
            </span>
          ) : isOverridden ? (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-300 text-[11px] font-bold border border-amber-200 dark:border-amber-800">
              <SlidersHorizontal className="h-3 w-3 text-amber-600" />
              Manual Override
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950 text-[#0089FF] dark:text-blue-300 text-[11px] font-bold border border-blue-200 dark:border-blue-900">
              <Info className="h-3 w-3" />
              Advisory Ready
            </span>
          )}
        </div>
      </div>

      {/* 2. Key Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 py-3 border-b border-slate-100 dark:border-slate-800/80 items-center">
        {/* Metric 1: Current SOC */}
        <div className="flex flex-col gap-1">
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-slate-400 font-semibold uppercase tracking-wider text-[10px]">
              Current Battery SOC
            </span>
            <span className="font-mono font-black text-slate-900 dark:text-slate-100 text-xs">
              {bus.soc}%
            </span>
          </div>
          <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className={cn("h-full rounded-full transition-all duration-500", socColor)}
              style={{ width: `${bus.soc}%` }}
            />
          </div>
          <span className="text-[10px] text-slate-400">
            Deficit: +{Math.max(0, bus.targetSoc - bus.soc)}% to target
          </span>
        </div>

        {/* Metric 2: Required SOC vs Target */}
        <div className="flex flex-col gap-0.5">
          <span className="text-slate-400 font-semibold uppercase tracking-wider text-[10px]">
            Required & Target SOC
          </span>
          <div className="flex items-baseline gap-1.5">
            <span className="font-mono font-black text-amber-600 dark:text-amber-400 text-sm">
              {bus.requiredSoc}% Req
            </span>
            <span className="text-slate-400">→</span>
            <span className="font-mono font-black text-emerald-600 dark:text-emerald-400 text-sm">
              {bus.targetSoc}% Target
            </span>
          </div>
          <span className="text-[10px] text-slate-500 font-medium">
            {bus.requiredSocBreakdown}
          </span>
        </div>

        {/* Metric 3: Recommended Charger & Estimated Time */}
        <div className="flex flex-col gap-0.5">
          <span className="text-slate-400 font-semibold uppercase tracking-wider text-[10px]">
            Recommended Bay
          </span>
          <div className="flex items-center gap-1.5 font-bold text-slate-900 dark:text-slate-100">
            <Zap className="h-3.5 w-3.5 text-[#0089FF]" />
            <span>{isOverridden ? bus.overriddenBay : bus.recommendedCharger}</span>
          </div>
          <div className="flex items-center gap-1.5 text-[10.5px] text-slate-500">
            <span>{bus.recommendedLocation} ({bus.recommendedGate})</span>
            {bus.estimatedMinutes > 0 && (
              <span className="text-emerald-600 dark:text-emerald-400 font-semibold font-mono">
                • est. {bus.estimatedMinutes} min
              </span>
            )}
          </div>
        </div>

        {/* Metric 4: Location Note / Transit Penalty */}
        <div className="flex flex-col gap-0.5">
          <span className="text-slate-400 font-semibold uppercase tracking-wider text-[10px]">
            Depot Transit Note
          </span>
          {bus.locationNote ? (
            <div className="inline-flex items-center gap-1 px-2 py-1 rounded bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 font-semibold text-[11px] border border-indigo-200 dark:border-indigo-900">
              <MapPin className="h-3 w-3 shrink-0" />
              <span>{bus.locationNote}</span>
            </div>
          ) : (
            <span className="text-[11px] text-slate-500">
              Location A: Direct gate entry (0.0 km)
            </span>
          )}
        </div>
      </div>

      {/* 3. Visible Priority Reason Box */}
      <div className="mt-2.5 p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 text-[11px] text-slate-700 dark:text-slate-300 leading-relaxed flex items-start gap-2">
        <span className="font-bold text-slate-900 dark:text-slate-100 shrink-0">
          Rank Reason:
        </span>
        <span className="flex-1">{bus.priorityReason}</span>
      </div>

      {/* Overridden banner if applicable */}
      {isOverridden && (
        <div className="mt-2 p-2 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 text-[11px] text-amber-800 dark:text-amber-200 flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <SlidersHorizontal className="h-3.5 w-3.5 text-amber-600" />
            <span>
              Manually reassigned to <strong>{bus.overriddenBay}</strong> (Reason: <strong>{bus.overrideReason}</strong>)
            </span>
          </div>
          {bus.overrideNotes && (
            <span className="text-[10px] text-amber-600 italic">"{bus.overrideNotes}"</span>
          )}
        </div>
      )}

      {/* 4. Action Row: "Why this recommendation" Popover + Accept + Override Buttons */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2.5 mt-1">
        {/* Left: Why this recommendation popover */}
        <WhyRecommendationPopover bus={bus} />

        {/* Right: Accept & Override Buttons */}
        <div className="flex items-center gap-2">
          {/* Override Button */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenOverride(bus);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold text-xs transition-colors shadow-2xs"
          >
            <SlidersHorizontal className="h-3.5 w-3.5 text-slate-500" />
            <span>Override</span>
          </button>

          {/* Accept Button */}
          <button
            type="button"
            disabled={isAccepted}
            onClick={(e) => {
              e.stopPropagation();
              onAccept(bus.id);
            }}
            className={cn(
              "inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg font-bold text-xs transition-colors shadow-2xs",
              isAccepted
                ? "bg-emerald-600 text-white cursor-default"
                : "bg-[#0089FF] hover:bg-[#0070D2] text-white"
            )}
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>{isAccepted ? "Accepted" : "Accept"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
