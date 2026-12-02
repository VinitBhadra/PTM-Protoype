import React from "react";
import { cn } from "@/lib/utils";
import { Zap, Clock, BatteryCharging, AlertTriangle, CheckCircle2, ChevronRight, Bus } from "lucide-react";
import type { ChargingGun } from "@/data/chargingControlData";

interface ChargingGunTileProps {
  gun: ChargingGun;
  isUnitFaulted?: boolean;
  onClick: () => void;
}

export function ChargingGunTile({
  gun,
  isUnitFaulted,
  onClick,
}: ChargingGunTileProps) {
  const isCharging = gun.status === "charging";
  const isAvailable = gun.status === "available";
  const isAllocated = gun.status === "allocated";
  const isFault = gun.status === "fault" || isUnitFaulted;

  const getStatusBadge = () => {
    if (isFault) {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300 border border-rose-200 dark:border-rose-800">
          <AlertTriangle className="h-3 w-3" />
          Fault
        </span>
      );
    }
    if (isCharging) {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-[#0089FF] dark:bg-blue-950 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
          <Zap className="h-3 w-3 animate-pulse" />
          Charging
        </span>
      );
    }
    if (isAllocated) {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
          <Clock className="h-3 w-3" />
          Allocated
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
        <CheckCircle2 className="h-3 w-3" />
        Available
      </span>
    );
  };

  return (
    <div
      onClick={onClick}
      className={cn(
        "rounded-xl border p-3 flex flex-col justify-between transition-all duration-150 cursor-pointer select-none",
        isFault
          ? "border-slate-300 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-900/40 text-slate-400 opacity-75"
          : isCharging
          ? "border-blue-200/90 dark:border-blue-900/60 bg-blue-50/20 dark:bg-blue-950/20 hover:border-[#0089FF] hover:shadow-xs"
          : isAllocated
          ? "border-amber-200/90 dark:border-amber-900/60 bg-amber-50/20 dark:bg-amber-950/20 hover:border-amber-400 hover:shadow-xs"
          : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 hover:border-emerald-400 hover:shadow-xs"
      )}
    >
      {/* 1. Gun Header */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-1.5">
          <span className="font-mono text-xs font-black text-slate-800 dark:text-slate-200">
            {gun.label}
          </span>
          {isCharging && (
            <span className="h-2 w-2 rounded-full bg-[#0089FF] animate-ping" />
          )}
        </div>
        {getStatusBadge()}
      </div>

      {/* 2. Connected Bus & Telemetry Readouts */}
      <div className="space-y-1.5 my-1">
        {gun.connectedBus ? (
          <div>
            <div className="flex items-center gap-1.5">
              <Bus className="h-3.5 w-3.5 text-[#0089FF] shrink-0" />
              <span className="font-mono text-xs font-bold text-slate-900 dark:text-slate-100 truncate">
                {gun.connectedBus}
              </span>
            </div>
            {gun.busDuty && (
              <span className="text-[10px] text-slate-400 pl-5 block">
                Duty {gun.busDuty}
              </span>
            )}
          </div>
        ) : (
          <div className="text-xs text-slate-400 italic py-0.5">
            {isFault ? "Connector Fault" : "No vehicle connected"}
          </div>
        )}

        {/* Live Power & SOC */}
        {isCharging ? (
          <div className="pt-1.5 border-t border-slate-100 dark:border-slate-800/80">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[11px] font-bold text-[#0089FF] flex items-center gap-1">
                <Zap className="h-3.5 w-3.5" />
                {gun.livePowerKw.toFixed(1)} kW
              </span>
              {gun.soc !== undefined && (
                <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
                  {gun.soc}% SOC
                </span>
              )}
            </div>

            {/* Small SOC Bar */}
            {gun.soc !== undefined && (
              <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden mt-1">
                <div
                  className="h-full bg-[#0089FF]"
                  style={{ width: `${gun.soc}%` }}
                />
              </div>
            )}
          </div>
        ) : isAllocated ? (
          <div className="text-[11px] text-amber-700 dark:text-amber-300 font-semibold pt-1 border-t border-slate-100 dark:border-slate-800">
            <span>SOC: {gun.soc}% • Ready to plug</span>
          </div>
        ) : null}
      </div>

      {/* 3. Gun Footer: Elapsed Time */}
      <div className="mt-2 pt-1.5 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-[10px] text-slate-400">
        <div className="flex items-center gap-1">
          <Clock className="h-3 w-3" />
          <span>{gun.elapsedTime || "Idle"}</span>
        </div>
        <span className="font-semibold text-[#0089FF] flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
          Session Detail <ChevronRight className="h-3 w-3" />
        </span>
      </div>
    </div>
  );
}
