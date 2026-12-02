export type PilotBusStatus =
  | "Ready"
  | "Charging"
  | "Allocated"
  | "Dispatched"
  | "Hold"
  | "Not Ready"
  | "Returned";

export interface ReadinessChecklistItem {
  id: string;
  label: string;
  status: "done" | "pending" | "issue";
  timestamp?: string;
  completedBy?: string;
}

export interface ReadinessTimelineItem {
  time: string;
  event: string;
  type?: "info" | "success" | "warning";
}

export interface PilotBus {
  id: string;
  registration: string;
  duty: string;
  route: string;
  soc: number; // percentage, e.g. 54
  requiredSoc: number; // e.g. 72
  status: PilotBusStatus;
  statusDetail?: string; // e.g. "cleaning pending", "door sensor fault"
  charger?: string; // e.g. "A / CH-A3 Gun A+B"
  chargerLocation?: "Location A" | "Location B" | "None";
  nextDeparture: string; // e.g. "14:30", "Return 16:00"
  countdown: string; // e.g. "in 2h 50m", "in 60m"
  plannedKm: number; // e.g. 93
  nextAction: string; // e.g. "Complete cleaning and approve"
  source: string; // e.g. "Telematics / OCPP"
  lastUpdated: string; // e.g. "11:40 (snapshot)"
  
  // Readiness detail data (opened when clicking a bus)
  readiness: {
    checklist: ReadinessChecklistItem[];
    supervisorApproval: "Pending" | "Approved" | "Rejected";
    operationsApproval: "Pending" | "Approved" | "Rejected";
    holdReason?: string;
    diagnosticAlerts?: string;
    timeline: ReadinessTimelineItem[];
  };
}

export interface DepotAlert {
  id: string;
  title: string;
  busRegistration?: string;
  chargerId?: string;
  location?: string;
  severity: "critical" | "warning" | "urgent";
  description: string;
  timestamp: string;
}

export const INITIAL_PILOT_BUSES: PilotBus[] = [
  {
    id: "0409",
    registration: "BR-01PU-0409",
    duty: "111A",
    route: "R-01",
    soc: 54,
    requiredSoc: 75,
    status: "Charging",
    statusDetail: "Dual gun charging (89.7 kW)",
    charger: "A / CH-A3 Gun A+B",
    chargerLocation: "Location A",
    nextDeparture: "14:30",
    countdown: "in 2h 50m",
    plannedKm: 93,
    nextAction: "Monitor dual-gun charge (89.7 kW)",
    source: "Telematics / OCPP",
    lastUpdated: "11:40 (snapshot)",
    readiness: {
      checklist: [
        { id: "body", label: "Body, tyres, lights, mirrors, doors", status: "done", timestamp: "10:55", completedBy: "Inspector Amit" },
        { id: "brake", label: "Brake check", status: "done", timestamp: "10:58", completedBy: "Tech Rajesh" },
        { id: "cleaning", label: "Cleaning & sanitization", status: "done", timestamp: "11:15", completedBy: "Cleaner Team A" },
        { id: "soc", label: "SOC verification", status: "pending", timestamp: "11:39", completedBy: "In charge at CH-A3" },
        { id: "diag", label: "Diagnostic alerts", status: "done", timestamp: "11:39", completedBy: "None (Clean OBD)" },
      ],
      supervisorApproval: "Pending",
      operationsApproval: "Pending",
      diagnosticAlerts: "None",
      timeline: [
        { time: "21 Oct 18:00", event: "Returned from previous duty" },
        { time: "22 Oct 06:00", event: "Assigned Duty 111A" },
        { time: "22 Oct 11:39", event: "Dual-gun charging started on CH-A3 (89.7 kW)" },
      ],
    },
  },
  {
    id: "0410",
    registration: "BR-01PU-0410",
    duty: "112B",
    route: "R-02",
    soc: 96,
    requiredSoc: 70,
    status: "Ready",
    statusDetail: "Readiness verified",
    charger: "—",
    chargerLocation: "None",
    nextDeparture: "12:15",
    countdown: "in 35m",
    plannedKm: 88,
    nextAction: "Assign driver & dispatch memo",
    source: "Pre-dispatch inspection",
    lastUpdated: "11:38",
    readiness: {
      checklist: [
        { id: "body", label: "Body, tyres, lights, mirrors, doors", status: "done", timestamp: "10:40", completedBy: "Inspector Amit" },
        { id: "brake", label: "Brake check", status: "done", timestamp: "10:45", completedBy: "Tech Rajesh" },
        { id: "cleaning", label: "Cleaning & sanitization", status: "done", timestamp: "11:00", completedBy: "Cleaner Team B" },
        { id: "soc", label: "SOC verification (96% / 70% req)", status: "done", timestamp: "11:35", completedBy: "Supervisor Vikas" },
        { id: "diag", label: "Diagnostic alerts", status: "done", timestamp: "11:35", completedBy: "None (Clean)" },
      ],
      supervisorApproval: "Approved",
      operationsApproval: "Approved",
      diagnosticAlerts: "None",
      timeline: [
        { time: "21 Oct 20:30", event: "Returned to depot" },
        { time: "22 Oct 04:30", event: "Full charge completed to 96%" },
        { time: "22 Oct 11:35", event: "Readiness checklist approved" },
      ],
    },
  },
  {
    id: "0411",
    registration: "BR-01PU-0411",
    duty: "113A",
    route: "R-03",
    soc: 61,
    requiredSoc: 80,
    status: "Dispatched",
    statusDetail: "In service on Route R-03",
    charger: "—",
    chargerLocation: "None",
    nextDeparture: "Return 16:00",
    countdown: "Return in 4h 20m",
    plannedKm: 102,
    nextAction: "Track in-service route",
    source: "GPS / FIRE 101",
    lastUpdated: "11:39",
    readiness: {
      checklist: [
        { id: "body", label: "Body, tyres, lights, mirrors, doors", status: "done", timestamp: "06:10", completedBy: "Inspector Amit" },
        { id: "brake", label: "Brake check", status: "done", timestamp: "06:15", completedBy: "Tech Rajesh" },
        { id: "cleaning", label: "Cleaning & sanitization", status: "done", timestamp: "06:30", completedBy: "Cleaner Team A" },
        { id: "soc", label: "SOC verification (97% at dispatch)", status: "done", timestamp: "06:45", completedBy: "Supervisor Vikas" },
        { id: "diag", label: "Diagnostic alerts", status: "done", timestamp: "06:45", completedBy: "None" },
      ],
      supervisorApproval: "Approved",
      operationsApproval: "Approved",
      diagnosticAlerts: "None",
      timeline: [
        { time: "22 Oct 07:15", event: "Dispatched from Gate 1 with Duty Memo FIRE 101" },
        { time: "22 Oct 09:30", event: "Checkpoint 1 passed on schedule" },
        { time: "22 Oct 11:39", event: "Current SOC 61%, estimated return 16:00" },
      ],
    },
  },
  {
    id: "0412",
    registration: "BR-01PU-0412",
    duty: "114B",
    route: "R-04",
    soc: 38,
    requiredSoc: 72,
    status: "Allocated",
    statusDetail: "Allocated to Location A (CH-A1)",
    charger: "A / CH-A1 Gun A",
    chargerLocation: "Location A",
    nextDeparture: "13:45",
    countdown: "in 2h 05m",
    plannedKm: 96,
    nextAction: "Plug in at CH-A1 Gun A",
    source: "Allocation Engine",
    lastUpdated: "11:35",
    readiness: {
      checklist: [
        { id: "body", label: "Body, tyres, lights, mirrors, doors", status: "done", timestamp: "09:40", completedBy: "Inspector Amit" },
        { id: "brake", label: "Brake check", status: "done", timestamp: "09:45", completedBy: "Tech Rajesh" },
        { id: "cleaning", label: "Cleaning & sanitization", status: "done", timestamp: "10:00", completedBy: "Cleaner Team B" },
        { id: "soc", label: "SOC verification", status: "pending", timestamp: "11:35", completedBy: "Target 80%, needs ~52 min" },
        { id: "diag", label: "Diagnostic alerts", status: "done", timestamp: "11:35", completedBy: "None" },
      ],
      supervisorApproval: "Pending",
      operationsApproval: "Pending",
      diagnosticAlerts: "None",
      timeline: [
        { time: "22 Oct 09:30", event: "Returned to depot with 38% SOC" },
        { time: "22 Oct 11:35", event: "Recommended & allocated to CH-A1 Gun A" },
      ],
    },
  },
  {
    id: "0413",
    registration: "BR-01PU-0413",
    duty: "115A",
    route: "R-05",
    soc: 78,
    requiredSoc: 70,
    status: "Hold",
    statusDetail: "Hold (door sensor fault)",
    charger: "—",
    chargerLocation: "None",
    nextDeparture: "—",
    countdown: "Hold (no departure)",
    plannedKm: 90,
    nextAction: "Awaiting maintenance release",
    source: "Workshop Diagnostic",
    lastUpdated: "11:22",
    readiness: {
      checklist: [
        { id: "body", label: "Body, tyres, lights, mirrors", status: "done", timestamp: "10:15", completedBy: "Inspector Amit" },
        { id: "doors", label: "Passenger doors & sensors", status: "issue", timestamp: "10:20", completedBy: "Tech Rajesh (Fault code DS-402)" },
        { id: "brake", label: "Brake check", status: "done", timestamp: "10:22", completedBy: "Tech Rajesh" },
        { id: "cleaning", label: "Cleaning & sanitization", status: "done", timestamp: "10:30", completedBy: "Cleaner Team A" },
        { id: "soc", label: "SOC verification (78% / 70% req)", status: "done", timestamp: "11:00", completedBy: "Supervisor Vikas" },
        { id: "diag", label: "Diagnostic alerts", status: "issue", timestamp: "11:22", completedBy: "Door sensor fault code DS-402" },
      ],
      supervisorApproval: "Rejected",
      operationsApproval: "Pending",
      holdReason: "Vehicle hold: door sensor fault",
      diagnosticAlerts: "Door sensor fault code DS-402",
      timeline: [
        { time: "21 Oct 19:40", event: "Returned from duty" },
        { time: "22 Oct 10:20", event: "Door sensor anomaly detected during inspection" },
        { time: "22 Oct 11:22", event: "Marked Hold by Workshop Supervisor" },
      ],
    },
  },
  {
    id: "0414",
    registration: "BR-01PU-0414",
    duty: "116A",
    route: "R-06",
    soc: 88,
    requiredSoc: 72,
    status: "Not Ready",
    statusDetail: "Not Ready (cleaning pending)",
    charger: "—",
    chargerLocation: "None",
    nextDeparture: "12:40",
    countdown: "in 60m",
    plannedKm: 84,
    nextAction: "Complete cleaning and approve",
    source: "Supervisor Checklist",
    lastUpdated: "11:20",
    readiness: {
      checklist: [
        { id: "body", label: "Body, tyres, lights, mirrors, doors", status: "done", timestamp: "10:55", completedBy: "Inspector Amit" },
        { id: "brake", label: "Brake check", status: "done", timestamp: "10:58", completedBy: "Tech Rajesh" },
        { id: "cleaning", label: "Cleaning & sanitization", status: "pending", timestamp: "11:20", completedBy: "Cleaner Team B (In progress)" },
        { id: "soc", label: "SOC verified (88% against required 72%)", status: "done", timestamp: "11:02", completedBy: "Supervisor Vikas" },
        { id: "diag", label: "Diagnostic alerts", status: "done", timestamp: "11:02", completedBy: "None" },
      ],
      supervisorApproval: "Pending",
      operationsApproval: "Pending",
      diagnosticAlerts: "None",
      timeline: [
        { time: "21 Oct 18:10", event: "Returned to depot" },
        { time: "21 Oct 22:15", event: "Charged to 88%" },
        { time: "22 Oct 11:20", event: "Cleaning started by Team B" },
      ],
    },
  },
  {
    id: "0415",
    registration: "BR-01PU-0415",
    duty: "117B",
    route: "R-07",
    soc: 71,
    requiredSoc: 75,
    status: "Charging",
    statusDetail: "Charging at Location B (CH-B1)",
    charger: "B / CH-B1 Gun A",
    chargerLocation: "Location B",
    nextDeparture: "15:00",
    countdown: "in 3h 20m",
    plannedKm: 99,
    nextAction: "Monitor charging to 85% target",
    source: "OCPP Charger B1",
    lastUpdated: "11:39",
    readiness: {
      checklist: [
        { id: "body", label: "Body, tyres, lights, mirrors, doors", status: "done", timestamp: "10:30", completedBy: "Inspector Amit" },
        { id: "brake", label: "Brake check", status: "done", timestamp: "10:35", completedBy: "Tech Rajesh" },
        { id: "cleaning", label: "Cleaning & sanitization", status: "done", timestamp: "10:50", completedBy: "Cleaner Team A" },
        { id: "soc", label: "SOC verification", status: "pending", timestamp: "11:10", completedBy: "Charging on CH-B1 Gun A (82.4 kW)" },
        { id: "diag", label: "Diagnostic alerts", status: "done", timestamp: "11:10", completedBy: "None" },
      ],
      supervisorApproval: "Pending",
      operationsApproval: "Pending",
      diagnosticAlerts: "None",
      timeline: [
        { time: "22 Oct 10:15", event: "Returned to depot" },
        { time: "22 Oct 11:10", event: "Plugged in CH-B1 Gun A (82.4 kW)" },
      ],
    },
  },
  {
    id: "0416",
    registration: "BR-01PU-0416",
    duty: "118A",
    route: "R-08",
    soc: 29,
    requiredSoc: 75,
    status: "Returned",
    statusDetail: "Returned (needs charge)",
    charger: "—",
    chargerLocation: "None",
    nextDeparture: "17:30",
    countdown: "in 5h 50m",
    plannedKm: 91,
    nextAction: "Allocate charger",
    source: "Depot In-Gate Scan",
    lastUpdated: "11:15",
    readiness: {
      checklist: [
        { id: "body", label: "Body, tyres, lights, mirrors, doors", status: "done", timestamp: "11:15", completedBy: "In-gate Inspector" },
        { id: "brake", label: "Brake check", status: "done", timestamp: "11:18", completedBy: "Tech Rajesh" },
        { id: "cleaning", label: "Cleaning & sanitization", status: "pending", timestamp: "11:20", completedBy: "Awaiting bay" },
        { id: "soc", label: "SOC verification", status: "issue", timestamp: "11:15", completedBy: "29% (Depleted, urgently requires charge)" },
        { id: "diag", label: "Diagnostic alerts", status: "done", timestamp: "11:15", completedBy: "None" },
      ],
      supervisorApproval: "Pending",
      operationsApproval: "Pending",
      diagnosticAlerts: "None",
      timeline: [
        { time: "22 Oct 11:15", event: "Returned from Route R-08 at Gate 2" },
        { time: "22 Oct 11:18", event: "Initial in-gate scan completed; 29% SOC noted" },
      ],
    },
  },
];

export const DEPOT_ALERTS: DepotAlert[] = [
  {
    id: "alert-ch-b2",
    title: "CH-B2 communication loss",
    chargerId: "CH-B2",
    location: "Location B (Gate 2)",
    severity: "critical",
    description: "Charger offline since 21 Oct 17:42. Allocation engine will skip this charger.",
    timestamp: "21 Oct 17:42",
  },
  {
    id: "alert-0413",
    title: "0413 on hold",
    busRegistration: "BR-01PU-0413",
    severity: "warning",
    description: "Vehicle hold active due to door sensor fault code DS-402. Awaiting maintenance release.",
    timestamp: "11:22",
  },
  {
    id: "alert-0414",
    title: "0414 departure in 60 minutes and not ready",
    busRegistration: "BR-01PU-0414",
    severity: "urgent",
    description: "Scheduled departure at 12:40 (Duty 116A, Route R-06). Cleaning pending supervisor approval.",
    timestamp: "11:20",
  },
];

export function getStatusColor(status: PilotBusStatus) {
  switch (status) {
    case "Ready":
      return {
        badge: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800",
        dot: "bg-emerald-500",
        border: "border-emerald-200 dark:border-emerald-900/60",
      };
    case "Charging":
      return {
        badge: "bg-blue-50 text-[#0089FF] border-blue-200 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-800",
        dot: "bg-[#0089FF] animate-pulse",
        border: "border-blue-200 dark:border-blue-900/60",
      };
    case "Allocated":
      return {
        badge: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800",
        dot: "bg-amber-500",
        border: "border-amber-200 dark:border-amber-900/60",
      };
    case "Dispatched":
      return {
        badge: "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/40 dark:text-indigo-300 dark:border-indigo-800",
        dot: "bg-indigo-500",
        border: "border-indigo-200 dark:border-indigo-900/60",
      };
    case "Hold":
      return {
        badge: "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800",
        dot: "bg-rose-500",
        border: "border-rose-200 dark:border-rose-900/60",
      };
    case "Not Ready":
      return {
        badge: "bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-950/40 dark:text-orange-300 dark:border-orange-800",
        dot: "bg-orange-500",
        border: "border-orange-200 dark:border-orange-900/60",
      };
    case "Returned":
      return {
        badge: "bg-slate-100 text-slate-700 border-slate-300 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700",
        dot: "bg-slate-500",
        border: "border-slate-200 dark:border-slate-800",
      };
  }
}
