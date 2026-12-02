import React, { useState, useEffect } from "react";
import { X, RotateCcw, Check, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import type { PilotBusStatus } from "@/data/depotDashboardData";

export interface DepotFilterState {
  searchQuery: string;
  status: PilotBusStatus[];
  route: string[];
  chargerLocation: ("Location A" | "Location B" | "None")[];
}

export const DEFAULT_DEPOT_FILTERS: DepotFilterState = {
  searchQuery: "",
  status: [],
  route: [],
  chargerLocation: [],
};

interface DepotFilterDrawerProps {
  open: boolean;
  onClose: () => void;
  filters: DepotFilterState;
  onApply: (next: DepotFilterState) => void;
  availableRoutes: string[];
}

export function DepotFilterDrawer({
  open,
  onClose,
  filters,
  onApply,
  availableRoutes,
}: DepotFilterDrawerProps) {
  const [local, setLocal] = useState<DepotFilterState>(filters);

  useEffect(() => {
    setLocal(filters);
  }, [filters, open]);

  if (!open) return null;

  const handleApply = () => {
    onApply(local);
    onClose();
  };

  const handleReset = () => {
    setLocal(DEFAULT_DEPOT_FILTERS);
  };

  const toggleStatus = (st: PilotBusStatus) => {
    setLocal((prev) => ({
      ...prev,
      status: prev.status.includes(st)
        ? prev.status.filter((x) => x !== st)
        : [...prev.status, st],
    }));
  };

  const toggleRoute = (r: string) => {
    setLocal((prev) => ({
      ...prev,
      route: prev.route.includes(r)
        ? prev.route.filter((x) => x !== r)
        : [...prev.route, r],
    }));
  };

  const toggleLocation = (loc: "Location A" | "Location B" | "None") => {
    setLocal((prev) => ({
      ...prev,
      chargerLocation: prev.chargerLocation.includes(loc)
        ? prev.chargerLocation.filter((x) => x !== loc)
        : [...prev.chargerLocation, loc],
    }));
  };

  const allStatuses: PilotBusStatus[] = [
    "Ready",
    "Charging",
    "Allocated",
    "Dispatched",
    "Hold",
    "Not Ready",
    "Returned",
  ];

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40 bg-black/40 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      {/* Drawer */}
      <div className="fixed inset-y-0 right-0 z-50 w-full sm:w-[380px] bg-white dark:bg-slate-900 border-l border-[#DFE3EB] dark:border-slate-800 shadow-2xl flex flex-col select-none animate-in slide-in-from-right duration-200">
        {/* Header */}
        <div className="h-[48px] min-h-[48px] px-4 border-b border-[#DFE3EB]/90 dark:border-slate-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Filter Pilot Buses
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-md text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-5">
          {/* 1. Quick Search */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5 uppercase tracking-wider">
              Search Bus / Duty
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={local.searchQuery}
                onChange={(e) =>
                  setLocal((prev) => ({ ...prev, searchQuery: e.target.value }))
                }
                placeholder="e.g. 0409, 111A, R-01..."
                className="w-full h-8.5 pl-8 pr-3 text-xs rounded-lg border border-[#DFE3EB] dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-[#0089FF] focus:ring-1 focus:ring-[#0089FF]"
              />
            </div>
          </div>

          {/* 2. Status Filter */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2 uppercase tracking-wider">
              Bus Status
            </label>
            <div className="flex flex-wrap gap-1.5">
              {allStatuses.map((st) => {
                const active = local.status.includes(st);
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => toggleStatus(st)}
                    className={cn(
                      "px-2.5 py-1 rounded-lg border text-xs font-semibold transition-all cursor-pointer",
                      active
                        ? "bg-[#0089FF] text-white border-[#0089FF] shadow-xs"
                        : "border-[#DFE3EB] dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                    )}
                  >
                    {st}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Route Filter */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2 uppercase tracking-wider">
              Route
            </label>
            <div className="flex flex-wrap gap-1.5">
              {availableRoutes.map((r) => {
                const active = local.route.includes(r);
                return (
                  <button
                    key={r}
                    type="button"
                    onClick={() => toggleRoute(r)}
                    className={cn(
                      "px-2.5 py-1 rounded-lg border text-xs font-semibold transition-all cursor-pointer",
                      active
                        ? "bg-[#0089FF] text-white border-[#0089FF] shadow-xs"
                        : "border-[#DFE3EB] dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                    )}
                  >
                    Route {r}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4. Charger Location Filter */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2 uppercase tracking-wider">
              Charger Location
            </label>
            <div className="space-y-1.5">
              {(
                [
                  { id: "Location A", label: "Location A (Gate 1)" },
                  { id: "Location B", label: "Location B (Gate 2)" },
                  { id: "None", label: "No Charger Assigned" },
                ] as const
              ).map((loc) => {
                const active = local.chargerLocation.includes(loc.id);
                return (
                  <button
                    key={loc.id}
                    type="button"
                    onClick={() => toggleLocation(loc.id)}
                    className={cn(
                      "w-full flex items-center justify-between p-2 rounded-lg border text-xs font-semibold transition-all cursor-pointer",
                      active
                        ? "border-[#0089FF] bg-blue-50/50 dark:bg-blue-950/40 text-[#0089FF]"
                        : "border-[#DFE3EB] dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                    )}
                  >
                    <span>{loc.label}</span>
                    {active && <Check className="h-3.5 w-3.5 text-[#0089FF]" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-[#DFE3EB]/90 dark:border-slate-800 flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleReset}
            className="flex-1 h-8.5 rounded-lg border border-[#DFE3EB] dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
          <button
            type="button"
            onClick={handleApply}
            className="flex-1 h-8.5 rounded-lg bg-[#0089FF] text-white text-xs font-bold hover:bg-[#0077e6] flex items-center justify-center shadow-xs cursor-pointer"
          >
            Apply Filters
          </button>
        </div>
      </div>
    </>
  );
}
