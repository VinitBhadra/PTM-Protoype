import React, { useEffect, useMemo, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import {
  DEPOT_CHARGER_BAYS,
  DEPOT_TRANSIT_PATH,
  DEPOT_ZONES,
  resolveChargerBay,
  type AllocationQueueBus,
} from "@/data/allocationQueueData";
import { WhyRecommendationPopover } from "./WhyRecommendationPopover";
import {
  Check,
  CheckCircle2,
  Clock,
  Info,
  Layers,
  LocateFixed,
  MapPin,
  Minus,
  Navigation,
  Plus,
  Search,
  SlidersHorizontal,
  X,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface DepotLocationMapProps {
  selectedBus: AllocationQueueBus | null;
  onSelectBus: (bus: AllocationQueueBus) => void;
  onClearSelection?: () => void;
  allBuses: AllocationQueueBus[];
  onAccept: (busId: string) => void;
  onOpenOverride: (bus: AllocationQueueBus) => void;
}

type MapStyleId = "osm-standard" | "osm-voyager" | "satellite";

const MAP_TILE_LAYERS: Record<
  MapStyleId,
  { name: string; url: string; attribution: string; maxZoom: number }
> = {
  "osm-standard": {
    name: "OpenStreetMap",
    url: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    maxZoom: 19,
  },
  "osm-voyager": {
    name: "OSM Voyager",
    url: "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png",
    attribution: "&copy; OpenStreetMap &copy; CARTO",
    maxZoom: 20,
  },
  satellite: {
    name: "Satellite",
    url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{x}/{y}",
    attribution: "Tiles &copy; Esri",
    maxZoom: 19,
  },
};

export function DepotLocationMap({
  selectedBus,
  onSelectBus,
  onClearSelection,
  allBuses,
  onAccept,
  onOpenOverride,
}: DepotLocationMapProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [mapStyle, setMapStyle] = useState<MapStyleId>("osm-standard");
  const [layersOpen, setLayersOpen] = useState(false);

  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapElementRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const overlayLayerRef = useRef<L.LayerGroup | null>(null);
  const onSelectBusRef = useRef(onSelectBus);
  onSelectBusRef.current = onSelectBus;

  const activeTargetBay = useMemo(() => {
    if (!selectedBus) return null;
    const bayText =
      selectedBus.status === "Overridden" && selectedBus.overriddenBay
        ? selectedBus.overriddenBay
        : selectedBus.recommendedCharger;
    return resolveChargerBay(bayText);
  }, [selectedBus]);

  const activeRoutePoints = useMemo<[number, number][]>(() => {
    if (!selectedBus || !activeTargetBay) return [];
    const originLatLng = selectedBus.geoRoute?.origin ?? {
      lat: 21.1704,
      lng: 72.8295,
      label: "Staging Bay A1",
    };
    const origin: [number, number] = [originLatLng.lat, originLatLng.lng];
    const dest: [number, number] = [activeTargetBay.lat, activeTargetBay.lng];

    if (
      selectedBus.status === "Overridden" &&
      activeTargetBay.location !== selectedBus.recommendedLocation
    ) {
      if (activeTargetBay.location === "Location B") {
        return [origin, ...DEPOT_TRANSIT_PATH, dest];
      }
      return [origin, dest];
    }

    const waypoints = selectedBus.geoRoute?.waypoints;
    if (waypoints && waypoints.length > 1) {
      return [...waypoints.slice(0, -1), dest];
    }
    return [origin, dest];
  }, [selectedBus, activeTargetBay]);

  const getBoundsPadding = () => {
    const width = mapContainerRef.current?.clientWidth ?? 900;
    const hasOpenPanel = Boolean(selectedBus) && !detailsCollapsed;
    const rightPad = hasOpenPanel && width >= 760 ? 410 : 64;
    return {
      paddingTopLeft: [44, 88] as [number, number],
      paddingBottomRight: [rightPad, 72] as [number, number],
    };
  };

  const fitActiveRoute = () => {
    const map = mapInstanceRef.current;
    if (!map) return;
    const bounds = L.latLngBounds(
      activeRoutePoints.length > 0
        ? activeRoutePoints
        : DEPOT_ZONES.map((z) => z.center)
    );
    DEPOT_ZONES.forEach((zone) => bounds.extend(zone.center));
    const { paddingTopLeft, paddingBottomRight } = getBoundsPadding();
    map.fitBounds(bounds, {
      paddingTopLeft,
      paddingBottomRight,
      maxZoom: 16,
      animate: true,
    });
  };

  // Initialize Leaflet map once
  useEffect(() => {
    if (!mapElementRef.current) return;

    if (mapInstanceRef.current) {
      try {
        mapInstanceRef.current.remove();
      } catch {
        // ignore cleanup error
      }
      mapInstanceRef.current = null;
    }

    delete (mapElementRef.current as unknown as { _leaflet_id?: unknown })
      ._leaflet_id;

    const map = L.map(mapElementRef.current, {
      center: [21.1742, 72.8354],
      zoom: 15,
      zoomControl: false,
      attributionControl: false,
    });

    L.control
      .attribution({ position: "bottomleft", prefix: "Leaflet" })
      .addTo(map);

    const tileConfig = MAP_TILE_LAYERS["osm-standard"];
    const tileLayer = L.tileLayer(tileConfig.url, {
      maxZoom: tileConfig.maxZoom,
      attribution: tileConfig.attribution,
    }).addTo(map);

    const overlayGroup = L.layerGroup().addTo(map);

    mapInstanceRef.current = map;
    tileLayerRef.current = tileLayer;
    overlayLayerRef.current = overlayGroup;

    const timer = setTimeout(() => {
      map.invalidateSize();
      const bounds = L.latLngBounds(DEPOT_ZONES.map((z) => z.center));
      map.fitBounds(bounds, {
        paddingTopLeft: [44, 88],
        paddingBottomRight: [64, 72],
        maxZoom: 16,
      });
    }, 60);

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined" && mapContainerRef.current) {
      observer = new ResizeObserver(() => {
        map.invalidateSize();
      });
      observer.observe(mapContainerRef.current);
    }

    return () => {
      clearTimeout(timer);
      observer?.disconnect();
      try {
        map.remove();
      } catch {
        // ignore cleanup error
      }
      mapInstanceRef.current = null;
      tileLayerRef.current = null;
      overlayLayerRef.current = null;
    };
  }, []);

  // Update tile layer when map style changes
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
    }
    const tileConfig = MAP_TILE_LAYERS[mapStyle];
    tileLayerRef.current = L.tileLayer(tileConfig.url, {
      maxZoom: tileConfig.maxZoom,
      attribution: tileConfig.attribution,
    }).addTo(map);
  }, [mapStyle]);

  // Render depot zones, charger bays, bus origins, and active route
  useEffect(() => {
    const map = mapInstanceRef.current;
    const group = overlayLayerRef.current;
    if (!map || !group) return;

    group.clearLayers();

    // 1. Depot Location A & Location B zone circles + labels
    DEPOT_ZONES.forEach((zone) => {
      const isSelectedZone = activeTargetBay?.location === zone.id;
      L.circle(zone.center, {
        radius: zone.radiusMeters,
        color: zone.color,
        fillColor: zone.color,
        fillOpacity: isSelectedZone ? 0.14 : 0.06,
        weight: isSelectedZone ? 2 : 1.5,
        dashArray: isSelectedZone ? undefined : "5, 5",
      }).addTo(group);

      const zoneIcon = L.divIcon({
        className: "depot-zone-label",
        html: `
          <div style="pointer-events:none; transform:translate(-50%,-50%); white-space:nowrap; background:${
            isSelectedZone ? zone.color : "rgba(15,23,42,0.82)"
          }; color:#ffffff; padding:3px 9px; border-radius:9999px; font-size:10px; font-weight:700; border:1.5px solid rgba(255,255,255,0.9); box-shadow:0 2px 8px rgba(15,23,42,0.22);">
            ${zone.name}
          </div>
        `,
        iconSize: [0, 0],
      });
      L.marker([zone.center[0] + 0.0023, zone.center[1]], {
        icon: zoneIcon,
        interactive: false,
      }).addTo(group);
    });

    // 2. Inter-gate transit corridor baseline (+1.2 km)
    L.polyline(DEPOT_TRANSIT_PATH, {
      color: "#64748B",
      weight: 3,
      opacity: 0.45,
      dashArray: "6, 6",
    }).addTo(group);

    // 3. Charger bay pins
    DEPOT_CHARGER_BAYS.forEach((bay) => {
      const isTarget = activeTargetBay?.id === bay.id;
      const dotColor =
        bay.status === "Fault"
          ? "#EF4444"
          : bay.status === "Occupied"
          ? "#F59E0B"
          : bay.status === "Standby"
          ? "#8B5CF6"
          : "#10B981";

      const bayIcon = L.divIcon({
        className: `charger-bay-pin-${bay.id}`,
        html: `
          <div style="display:flex; flex-direction:column; align-items:center; transform:translate(-50%,-100%); cursor:pointer;">
            <div style="display:flex; align-items:center; gap:4px; padding:3px 7px; border-radius:8px; background:${
              isTarget ? "#0089FF" : "#FFFFFF"
            }; color:${
              isTarget ? "#FFFFFF" : "#0F172A"
            }; border:2px solid ${
              isTarget ? "#FFFFFF" : dotColor
            }; box-shadow:0 3px 10px rgba(15,23,42,0.22); font-size:10px; font-weight:700; white-space:nowrap;">
              <span style="width:7px; height:7px; border-radius:9999px; background:${
                isTarget ? "#86EFAC" : dotColor
              }; display:inline-block;"></span>
              <span>${bay.code}</span>
            </div>
            <div style="width:2px; height:6px; background:${
              isTarget ? "#0089FF" : dotColor
            };"></div>
          </div>
        `,
        iconSize: [0, 0],
      });

      const bayMarker = L.marker([bay.lat, bay.lng], { icon: bayIcon });
      bayMarker.bindTooltip(
        `<div style="font-size:11px;font-weight:700;">${bay.label}</div>
         <div style="font-size:10px;color:#475569;">${bay.location} • ${bay.gate} • ${bay.powerKw} kW CCS2</div>
         <div style="font-size:10px;font-weight:600;color:${dotColor};">Status: ${bay.status}${
           bay.occupiedBy ? ` (Bus ${bay.occupiedBy})` : ""
         }</div>`,
        { direction: "top", offset: [0, -26] }
      );
      bayMarker.addTo(group);
    });

    // 4. Active route polyline for selected bus
    if (activeRoutePoints.length > 0) {
      L.polyline(activeRoutePoints, {
        color: "#0089FF",
        weight: 6,
        opacity: 0.25,
        lineCap: "round",
        lineJoin: "round",
      }).addTo(group);

      L.polyline(activeRoutePoints, {
        color: "#0089FF",
        weight: 3.5,
        opacity: 0.95,
        dashArray: "8, 6",
        lineCap: "round",
        lineJoin: "round",
      }).addTo(group);
    }

    // 5. All bus origin markers (clickable to select bus)
    allBuses.forEach((bus) => {
      const isSelected = selectedBus?.id === bus.id;
      const badgeBg = isSelected
        ? "#0089FF"
        : bus.status === "Accepted"
        ? "#10B981"
        : bus.status === "Overridden"
        ? "#F59E0B"
        : "#0F172A";

      const busIcon = isSelected
        ? L.divIcon({
            className: `allocation-bus-pin-${bus.id}`,
            html: `
              <div style="display:flex; flex-direction:column; align-items:center; transform:translate(-50%,-100%); cursor:pointer;">
                <div style="display:flex; align-items:center; gap:5px; padding:4px 9px; border-radius:9999px; background:${badgeBg}; color:#FFFFFF; border:2.5px solid #FFFFFF; box-shadow:0 4px 14px rgba(15,23,42,0.3); font-size:11px; font-weight:700; white-space:nowrap;">
                  <span>Bus ${bus.id}</span>
                  <span style="font-size:9.5px; opacity:0.9;">${bus.soc}%</span>
                </div>
                <div style="width:0; height:0; border-left:5px solid transparent; border-right:5px solid transparent; border-top:6px solid #FFFFFF; margin-top:-1px;"></div>
              </div>
            `,
            iconSize: [0, 0],
          })
        : L.divIcon({
            className: `allocation-bus-dot-${bus.id}`,
            html: `
              <div style="width:14px; height:14px; border-radius:9999px; background:${badgeBg}; border:2px solid #FFFFFF; box-shadow:0 2px 6px rgba(15,23,42,0.28); transform:translate(-50%,-50%); cursor:pointer;"></div>
            `,
            iconSize: [0, 0],
          });

      const busMarker = L.marker(
        [
          bus.geoRoute?.origin.lat ?? 21.1704,
          bus.geoRoute?.origin.lng ?? 72.8295,
        ],
        {
          icon: busIcon,
          zIndexOffset: isSelected ? 500 : 100,
        }
      );

      busMarker.on("click", () => {
        onSelectBusRef.current(bus);
      });

      busMarker.bindTooltip(
        `<div style="font-size:11px;font-weight:700;">${bus.registration} (Rank #${bus.priorityRank})</div>
         <div style="font-size:10px;color:#475569;">${
           bus.geoRoute?.origin.label ?? "Staging Bay"
         } • Duty ${bus.nextDuty} • ${bus.soc}% SOC</div>`,
        { direction: "top", offset: [0, -28] }
      );
      busMarker.addTo(group);
    });
  }, [allBuses, selectedBus, activeTargetBay, activeRoutePoints]);

  const activeRoutePointsRef = useRef(activeRoutePoints);
  activeRoutePointsRef.current = activeRoutePoints;

  // Smoothly focus active route when selected bus or target bay changes
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;
    const pts = activeRoutePointsRef.current;
    const bounds = L.latLngBounds(
      pts.length > 0 ? pts : DEPOT_ZONES.map((z) => z.center)
    );
    DEPOT_ZONES.forEach((zone) => bounds.extend(zone.center));
    const width = mapContainerRef.current?.clientWidth ?? 900;
    const rightPad = selectedBus?.id && width >= 760 ? 410 : 64;
    map.fitBounds(bounds, {
      paddingTopLeft: [44, 88],
      paddingBottomRight: [rightPad, 72],
      maxZoom: 16,
      animate: true,
    });
  }, [selectedBus?.id, activeTargetBay?.id]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;

    // 1. Check lat, lng input
    const parts = q.split(",").map((s) => s.trim());
    if (
      parts.length === 2 &&
      !isNaN(Number(parts[0])) &&
      !isNaN(Number(parts[1]))
    ) {
      const lat = Number(parts[0]);
      const lng = Number(parts[1]);
      mapInstanceRef.current?.flyTo([lat, lng], 16, { duration: 0.7 });
      toast.success(`Centered map at ${lat.toFixed(4)}, ${lng.toFixed(4)}`);
      return;
    }

    const qLower = q.toLowerCase();

    // 2. Match a queue bus
    const matchedBus = allBuses.find(
      (b) =>
        b.id.toLowerCase().includes(qLower) ||
        b.registration.toLowerCase().includes(qLower) ||
        b.nextDuty.toLowerCase().includes(qLower)
    );
    if (matchedBus) {
      onSelectBus(matchedBus);
      toast.success(`Selected ${matchedBus.registration}`, {
        description: `Showing routing to ${matchedBus.recommendedCharger}`,
      });
      return;
    }

    // 3. Match a charger bay
    const matchedBay = DEPOT_CHARGER_BAYS.find(
      (bay) =>
        bay.code.toLowerCase().includes(qLower) ||
        bay.label.toLowerCase().includes(qLower)
    );
    if (matchedBay) {
      mapInstanceRef.current?.flyTo([matchedBay.lat, matchedBay.lng], 17, {
        duration: 0.7,
      });
      toast.success(`Focused ${matchedBay.label}`, {
        description: `${matchedBay.location} • ${matchedBay.gate}`,
      });
      return;
    }

    // 4. Match a depot location / gate
    const matchedZone = DEPOT_ZONES.find(
      (z) =>
        z.name.toLowerCase().includes(qLower) ||
        z.gate.toLowerCase().includes(qLower) ||
        z.id.toLowerCase().includes(qLower)
    );
    if (matchedZone) {
      mapInstanceRef.current?.flyTo(matchedZone.center, 16, { duration: 0.7 });
      toast.success(`Focused ${matchedZone.name}`);
      return;
    }

    toast.info(`No matching bus or depot bay for "${q}"`);
  };

  const isSelectedAccepted = selectedBus?.status === "Accepted";
  const isSelectedOverridden = selectedBus?.status === "Overridden";

  const socBarColor = !selectedBus
    ? "bg-slate-400"
    : selectedBus.soc >= 70
    ? "bg-emerald-500"
    : selectedBus.soc >= 40
    ? "bg-amber-500"
    : "bg-rose-500";

  return (
    <div
      ref={mapContainerRef}
      className="relative flex-1 h-full w-full overflow-hidden bg-[#E8ECE9] dark:bg-slate-950 select-none isolate"
    >
      {/* 1. Interactive Leaflet Map Canvas */}
      <div
        ref={mapElementRef}
        className="absolute inset-0 h-full w-full z-0 cursor-grab active:cursor-grabbing"
      />

      {/* 2. Top-Left Floating Search Box */}
      <div className="absolute top-3 left-3 z-20 flex flex-col gap-2 max-w-[calc(100%-70px)] sm:max-w-[290px] w-64 sm:w-72">
        <form
          onSubmit={handleSearch}
          className="relative flex items-center bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-700 rounded-lg shadow-md backdrop-blur-sm"
        >
          <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search bus, bay, gate or paste lat, lng..."
            className="w-full h-9 pl-8 pr-8 text-xs bg-transparent text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute right-2 p-0.5 rounded text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
              aria-label="Clear search"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </form>
      </div>

      {/* 3. Right-Side Overlay Group: Map Controls (Left) + Selected Bus Information Panel (Right) */}
      <div className="absolute top-3 right-3 z-20 flex items-start gap-2.5 max-w-[calc(100%-24px)] max-h-[calc(100%-74px)] pointer-events-none">
        {/* Map Controls Stack (on left-hand side of the information panel) */}
        <div className="flex flex-col items-end gap-1.5 shrink-0 pointer-events-auto">
          <div className="relative">
            <button
              type="button"
              onClick={() => setLayersOpen((prev) => !prev)}
              title="Switch map layer"
              className={cn(
                "flex h-8 w-8 items-center justify-center rounded-lg border bg-white/95 dark:bg-slate-900/95 shadow-md transition-colors cursor-pointer",
                layersOpen
                  ? "border-[#0089FF] text-[#0089FF]"
                  : "border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
              )}
            >
              <Layers className="h-4 w-4" />
            </button>

            {layersOpen && (
              <div className="absolute right-10 top-0 w-40 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-1.5 shadow-xl z-30">
                <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Map Style
                </div>
                {(Object.keys(MAP_TILE_LAYERS) as MapStyleId[]).map((id) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      setMapStyle(id);
                      setLayersOpen(false);
                    }}
                    className={cn(
                      "w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer",
                      mapStyle === id
                        ? "bg-blue-50 dark:bg-blue-950/60 text-[#0089FF] font-semibold"
                        : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                    )}
                  >
                    {MAP_TILE_LAYERS[id].name}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={fitActiveRoute}
            title="Center on active depot route"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white/95 dark:bg-slate-900/95 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 shadow-md transition-colors cursor-pointer"
          >
            <LocateFixed className="h-4 w-4" />
          </button>

          <div className="flex flex-col rounded-lg border border-slate-200 dark:border-slate-700 bg-white/95 dark:bg-slate-900/95 shadow-md overflow-hidden">
            <button
              type="button"
              onClick={() => mapInstanceRef.current?.zoomIn()}
              title="Zoom in"
              className="flex h-8 w-8 items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 border-b border-slate-200 dark:border-slate-700 transition-colors cursor-pointer"
            >
              <Plus className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => mapInstanceRef.current?.zoomOut()}
              title="Zoom out"
              className="flex h-8 w-8 items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <Minus className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Selected Bus Information Panel Inside Map (only when a vehicle is selected) */}
        {selectedBus && activeTargetBay && (
          <div className="pointer-events-auto w-[280px] sm:w-[325px] lg:w-[340px] max-h-[calc(100vh-142px)] flex flex-col bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200/95 dark:border-slate-700 rounded-xl shadow-xl overflow-hidden">
          {/* Card Header */}
          <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 bg-slate-50/90 dark:bg-slate-800/70 border-b border-slate-200/80 dark:border-slate-700/80 shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <span
                className={cn(
                  "inline-flex items-center justify-center h-5 px-2 rounded-full font-mono text-[10px] font-bold shrink-0",
                  selectedBus.priorityRank === 1
                    ? "bg-rose-100 text-rose-700 dark:bg-rose-950/80 dark:text-rose-300"
                    : selectedBus.priorityRank === 2
                    ? "bg-amber-100 text-amber-700 dark:bg-amber-950/80 dark:text-amber-300"
                    : "bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200"
                )}
              >
                #{selectedBus.priorityRank}
              </span>
              <span className="font-mono font-bold text-xs text-slate-900 dark:text-slate-100 truncate">
                {selectedBus.registration}
              </span>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {isSelectedAccepted ? (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 text-[10px] font-semibold border border-emerald-200 dark:border-emerald-800">
                  <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                  Reserved
                </span>
              ) : isSelectedOverridden ? (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-300 text-[10px] font-semibold border border-amber-200 dark:border-amber-800">
                  <SlidersHorizontal className="h-3 w-3 text-amber-600" />
                  Overridden
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950 text-[#0089FF] dark:text-blue-300 text-[10px] font-semibold border border-blue-200 dark:border-blue-900">
                  <Info className="h-3 w-3" />
                  Advisory
                </span>
              )}

              {onClearSelection && (
                <button
                  type="button"
                  onClick={onClearSelection}
                  title="Close panel"
                  aria-label="Close selected bus panel"
                  className="p-1 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-700/60 transition-colors cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Card Scrollable Details Body */}
              <div className="flex-1 overflow-y-auto p-3.5 space-y-3 text-xs min-h-0">
                {/* 1. Selected Vehicle & Duty */}
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                    Selected Vehicle & Duty
                  </label>
                  <div className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-md border border-slate-200 dark:border-slate-700/80 bg-slate-50/70 dark:bg-slate-800/40">
                    <div className="min-w-0">
                      <div className="font-mono font-bold text-slate-900 dark:text-slate-100">
                        {selectedBus.registration}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        Duty {selectedBus.nextDuty} • Route {selectedBus.route} ({selectedBus.plannedKm} km)
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-700 dark:text-slate-200">
                        <Clock className="h-3 w-3 text-slate-400" />
                        <span>{selectedBus.departureTime}</span>
                      </div>
                      <div className="text-[10px] font-mono text-slate-400">
                        {selectedBus.departureCountdown}
                      </div>
                    </div>
                  </div>
                </div>

                {/* 2. Battery SOC & Energy Target */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                      Battery SOC & Energy Target
                    </label>
                    <span className="text-[11px] font-mono font-bold text-slate-800 dark:text-slate-200">
                      {selectedBus.soc}% Current
                    </span>
                  </div>
                  <div className="p-2.5 rounded-md border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900/60 space-y-1.5">
                    <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className={cn("h-full rounded-full transition-all duration-300", socBarColor)}
                        style={{ width: `${selectedBus.soc}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-slate-500 dark:text-slate-400">
                        Deficit:{" "}
                        <strong className="text-slate-700 dark:text-slate-200">
                          +{Math.max(0, selectedBus.targetSoc - selectedBus.soc)}%
                        </strong>
                      </span>
                      <div className="font-mono font-bold">
                        <span className="text-amber-600 dark:text-amber-400">
                          {selectedBus.requiredSoc}% Req
                        </span>
                        <span className="mx-1 text-slate-400">→</span>
                        <span className="text-emerald-600 dark:text-emerald-400">
                          {selectedBus.targetSoc}% Target
                        </span>
                      </div>
                    </div>
                    <div className="text-[10.5px] text-slate-400">
                      {selectedBus.requiredSocBreakdown}
                    </div>
                  </div>
                </div>

                {/* 3. Recommended / Assigned Charger Bay */}
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                    {isSelectedOverridden
                      ? "Assigned Charger Bay (Overridden)"
                      : "Recommended Charger Bay"}{" "}
                    <span className="text-rose-500">*</span>
                  </label>
                  <div className="flex items-center gap-2 px-2.5 py-2 rounded-md border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900/60">
                    <Zap className="h-3.5 w-3.5 text-[#0089FF] shrink-0" />
                    <div className="min-w-0">
                      <div className="font-semibold text-slate-900 dark:text-slate-100 truncate">
                        {isSelectedOverridden
                          ? selectedBus.overriddenBay
                          : selectedBus.recommendedCharger}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {activeTargetBay.location} ({activeTargetBay.gate})
                        {selectedBus.estimatedMinutes > 0 && (
                          <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                            {" "}
                            • est. {selectedBus.estimatedMinutes} min
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {isSelectedOverridden && (
                    <div className="px-2.5 py-1.5 rounded-md bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 text-[11px] text-amber-800 dark:text-amber-200">
                      Reason: <strong>{selectedBus.overrideReason}</strong>
                      {selectedBus.overrideNotes ? ` — "${selectedBus.overrideNotes}"` : ""}
                    </div>
                  )}
                </div>

                {/* 4. Depot Transit & Coordinates */}
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                    Depot Transit & Coordinates
                  </label>
                  <div className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-md border border-slate-200 dark:border-slate-700/80 bg-slate-50/70 dark:bg-slate-800/40 text-[11px] text-slate-600 dark:text-slate-300">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">
                        {activeTargetBay.location === "Location B"
                          ? "Location B: +1.2 km, Gate 2"
                          : "Location A: Direct entry (0.0 km)"}
                      </span>
                    </div>
                    <span className="font-mono text-[10px] text-slate-400 shrink-0">
                      {activeTargetBay.lat.toFixed(4)}, {activeTargetBay.lng.toFixed(4)}
                    </span>
                  </div>
                </div>

                {/* 5. Rank Reason & 5-Factor Evaluation */}
                <div className="space-y-2 pt-0.5">
                  <div className="p-2.5 rounded-md bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80 text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                    <span className="font-semibold text-slate-900 dark:text-slate-100">
                      Rank Reason:{" "}
                    </span>
                    {selectedBus.priorityReason}
                  </div>

                  <WhyRecommendationPopover bus={selectedBus} />
                </div>
              </div>

              {/* Card Pinned CTA Footer: Accept & Override */}
              <div className="px-3.5 py-2.5 bg-slate-50/90 dark:bg-slate-800/60 border-t border-slate-200/80 dark:border-slate-700/80 flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  disabled={isSelectedAccepted}
                  onClick={() => onAccept(selectedBus.id)}
                  className={cn(
                    "flex-1 inline-flex items-center justify-center gap-1.5 h-8 px-3 rounded-md text-xs font-semibold transition-colors cursor-pointer",
                    isSelectedAccepted
                      ? "bg-emerald-600 text-white cursor-default"
                      : "bg-[#0089FF] hover:bg-[#0070D2] text-white shadow-2xs"
                  )}
                >
                  <Check className="h-3.5 w-3.5" />
                  <span>{isSelectedAccepted ? "Accepted" : "Accept"}</span>
                </button>

                <button
                  type="button"
                  onClick={() => onOpenOverride(selectedBus)}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 h-8 px-3 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors cursor-pointer"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5 text-slate-500" />
                  <span>Override</span>
                </button>
              </div>
          </div>
        )}
      </div>

      {/* 5. Bottom-Center Floating Dark Status Pill */}
      <div className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 z-20 max-w-[90%]">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900/90 text-white text-[11px] font-medium shadow-lg backdrop-blur-sm border border-white/10 whitespace-nowrap overflow-hidden text-ellipsis">
          <Navigation className="h-3.5 w-3.5 text-[#38BDF8] shrink-0" />
          <span className="truncate">
            {selectedBus && activeTargetBay
              ? `${selectedBus.registration} → ${activeTargetBay.label} (${activeTargetBay.location}) • Click any bus marker on the map to inspect routing`
              : "Select a bus from the queue or click any bus marker on the map to inspect routing"}
          </span>
        </div>
      </div>
    </div>
  );
}
