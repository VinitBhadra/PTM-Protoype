import React, { useState } from "react";
import {
  CHARGING_LOCATIONS,
  LOCATION_PENALTY_MATRIX,
  type ChargingLocation,
} from "@/data/masterData";
import { MapPin, Zap, Clock, ShieldCheck, ArrowRight, Building2, Search, SlidersHorizontal, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

export function ChargingLocationsTab() {
  const [locations] = useState<ChargingLocation[]>(CHARGING_LOCATIONS);
  const [searchQuery, setSearchQuery] = useState("");

  const filtered = locations.filter(
    (l) =>
      l.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      l.gate.toLowerCase().includes(searchQuery.toLowerCase()) ||
      l.address.toLowerCase().includes(searchQuery.toLowerCase()) ||
      l.code.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-4">
      {/* Search and Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2 max-w-sm flex-1">
          <div className="relative w-full">
            <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search charging locations by code, gate, address..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-8.5 pl-8 pr-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-[#0089FF]/30"
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-500 font-semibold">
            {locations.length} Charging Locations Registered
          </span>
        </div>
      </div>

      {/* Locations Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((loc) => (
          <div
            key={loc.id}
            className="flex flex-col p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs hover:border-slate-300 dark:hover:border-slate-700 transition-all text-xs"
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 dark:bg-blue-950 text-[#0089FF] border border-blue-200 dark:border-blue-900">
                  <MapPin className="h-4 w-4" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold text-slate-900 dark:text-slate-100 text-sm">
                      {loc.name}
                    </span>
                    <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                      {loc.code}
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-500 font-medium">
                    {loc.gate} • {loc.depot}
                  </span>
                </div>
              </div>

              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold border border-emerald-200 dark:border-emerald-800">
                <ShieldCheck className="h-3 w-3" />
                {loc.status}
              </span>
            </div>

            {/* Address & Note */}
            <div className="py-2.5 space-y-1 text-[11px]">
              <div className="text-slate-600 dark:text-slate-400">
                <strong className="text-slate-700 dark:text-slate-300">Address:</strong> {loc.address}
              </div>
              <div className="text-slate-500 italic">
                "{loc.routeNote}"
              </div>
            </div>

            {/* Technical Parameters */}
            <div className="grid grid-cols-3 gap-2 py-2.5 border-t border-slate-100 dark:border-slate-800 text-center bg-slate-50/60 dark:bg-slate-800/30 rounded-lg">
              <div>
                <span className="block text-[10px] font-semibold text-slate-400 uppercase">
                  Chargers
                </span>
                <span className="font-mono font-bold text-slate-900 dark:text-slate-100 text-sm">
                  {loc.chargersCount} Units
                </span>
              </div>
              <div>
                <span className="block text-[10px] font-semibold text-slate-400 uppercase">
                  Connectors
                </span>
                <span className="font-mono font-bold text-slate-900 dark:text-slate-100 text-sm">
                  {loc.connectorsCount} Guns
                </span>
              </div>
              <div>
                <span className="block text-[10px] font-semibold text-slate-400 uppercase">
                  Grid Capacity
                </span>
                <span className="font-mono font-bold text-[#0089FF] text-sm">
                  {loc.gridPowerKw} kW
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2.5 mt-auto text-[10.5px] text-slate-400">
              <span>Operating Hours: <strong>{loc.operatingHours}</strong></span>
              <span>Valid From: {loc.validFrom}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Travel Penalty Matrix Card */}
      <div className="p-4 rounded-xl border border-indigo-200/80 dark:border-indigo-900/60 bg-indigo-50/40 dark:bg-indigo-950/20 text-xs space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded-md bg-indigo-100 dark:bg-indigo-900/60 text-indigo-600">
              <Zap className="h-3.5 w-3.5" />
            </div>
            <h4 className="font-bold text-indigo-950 dark:text-indigo-100 text-xs">
              Location Travel Penalty Matrix (UC-02 Parameter)
            </h4>
          </div>
          <span className="text-[10.5px] font-bold text-indigo-600 dark:text-indigo-300 bg-white dark:bg-slate-900 px-2 py-0.5 rounded border border-indigo-200 dark:border-indigo-800">
            Active in Allocation Engine
          </span>
        </div>

        <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
          The dispatch optimizer applies this penalty matrix when evaluating whether to route an electric bus between Gate 1 and Gate 2:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-indigo-100 dark:border-indigo-900 flex items-center justify-between">
            <div>
              <span className="font-bold text-slate-900 dark:text-slate-100 text-xs">
                Location A (Gate 1) → Location B (Gate 2)
              </span>
              <p className="text-[10.5px] text-slate-500">
                {LOCATION_PENALTY_MATRIX.fromLocationA.toLocationB.penaltyDescription}
              </p>
            </div>
            <div className="text-right">
              <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400 text-xs">
                +{LOCATION_PENALTY_MATRIX.fromLocationA.toLocationB.extraDistanceKm} km
              </span>
              <span className="block text-[10px] text-slate-400">
                +{LOCATION_PENALTY_MATRIX.fromLocationA.toLocationB.extraTimeMinutes} min delay
              </span>
            </div>
          </div>

          <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-indigo-100 dark:border-indigo-900 flex items-center justify-between">
            <div>
              <span className="font-bold text-slate-900 dark:text-slate-100 text-xs">
                Location B (Gate 2) → Location A (Gate 1)
              </span>
              <p className="text-[10.5px] text-slate-500">
                {LOCATION_PENALTY_MATRIX.fromLocationB.toLocationA.penaltyDescription}
              </p>
            </div>
            <div className="text-right">
              <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400 text-xs">
                +{LOCATION_PENALTY_MATRIX.fromLocationB.toLocationA.extraDistanceKm} km
              </span>
              <span className="block text-[10px] text-slate-400">
                +{LOCATION_PENALTY_MATRIX.fromLocationB.toLocationA.extraTimeMinutes} min delay
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
