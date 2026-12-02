import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Zap,
  BatteryCharging,
  Clock,
  User,
  CreditCard,
  Gauge,
  Activity,
  AlertTriangle,
  CheckCircle2,
  Bus,
  MapPin,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { ChargerUnit, ChargingGun } from "@/data/chargingControlData";

interface ChargingSessionModalProps {
  charger: ChargerUnit | null;
  gun: ChargingGun | null;
  open: boolean;
  onClose: () => void;
}

export function ChargingSessionModal({
  charger,
  gun,
  open,
  onClose,
}: ChargingSessionModalProps) {
  if (!charger || !gun) return null;

  const isCharging = gun.status === "charging";
  const isAllocated = gun.status === "allocated";
  const isFault = gun.status === "fault";

  return (
    <Dialog open={open} onOpenChange={(val) => !val && onClose()}>
      <DialogContent className="sm:max-w-lg bg-white dark:bg-slate-900 border-[#DFE3EB] dark:border-slate-800 p-0 overflow-hidden select-none">
        {/* Header */}
        <DialogHeader className="p-4 border-b border-slate-100 dark:border-slate-800 bg-[#FAFBFD] dark:bg-slate-950/60">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2.5">
              <div
                className={cn(
                  "h-9 w-9 rounded-lg flex items-center justify-center font-bold text-sm",
                  isCharging
                    ? "bg-blue-50 text-[#0089FF] dark:bg-blue-950 border border-blue-200"
                    : isFault
                    ? "bg-rose-50 text-rose-600 dark:bg-rose-950 border border-rose-200"
                    : "bg-slate-100 text-slate-700 dark:bg-slate-800"
                )}
              >
                <Zap className={cn("h-5 w-5", isCharging && "animate-pulse")} />
              </div>
              <div>
                <DialogTitle className="text-base font-bold text-slate-900 dark:text-slate-100">
                  {charger.name} • {gun.label} Session Detail
                </DialogTitle>
                <p className="text-xs text-slate-500 mt-0.5">
                  {charger.location} ({charger.gate}) • {charger.model} ({charger.maxPowerKw} kW)
                </p>
              </div>
            </div>

            <span
              className={cn(
                "px-2.5 py-0.5 rounded-full border text-xs font-bold uppercase",
                isCharging
                  ? "bg-blue-50 text-[#0089FF] border-blue-200 dark:bg-blue-950/60"
                  : isAllocated
                  ? "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60"
                  : isFault
                  ? "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60"
                  : "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60"
              )}
            >
              {gun.statusLabel}
            </span>
          </div>
        </DialogHeader>

        {/* Modal Body */}
        <div className="p-4 sm:p-5 space-y-4 max-h-[75vh] overflow-y-auto">
          {/* Fault Banner if any */}
          {isFault && (
            <div className="p-3 rounded-xl border border-rose-200 bg-rose-50/70 dark:bg-rose-950/40 text-xs text-rose-800 dark:text-rose-200 flex items-start gap-2.5">
              <AlertTriangle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <strong className="block font-bold">Charger Communication Loss</strong>
                <span>
                  Charger offline since {gun.faultSince || "21 Oct 17:42"}. Allocation engine is currently skipping connectors on this unit.
                </span>
              </div>
            </div>
          )}

          {/* Connected Vehicle Section */}
          <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 space-y-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
              Connected Vehicle
            </span>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bus className="h-4 w-4 text-[#0089FF]" />
                <span className="font-mono text-sm font-bold text-slate-900 dark:text-slate-100">
                  {gun.connectedBus || "No Vehicle Connected"}
                </span>
              </div>
              {gun.busDuty && (
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Duty {gun.busDuty}
                </span>
              )}
            </div>

            {/* SOC Progress if connected */}
            {gun.soc !== undefined && (
              <div className="pt-2 border-t border-slate-200/80 dark:border-slate-700/80">
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    State of Charge (SOC)
                  </span>
                  <div className="flex items-baseline gap-1">
                    <span className="font-mono font-bold text-[#0089FF] text-sm">
                      {gun.soc}%
                    </span>
                    {gun.targetSoc && (
                      <span className="text-[10px] text-slate-400">
                        / target {gun.targetSoc}%
                      </span>
                    )}
                  </div>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                  <div
                    className="h-full bg-[#0089FF] transition-all"
                    style={{ width: `${gun.soc}%` }}
                  />
                </div>
                {gun.startSoc !== undefined && (
                  <span className="text-[10px] text-slate-400 mt-1 block">
                    Session started at {gun.startSoc}% SOC
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Live Telemetry Meters (Voltage, Current, Power, Energy) */}
          {isCharging && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
              <div className="p-2.5 rounded-lg bg-blue-50/60 dark:bg-blue-950/40 border border-blue-100 dark:border-blue-900/40">
                <span className="text-[10px] uppercase font-bold text-[#0089FF] block">
                  Live Power
                </span>
                <span className="text-base font-black font-mono text-slate-900 dark:text-slate-100 block mt-0.5">
                  {gun.livePowerKw}
                </span>
                <span className="text-[10px] text-slate-400">kW</span>
              </div>

              <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">
                  DC Voltage
                </span>
                <span className="text-base font-black font-mono text-slate-900 dark:text-slate-100 block mt-0.5">
                  {gun.voltageV || 708.9}
                </span>
                <span className="text-[10px] text-slate-400">V</span>
              </div>

              <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">
                  DC Current
                </span>
                <span className="text-base font-black font-mono text-slate-900 dark:text-slate-100 block mt-0.5">
                  {gun.currentA || 126.5}
                </span>
                <span className="text-[10px] text-slate-400">A</span>
              </div>

              <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">
                  Energy Added
                </span>
                <span className="text-base font-black font-mono text-emerald-600 block mt-0.5">
                  {gun.energyKwh || 1.11}
                </span>
                <span className="text-[10px] text-slate-400">kWh</span>
              </div>
            </div>
          )}

          {/* Session Metadata Grid */}
          <div className="grid grid-cols-2 gap-2 text-xs border border-slate-200 dark:border-slate-800 rounded-xl p-3">
            <div>
              <span className="text-[10px] text-slate-400 block uppercase font-semibold">
                Start Time / Elapsed
              </span>
              <strong className="text-slate-800 dark:text-slate-200 font-mono">
                {gun.startTime || "—"} ({gun.elapsedTime || "Idle"})
              </strong>
            </div>

            <div>
              <span className="text-[10px] text-slate-400 block uppercase font-semibold">
                Authorization IC Card
              </span>
              <strong className="text-slate-800 dark:text-slate-200 font-mono">
                {gun.icCard || "Auto-Charge (OCPP)"}
              </strong>
            </div>

            <div>
              <span className="text-[10px] text-slate-400 block uppercase font-semibold">
                Shift & Operator
              </span>
              <span className="text-slate-700 dark:text-slate-300">
                {gun.shift || "Shift M"} • {gun.operator || "Rajesh Kumar"}
              </span>
            </div>

            <div>
              <span className="text-[10px] text-slate-400 block uppercase font-semibold">
                Connector Standard
              </span>
              <span className="text-slate-700 dark:text-slate-300">
                CCS2 Dual Gun (IEC 62196)
              </span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-slate-100 dark:border-slate-800 bg-[#FAFBFD] dark:bg-slate-950 flex justify-end">
          <Button variant="outline" size="sm" onClick={onClose} className="text-xs">
            Close Detail
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
