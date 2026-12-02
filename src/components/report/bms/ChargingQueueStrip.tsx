import React from "react";
import { cn } from "@/lib/utils";
import { Bus, Clock, BatteryCharging, ArrowRight, AlertTriangle, CheckCircle2 } from "lucide-react";
import { CHARGING_QUEUE_BUSES, type QueueBus } from "@/data/chargingControlData";

interface ChargingQueueStripProps {
  onSelectBus?: (bus: QueueBus) => void;
}

export function ChargingQueueStrip({ onSelectBus }: ChargingQueueStripProps) {
  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-[#FAFBFD] dark:bg-slate-900/60 p-3 sm:p-3.5 shadow-2xs">
      <div className="flex items-center justify-between mb-2 pb-1.5 border-b border-slate-200/80 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Charging Allocation Queue
          </span>
          <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
            Next 3 Buses Needing Charge
          </span>
        </div>
        <span className="text-[11px] text-slate-400">
          Ranked by energy deficit & departure schedule
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
        {CHARGING_QUEUE_BUSES.map((bus) => {
          const isHold = bus.status === "On Hold";
          const isCritical = bus.soc < 30;

          return (
            <div
              key={bus.id}
              onClick={() => onSelectBus && onSelectBus(bus)}
              className={cn(
                "p-2.5 rounded-lg border transition-all duration-150 cursor-pointer flex flex-col justify-between text-xs",
                isHold
                  ? "border-rose-200 bg-rose-50/30 dark:border-rose-900/40 dark:bg-rose-950/20"
                  : isCritical
                  ? "border-amber-200 bg-amber-50/30 dark:border-amber-900/40 dark:bg-amber-950/20 hover:border-amber-400"
                  : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-[#0089FF]"
              )}
            >
              <div className="flex items-start justify-between gap-1 mb-1">
                <div className="flex items-center gap-1.5">
                  <span className="h-4.5 w-4.5 rounded bg-slate-100 dark:bg-slate-800 text-[10px] font-bold flex items-center justify-center shrink-0">
                    #{bus.priorityRank}
                  </span>
                  <span className="font-mono font-bold text-slate-900 dark:text-slate-100">
                    {bus.registration}
                  </span>
                </div>
                <span
                  className={cn(
                    "font-mono font-black text-xs",
                    isCritical
                      ? "text-rose-600 dark:text-rose-400"
                      : "text-amber-600 dark:text-amber-400"
                  )}
                >
                  {bus.soc}% SOC
                </span>
              </div>

              <div className="text-[11px] text-slate-500 dark:text-slate-400 space-y-0.5">
                <div className="flex justify-between">
                  <span>Duty {bus.duty} • {bus.route}</span>
                  <span>Dep: {bus.nextDeparture} ({bus.countdown})</span>
                </div>
                <div className="font-semibold text-slate-700 dark:text-slate-300 truncate" title={bus.note}>
                  {bus.note}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
