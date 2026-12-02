export interface ReconciliationRow {
  id: string;
  duty: string; // e.g. "111A", "113A"
  serviceRef: string; // e.g. "FIRE 101"
  bus: string; // e.g. "BR-01PU-0409"
  busShort: string; // e.g. "0409"
  route: string; // e.g. "R-01"
  plannedKm: number;
  gpsKm: number;
  odometerKm: number;
  finalKm: number;
  sourceUsed: "GPS" | "Odometer fallback" | "none" | "Manual";
  variance: number; // e.g. +0.4, -22.0
  status: "OK" | "Exception";
  tooltip?: string;
  serviceKm: number;
  deadKm: number;
  exceptionReason?: string;
  gpsGapMinutes?: number;
}

export interface SourcePrecedenceRule {
  id: "GPS" | "Odometer" | "Manual";
  label: string;
  description: string;
  priority: number;
}

export interface ReconciliationConfig {
  date: string; // "21 October 2026"
  depot: string; // "Patna BSRTC Depot"
  varianceThresholdKm: number; // default 5.0 km
  gpsGapThresholdMinutes: number; // default 10 minutes
  precedenceOrder: Array<"GPS" | "Odometer" | "Manual">;
}

export const INITIAL_RECONCILIATION_ROWS: ReconciliationRow[] = [
  {
    id: "recon-111A",
    duty: "111A",
    serviceRef: "FIRE 101",
    bus: "BR-01PU-0409",
    busShort: "0409",
    route: "R-01",
    plannedKm: 93.0,
    gpsKm: 93.4,
    odometerKm: 93.0,
    finalKm: 93.4,
    sourceUsed: "GPS",
    variance: 0.4,
    status: "OK",
    serviceKm: 89.0,
    deadKm: 4.4,
  },
  {
    id: "recon-112B",
    duty: "112B",
    serviceRef: "FIRE 102",
    bus: "BR-01PU-0410",
    busShort: "0410",
    route: "R-02",
    plannedKm: 88.0,
    gpsKm: 88.2,
    odometerKm: 88.0,
    finalKm: 88.2,
    sourceUsed: "GPS",
    variance: 0.2,
    status: "OK",
    serviceKm: 84.5,
    deadKm: 3.7,
  },
  {
    id: "recon-113A",
    duty: "113A",
    serviceRef: "FIRE 103",
    bus: "BR-01PU-0411",
    busShort: "0411",
    route: "R-03",
    plannedKm: 102.0,
    gpsKm: 79.5,
    odometerKm: 80.0,
    finalKm: 80.0,
    sourceUsed: "Odometer fallback",
    variance: -22.0,
    status: "Exception",
    tooltip: "GPS gap 18 min; odometer used per precedence rule",
    serviceKm: 76.0,
    deadKm: 4.0,
    gpsGapMinutes: 18,
    exceptionReason: "RC-08 Data gap (GPS) — 18 min loss on Bailey Road; odometer fallback applied",
  },
  {
    id: "recon-114B",
    duty: "114B",
    serviceRef: "FIRE 104",
    bus: "BR-01PU-0412",
    busShort: "0412",
    route: "R-04",
    plannedKm: 96.0,
    gpsKm: 96.1,
    odometerKm: 96.0,
    finalKm: 96.1,
    sourceUsed: "GPS",
    variance: 0.1,
    status: "OK",
    serviceKm: 92.3,
    deadKm: 3.8,
  },
  {
    id: "recon-115A",
    duty: "115A",
    serviceRef: "FIRE 105",
    bus: "BR-01PU-0413",
    busShort: "0413",
    route: "R-05",
    plannedKm: 90.0,
    gpsKm: 64.0,
    odometerKm: 64.0,
    finalKm: 64.0,
    sourceUsed: "GPS",
    variance: -26.0,
    status: "Exception",
    serviceKm: 61.4,
    deadKm: 2.6,
    exceptionReason: "RC-02 Vehicle hold: door sensor fault logged; trip terminated early at Gandhi Maidan",
  },
  {
    id: "recon-116A",
    duty: "116A",
    serviceRef: "FIRE 106",
    bus: "BR-01PU-0414",
    busShort: "0414",
    route: "R-06",
    plannedKm: 84.0,
    gpsKm: 0.0,
    odometerKm: 0.0,
    finalKm: 0.0,
    sourceUsed: "none",
    variance: -84.0,
    status: "Exception",
    serviceKm: 0.0,
    deadKm: 0.0,
    exceptionReason: "RC-01 Inspection not cleared (deep cleaning pending); duty unserved",
  },
];

export const INITIAL_RECONCILIATION_CONFIG: ReconciliationConfig = {
  date: "21 October 2026",
  depot: "Patna BSRTC Depot",
  varianceThresholdKm: 5.0,
  gpsGapThresholdMinutes: 10,
  precedenceOrder: ["GPS", "Odometer", "Manual"],
};

export const RECONCILIATION_SUMMARY = {
  plannedKm: 553.0,
  finalKm: 421.7,
  varianceKm: -131.3,
  completionPct: 76.3,
  exceptionsCount: 3,
  serviceKmTotal: 403.2,
  deadKmTotal: 18.5,
  serviceKmPct: 95.6,
  deadKmPct: 4.4,
};
