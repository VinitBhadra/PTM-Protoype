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
  },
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
