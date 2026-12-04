import React from "react";
import {
  type DepotAlert,
  type PilotBus,
} from "@/data/depotDashboardData";
import { cn } from "@/lib/utils";
import {
  AlertTriangle,
  Radio,
  Clock,
  ChevronRight,
  ShieldAlert,
  ExternalLink,
  ChevronLeft,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface DepotAlertsPanelProps {
  alerts: DepotAlert[];
  onSelectBusById: (busId: string) => void;
  isOpen: boolean;
  onToggle: () => void;
}

export function DepotAlertsPanel({
  alerts,
  onSelectBusById,
  isOpen,
  onToggle,
}: DepotAlertsPanelProps) {
  if (!isOpen) {
    return (
      <button
        type="button"
        onClick={onToggle}
        title="Open Alerts Panel"
        className="fixed right-0 top-1/2 -translate-y-1/2 bg-white dark:bg-slate-900 border-l border-y border-[#DFE3EB] dark:border-slate-800 rounded-l-xl p-2 shadow-md hover:bg-slate-50 dark:hover:bg-slate-800 z-20 transition-all flex flex-col items-center gap-1.5 cursor-pointer"
      >
        <ChevronLeft className="h-4 w-4 text-slate-500" />
        <div className="relative">
          <ShieldAlert className="h-4 w-4 text-rose-500" />
          <span className="absolute -top-1 -right-1 h-3 w-3 rounded-full bg-rose-500 text-white text-[9px] font-bold flex items-center justify-center">
            {alerts.length}
          </span>
        </div>
        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 [writing-mode:vertical-lr] rotate-180 py-1">
          Alerts
        </span>
      </button>
    );
  }

  return (
    <aside className="w-full lg:w-[320px] shrink-0 border-t lg:border-t-0 lg:border-l border-[#DFE3EB]/90 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col h-full select-none shadow-2xs">
      {/* Header */}
      <div className="h-[48px] min-h-[48px] px-4 border-b border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ShieldAlert className="h-4 w-4 text-rose-500" />
          <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100 tracking-tight">
            Depot Alerts
          </h2>
          <span className="h-4.5 min-w-[20px] px-1.5 rounded-full bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300 border border-rose-200 dark:border-rose-800 text-[11px] font-bold flex items-center justify-center">
            {alerts.length}
          </span>
        </div>
        <button
          type="button"
          onClick={onToggle}
          title="Collapse Panel"
          className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 p-1 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      {/* Alerts List */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
        {alerts.map((alert) => {
          const isCritical = alert.severity === "critical";
          const isUrgent = alert.severity === "urgent";

          return (
            <div
              key={alert.id}
              onClick={() => {
                if (alert.busRegistration) {
                  // extract bus id or match
                  const idMatch = alert.busRegistration.slice(-4);
                  onSelectBusById(idMatch);
                }
              }}
              className={cn(
                "group rounded-xl border p-3 transition-all duration-150 cursor-pointer",
                isCritical
                  ? "bg-rose-50/40 dark:bg-rose-950/20 border-rose-200/90 dark:border-rose-800/60 hover:border-rose-500 hover:bg-rose-50/70"
                  : isUrgent
                  ? "bg-orange-50/40 dark:bg-orange-950/20 border-orange-200/90 dark:border-orange-800/60 hover:border-orange-500 hover:bg-orange-50/70"
                  : "bg-amber-50/40 dark:bg-amber-950/20 border-amber-200/90 dark:border-amber-800/60 hover:border-amber-500 hover:bg-amber-50/70"
              )}
            >
              {/* Alert Title & Badge */}
              <div className="flex items-start justify-between gap-1.5 mb-1.5">
                <div className="flex items-center gap-1.5 min-w-0">
                  {isCritical ? (
                    <Radio className="h-3.5 w-3.5 text-rose-600 shrink-0 animate-pulse" />
                  ) : isUrgent ? (
                    <Clock className="h-3.5 w-3.5 text-orange-600 shrink-0" />
                  ) : (
                    <AlertTriangle className="h-3.5 w-3.5 text-amber-600 shrink-0" />
                  )}
                  <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100 tracking-tight leading-snug">
                    {alert.title}
                  </h3>
                </div>
                <span className="text-[10px] text-slate-400 shrink-0 font-medium">
                  {alert.timestamp}
                </span>
              </div>

              {/* Description */}
              <p className="text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">
                {alert.description}
              </p>

              {/* Action Hint */}
              <div className="mt-2.5 pt-2 border-t border-black/5 dark:border-white/5 flex items-center justify-between text-[10px]">
                <span className="font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  {alert.chargerId ? alert.location : alert.busRegistration}
                </span>
                {alert.busRegistration ? (
                  <span className="flex items-center gap-0.5 font-bold text-[#0089FF] group-hover:underline">
                    View Bus Readiness <ChevronRight className="h-3 w-3" />
                  </span>
                ) : (
                  <span className="font-medium text-rose-600 dark:text-rose-400">
                    Charger Inactive
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </aside>
  );
}
