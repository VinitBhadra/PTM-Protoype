import React from "react";
import {
  type PilotBus,
  getStatusColor,
} from "@/data/depotDashboardData";
import { cn } from "@/lib/utils";
import {
  BatteryCharging,
  Clock,
  Zap,
  ArrowRight,
  Route,
  Activity,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  RotateCcw,
  Send,
  HelpCircle,
} from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface DepotBusCardProps {
  bus: PilotBus;
  onClick: (bus: PilotBus) => void;
  isHighlighted?: boolean;
}

export function DepotBusCard({ bus, onClick, isHighlighted }: DepotBusCardProps) {
  const statusColors = getStatusColor(bus.status);

  // Dynamic SOC bar color
  const getSocColor = (soc: number) => {
    if (soc >= 80) return "bg-emerald-500";
    if (soc >= 50) return "bg-[#0089FF]";
    if (soc >= 30) return "bg-amber-500";
    return "bg-rose-500";
  };

  const getStatusIcon = (status: PilotBus["status"]) => {
    switch (status) {
      case "Ready":
        return <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />;
      case "Charging":
        return <Zap className="h-3.5 w-3.5 text-[#0089FF] animate-pulse" />;
      case "Allocated":
        return <Clock className="h-3.5 w-3.5 text-amber-600" />;
      case "Dispatched":
        return <Send className="h-3.5 w-3.5 text-indigo-600" />;
      case "Hold":
        return <AlertTriangle className="h-3.5 w-3.5 text-rose-600" />;
      case "Not Ready":
        return <XCircle className="h-3.5 w-3.5 text-orange-600" />;
      case "Returned":
        return <RotateCcw className="h-3.5 w-3.5 text-slate-600" />;
      default:
        return <HelpCircle className="h-3.5 w-3.5 text-slate-500" />;
    }
  };

  return (
    <div
      onClick={() => onClick(bus)}
      className={cn(
        "group relative flex flex-col justify-between rounded-xl border bg-white dark:bg-slate-900 p-4 shadow-2xs hover:shadow-md transition-all duration-200 cursor-pointer select-none",
        isHighlighted
          ? "border-[#0089FF] ring-2 ring-[#0089FF]/20 shadow-md"
          : "border-[#DFE3EB]/90 dark:border-slate-800 hover:border-[#0089FF]/60"
      )}
    >
      {/* 1. Header: Registration + Status Badge */}
      <div className="flex items-start justify-between gap-2 mb-3">
        <div>
          <div className="flex items-center gap-1.5">
            <span className="text-[13px] sm:text-sm font-bold text-slate-900 dark:text-slate-100 tracking-tight font-mono">
              {bus.registration}
            </span>
          </div>
          <div className="flex items-center gap-2 mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            <span className="font-semibold text-slate-700 dark:text-slate-300">
              Duty {bus.duty}
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Route className="h-3 w-3 text-slate-400" />
              {bus.route}
            </span>
            <span>•</span>
            <span>{bus.plannedKm} km</span>
          </div>
        </div>

        {/* Status Badge */}
        <div
          className={cn(
            "inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full border text-[11px] font-bold shrink-0",
            statusColors.badge
          )}
        >
          {getStatusIcon(bus.status)}
          <span>{bus.status}</span>
        </div>
      </div>

      {/* 2. SOC Gauge / Progress Bar */}
      <div className="my-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 p-2.5 border border-slate-100 dark:border-slate-800">
        <div className="flex items-center justify-between text-xs mb-1.5">
          <span className="flex items-center gap-1 font-semibold text-slate-600 dark:text-slate-300">
            <BatteryCharging className="h-3.5 w-3.5 text-[#0089FF]" />
            SOC Level
          </span>
          <div className="flex items-baseline gap-1">
            <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
              {bus.soc}%
            </span>
            <span className="text-[10px] text-slate-400">
              / req {bus.requiredSoc}%
            </span>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
          <div
            className={cn("h-full transition-all duration-300", getSocColor(bus.soc))}
            style={{ width: `${Math.min(100, Math.max(5, bus.soc))}%` }}
          />
        </div>
      </div>

      {/* 3. Charger & Next Departure Grid */}
      <div className="grid grid-cols-2 gap-2 text-xs py-2 border-t border-b border-slate-100 dark:border-slate-800/80 my-1">
        {/* Charger info */}
        <div>
          <span className="block text-[10px] font-medium uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Charger
          </span>
          <span className="font-semibold text-slate-800 dark:text-slate-200 truncate block mt-0.5" title={bus.charger}>
            {bus.charger}
          </span>
        </div>

        {/* Next Departure & Countdown */}
        <div>
          <span className="block text-[10px] font-medium uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Next Departure
          </span>
          <div className="flex items-center gap-1 mt-0.5">
            <Clock className="h-3 w-3 text-slate-400 shrink-0" />
            <span className="font-semibold text-slate-800 dark:text-slate-200">
              {bus.nextDeparture}
            </span>
          </div>
          {bus.countdown && (
            <span
              className={cn(
                "inline-block text-[10px] font-bold mt-0.5",
                bus.countdown.includes("60m")
                  ? "text-orange-600 dark:text-orange-400 font-extrabold"
                  : bus.countdown.includes("Hold")
                  ? "text-rose-600 dark:text-rose-400"
                  : "text-slate-500 dark:text-slate-400"
              )}
            >
              ({bus.countdown})
            </span>
          )}
        </div>
      </div>

      {/* 4. Next Action Column / Box */}
      <div className="mt-2.5 p-2 rounded-lg bg-blue-50/60 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900/50">
        <span className="block text-[10px] font-bold uppercase tracking-wider text-[#0089FF]">
          Next Action:
        </span>
        <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 line-clamp-1 mt-0.5">
          {bus.nextAction}
        </span>
      </div>

      {/* 5. Footer: Source & Last Updated */}
      <div className="mt-3 pt-2.5 flex items-center justify-between border-t border-slate-100 dark:border-slate-800/80 text-[10px] text-slate-400 dark:text-slate-500">
        <div className="truncate pr-1">
          <span>Source: </span>
          <span className="font-medium text-slate-600 dark:text-slate-400">
            {bus.source}
          </span>
        </div>
        <div className="shrink-0 flex items-center gap-1">
          <span>Updated:</span>
          <span className="font-medium text-slate-600 dark:text-slate-400">
            {bus.lastUpdated}
          </span>
        </div>
      </div>

      {/* Hover action hint */}
      <div className="mt-2 pt-1 flex items-center justify-end text-[11px] font-semibold text-[#0089FF] opacity-0 group-hover:opacity-100 transition-opacity">
        <span className="flex items-center gap-0.5">
          Readiness Detail <ArrowRight className="h-3 w-3" />
        </span>
      </div>
    </div>
  );
}
