import React from "react";
import { cn } from "@/lib/utils";
import { Zap, AlertTriangle, Radio } from "lucide-react";
import { ChargingGunTile } from "./ChargingGunTile";
import type { ChargerUnit, ChargingGun } from "@/data/chargingControlData";

interface ChargerCardProps {
  charger: ChargerUnit;
  onSelectGun: (charger: ChargerUnit, gun: ChargingGun) => void;
}

export function ChargerCard({ charger, onSelectGun }: ChargerCardProps) {
  const isFaulted = charger.isFaulted || charger.id === "CH-B2";
  const isDualGunCharging =
    charger.gunA.status === "charging" &&
    charger.gunB.status === "charging" &&
    charger.gunA.connectedBus === charger.gunB.connectedBus;

  return (
    <div
      className={cn(
        "rounded-xl border bg-white dark:bg-slate-900 p-3.5 shadow-2xs transition-all duration-150 flex flex-col justify-between",
        isFaulted
          ? "border-slate-300 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/40 opacity-70 grayscale-[30%]"
          : isDualGunCharging
          ? "border-blue-300 dark:border-blue-800 ring-1 ring-blue-400/30 shadow-xs"
          : "border-slate-200 dark:border-slate-800 hover:border-slate-300"
      )}
    >
      {/* 1. Charger Unit Header */}
      <div className="flex items-start justify-between pb-2.5 mb-2.5 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <div
            className={cn(
              "flex h-7 w-7 items-center justify-center rounded-lg font-mono text-xs font-bold shrink-0",
              isFaulted
                ? "bg-slate-200 text-slate-500 dark:bg-slate-800"
                : isDualGunCharging
                ? "bg-blue-100 text-[#0089FF] dark:bg-blue-950"
                : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
            )}
          >
            <Zap className="h-4 w-4" />
          </div>

          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-mono text-sm font-black text-slate-900 dark:text-slate-100 tracking-tight">
                {charger.name}
              </span>
              <span className="text-[10px] text-slate-400 font-semibold">
                {charger.maxPowerKw} kW
              </span>
            </div>
            <span className="text-[10px] text-slate-400 block">
              {charger.model}
            </span>
          </div>
        </div>

        {/* Dual Gun / Fault Tags */}
        <div>
          {isFaulted ? (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300 border border-rose-200 dark:border-rose-800">
              <AlertTriangle className="h-3 w-3" />
              Communication Loss
            </span>
          ) : isDualGunCharging ? (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-blue-100 text-[#0089FF] dark:bg-blue-950 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
              <Zap className="h-3 w-3 animate-pulse" />
              Dual-Gun Active
            </span>
          ) : (
            <span className="text-[10px] font-semibold text-slate-400">
              2x CCS2 Guns
            </span>
          )}
        </div>
      </div>

      {/* 2. Gun Tiles (A and B) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <ChargingGunTile
          gun={charger.gunA}
          isUnitFaulted={isFaulted}
          onClick={() => onSelectGun(charger, charger.gunA)}
        />
        <ChargingGunTile
          gun={charger.gunB}
          isUnitFaulted={isFaulted}
          onClick={() => onSelectGun(charger, charger.gunB)}
        />
      </div>
    </div>
  );
}
