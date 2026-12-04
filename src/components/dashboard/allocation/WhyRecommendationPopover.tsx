import React from "react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  HelpCircle,
  BatteryCharging,
  Clock,
  ShieldCheck,
  Zap,
  Navigation,
  Info,
} from "lucide-react";
import type { AllocationQueueBus } from "@/data/allocationQueueData";

interface WhyRecommendationPopoverProps {
  bus: AllocationQueueBus;
}

export function WhyRecommendationPopover({ bus }: WhyRecommendationPopoverProps) {
  const { factors } = bus;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#0089FF] hover:text-[#0070D2] bg-blue-50/70 hover:bg-blue-100/70 dark:bg-blue-950/40 dark:hover:bg-blue-900/50 dark:text-blue-300 rounded-md border border-blue-200/80 dark:border-blue-900 transition-colors shadow-2xs cursor-pointer"
          title="Inspect allocation algorithm factors"
        >
          <HelpCircle className="h-3.5 w-3.5 text-[#0089FF]" />
          <span>Why this recommendation?</span>
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        side="left"
        sideOffset={12}
        className="w-84 sm:w-96 p-4 font-sans text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl rounded-xl z-50"
      >
        <div className="space-y-3">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2.5">
            <div className="flex items-center gap-2">
              <div className="flex h-6 w-6 items-center justify-center rounded-md bg-blue-100/70 dark:bg-blue-900/50 text-[#0089FF]">
                <Info className="h-3.5 w-3.5" />
              </div>
              <div>
                <h4 className="font-bold text-slate-900 dark:text-slate-100 text-xs">
                  Recommendation Factors
                </h4>
                <p className="text-[11px] text-slate-500 font-mono">
                  {bus.registration} • Duty {bus.nextDuty}
                </p>
              </div>
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-bold">
              Rank #{bus.priorityRank}
            </span>
          </div>

          {/* 5 Factors list */}
          <div className="space-y-2.5">
            {/* Factor 1: Energy needed */}
            <div className="flex items-start gap-2.5 p-2 rounded-lg bg-slate-50/80 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800/80">
              <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 mt-0.5">
                <BatteryCharging className="h-3 w-3" />
              </div>
              <div className="flex-1">
                <span className="block font-bold text-slate-800 dark:text-slate-200 text-[11px]">
                  1. Energy Needed
                </span>
                <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
                  {factors.energyNeeded}
                </p>
              </div>
            </div>

            {/* Factor 2: Departure time */}
            <div className="flex items-start gap-2.5 p-2 rounded-lg bg-slate-50/80 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800/80">
              <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded bg-amber-100 dark:bg-amber-950/60 text-amber-600 mt-0.5">
                <Clock className="h-3 w-3" />
              </div>
              <div className="flex-1">
                <span className="block font-bold text-slate-800 dark:text-slate-200 text-[11px]">
                  2. Departure Time Urgency
                </span>
                <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
                  {factors.departureTime}
                </p>
              </div>
            </div>

            {/* Factor 3: Hold / Release status */}
            <div className="flex items-start gap-2.5 p-2 rounded-lg bg-slate-50/80 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800/80">
              <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded bg-purple-100 dark:bg-purple-950/60 text-purple-600 mt-0.5">
                <ShieldCheck className="h-3 w-3" />
              </div>
              <div className="flex-1">
                <span className="block font-bold text-slate-800 dark:text-slate-200 text-[11px]">
                  3. Hold / Release Status
                </span>
                <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
                  {factors.holdReleaseStatus}
                </p>
              </div>
            </div>

            {/* Factor 4: Connector availability */}
            <div className="flex items-start gap-2.5 p-2 rounded-lg bg-slate-50/80 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800/80">
              <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded bg-blue-100 dark:bg-blue-950/60 text-[#0089FF] mt-0.5">
                <Zap className="h-3 w-3" />
              </div>
              <div className="flex-1">
                <span className="block font-bold text-slate-800 dark:text-slate-200 text-[11px]">
                  4. Connector Availability
                </span>
                <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
                  {factors.connectorAvailability}
                </p>
              </div>
            </div>

            {/* Factor 5: Travel penalty between locations */}
            <div className="flex items-start gap-2.5 p-2 rounded-lg bg-slate-50/80 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800/80">
              <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded bg-indigo-100 dark:bg-indigo-950/60 text-indigo-600 mt-0.5">
                <Navigation className="h-3 w-3" />
              </div>
              <div className="flex-1">
                <span className="block font-bold text-slate-800 dark:text-slate-200 text-[11px]">
                  5. Travel Penalty Between Locations
                </span>
                <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
                  {factors.travelPenalty}
                </p>
              </div>
            </div>
          </div>

          <div className="pt-1.5 text-[10px] text-slate-400 italic">
            * Location-aware optimization algorithm evaluates depot transfer cost against charger queue latency (UC-02).
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
