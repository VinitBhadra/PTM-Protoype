import React, { useState } from "react";
import {
  CHARGERS_CONNECTORS,
  type ChargerConnector,
} from "@/data/masterData";
import { Zap, Search, AlertTriangle, CheckCircle2, SlidersHorizontal, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";

export function ChargersConnectorsTab() {
  const [connectors] = useState<ChargerConnector[]>(CHARGERS_CONNECTORS);
  const [searchQuery, setSearchQuery] = useState("");
  const [locationFilter, setLocationFilter] = useState<"All" | "Location A" | "Location B">("All");

  const filtered = connectors.filter((c) => {
    const matchesSearch =
      c.chargerId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.serialNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.gun.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (c.connectedBus && c.connectedBus.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesLoc = locationFilter === "All" || c.location === locationFilter;
    return matchesSearch && matchesLoc;
  });

  return (
    <div className="space-y-4">
      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-2 flex-1">
          <div className="relative w-full max-w-xs">
            <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search charger ID, serial, connected bus..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-8.5 pl-8 pr-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-[#0089FF]/30"
            />
          </div>

          <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-0.5 rounded-lg text-xs">
            {(["All", "Location A", "Location B"] as const).map((loc) => (
              <button
                key={loc}
                type="button"
                onClick={() => setLocationFilter(loc)}
                className={cn(
                  "px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors",
                  locationFilter === loc
                    ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow-2xs font-bold"
                    : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
                )}
              >
                {loc}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-500 font-semibold">
            {filtered.length} of {connectors.length} Connectors (8 Chargers)
          </span>
        </div>
      </div>

      {/* Chargers & Connectors Table */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-white dark:bg-slate-900 shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/50 text-slate-500 font-semibold text-[11px]">
                <th className="py-2.5 px-3">Charger ID & Gun</th>
                <th className="py-2.5 px-3">Location & Gate</th>
                <th className="py-2.5 px-3">Hardware Model & Serial</th>
                <th className="py-2.5 px-3 text-center">Power Rating</th>
                <th className="py-2.5 px-3">Protocol & Comm</th>
                <th className="py-2.5 px-3">Current Status</th>
                <th className="py-2.5 px-3">Connected Vehicle</th>
                <th className="py-2.5 px-3 text-center">Allocation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {filtered.map((c, idx) => {
                const isFault = c.status === "Fault" || c.commStatus === "Communication Loss";
                const isCharging = c.status === "Charging";

                return (
                  <tr
                    key={`${c.chargerId}-${c.gun}-${idx}`}
                    className={cn(
                      "hover:bg-slate-50/60 dark:hover:bg-slate-800/30 transition-colors",
                      isFault && "bg-rose-50/30 dark:bg-rose-950/20"
                    )}
                  >
                    {/* Charger ID & Gun */}
                    <td className="py-2.5 px-3">
                      <div className="flex items-center gap-1.5">
                        <Zap className={cn("h-3.5 w-3.5", isFault ? "text-rose-500" : isCharging ? "text-[#0089FF]" : "text-emerald-500")} />
                        <span className="font-mono font-bold text-slate-900 dark:text-slate-100">
                          {c.chargerId}
                        </span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded font-mono font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                          {c.gun}
                        </span>
                      </div>
                    </td>

                    {/* Location & Gate */}
                    <td className="py-2.5 px-3">
                      <div className="font-medium text-slate-800 dark:text-slate-200">
                        {c.location}
                      </div>
                      <span className="text-[10px] text-slate-400">
                        {c.gate}
                      </span>
                    </td>

                    {/* Model & Serial */}
                    <td className="py-2.5 px-3">
                      <div className="font-medium text-slate-700 dark:text-slate-300">
                        {c.model}
                      </div>
                      <span className="font-mono text-[10px] text-slate-400">
                        SN: {c.serialNumber}
                      </span>
                    </td>

                    {/* Power Rating */}
                    <td className="py-2.5 px-3 text-center">
                      <span className="font-mono font-bold text-slate-900 dark:text-slate-100">
                        {c.ratedKw} kW
                      </span>
                      <span className="block text-[10px] text-slate-400">
                        {c.connectorType} • {c.maxCurrentA}A
                      </span>
                    </td>

                    {/* Protocol & Comm */}
                    <td className="py-2.5 px-3">
                      <div className="flex items-center gap-1.5">
                        <span className={cn(
                          "h-2 w-2 rounded-full",
                          c.commStatus === "Online" ? "bg-emerald-500" : "bg-rose-500 animate-pulse"
                        )} />
                        <span className={cn(
                          "font-medium text-[11px]",
                          c.commStatus === "Online" ? "text-slate-700 dark:text-slate-300" : "text-rose-600 font-bold"
                        )}>
                          {c.commStatus}
                        </span>
                      </div>
                      <span className="block text-[10px] text-slate-400 font-mono">
                        {c.protocol} • {c.lastData}
                      </span>
                    </td>

                    {/* Status Badge */}
                    <td className="py-2.5 px-3">
                      <span className={cn(
                        "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border",
                        c.status === "Charging"
                          ? "bg-blue-50 dark:bg-blue-950 text-[#0089FF] border-blue-200 dark:border-blue-900"
                          : c.status === "Allocated"
                          ? "bg-amber-50 dark:bg-amber-950 text-amber-700 border-amber-200 dark:border-amber-900"
                          : c.status === "Available"
                          ? "bg-emerald-50 dark:bg-emerald-950 text-emerald-700 border-emerald-200 dark:border-emerald-800"
                          : "bg-rose-50 dark:bg-rose-950 text-rose-700 border-rose-200 dark:border-rose-900"
                      )}>
                        {c.status}
                      </span>
                    </td>

                    {/* Connected Vehicle */}
                    <td className="py-2.5 px-3 font-mono font-semibold text-slate-700 dark:text-slate-300">
                      {c.connectedBus ? (
                        <span className="text-[#0089FF] font-bold">
                          {c.connectedBus}
                        </span>
                      ) : (
                        <span className="text-slate-400 font-sans text-[11px]">—</span>
                      )}
                    </td>

                    {/* Enabled for Allocation */}
                    <td className="py-2.5 px-3 text-center">
                      <span className={cn(
                        "inline-block px-2 py-0.5 rounded text-[10px] font-bold",
                        c.enabledForAllocation
                          ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                          : "bg-slate-100 text-slate-500 dark:bg-slate-800"
                      )}>
                        {c.enabledForAllocation ? "Enabled" : "Skipped"}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
