import React, { useState, useMemo } from "react";
import {
  INITIAL_PILOT_BUSES,
  DEPOT_ALERTS,
  type PilotBus,
  type PilotBusStatus,
  type DepotAlert,
} from "@/data/depotDashboardData";
import { DepotControlHeader } from "./DepotControlHeader";
import { DepotKpiChips } from "./DepotKpiChips";
import { DepotBusCard } from "./DepotBusCard";
import { DepotBusTable } from "./DepotBusTable";
import { DepotAlertsPanel } from "./DepotAlertsPanel";
import { BusReadinessSheet } from "./BusReadinessSheet";
import {
  DepotFilterDrawer,
  DEFAULT_DEPOT_FILTERS,
  type DepotFilterState,
} from "./DepotFilterDrawer";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export function DepotControlDashboardPage() {
  const [buses, setBuses] = useState<PilotBus[]>(INITIAL_PILOT_BUSES);
  const [alerts, setAlerts] = useState<DepotAlert[]>(DEPOT_ALERTS);
  const [viewMode, setViewMode] = useState<"grid" | "table">("grid");
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);
  const [alertsPanelOpen, setAlertsPanelOpen] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Status Chip quick filter
  const [selectedKpiStatus, setSelectedKpiStatus] = useState<
    PilotBusStatus | "all"
  >("all");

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

  // KPI chip counts
  const kpiCounts = useMemo(() => {
    const counts: Record<PilotBusStatus, number> = {
      Ready: 0,
      Charging: 0,
      Allocated: 0,
      Dispatched: 0,
      Hold: 0,
      "Not Ready": 0,
      Returned: 0,
    };
    buses.forEach((b) => {
      if (counts[b.status] !== undefined) {
        counts[b.status]++;
      }
    });
    return counts;
  }, [buses]);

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
      // 1. KPI Chip filter
      if (selectedKpiStatus !== "all" && bus.status !== selectedKpiStatus) {
        return false;
      }

      // 2. Status filter drawer
      if (filters.status.length > 0 && !filters.status.includes(bus.status)) {
        return false;
      }

      // 3. Route filter
      if (filters.route.length > 0 && !filters.route.includes(bus.route)) {
        return false;
      }

      // 4. Charger location filter
      if (
        filters.chargerLocation.length > 0 &&
        (!bus.chargerLocation ||
          !filters.chargerLocation.includes(bus.chargerLocation))
      ) {
        return false;
      }

      // 5. Search query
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
  }, [buses, selectedKpiStatus, filters]);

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
    <div className="flex h-screen w-full flex-col overflow-hidden bg-[#F8FAFC] dark:bg-slate-950 font-sans">
      {/* 1. Standard Trakzee Dashboard Header */}
      <DepotControlHeader
        onOpenFilter={() => setFilterDrawerOpen(true)}
        filterOpen={filterDrawerOpen}
        activeFilterCount={activeFilterCount}
        onRefresh={handleRefresh}
        isRefreshing={isRefreshing}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        totalBuses={buses.length}
      />

      {/* 2. Top Row KPI Chips */}
      <DepotKpiChips
        total={buses.length}
        counts={kpiCounts}
        selectedStatus={selectedKpiStatus}
        onSelectStatus={setSelectedKpiStatus}
      />

      {/* 3. Main Body Container with Right Alerts Panel */}
      <div className="flex flex-1 min-h-0 overflow-hidden relative">
        {/* Left / Center Content: Card Grid or Table */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-5">
          {/* Active filter summary bar if any */}
          {(selectedKpiStatus !== "all" || activeFilterCount > 0) && (
            <div className="mb-4 flex items-center justify-between p-2 px-3 rounded-lg bg-blue-50/70 dark:bg-blue-950/40 border border-blue-200/60 dark:border-blue-900/40 text-xs">
              <span className="text-slate-700 dark:text-slate-300">
                Showing <strong className="text-[#0089FF]">{filteredBuses.length}</strong> of{" "}
                <strong>{buses.length}</strong> pilot buses
                {selectedKpiStatus !== "all" && ` with status "${selectedKpiStatus}"`}
              </span>
              <button
                type="button"
                onClick={() => {
                  setSelectedKpiStatus("all");
                  setFilters(DEFAULT_DEPOT_FILTERS);
                }}
                className="text-[11px] font-bold text-[#0089FF] hover:underline"
              >
                Clear Filters
              </button>
            </div>
          )}

          {/* Cards or Table */}
          {viewMode === "grid" ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4">
              {filteredBuses.map((bus) => (
                <DepotBusCard
                  key={bus.id}
                  bus={bus}
                  onClick={(b) => setSelectedBus(b)}
                  isHighlighted={highlightedBusId === bus.id}
                />
              ))}
            </div>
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
