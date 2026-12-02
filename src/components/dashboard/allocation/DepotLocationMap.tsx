import React from "react";
import { type AllocationQueueBus } from "@/data/allocationQueueData";
import { MapPin, Navigation, Compass, Zap, Shield, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface DepotLocationMapProps {
  selectedBus: AllocationQueueBus;
  onSelectBus: (bus: AllocationQueueBus) => void;
  allBuses: AllocationQueueBus[];
}

export function DepotLocationMap({
  selectedBus,
  onSelectBus,
  allBuses,
}: DepotLocationMapProps) {
  const isLocationB = selectedBus.recommendedLocation === "Location B";

  return (
    <div className="flex flex-col h-full bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 font-sans select-none shadow-2xs">
      {/* Map Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 dark:bg-blue-950 text-[#0089FF] border border-blue-200/80 dark:border-blue-900">
            <Compass className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
              <span>Depot A/B Routing Map</span>
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-blue-100 dark:bg-blue-950 text-[#0089FF]">
                UC-02
              </span>
            </h3>
            <p className="text-[11px] text-slate-500">
              Location-aware allocation before depot routing
            </p>
          </div>
        </div>

        {/* Bus selector mini-pills */}
        <div className="flex items-center gap-1">
          {allBuses.map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => onSelectBus(b)}
              className={cn(
                "px-2 py-0.5 text-[11px] font-mono font-bold rounded-md transition-colors",
                selectedBus.id === b.id
                  ? "bg-[#0089FF] text-white shadow-2xs"
                  : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200"
              )}
            >
              {b.id}
            </button>
          ))}
        </div>
      </div>

      {/* SVG Depot Schematic Map */}
      <div className="relative my-3 rounded-lg bg-slate-900 overflow-hidden border border-slate-800 flex items-center justify-center min-h-[220px]">
        <svg
          viewBox="0 0 420 230"
          className="w-full h-auto max-h-[240px] select-none"
        >
          <defs>
            {/* Grid pattern */}
            <pattern id="depot-grid" width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#1E293B" strokeWidth="0.8" />
            </pattern>
            {/* Arrow marker */}
            <marker
              id="route-arrow"
              viewBox="0 0 10 10"
              refX="6"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 8 5 L 0 9 z" fill="#38BDF8" />
            </marker>
          </defs>

          {/* Background grid */}
          <rect width="420" height="230" fill="#0F172A" />
          <rect width="420" height="230" fill="url(#depot-grid)" />

          {/* ZONE 1: Location A (Gate 1) */}
          <rect
            x="20"
            y="25"
            width="170"
            height="180"
            rx="8"
            fill="#1E293B"
            fillOpacity="0.4"
            stroke={!isLocationB ? "#0089FF" : "#334155"}
            strokeWidth={!isLocationB ? "1.5" : "1"}
            strokeDasharray={!isLocationB ? "none" : "3 3"}
          />
          <text
            x="30"
            y="42"
            fill={!isLocationB ? "#38BDF8" : "#94A3B8"}
            fontSize="10"
            fontWeight="bold"
            fontFamily="sans-serif"
          >
            LOCATION A (GATE 1)
          </text>
          <text x="30" y="54" fill="#64748B" fontSize="8" fontFamily="sans-serif">
            Primary Depot Hub • 4 Chargers
          </text>

          {/* Location A Charger Bays */}
          {/* Bay CH-A1 */}
          <g transform="translate(115, 52)">
            <rect
              width="60"
              height="28"
              rx="4"
              fill={selectedBus.recommendedCharger.startsWith("CH-A1") ? "#0369A1" : "#1E293B"}
              stroke={selectedBus.recommendedCharger.startsWith("CH-A1") ? "#38BDF8" : "#475569"}
              strokeWidth="1.2"
            />
            <text x="6" y="17" fill="#F8FAFC" fontSize="9" fontWeight="bold" fontFamily="monospace">
              CH-A1
            </text>
            <circle cx="50" cy="14" r="3" fill="#10B981" />
          </g>

          {/* Bay CH-A2 */}
          <g transform="translate(115, 84)">
            <rect width="60" height="26" rx="4" fill="#1E293B" stroke="#475569" strokeWidth="1" />
            <text x="6" y="17" fill="#94A3B8" fontSize="8" fontFamily="monospace">
              CH-A2
            </text>
            <circle cx="50" cy="13" r="3" fill="#10B981" />
          </g>

          {/* Bay CH-A3 */}
          <g transform="translate(115, 114)">
            <rect width="60" height="26" rx="4" fill="#1E293B" stroke="#0284C7" strokeWidth="1" />
            <text x="6" y="17" fill="#38BDF8" fontSize="8" fontFamily="monospace">
              CH-A3 (0409)
            </text>
            <circle cx="50" cy="13" r="3" fill="#0089FF" />
          </g>

          {/* Bay CH-A4 */}
          <g transform="translate(115, 144)">
            <rect
              width="60"
              height="26"
              rx="4"
              fill={selectedBus.recommendedCharger.startsWith("CH-A4") ? "#581C87" : "#1E293B"}
              stroke={selectedBus.recommendedCharger.startsWith("CH-A4") ? "#C084FC" : "#475569"}
              strokeWidth="1"
            />
            <text x="6" y="17" fill="#E2E8F0" fontSize="8" fontFamily="monospace">
              CH-A4 (Standby)
            </text>
            <circle cx="50" cy="13" r="3" fill="#A855F7" />
          </g>

          {/* Gate 1 Entrance & Staging Area */}
          <g transform="translate(30, 115)">
            <rect width="60" height="40" rx="4" fill="#0F172A" stroke="#334155" strokeWidth="1" />
            <text x="6" y="18" fill="#CBD5E1" fontSize="8" fontWeight="bold" fontFamily="sans-serif">
              Staging A
            </text>
            <text x="6" y="30" fill="#64748B" fontSize="7" fontFamily="monospace">
              Hold Lane
            </text>
          </g>

          {/* Connecting Depot Transit Road (+1.2 km) */}
          <path
            d="M 190 190 L 250 190 L 260 170 L 280 170"
            fill="none"
            stroke="#475569"
            strokeWidth="12"
            strokeLinecap="round"
          />
          <path
            d="M 190 190 L 250 190 L 260 170 L 280 170"
            fill="none"
            stroke="#E2E8F0"
            strokeWidth="1.5"
            strokeDasharray="4 4"
          />
          {/* 1.2 km transit badge */}
          <g transform="translate(195, 168)">
            <rect width="62" height="16" rx="4" fill="#1E1B4B" stroke="#6366F1" strokeWidth="1" />
            <text x="5" y="11" fill="#A5B4FC" fontSize="7.5" fontWeight="bold" fontFamily="sans-serif">
              +1.2 km Transit
            </text>
          </g>

          {/* ZONE 2: Location B (Gate 2) */}
          <rect
            x="270"
            y="25"
            width="135"
            height="180"
            rx="8"
            fill="#1E293B"
            fillOpacity="0.4"
            stroke={isLocationB ? "#10B981" : "#334155"}
            strokeWidth={isLocationB ? "1.5" : "1"}
            strokeDasharray={isLocationB ? "none" : "3 3"}
          />
          <text
            x="280"
            y="42"
            fill={isLocationB ? "#34D399" : "#94A3B8"}
            fontSize="10"
            fontWeight="bold"
            fontFamily="sans-serif"
          >
            LOCATION B (GATE 2)
          </text>
          <text x="280" y="54" fill="#64748B" fontSize="8" fontFamily="sans-serif">
            Satellite Depot • Gate 2 Access
          </text>

          {/* Location B Chargers */}
          {/* CH-B1 */}
          <g transform="translate(285, 68)">
            <rect width="52" height="22" rx="3" fill="#1E293B" stroke="#475569" strokeWidth="1" />
            <text x="5" y="15" fill="#94A3B8" fontSize="7.5" fontFamily="monospace">
              CH-B1
            </text>
            <circle cx="43" cy="11" r="2.5" fill="#0089FF" />
          </g>

          {/* CH-B2 Fault */}
          <g transform="translate(345, 68)">
            <rect width="52" height="22" rx="3" fill="#450A0A" stroke="#EF4444" strokeWidth="1" />
            <text x="5" y="15" fill="#F87171" fontSize="7.5" fontFamily="monospace">
              CH-B2 (F)
            </text>
            <circle cx="43" cy="11" r="2.5" fill="#EF4444" />
          </g>

          {/* CH-B3 */}
          <g transform="translate(285, 140)">
            <rect
              width="105"
              height="28"
              rx="4"
              fill={selectedBus.recommendedCharger.startsWith("CH-B3") ? "#064E3B" : "#1E293B"}
              stroke={selectedBus.recommendedCharger.startsWith("CH-B3") ? "#34D399" : "#475569"}
              strokeWidth="1.2"
            />
            <text x="8" y="18" fill="#F8FAFC" fontSize="9" fontWeight="bold" fontFamily="monospace">
              CH-B3 (Bay Recommended)
            </text>
            <circle cx="95" cy="14" r="3" fill="#10B981" />
          </g>

          {/* ACTIVE ROUTE LINE for Selected Bus */}
          <path
            d={selectedBus.mapRoute.path}
            fill="none"
            stroke="#38BDF8"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray="6 4"
            className="animate-pulse"
            markerEnd="url(#route-arrow)"
          />

          {/* Origin Marker */}
          <circle
            cx={selectedBus.mapRoute.origin.x}
            cy={selectedBus.mapRoute.origin.y}
            r="6"
            fill="#0089FF"
            stroke="#FFFFFF"
            strokeWidth="2"
          />
          <text
            x={selectedBus.mapRoute.origin.x + 8}
            y={selectedBus.mapRoute.origin.y + 3}
            fill="#93C5FD"
            fontSize="8"
            fontWeight="bold"
            fontFamily="sans-serif"
          >
            Bus {selectedBus.id}
          </text>

          {/* Destination Bay Marker */}
          <circle
            cx={selectedBus.mapRoute.destination.x}
            cy={selectedBus.mapRoute.destination.y}
            r="6"
            fill="#10B981"
            stroke="#FFFFFF"
            strokeWidth="2"
          />
          <text
            x={selectedBus.mapRoute.destination.x - 30}
            y={selectedBus.mapRoute.destination.y - 8}
            fill="#86EFAC"
            fontSize="8"
            fontWeight="bold"
            fontFamily="sans-serif"
          >
            Target Bay
          </text>
        </svg>
      </div>

      {/* Route & Gate Details Panel */}
      <div className="space-y-2 mt-auto">
        <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 text-xs">
          <div>
            <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Allocated Destination
            </span>
            <div className="flex items-center gap-1.5 mt-0.5">
              <MapPin className="h-3.5 w-3.5 text-[#0089FF]" />
              <span className="font-bold text-slate-900 dark:text-slate-100">
                {selectedBus.recommendedLocation} • {selectedBus.recommendedGate}
              </span>
            </div>
          </div>
          <div className="text-right">
            <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Assigned Charger
            </span>
            <span className="font-mono font-extrabold text-[#0089FF]">
              {selectedBus.recommendedCharger}
            </span>
          </div>
        </div>

        {/* UC-02 Location-aware optimization info card */}
        <div className="p-2.5 rounded-lg bg-blue-50/70 dark:bg-blue-950/40 border border-blue-200/80 dark:border-blue-900 text-[11px] space-y-1">
          <div className="flex items-center justify-between text-blue-900 dark:text-blue-200 font-bold">
            <span className="flex items-center gap-1">
              <Navigation className="h-3.5 w-3.5 text-[#0089FF]" />
              Location-Aware Allocation (UC-02)
            </span>
            <span className="font-mono text-[10px] bg-blue-200/60 dark:bg-blue-900/60 px-1.5 py-0.5 rounded">
              {selectedBus.mapRoute.transitPenaltyKm && selectedBus.mapRoute.transitPenaltyKm > 0
                ? `+${selectedBus.mapRoute.transitPenaltyKm} km transit penalty`
                : "Zero transit penalty"}
            </span>
          </div>
          <p className="text-slate-600 dark:text-slate-400 text-[10.5px] leading-tight">
            {selectedBus.id === "0416"
              ? "Routing to Location B (Gate 2) incurs +1.2 km transfer but prevents 45-min bay congestion at Gate 1."
              : selectedBus.id === "0412"
              ? "Immediate Gate 1 bay assignment prioritizes 13:45 departure urgency with 0 km repositioning delay."
              : "Location A standby holding slip adjacent to technician workshop pending maintenance release."}
          </p>
        </div>
      </div>
    </div>
  );
}
