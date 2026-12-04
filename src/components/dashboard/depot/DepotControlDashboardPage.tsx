import React, { useState, useMemo } from "react";
import {
  INITIAL_PILOT_BUSES,
  DEPOT_ALERTS,
  type PilotBus,
  type DepotAlert,
} from "@/data/depotDashboardData";
import { DepotControlHeader } from "./DepotControlHeader";
import { DepotKanbanBoard } from "./DepotKanbanBoard";
import { DepotBusTable } from "./DepotBusTable";
import { DepotAlertsPanel } from "./DepotAlertsPanel";
import { BusReadinessSheet } from "./BusReadinessSheet";
import {
  DepotFilterDrawer,
  DEFAULT_DEPOT_FILTERS,
  type DepotFilterState,
} from "./DepotFilterDrawer";
import { toast } from "sonner";

export function DepotControlDashboardPage() {
  const [buses, setBuses] = useState<PilotBus[]>(INITIAL_PILOT_BUSES);
  const [alerts] = useState<DepotAlert[]>(DEPOT_ALERTS);
  const [viewMode, setViewMode] = useState<"kanban" | "table">("kanban");
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);
  const [alertsPanelOpen, setAlertsPanelOpen] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Detailed filters
  const [filters, setFilters] = useState<DepotFilterState>(
    DEFAULT_DEPOT_FILTERS
  );

  // Selected bus for readiness detail sheet
  const [selectedBus, setSelectedBus] = useState<PilotBus | null>(null);
  const [highlightedBusId, setHighlightedBusId] = useState<string | null>(null);

  // Available routes for filter
  const availableRoutes = useMemo(() => {
    const set = new Set<string>();
    INITIAL_PILOT_BUSES.forEach((b) => set.add(b.route));
    return Array.from(set).sort();
  }, []);

  // Active filter count
  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.searchQuery.trim()) count++;
    if (filters.status.length > 0) count += filters.status.length;
    if (filters.route.length > 0) count += filters.route.length;
    if (filters.chargerLocation.length > 0) count += filters.chargerLocation.length;
    return count;
  }, [filters]);

  // Filtered buses
  const filteredBuses = useMemo(() => {
    return buses.filter((bus) => {
      // 1. Status filter drawer
      if (filters.status.length > 0 && !filters.status.includes(bus.status)) {
        return false;
      }

      // 2. Route filter
      if (filters.route.length > 0 && !filters.route.includes(bus.route)) {
        return false;
      }

      // 3. Charger location filter
      if (
        filters.chargerLocation.length > 0 &&
        (!bus.chargerLocation ||
          !filters.chargerLocation.includes(bus.chargerLocation))
      ) {
        return false;
      }

      // 4. Search query
      if (filters.searchQuery.trim()) {
        const query = filters.searchQuery.toLowerCase();
        const matchesReg = bus.registration.toLowerCase().includes(query);
        const matchesDuty = bus.duty.toLowerCase().includes(query);
        const matchesRoute = bus.route.toLowerCase().includes(query);
        const matchesAction = bus.nextAction.toLowerCase().includes(query);
        if (!matchesReg && !matchesDuty && !matchesRoute && !matchesAction) {
          return false;
        }
      }

      return true;
    });
  }, [buses, filters]);

  // Handle telemetry refresh
  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
      toast.success("Depot telemetry refreshed", {
        description: "OCPP charger and supervisor readiness signals updated.",
      });
    }, 450);
  };

  // Open readiness sheet by bus id (e.g. from alert click)
  const handleSelectBusById = (busId: string) => {
    const found = buses.find((b) => b.id === busId || b.registration.includes(busId));
    if (found) {
      setSelectedBus(found);
      setHighlightedBusId(found.id);
      setTimeout(() => setHighlightedBusId(null), 3000);
    }
  };

  // Update bus from readiness sheet
  const handleUpdateBus = (updatedBus: PilotBus) => {
    setBuses((prev) =>
      prev.map((b) => (b.id === updatedBus.id ? updatedBus : b))
    );
  };

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden bg-[#F0F0F0] dark:bg-slate-950 p-[10px] font-sans">
      <div className="relative flex h-full min-h-0 flex-1 flex-col overflow-hidden bg-[#F8FAFC] dark:bg-slate-900 rounded-xl border border-[#DFE3EB]/80 dark:border-slate-800 shadow-2xs">
      {/* 1. Standard Trakzee Dashboard Header */}
      <DepotControlHeader
        onOpenFilter={() => setFilterDrawerOpen(true)}
        filterOpen={filterDrawerOpen}
        activeFilterCount={activeFilterCount}
        onRefresh={handleRefresh}
        isRefreshing={isRefreshing}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
      />

      {/* 2. Main Body Container with Right Alerts Panel (Kanban starts directly below header) */}
      <div className="flex flex-1 min-h-0 overflow-hidden relative">
        {/* Left / Center Content: Kanban Board or Table */}
        <main className="flex-1 min-w-0 overflow-x-auto overflow-y-auto p-3 sm:p-4">
          {/* Active filter summary bar if any */}
          {activeFilterCount > 0 && (
            <div className="mb-3 flex items-center justify-between p-2 px-3 rounded-lg bg-blue-50/70 dark:bg-blue-950/40 border border-blue-200/60 dark:border-blue-900/40 text-xs">
              <span className="text-slate-700 dark:text-slate-300">
                Showing <strong className="text-[#0089FF]">{filteredBuses.length}</strong> of{" "}
                <strong>{buses.length}</strong> pilot buses
              </span>
              <button
                type="button"
                onClick={() => {
                  setFilters(DEFAULT_DEPOT_FILTERS);
                }}
                className="text-[11px] font-bold text-[#0089FF] hover:underline cursor-pointer"
              >
                Clear Filters
              </button>
            </div>
          )}

          {/* Kanban Board or Table */}
          {viewMode === "kanban" ? (
            <DepotKanbanBoard
              buses={filteredBuses}
              onSelectBus={(b) => setSelectedBus(b)}
              highlightedBusId={highlightedBusId}
            />
          ) : (
            <DepotBusTable
              buses={filteredBuses}
              onSelectBus={(b) => setSelectedBus(b)}
              selectedBusId={selectedBus?.id}
            />
          )}
        </main>

        {/* Right-Hand Alerts Panel */}
        <DepotAlertsPanel
          alerts={alerts}
          onSelectBusById={handleSelectBusById}
          isOpen={alertsPanelOpen}
          onToggle={() => setAlertsPanelOpen(!alertsPanelOpen)}
        />
      </div>
      </div>

      {/* 4. Bus Readiness Detail Sheet */}
      <BusReadinessSheet
        bus={selectedBus}
        isOpen={Boolean(selectedBus)}
        onClose={() => setSelectedBus(null)}
        onUpdateBus={handleUpdateBus}
      />

      {/* 5. Filter Drawer */}
      <DepotFilterDrawer
        open={filterDrawerOpen}
        onClose={() => setFilterDrawerOpen(false)}
        filters={filters}
        onApply={setFilters}
        availableRoutes={availableRoutes}
      />
    </div>
  );
}
