export interface RecommendationFactors {
  energyNeeded: string; // e.g. "+42% SOC delta (~105 kWh needed from 38% to 80%)"
  departureTime: string; // e.g. "13:45 (in 2h 05m; earliest departure in queue)"
  holdReleaseStatus: string; // e.g. "Released / Ready for charging (Duty Supervisor sign-off passed)"
  connectorAvailability: string; // e.g. "Location A: CH-A1 Gun A is idle & ready (120 kW CCS2)"
  travelPenalty: string; // e.g. "0.0 km (Staged at Gate 1; 0 min travel penalty applied)"
}

export interface AllocationQueueBus {
  id: string; // e.g. "0412"
  registration: string; // e.g. "BR-01PU-0412"
  priorityRank: number; // 1, 2, 3
  priorityReason: string; // Visible reason for rank
  soc: number; // Current SOC percentage
  nextDuty: string; // e.g. "114B"
  route: string; // e.g. "R-04"
  departureTime: string; // e.g. "13:45"
  departureCountdown: string; // e.g. "in 2h 05m"
  plannedKm: number; // e.g. 96
  requiredSoc: number; // e.g. 72
  requiredSocBreakdown: string; // e.g. "96 km plus 20% reserve"
  targetSoc: number; // e.g. 80
  recommendedLocation: "Location A" | "Location B";
  recommendedGate: "Gate 1" | "Gate 2";
  recommendedCharger: string; // e.g. "CH-A1 Gun A"
  estimatedMinutes: number; // e.g. 52
  locationNote?: string; // e.g. "Location B: +1.2 km, Gate 2"
  status: "Pending Confirmation" | "Accepted" | "Overridden";
  overriddenBay?: string;
  overrideReason?: "charger busy" | "operator decision" | "bus issue" | "other";
  overrideNotes?: string;
  factors: RecommendationFactors;
  mapRoute: {
    origin: { x: number; y: number; label: string };
    destination: { x: number; y: number; label: string };
    transitPenaltyKm?: number;
    path: string; // SVG path d attribute
  };
  geoRoute: {
    origin: { lat: number; lng: number; label: string };
    destination: { lat: number; lng: number; label: string };
    waypoints: [number, number][];
    transitPenaltyKm: number;
  };
}

export interface DepotZone {
  id: "Location A" | "Location B";
  name: string;
  gate: "Gate 1" | "Gate 2";
  subtitle: string;
  center: [number, number];
  radiusMeters: number;
  color: string;
}

export interface DepotChargerBay {
  id: string;
  code: string;
  label: string;
  location: "Location A" | "Location B";
  gate: "Gate 1" | "Gate 2";
  lat: number;
  lng: number;
  powerKw: number;
  status: "Idle" | "Occupied" | "Fault" | "Standby";
  occupiedBy?: string;
}

export const DEPOT_ZONES: DepotZone[] = [
  {
    id: "Location A",
    name: "Location A (Gate 1)",
    gate: "Gate 1",
    subtitle: "Primary Depot Hub • 4 Chargers",
    center: [21.1704, 72.8312],
    radiusMeters: 230,
    color: "#0089FF",
  },
  {
    id: "Location B",
    name: "Location B (Gate 2)",
    gate: "Gate 2",
    subtitle: "Satellite Depot • Gate 2 Access",
    center: [21.1786, 72.8396],
    radiusMeters: 200,
    color: "#10B981",
  },
];

export const DEPOT_CHARGER_BAYS: DepotChargerBay[] = [
  {
    id: "CH-A1",
    code: "CH-A1",
    label: "CH-A1 Gun A",
    location: "Location A",
    gate: "Gate 1",
    lat: 21.1718,
    lng: 72.8322,
    powerKw: 120,
    status: "Idle",
  },
  {
    id: "CH-A2",
    code: "CH-A2",
    label: "CH-A2 Gun A",
    location: "Location A",
    gate: "Gate 1",
    lat: 21.1709,
    lng: 72.8326,
    powerKw: 120,
    status: "Idle",
  },
  {
    id: "CH-A3",
    code: "CH-A3",
    label: "CH-A3 (0409)",
    location: "Location A",
    gate: "Gate 1",
    lat: 21.1700,
    lng: 72.8327,
    powerKw: 120,
    status: "Occupied",
    occupiedBy: "0409",
  },
  {
    id: "CH-A4",
    code: "CH-A4",
    label: "CH-A4 Gun B (Standby)",
    location: "Location A",
    gate: "Gate 1",
    lat: 21.1691,
    lng: 72.8323,
    powerKw: 90,
    status: "Standby",
  },
  {
    id: "CH-B1",
    code: "CH-B1",
    label: "CH-B1 Gun A",
    location: "Location B",
    gate: "Gate 2",
    lat: 21.1793,
    lng: 72.8391,
    powerKw: 120,
    status: "Occupied",
    occupiedBy: "0405",
  },
  {
    id: "CH-B2",
    code: "CH-B2",
    label: "CH-B2 (Fault)",
    location: "Location B",
    gate: "Gate 2",
    lat: 21.1791,
    lng: 72.8404,
    powerKw: 120,
    status: "Fault",
  },
  {
    id: "CH-B3",
    code: "CH-B3",
    label: "CH-B3 Gun A",
    location: "Location B",
    gate: "Gate 2",
    lat: 21.1779,
    lng: 72.8398,
    powerKw: 120,
    status: "Idle",
  },
  {
    id: "CH-B4",
    code: "CH-B4",
    label: "CH-B4 Gun A",
    location: "Location B",
    gate: "Gate 2",
    lat: 21.1782,
    lng: 72.8407,
    powerKw: 120,
    status: "Idle",
  },
];

export const DEPOT_TRANSIT_PATH: [number, number][] = [
  [21.1708, 72.8325],
  [21.1731, 72.8346],
  [21.1757, 72.8369],
  [21.1779, 72.8392],
];

export function resolveChargerBay(chargerText?: string): DepotChargerBay {
  if (chargerText) {
    const match = DEPOT_CHARGER_BAYS.find((bay) =>
      chargerText.toUpperCase().includes(bay.code)
    );
    if (match) return match;
    if (chargerText.toUpperCase().includes("CH-B")) {
      return DEPOT_CHARGER_BAYS[DEPOT_CHARGER_BAYS.length - 1];
    }
  }
  return DEPOT_CHARGER_BAYS[0];
}

export const INITIAL_ALLOCATION_QUEUE: AllocationQueueBus[] = [
  {
    id: "0412",
    registration: "BR-01PU-0412",
    priorityRank: 1,
    priorityReason:
      "Earliest departure in queue (13:45, in 2h 05m) on Duty 114B. Battery deficit: +42% SOC needed (72% minimum required for 96 km + 20% reserve; 80% target). Gate 1 CH-A1 is idle with zero transit delay.",
    soc: 38,
    nextDuty: "114B",
    route: "R-04",
    departureTime: "13:45",
    departureCountdown: "in 2h 05m",
    plannedKm: 96,
    requiredSoc: 72,
    requiredSocBreakdown: "96 km plus 20% reserve",
    targetSoc: 80,
    recommendedLocation: "Location A",
    recommendedGate: "Gate 1",
    recommendedCharger: "CH-A1 Gun A",
    estimatedMinutes: 52,
    status: "Pending Confirmation",
    factors: {
      energyNeeded:
        "+42% SOC delta (~105 kWh required from 38% to reach 80% target SOC).",
      departureTime:
        "13:45 (in 2h 05m) — Critical departure window; highest urgency in queue.",
      holdReleaseStatus:
        "Released: Duty Supervisor inspection checklist cleared; ready for charging.",
      connectorAvailability:
        "CH-A1 Gun A (CCS2 120 kW) at Gate 1 is idle and ready for immediate plug-in.",
      travelPenalty:
        "0.0 km — Already staged at Gate 1 holding lane (0 min travel penalty).",
    },
    mapRoute: {
      origin: { x: 75, y: 130, label: "Staging Bay A2" },
      destination: { x: 135, y: 70, label: "CH-A1 Bay (Gate 1)" },
      transitPenaltyKm: 0.0,
      path: "M 75 130 L 75 90 L 135 70",
    },
    geoRoute: {
      origin: { lat: 21.1704, lng: 72.8295, label: "Staging Bay A1" },
      destination: { lat: 21.1718, lng: 72.8322, label: "CH-A1 Gun A (Gate 1)" },
      waypoints: [
        [21.1704, 72.8295],
        [21.1712, 72.8306],
        [21.1718, 72.8322],
      ],
      transitPenaltyKm: 0.0,
    },
  },
  {
    id: "0416",
    registration: "BR-01PU-0416",
    priorityRank: 2,
    priorityReason:
      "Deep discharge (29% SOC) following return run. Departs 17:30 (in 5h 50m) on Duty 118A. Allocated to Gate 2 CH-B3 Gun A to prevent Gate 1 connector bottleneck (+1.2 km transit evaluated and optimal).",
    soc: 29,
    nextDuty: "118A",
    route: "R-08",
    departureTime: "17:30",
    departureCountdown: "in 5h 50m",
    plannedKm: 120,
    requiredSoc: 75,
    requiredSocBreakdown: "120 km plus 20% reserve",
    targetSoc: 80,
    recommendedLocation: "Location B",
    recommendedGate: "Gate 2",
    recommendedCharger: "CH-B3 Gun A",
    estimatedMinutes: 65,
    locationNote: "Location B: +1.2 km, Gate 2",
    status: "Pending Confirmation",
    factors: {
      energyNeeded:
        "+51% SOC delta (~128 kWh required from 29% to reach 80% target SOC).",
      departureTime:
        "17:30 (in 5h 50m) — Ample dwell time allows routing to secondary depot gate.",
      holdReleaseStatus:
        "Released: Bus inspection completed upon return from morning route.",
      connectorAvailability:
        "Location B has 3 idle bays. Assigning CH-B3 Gun A balances depot power draw.",
      travelPenalty:
        "+1.2 km transit between Gate 1 holding and Gate 2 (~4 min travel penalty absorbed).",
    },
    mapRoute: {
      origin: { x: 75, y: 130, label: "Staging Bay A2" },
      destination: { x: 335, y: 155, label: "CH-B3 Bay (Gate 2)" },
      transitPenaltyKm: 1.2,
      path: "M 75 130 L 75 190 L 220 190 L 260 170 L 335 155",
    },
    geoRoute: {
      origin: { lat: 21.1716, lng: 72.8303, label: "Staging Bay A2" },
      destination: { lat: 21.1779, lng: 72.8398, label: "CH-B3 Gun A (Gate 2)" },
      waypoints: [
        [21.1716, 72.8303],
        [21.1721, 72.8326],
        [21.1738, 72.8350],
        [21.1759, 72.8373],
        [21.1779, 72.8398],
      ],
      transitPenaltyKm: 1.2,
    },
  },
  {
    id: "0413",
    registration: "BR-01PU-0413",
    priorityRank: 3,
    priorityReason:
      "Vehicle on Hold: Door sensor alert logged (awaiting maintenance release). Departs 18:00 (Duty 115A). Standby bay reserved at Location A; charging deferred until supervisor clearance.",
    soc: 78,
    nextDuty: "115A",
    route: "R-05",
    departureTime: "18:00 (Hold)",
    departureCountdown: "Hold",
    plannedKm: 84,
    requiredSoc: 70,
    requiredSocBreakdown: "84 km plus 20% reserve",
    targetSoc: 85,
    recommendedLocation: "Location A",
    recommendedGate: "Gate 1",
    recommendedCharger: "CH-A4 Gun B (Standby)",
    estimatedMinutes: 18,
    status: "Pending Confirmation",
    factors: {
      energyNeeded:
        "+7% SOC delta (~17 kWh to top up from 78% to 85% buffer).",
      departureTime:
        "18:00 — Departure blocked until maintenance release is signed off.",
      holdReleaseStatus:
        "On Hold: Telematics code DTC-DOOR-02 active; technician inspection in progress.",
      connectorAvailability:
        "CH-A4 Gun B held in standby reservation; charging deferred.",
      travelPenalty:
        "0.0 km — Vehicle parked adjacent to Bay A4 maintenance slip.",
    },
    mapRoute: {
      origin: { x: 135, y: 185, label: "Maintenance Bay" },
      destination: { x: 135, y: 145, label: "CH-A4 Standby" },
      transitPenaltyKm: 0.0,
      path: "M 135 185 L 135 145",
    },
    geoRoute: {
      origin: { lat: 21.1687, lng: 72.8299, label: "Maintenance Bay" },
      destination: { lat: 21.1691, lng: 72.8323, label: "CH-A4 Gun B (Standby)" },
      waypoints: [
        [21.1687, 72.8299],
        [21.1689, 72.8311],
        [21.1691, 72.8323],
      ],
      transitPenaltyKm: 0.0,
    },
  },
  ...(
    [
      {
        id: "0418",
        rank: 4,
        soc: 33,
        duty: "119A",
        route: "R-11",
        dep: "18:15",
        countdown: "in 6h 35m",
        km: 112,
        req: 74,
        target: 82,
        loc: "Location A",
        gate: "Gate 1",
        charger: "CH-A2 Gun A",
        mins: 61,
        hold: false,
        originLat: 21.1709,
        originLng: 72.8293,
        originLabel: "Staging Bay A3",
      },
      {
        id: "0421",
        rank: 5,
        soc: 41,
        duty: "120B",
        route: "R-06",
        dep: "18:40",
        countdown: "in 7h 00m",
        km: 98,
        req: 70,
        target: 80,
        loc: "Location B",
        gate: "Gate 2",
        charger: "CH-B4 Gun A",
        mins: 49,
        hold: false,
        originLat: 21.1712,
        originLng: 72.8308,
        originLabel: "Staging Bay A4",
      },
      {
        id: "0424",
        rank: 6,
        soc: 26,
        duty: "121A",
        route: "R-14",
        dep: "19:00",
        countdown: "in 7h 20m",
        km: 128,
        req: 78,
        target: 85,
        loc: "Location B",
        gate: "Gate 2",
        charger: "CH-B3 Gun B",
        mins: 72,
        hold: false,
        originLat: 21.1774,
        originLng: 72.8384,
        originLabel: "Gate 2 Holding Lane",
      },
      {
        id: "0425",
        rank: 7,
        soc: 46,
        duty: "122C",
        route: "R-03",
        dep: "19:20",
        countdown: "in 7h 40m",
        km: 88,
        req: 68,
        target: 80,
        loc: "Location A",
        gate: "Gate 1",
        charger: "CH-A1 Gun B",
        mins: 42,
        hold: false,
        originLat: 21.1695,
        originLng: 72.8294,
        originLabel: "Staging Bay A5",
      },
      {
        id: "0427",
        rank: 8,
        soc: 52,
        duty: "123A",
        route: "R-09",
        dep: "19:45",
        countdown: "in 8h 05m",
        km: 92,
        req: 69,
        target: 80,
        loc: "Location A",
        gate: "Gate 1",
        charger: "CH-A2 Gun B",
        mins: 36,
        hold: false,
        originLat: 21.1715,
        originLng: 72.8296,
        originLabel: "Staging Bay A6",
      },
      {
        id: "0429",
        rank: 9,
        soc: 35,
        duty: "124B",
        route: "R-12",
        dep: "20:10",
        countdown: "in 8h 30m",
        km: 108,
        req: 73,
        target: 82,
        loc: "Location B",
        gate: "Gate 2",
        charger: "CH-B4 Gun B",
        mins: 58,
        hold: false,
        originLat: 21.1701,
        originLng: 72.8313,
        originLabel: "Staging Bay A7",
      },
      {
        id: "0431",
        rank: 10,
        soc: 61,
        duty: "125A",
        route: "R-02",
        dep: "20:30",
        countdown: "in 8h 50m",
        km: 76,
        req: 64,
        target: 78,
        loc: "Location A",
        gate: "Gate 1",
        charger: "CH-A4 Gun A",
        mins: 24,
        hold: false,
        originLat: 21.1692,
        originLng: 72.8309,
        originLabel: "Staging Bay A8",
      },
      {
        id: "0432",
        rank: 11,
        soc: 44,
        duty: "126B",
        route: "R-15",
        dep: "20:55",
        countdown: "in 9h 15m",
        km: 104,
        req: 72,
        target: 80,
        loc: "Location B",
        gate: "Gate 2",
        charger: "CH-B3 Gun A",
        mins: 46,
        hold: false,
        originLat: 21.1783,
        originLng: 72.8382,
        originLabel: "Gate 2 Yard B1",
      },
      {
        id: "0434",
        rank: 12,
        soc: 57,
        duty: "127A",
        route: "R-07",
        dep: "21:15",
        countdown: "in 9h 35m",
        km: 86,
        req: 68,
        target: 80,
        loc: "Location A",
        gate: "Gate 1",
        charger: "CH-A1 Gun A",
        mins: 29,
        hold: false,
        originLat: 21.1706,
        originLng: 72.8289,
        originLabel: "West Holding B2",
      },
      {
        id: "0435",
        rank: 13,
        soc: 69,
        duty: "128C",
        route: "R-10",
        dep: "21:40 (Hold)",
        countdown: "Hold",
        km: 82,
        req: 66,
        target: 82,
        loc: "Location A",
        gate: "Gate 1",
        charger: "CH-A4 Gun B (Standby)",
        mins: 19,
        hold: true,
        originLat: 21.1685,
        originLng: 72.8305,
        originLabel: "Maintenance Slip M2",
      },
      {
        id: "0436",
        rank: 14,
        soc: 48,
        duty: "129A",
        route: "R-16",
        dep: "22:00",
        countdown: "in 10h 20m",
        km: 95,
        req: 70,
        target: 80,
        loc: "Location B",
        gate: "Gate 2",
        charger: "CH-B4 Gun A",
        mins: 41,
        hold: false,
        originLat: 21.1777,
        originLng: 72.8389,
        originLabel: "Gate 2 Yard B3",
      },
      {
        id: "0437",
        rank: 15,
        soc: 64,
        duty: "130B",
        route: "R-01",
        dep: "22:25",
        countdown: "in 10h 45m",
        km: 74,
        req: 63,
        target: 78,
        loc: "Location A",
        gate: "Gate 1",
        charger: "CH-A2 Gun A",
        mins: 21,
        hold: false,
        originLat: 21.1719,
        originLng: 72.8309,
        originLabel: "North Holding N1",
      },
      {
        id: "0438",
        rank: 16,
        soc: 55,
        duty: "131A",
        route: "R-13",
        dep: "22:50",
        countdown: "in 11h 10m",
        km: 90,
        req: 69,
        target: 80,
        loc: "Location B",
        gate: "Gate 2",
        charger: "CH-B3 Gun B",
        mins: 33,
        hold: false,
        originLat: 21.1788,
        originLng: 72.8383,
        originLabel: "Gate 2 Yard B4",
      },
      {
        id: "0439",
        rank: 17,
        soc: 73,
        duty: "132C",
        route: "R-17",
        dep: "23:15",
        countdown: "in 11h 35m",
        km: 68,
        req: 62,
        target: 85,
        loc: "Location A",
        gate: "Gate 1",
        charger: "CH-A1 Gun B",
        mins: 17,
        hold: false,
        originLat: 21.1698,
        originLng: 72.8288,
        originLabel: "West Holding B4",
      },
      {
        id: "0440",
        rank: 18,
        soc: 81,
        duty: "133A",
        route: "R-18",
        dep: "23:45",
        countdown: "in 12h 05m",
        km: 64,
        req: 60,
        target: 88,
        loc: "Location A",
        gate: "Gate 1",
        charger: "CH-A2 Gun B",
        mins: 14,
        hold: false,
        originLat: 21.1711,
        originLng: 72.8315,
        originLabel: "East Staging E1",
      },
    ] as const
  ).map((item): AllocationQueueBus => {
    const bay = resolveChargerBay(item.charger);
    const deficit = Math.max(0, item.target - item.soc);
    const kwhNeeded = Math.round(deficit * 2.5);
    const isGate2 = item.loc === "Location B";
    const transitKm = isGate2 && item.originLat < 21.174 ? 1.2 : 0.0;
    const waypoints: [number, number][] =
      transitKm > 0
        ? [
            [item.originLat, item.originLng],
            ...DEPOT_TRANSIT_PATH,
            [bay.lat, bay.lng],
          ]
        : [
            [item.originLat, item.originLng],
            [bay.lat, bay.lng],
          ];

    return {
      id: item.id,
      registration: `BR-01PU-${item.id}`,
      priorityRank: item.rank,
      priorityReason: item.hold
        ? `Vehicle on Hold: Scheduled inspection pending before departure ${item.dep} (Duty ${item.duty}). Standby bay reserved at ${item.loc}; charging deferred until clearance.`
        : `Scheduled departure ${item.dep} (${item.countdown}) on Duty ${item.duty}. Battery deficit: +${deficit}% SOC needed (${item.req}% minimum for ${item.km} km + 20% reserve; ${item.target}% target). Assigned ${item.charger} (${item.gate}).`,
      soc: item.soc,
      nextDuty: item.duty,
      route: item.route,
      departureTime: item.dep,
      departureCountdown: item.countdown,
      plannedKm: item.km,
      requiredSoc: item.req,
      requiredSocBreakdown: `${item.km} km plus 20% reserve`,
      targetSoc: item.target,
      recommendedLocation: item.loc,
      recommendedGate: item.gate,
      recommendedCharger: item.charger,
      estimatedMinutes: item.mins,
      ...(isGate2 ? { locationNote: `Location B: +${transitKm.toFixed(1)} km, Gate 2` } : {}),
      status: "Pending Confirmation",
      factors: {
        energyNeeded: `+${deficit}% SOC delta (~${kwhNeeded} kWh required from ${item.soc}% to reach ${item.target}% target SOC).`,
        departureTime: item.hold
          ? `${item.dep} — Departure blocked until maintenance release is signed off.`
          : `${item.dep} (${item.countdown}) — Queued by departure window and SOC urgency.`,
        holdReleaseStatus: item.hold
          ? "On Hold: Routine telemetry check flagged; technician sign-off pending."
          : "Released: Duty Supervisor inspection checklist cleared; ready for charging.",
        connectorAvailability: `${item.charger} (${bay.powerKw} kW CCS2) at ${item.gate} is scheduled for this slot.`,
        travelPenalty:
          transitKm > 0
            ? `+${transitKm.toFixed(1)} km transit between Gate 1 staging and Gate 2 (~4 min travel penalty absorbed).`
            : `0.0 km — Already staged in ${item.loc} (${item.gate}) holding zone.`,
      },
      mapRoute: {
        origin: { x: 75, y: 130, label: item.originLabel },
        destination: { x: 135, y: 70, label: item.charger },
        transitPenaltyKm: transitKm,
        path: "M 75 130 L 135 70",
      },
      geoRoute: {
        origin: {
          lat: item.originLat,
          lng: item.originLng,
          label: item.originLabel,
        },
        destination: {
          lat: bay.lat,
          lng: bay.lng,
          label: `${item.charger} (${item.gate})`,
        },
        waypoints,
        transitPenaltyKm: transitKm,
      },
    };
  }),
];

export const AVAILABLE_OVERRIDE_CHARGERS = [
  { id: "CH-A1-A", label: "Location A — CH-A1 Gun A (Gate 1)", location: "Location A", gate: "Gate 1" },
  { id: "CH-A1-B", label: "Location A — CH-A1 Gun B (Gate 1)", location: "Location A", gate: "Gate 1" },
  { id: "CH-A2-A", label: "Location A — CH-A2 Gun A (Gate 1)", location: "Location A", gate: "Gate 1" },
  { id: "CH-A2-B", label: "Location A — CH-A2 Gun B (Gate 1)", location: "Location A", gate: "Gate 1" },
  { id: "CH-A4-A", label: "Location A — CH-A4 Gun A (Gate 1)", location: "Location A", gate: "Gate 1" },
  { id: "CH-A4-B", label: "Location A — CH-A4 Gun B (Gate 1)", location: "Location A", gate: "Gate 1" },
  { id: "CH-B3-A", label: "Location B — CH-B3 Gun A (Gate 2)", location: "Location B", gate: "Gate 2" },
  { id: "CH-B3-B", label: "Location B — CH-B3 Gun B (Gate 2)", location: "Location B", gate: "Gate 2" },
  { id: "CH-B4-A", label: "Location B — CH-B4 Gun A (Gate 2)", location: "Location B", gate: "Gate 2" },
  { id: "CH-B4-B", label: "Location B — CH-B4 Gun B (Gate 2)", location: "Location B", gate: "Gate 2" },
];
