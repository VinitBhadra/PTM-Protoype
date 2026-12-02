export type GunStatus = "charging" | "available" | "allocated" | "fault";

export interface ChargingGun {
  gunId: "A" | "B";
  label: string; // "Gun A", "Gun B"
  status: GunStatus;
  statusLabel: string; // "Charging", "Available", "Allocated", "Fault"
  connectedBus?: string; // "BR-01PU-0409"
  busDuty?: string; // "111A"
  livePowerKw: number; // 89.67
  soc?: number; // 54
  startSoc?: number; // 53
  targetSoc?: number; // 85
  elapsedTime?: string; // "1 min", "29 min"
  startTime?: string; // "11:39"
  energyKwh?: number; // 1.11
  voltageV?: number; // 708.9
  currentA?: number; // 126.5
  icCard?: string; // "32FDECF1"
  operator?: string; // "Rajesh Kumar (Operator)"
  shift?: string; // "Shift M"
  faultReason?: string; // "communication loss"
  faultSince?: string; // "21 Oct 17:42"
}

export interface ChargerUnit {
  id: string; // "CH-A3"
  name: string; // "Charger CH-A3"
  model: string; // "Mindra MiCharge180-C2P"
  maxPowerKw: number; // 180
  location: "Location A" | "Location B";
  gate: string; // "Gate 1" or "Gate 2"
  isFaulted?: boolean;
  faultMessage?: string; // "communication loss"
  gunA: ChargingGun;
  gunB: ChargingGun;
}

export interface QueueBus {
  id: string;
  registration: string;
  duty: string;
  route: string;
  soc: number;
  requiredSoc: number;
  targetSoc: number;
  nextDeparture: string;
  countdown: string;
  recommendedLocation: string;
  recommendedCharger: string;
  estimatedMinutes?: number;
  status: string;
  note?: string;
  priorityRank: number;
}

export const CHARGING_QUEUE_BUSES: QueueBus[] = [
  {
    id: "0412",
    registration: "BR-01PU-0412",
    duty: "114B",
    route: "R-04",
    soc: 38,
    requiredSoc: 72,
    targetSoc: 80,
    nextDeparture: "13:45",
    countdown: "in 2h 05m",
    recommendedLocation: "Location A (Gate 1)",
    recommendedCharger: "CH-A1 Gun A",
    estimatedMinutes: 52,
    status: "Allocated",
    note: "Recommended Location A, CH-A1 Gun A • est. 52 min",
    priorityRank: 1,
  },
  {
    id: "0416",
    registration: "BR-01PU-0416",
    duty: "118A",
    route: "R-08",
    soc: 29,
    requiredSoc: 75,
    targetSoc: 80,
    nextDeparture: "17:30",
    countdown: "in 5h 50m",
    recommendedLocation: "Location B (Gate 2)",
    recommendedCharger: "CH-B3 Gun A",
    estimatedMinutes: 65,
    status: "Needs Charge",
    note: "Location B: +1.2 km, Gate 2",
    priorityRank: 2,
  },
  {
    id: "0413",
    registration: "BR-01PU-0413",
    duty: "115A",
    route: "R-05",
    soc: 78,
    requiredSoc: 70,
    targetSoc: 85,
    nextDeparture: "—",
    countdown: "Hold",
    recommendedLocation: "Location A",
    recommendedCharger: "Unassigned",
    status: "On Hold",
    note: "Vehicle hold: door sensor fault (awaiting maintenance release)",
    priorityRank: 3,
  },
];

export const INITIAL_CHARGERS: ChargerUnit[] = [
  // Location A (Gate 1)
  {
    id: "CH-A1",
    name: "CH-A1",
    model: "Mindra MiCharge180-C2P",
    maxPowerKw: 180,
    location: "Location A",
    gate: "Gate 1",
    gunA: {
      gunId: "A",
      label: "Gun A",
      status: "allocated",
      statusLabel: "Allocated to 0412",
      connectedBus: "BR-01PU-0412",
      busDuty: "114B",
      livePowerKw: 0,
      soc: 38,
      startSoc: 38,
      targetSoc: 80,
      elapsedTime: "Allocated (plug-in pending)",
      startTime: "—",
      energyKwh: 0,
      voltageV: 0,
      currentA: 0,
      operator: "Rajesh Kumar",
      shift: "Shift M",
    },
    gunB: {
      gunId: "B",
      label: "Gun B",
      status: "available",
      statusLabel: "Available",
      livePowerKw: 0,
      elapsedTime: "Idle",
    },
  },
  {
    id: "CH-A2",
    name: "CH-A2",
    model: "Mindra MiCharge180-C2P",
    maxPowerKw: 180,
    location: "Location A",
    gate: "Gate 1",
    gunA: {
      gunId: "A",
      label: "Gun A",
      status: "available",
      statusLabel: "Available",
      livePowerKw: 0,
      elapsedTime: "Idle",
    },
    gunB: {
      gunId: "B",
      label: "Gun B",
      status: "available",
      statusLabel: "Available",
      livePowerKw: 0,
      elapsedTime: "Idle",
    },
  },
  {
    id: "CH-A3",
    name: "CH-A3",
    model: "Mindra MiCharge180-C2P",
    maxPowerKw: 180,
    location: "Location A",
    gate: "Gate 1",
    gunA: {
      gunId: "A",
      label: "Gun A",
      status: "charging",
      statusLabel: "Charging 0409",
      connectedBus: "BR-01PU-0409",
      busDuty: "111A",
      livePowerKw: 89.67,
      soc: 54,
      startSoc: 53,
      targetSoc: 85,
      elapsedTime: "1 min",
      startTime: "11:39",
      energyKwh: 1.11,
      voltageV: 708.9,
      currentA: 126.5,
      icCard: "32FDECF1",
      operator: "Rajesh Kumar",
      shift: "Shift M",
    },
    gunB: {
      gunId: "B",
      label: "Gun B",
      status: "charging",
      statusLabel: "Charging 0409 (Dual Gun)",
      connectedBus: "BR-01PU-0409",
      busDuty: "111A",
      livePowerKw: 89.7,
      soc: 54,
      startSoc: 53,
      targetSoc: 85,
      elapsedTime: "1 min",
      startTime: "11:39",
      energyKwh: 1.11,
      voltageV: 708.5,
      currentA: 126.6,
      icCard: "32FDECF1",
      operator: "Rajesh Kumar",
      shift: "Shift M",
    },
  },
  {
    id: "CH-A4",
    name: "CH-A4",
    model: "Mindra MiCharge180-C2P",
    maxPowerKw: 180,
    location: "Location A",
    gate: "Gate 1",
    gunA: {
      gunId: "A",
      label: "Gun A",
      status: "available",
      statusLabel: "Available",
      livePowerKw: 0,
      elapsedTime: "Idle",
    },
    gunB: {
      gunId: "B",
      label: "Gun B",
      status: "available",
      statusLabel: "Available",
      livePowerKw: 0,
      elapsedTime: "Idle",
    },
  },

  // Location B (Gate 2)
  {
    id: "CH-B1",
    name: "CH-B1",
    model: "Mindra MiCharge180-C2P",
    maxPowerKw: 180,
    location: "Location B",
    gate: "Gate 2",
    gunA: {
      gunId: "A",
      label: "Gun A",
      status: "charging",
      statusLabel: "Charging 0415",
      connectedBus: "BR-01PU-0415",
      busDuty: "117B",
      livePowerKw: 82.4,
      soc: 71,
      startSoc: 42,
      targetSoc: 85,
      elapsedTime: "29 min",
      startTime: "11:10",
      energyKwh: 38.2,
      voltageV: 698.4,
      currentA: 118.0,
      icCard: "44BAC892",
      operator: "Vikas Singh",
      shift: "Shift M",
    },
    gunB: {
      gunId: "B",
      label: "Gun B",
      status: "available",
      statusLabel: "Available",
      livePowerKw: 0,
      elapsedTime: "Idle",
    },
  },
  {
    id: "CH-B2",
    name: "CH-B2",
    model: "Mindra MiCharge180-C2P",
    maxPowerKw: 180,
    location: "Location B",
    gate: "Gate 2",
    isFaulted: true,
    faultMessage: "communication loss",
    gunA: {
      gunId: "A",
      label: "Gun A",
      status: "fault",
      statusLabel: "Fault: communication loss",
      livePowerKw: 0,
      faultReason: "communication loss",
      faultSince: "21 Oct 17:42",
      elapsedTime: "Offline",
    },
    gunB: {
      gunId: "B",
      label: "Gun B",
      status: "fault",
      statusLabel: "Fault: communication loss",
      livePowerKw: 0,
      faultReason: "communication loss",
      faultSince: "21 Oct 17:42",
      elapsedTime: "Offline",
    },
  },
  {
    id: "CH-B3",
    name: "CH-B3",
    model: "Mindra MiCharge180-C2P",
    maxPowerKw: 180,
    location: "Location B",
    gate: "Gate 2",
    gunA: {
      gunId: "A",
      label: "Gun A",
      status: "available",
      statusLabel: "Available",
      livePowerKw: 0,
      elapsedTime: "Idle",
    },
    gunB: {
      gunId: "B",
      label: "Gun B",
      status: "available",
      statusLabel: "Available",
      livePowerKw: 0,
      elapsedTime: "Idle",
    },
  },
  {
    id: "CH-B4",
    name: "CH-B4",
    model: "Mindra MiCharge180-C2P",
    maxPowerKw: 180,
    location: "Location B",
    gate: "Gate 2",
    gunA: {
      gunId: "A",
      label: "Gun A",
      status: "available",
      statusLabel: "Available",
      livePowerKw: 0,
      elapsedTime: "Idle",
    },
    gunB: {
      gunId: "B",
      label: "Gun B",
      status: "available",
      statusLabel: "Available",
      livePowerKw: 0,
      elapsedTime: "Idle",
    },
  },
];
