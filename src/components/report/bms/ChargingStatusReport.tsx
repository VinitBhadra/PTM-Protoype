import React, { useState, useMemo } from "react";
import {
  INITIAL_CHARGERS,
  type ChargerUnit,
  type ChargingGun,
  type QueueBus,
} from "@/data/chargingControlData";
import { ChargerCard } from "./ChargerCard";
import { ChargingTable } from "./ChargingTable";
import { ChargingQueueStrip } from "./ChargingQueueStrip";
import { ChargingSessionModal } from "./ChargingSessionModal";
import { cn } from "@/lib/utils";
import {
  Zap,
  LayoutGrid,
  List,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  TrendingUp,
  MapPin,
  Clock,
  BatteryCharging,
} from "lucide-react";
import { toast } from "sonner";

export function ChargingStatusReport() {
  const [chargers, setChargers] = useState<ChargerUnit[]>(INITIAL_CHARGERS);
  const [viewMode, setViewMode] = useState<"live" | "table">("live");
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Selected session modal state
  const [selectedCharger, setSelectedCharger] = useState<ChargerUnit | null>(null);
  const [selectedGun, setSelectedGun] = useState<ChargingGun | null>(null);

  // Separate Location A and Location B
  const locationAChargers = useMemo(() => {
    return chargers.filter((c) => c.location === "Location A");
  }, [chargers]);

  const locationBChargers = useMemo(() => {
    return chargers.filter((c) => c.location === "Location B");
  }, [chargers]);

  // Telemetry refresh simulation
  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
      toast.success("Charger telemetry refreshed", {
        description: "OCPP 1.6J live power & connector statuses synced.",
      });
    }, 400);
  };

  const handleSelectGun = (charger: ChargerUnit, gun: ChargingGun) => {
    setSelectedCharger(charger);
    setSelectedGun(gun);
  };

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden bg-[#F0F0F0] dark:bg-slate-950 p-[10px] font-sans select-none">
      <div className="relative flex h-full min-h-0 flex-1 flex-col overflow-y-auto bg-white dark:bg-slate-900 rounded-xl border border-[#DFE3EB]/80 dark:border-slate-800 shadow-2xs p-4 sm:p-5 space-y-4">
      {/* 1. Header Toolbar with Title, KPI Chips, and View Mode Toggle */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 dark:bg-blue-950 text-[#0089FF] border border-blue-200/80 dark:border-blue-900">
              <Zap className="h-4 w-4" />
            </div>
            <h1 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 tracking-tight">
              Charging Status
            </h1>
            <span className="text-xs font-semibold text-slate-400">
              BMS • Depot Charging Control Board
            </span>
          </div>
        </div>

        {/* Header KPI Chips required by prompt */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Chip 1: Connectors available 12 of 16 */}
          <div className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg border border-emerald-200/90 dark:border-emerald-800 bg-emerald-50/80 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200 text-xs font-bold">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
            <span>Connectors available 12 of 16</span>
          </div>

          {/* Chip 2: Charging 4 guns on 3 buses */}
          <div className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg border border-blue-200/90 dark:border-blue-800 bg-blue-50/80 dark:bg-blue-950/40 text-[#0089FF] dark:text-blue-200 text-xs font-bold">
            <Zap className="h-3.5 w-3.5 text-[#0089FF] animate-pulse" />
            <span>Charging 4 guns on 3 buses</span>
          </div>

          {/* Chip 3: Faulted 2 */}
          <div className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg border border-rose-200/90 dark:border-rose-800 bg-rose-50/80 dark:bg-rose-950/40 text-rose-800 dark:text-rose-200 text-xs font-bold">
            <AlertTriangle className="h-3.5 w-3.5 text-rose-600" />
            <span>Faulted 2</span>
          </div>

          {/* Chip 4: Utilisation today 41% */}
          <div className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-bold shadow-2xs">
            <TrendingUp className="h-3.5 w-3.5 text-slate-500" />
            <span>Utilisation today 41%</span>
          </div>

          {/* Refresh Action */}
          <button
            type="button"
            onClick={handleRefresh}
            title="Refresh charger telemetry"
            className="h-8 w-8 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer shadow-2xs active:scale-95"
          >
            <RefreshCw
              className={cn(
                "h-3.5 w-3.5",
                isRefreshing && "animate-spin text-[#0089FF]"
              )}
            />
          </button>

          {/* View Mode Toggle: Live vs Table */}
          <div className="flex items-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-0.5 h-8 shadow-2xs">
            <button
              type="button"
              onClick={() => setViewMode("live")}
              className={cn(
                "h-7 px-2.5 rounded-md flex items-center gap-1 text-xs font-bold transition-colors cursor-pointer",
                viewMode === "live"
                  ? "bg-slate-100 dark:bg-slate-700 text-[#0089FF] shadow-2xs"
                  : "text-slate-500 hover:text-slate-800"
              )}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              <span>Live View</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("table")}
              className={cn(
                "h-7 px-2.5 rounded-md flex items-center gap-1 text-xs font-bold transition-colors cursor-pointer",
                viewMode === "table"
                  ? "bg-slate-100 dark:bg-slate-700 text-[#0089FF] shadow-2xs"
                  : "text-slate-500 hover:text-slate-800"
              )}
            >
              <List className="h-3.5 w-3.5" />
              <span>Table View</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. Top Strip: Next Three Buses Needing Charge from the Queue */}
      <ChargingQueueStrip
        onSelectBus={(b) => {
          toast.info(`Queue rank #${b.priorityRank}: ${b.registration}`, {
            description: b.note,
          });
        }}
      />

      {/* 3. Main Area: Live View (2 Columns) vs Table View */}
      {viewMode === "live" ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
          {/* Column 1: Location A (Gate 1) */}
          <div className="space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-[#0089FF]" />
                <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  Location A (Gate 1)
                </h2>
                <span className="text-[11px] font-semibold text-slate-400">
                  4 Chargers • 8 Connectors
                </span>
              </div>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-50 text-[#0089FF] dark:bg-blue-950">
                Primary Charging Bay
              </span>
            </div>

            <div className="space-y-3">
              {locationAChargers.map((charger) => (
                <ChargerCard
                  key={charger.id}
                  charger={charger}
                  onSelectGun={handleSelectGun}
                />
              ))}
            </div>
          </div>

          {/* Column 2: Location B (Gate 2) */}
          <div className="space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-amber-500" />
                <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  Location B (Gate 2)
                </h2>
                <span className="text-[11px] font-semibold text-slate-400">
                  4 Chargers • 8 Connectors
                </span>
              </div>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-50 text-amber-700 dark:bg-amber-950">
                +1.2 km gate access
              </span>
            </div>

            <div className="space-y-3">
              {locationBChargers.map((charger) => (
                <ChargerCard
                  key={charger.id}
                  charger={charger}
                  onSelectGun={handleSelectGun}
                />
              ))}
            </div>
          </div>
        </div>
      ) : (
        <ChargingTable
          chargers={chargers}
          onSelectGun={handleSelectGun}
        />
      )}
      </div>

      {/* 4. Session Detail Modal (Opens when clicking any gun tile or table row) */}
      <ChargingSessionModal
        charger={selectedCharger}
        gun={selectedGun}
        open={Boolean(selectedGun)}
        onClose={() => {
          setSelectedCharger(null);
          setSelectedGun(null);
        }}
      />
    </div>
  );
}
