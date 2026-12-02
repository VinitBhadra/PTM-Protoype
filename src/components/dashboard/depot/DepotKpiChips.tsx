import React from "react";
import { cn } from "@/lib/utils";
import type { PilotBusStatus } from "@/data/depotDashboardData";
import {
  CheckCircle2,
  Zap,
  Clock,
  Send,
  AlertTriangle,
  XCircle,
  RotateCcw,
  Bus,
} from "lucide-react";

interface DepotKpiChipsProps {
  total: number;
  counts: Record<PilotBusStatus, number>;
  selectedStatus: PilotBusStatus | "all";
  onSelectStatus: (status: PilotBusStatus | "all") => void;
}

export function DepotKpiChips({
  total,
  counts,
  selectedStatus,
  onSelectStatus,
}: DepotKpiChipsProps) {
  const chips: {
    status: PilotBusStatus | "all";
    label: string;
    count: number;
    icon: React.ComponentType<{ className?: string }>;
    activeClass: string;
    badgeClass: string;
  }[] = [
    {
      status: "all",
      label: "All Buses",
      count: total,
      icon: Bus,
      activeClass: "bg-slate-900 text-white dark:bg-white dark:text-slate-900 border-slate-900 shadow-xs",
      badgeClass: "bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-700",
    },
    {
      status: "Ready",
      label: "Ready",
      count: counts.Ready || 0,
      icon: CheckCircle2,
      activeClass: "bg-emerald-600 text-white border-emerald-600 shadow-xs",
      badgeClass: "bg-emerald-50/80 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 border-emerald-200/90 dark:border-emerald-800/80 hover:bg-emerald-100/80",
    },
    {
      status: "Charging",
      label: "Charging",
      count: counts.Charging || 0,
      icon: Zap,
      activeClass: "bg-[#0089FF] text-white border-[#0089FF] shadow-xs",
      badgeClass: "bg-blue-50/80 text-[#0089FF] dark:bg-blue-950/40 dark:text-blue-300 border-blue-200/90 dark:border-blue-800/80 hover:bg-blue-100/80",
    },
    {
      status: "Allocated",
      label: "Allocated",
      count: counts.Allocated || 0,
      icon: Clock,
      activeClass: "bg-amber-600 text-white border-amber-600 shadow-xs",
      badgeClass: "bg-amber-50/80 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300 border-amber-200/90 dark:border-amber-800/80 hover:bg-amber-100/80",
    },
    {
      status: "Dispatched",
      label: "Dispatched",
      count: counts.Dispatched || 0,
      icon: Send,
      activeClass: "bg-indigo-600 text-white border-indigo-600 shadow-xs",
      badgeClass: "bg-indigo-50/80 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-300 border-indigo-200/90 dark:border-indigo-800/80 hover:bg-indigo-100/80",
    },
    {
      status: "Hold",
      label: "Hold",
      count: counts.Hold || 0,
      icon: AlertTriangle,
      activeClass: "bg-rose-600 text-white border-rose-600 shadow-xs",
      badgeClass: "bg-rose-50/80 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300 border-rose-200/90 dark:border-rose-800/80 hover:bg-rose-100/80",
    },
    {
      status: "Not Ready",
      label: "Not Ready",
      count: counts["Not Ready"] || 0,
      icon: XCircle,
      activeClass: "bg-orange-600 text-white border-orange-600 shadow-xs",
      badgeClass: "bg-orange-50/80 text-orange-700 dark:bg-orange-950/40 dark:text-orange-300 border-orange-200/90 dark:border-orange-800/80 hover:bg-orange-100/80",
    },
    {
      status: "Returned",
      label: "Returned",
      count: counts.Returned || 0,
      icon: RotateCcw,
      activeClass: "bg-slate-700 text-white border-slate-700 shadow-xs",
      badgeClass: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-200/80",
    },
  ];

  return (
    <div className="flex items-center gap-2 overflow-x-auto py-2.5 px-4 sm:px-5 border-b border-[#DFE3EB]/70 dark:border-slate-800 bg-[#FAFBFD] dark:bg-slate-900/50 scrollbar-none select-none">
      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 shrink-0 mr-1 hidden md:inline-block">
        Pilot Fleet ({total}):
      </span>
      {chips.map((chip) => {
        const Icon = chip.icon;
        const isSelected = selectedStatus === chip.status;
        return (
          <button
            key={chip.status}
            type="button"
            onClick={() => onSelectStatus(isSelected && chip.status !== "all" ? "all" : chip.status)}
            className={cn(
              "inline-flex items-center gap-1.5 h-7 px-2.5 rounded-lg border text-xs font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0 active:scale-95",
              isSelected
                ? chip.activeClass
                : cn("border", chip.badgeClass)
            )}
          >
            <Icon className={cn("h-3.5 w-3.5", isSelected ? "text-white" : "")} />
            <span>{chip.label}</span>
            <span
              className={cn(
                "h-4 min-w-[18px] px-1 rounded-full text-[10px] font-bold flex items-center justify-center ml-0.5",
                isSelected
                  ? "bg-white/25 text-white"
                  : "bg-black/5 dark:bg-white/10"
              )}
            >
              {chip.count}
            </span>
          </button>
        );
      })}
    </div>
  );
}
