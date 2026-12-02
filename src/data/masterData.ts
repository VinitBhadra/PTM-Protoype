export interface ChargingLocation {
  id: string;
  code: string;
  name: string;
  gate: string;
  depot: string;
  routeNote: string;
  address: string;
  chargersCount: number;
  connectorsCount: number;
  gridPowerKw: number;
  operatingHours: string;
  status: "Active" | "Inactive";
  validFrom: string;
}

export interface ChargerConnector {
  chargerId: string;
  location: string;
  gate: string;
  model: string;
  serialNumber: string;
  ratedKw: number;
  gun: "Gun A" | "Gun B";
  connectorType: "CCS2";
  maxCurrentA: number;
  protocol: "OCPP 1.6J";
  commStatus: "Online" | "Offline" | "Communication Loss";
  lastData: string;
  status: "Available" | "Charging" | "Allocated" | "Fault";
  connectedBus?: string;
  enabledForAllocation: boolean;
}

export interface BusCrossReference {
  registration: string;
  model: string;
  year: number;
  batteryKwh: number;
  trackingDeviceId: string; // Streamax GPS
  bmsId: string; // BMS controller
  icCardId: string; // RFID card
  currentDuty: string;
  preferredLocation: string;
  socSource: "BMS Telematics (CAN)" | "Manual / Estimator";
  completeness: "Complete" | "Missing BMS" | "Missing IC Card";
  status: "Active" | "Ready" | "Dispatched" | "Allocated" | "Hold" | "Not Ready" | "Charging" | "Returned";
  validFrom: string;
}

export interface DutyMaster {
  dutyNumber: string;
  serviceRef: string;
  route: string;
  shift: "Morning (M)" | "Evening (E)" | "General (G)";
  scheduledStart: string;
  scheduledEnd: string;
  plannedKm: number;
  deadKmAllowance: number;
  minSocRequired: number;
  criticality: "High" | "Normal";
  assignedBus?: string;
  chargingRequiredBeforeDuty: boolean;
  status: "Active" | "Inactive";
}

export interface ReasonCodeMaster {
  code: string;
  name: string;
  category: "Technical" | "Charging" | "Operational" | "External" | "Data";
  responsible: "Vehicle" | "Charger" | "Driver" | "Route" | "Data" | "Other";
  ownerRole: string;
  evidenceRequired: "Photo" | "Charger log" | "GPS log" | "Optional" | "Required";
  approvalRequired: boolean;
  payableTreatment: "Payable" | "Non-payable" | "Pending GreenCell";
  status: "Active" | "Inactive";
}

export interface UserRoleMaster {
  id: string;
  name: string;
  email: string;
  role: "Admin" | "Operations Manager" | "Duty Supervisor" | "Charging Operator" | "Coach Captain (Driver)" | "MIS / Billing";
  depotScope: string;
  shift: string;
  status: "Active" | "Inactive";
  lastLogin: string;
}

export interface UnmatchedUploadRow {
  sessionId: string;
  dateTime: string;
  chargerId: string;
  gun: string;
  unknownIcCard: string;
  energyKwh: number;
  meterStart: number;
  meterEnd: number;
  durationMinutes: number;
  status: "Unmatched" | "Mapped";
  mappedBusRegistration?: string;
}

export interface RejectedUploadRow {
  rowNumber: number;
  sessionId: string;
  rawLine: string;
  rejectionReason: string;
  startTime: string;
  endTime: string;
}

export interface AuditTrailRecord {
  id: string;
  timestamp: string;
  entity: string;
  entityId: string;
  action: "Corrected" | "Approved" | "Overridden" | "Updated" | "Mapped";
  fieldChanged: string;
  previousValue: string;
  correctedValue: string;
  correctedBy: string;
  approvedBy: string;
  reason: string;
  source: "Manual" | "Import" | "Integration";
  status: "Approved" | "Pending Approval";
}

export const CHARGING_LOCATIONS: ChargingLocation[] = [
  {
    id: "loc-a",
    code: "LOC-A",
    name: "Location A",
    gate: "Gate 1",
    depot: "Patna BSRTC Depot",
    routeNote: "Direct gate entry; primary morning dispatch hub",
    address: "Hardringe Park Terminal, Patna Central, Bihar 800001",
    chargersCount: 4,
    connectorsCount: 8,
    gridPowerKw: 720,
    operatingHours: "24x7 (3 shifts)",
    status: "Active",
    validFrom: "2026-01-01",
  },
  {
    id: "loc-b",
    code: "LOC-B",
    name: "Location B",
    gate: "Gate 2",
    depot: "Patna BSRTC Depot",
    routeNote: "Satellite charging bay (+1.2 km transit from Gate 1)",
    address: "Anisabad Bypass Road, Patna South, Bihar 800002",
    chargersCount: 4,
    connectorsCount: 8,
    gridPowerKw: 720,
    operatingHours: "24x7 (3 shifts)",
    status: "Active",
    validFrom: "2026-01-01",
  },
];

export const LOCATION_PENALTY_MATRIX = {
  fromLocationA: {
    toLocationB: { extraDistanceKm: 1.2, extraTimeMinutes: 6, penaltyDescription: "Cross-depot transit corridor" },
  },
  fromLocationB: {
    toLocationA: { extraDistanceKm: 1.2, extraTimeMinutes: 6, penaltyDescription: "Return to primary dispatch gate" },
  },
};

export const CHARGERS_CONNECTORS: ChargerConnector[] = [
  {
    chargerId: "CH-A1",
    location: "Location A",
    gate: "Gate 1",
    model: "Mindra MiCharge180-C2P",
    serialNumber: "E260600191",
    ratedKw: 180,
    gun: "Gun A",
    connectorType: "CCS2",
    maxCurrentA: 250,
    protocol: "OCPP 1.6J",
    commStatus: "Online",
    lastData: "Live (30s ago)",
    status: "Allocated",
    connectedBus: "BR-01PU-0412",
    enabledForAllocation: true,
  },
  {
    chargerId: "CH-A1",
    location: "Location A",
    gate: "Gate 1",
    model: "Mindra MiCharge180-C2P",
    serialNumber: "E260600191",
    ratedKw: 180,
    gun: "Gun B",
    connectorType: "CCS2",
    maxCurrentA: 250,
    protocol: "OCPP 1.6J",
    commStatus: "Online",
    lastData: "Live (30s ago)",
    status: "Available",
    enabledForAllocation: true,
  },
  {
    chargerId: "CH-A2",
    location: "Location A",
    gate: "Gate 1",
    model: "Mindra MiCharge180-C2P",
    serialNumber: "E260600192",
    ratedKw: 180,
    gun: "Gun A",
    connectorType: "CCS2",
    maxCurrentA: 250,
    protocol: "OCPP 1.6J",
    commStatus: "Online",
    lastData: "Live (12s ago)",
    status: "Available",
    enabledForAllocation: true,
  },
  {
    chargerId: "CH-A2",
    location: "Location A",
    gate: "Gate 1",
    model: "Mindra MiCharge180-C2P",
    serialNumber: "E260600192",
    ratedKw: 180,
    gun: "Gun B",
    connectorType: "CCS2",
    maxCurrentA: 250,
    protocol: "OCPP 1.6J",
    commStatus: "Online",
    lastData: "Live (12s ago)",
    status: "Available",
    enabledForAllocation: true,
  },
  {
    chargerId: "CH-A3",
    location: "Location A",
    gate: "Gate 1",
    model: "Mindra MiCharge180-C2P",
    serialNumber: "E260600196",
    ratedKw: 180,
    gun: "Gun A",
    connectorType: "CCS2",
    maxCurrentA: 250,
    protocol: "OCPP 1.6J",
    commStatus: "Online",
    lastData: "Live (5s ago)",
    status: "Charging",
    connectedBus: "BR-01PU-0409",
    enabledForAllocation: true,
  },
  {
    chargerId: "CH-A3",
    location: "Location A",
    gate: "Gate 1",
    model: "Mindra MiCharge180-C2P",
    serialNumber: "E260600196",
    ratedKw: 180,
    gun: "Gun B",
    connectorType: "CCS2",
    maxCurrentA: 250,
    protocol: "OCPP 1.6J",
    commStatus: "Online",
    lastData: "Live (5s ago)",
    status: "Charging",
    connectedBus: "BR-01PU-0409",
    enabledForAllocation: true,
  },
  {
    chargerId: "CH-A4",
    location: "Location A",
    gate: "Gate 1",
    model: "Mindra MiCharge180-C2P",
    serialNumber: "E260600194",
    ratedKw: 180,
    gun: "Gun A",
    connectorType: "CCS2",
    maxCurrentA: 250,
    protocol: "OCPP 1.6J",
    commStatus: "Online",
    lastData: "Live (45s ago)",
    status: "Available",
    enabledForAllocation: true,
  },
  {
    chargerId: "CH-A4",
    location: "Location A",
    gate: "Gate 1",
    model: "Mindra MiCharge180-C2P",
    serialNumber: "E260600194",
    ratedKw: 180,
    gun: "Gun B",
    connectorType: "CCS2",
    maxCurrentA: 250,
    protocol: "OCPP 1.6J",
    commStatus: "Online",
    lastData: "Live (45s ago)",
    status: "Available",
    enabledForAllocation: true,
  },
  {
    chargerId: "CH-B1",
    location: "Location B",
    gate: "Gate 2",
    model: "Mindra MiCharge180-C2P",
    serialNumber: "E260600197",
    ratedKw: 180,
    gun: "Gun A",
    connectorType: "CCS2",
    maxCurrentA: 250,
    protocol: "OCPP 1.6J",
    commStatus: "Online",
    lastData: "Live (10s ago)",
    status: "Charging",
    connectedBus: "BR-01PU-0415",
    enabledForAllocation: true,
  },
  {
    chargerId: "CH-B1",
    location: "Location B",
    gate: "Gate 2",
    model: "Mindra MiCharge180-C2P",
    serialNumber: "E260600197",
    ratedKw: 180,
    gun: "Gun B",
    connectorType: "CCS2",
    maxCurrentA: 250,
    protocol: "OCPP 1.6J",
    commStatus: "Online",
    lastData: "Live (10s ago)",
    status: "Available",
    enabledForAllocation: true,
  },
  {
    chargerId: "CH-B2",
    location: "Location B",
    gate: "Gate 2",
    model: "Mindra MiCharge180-C2P",
    serialNumber: "E260600198",
    ratedKw: 180,
    gun: "Gun A",
    connectorType: "CCS2",
    maxCurrentA: 250,
    protocol: "OCPP 1.6J",
    commStatus: "Communication Loss",
    lastData: "Lost 2h 14m ago",
    status: "Fault",
    enabledForAllocation: false,
  },
  {
    chargerId: "CH-B2",
    location: "Location B",
    gate: "Gate 2",
    model: "Mindra MiCharge180-C2P",
    serialNumber: "E260600198",
    ratedKw: 180,
    gun: "Gun B",
    connectorType: "CCS2",
    maxCurrentA: 250,
    protocol: "OCPP 1.6J",
    commStatus: "Communication Loss",
    lastData: "Lost 2h 14m ago",
    status: "Fault",
    enabledForAllocation: false,
  },
  {
    chargerId: "CH-B3",
    location: "Location B",
    gate: "Gate 2",
    model: "Mindra MiCharge180-C2P",
    serialNumber: "E260600199",
    ratedKw: 180,
    gun: "Gun A",
    connectorType: "CCS2",
    maxCurrentA: 250,
    protocol: "OCPP 1.6J",
    commStatus: "Online",
    lastData: "Live (20s ago)",
    status: "Available",
    enabledForAllocation: true,
  },
  {
    chargerId: "CH-B3",
    location: "Location B",
    gate: "Gate 2",
    model: "Mindra MiCharge180-C2P",
    serialNumber: "E260600199",
    ratedKw: 180,
    gun: "Gun B",
    connectorType: "CCS2",
    maxCurrentA: 250,
    protocol: "OCPP 1.6J",
    commStatus: "Online",
    lastData: "Live (20s ago)",
    status: "Available",
    enabledForAllocation: true,
  },
  {
    chargerId: "CH-B4",
    location: "Location B",
    gate: "Gate 2",
    model: "Mindra MiCharge180-C2P",
    serialNumber: "E260600200",
    ratedKw: 180,
    gun: "Gun A",
    connectorType: "CCS2",
    maxCurrentA: 250,
    protocol: "OCPP 1.6J",
    commStatus: "Online",
    lastData: "Live (40s ago)",
    status: "Available",
    enabledForAllocation: true,
  },
  {
    chargerId: "CH-B4",
    location: "Location B",
    gate: "Gate 2",
    model: "Mindra MiCharge180-C2P",
    serialNumber: "E260600200",
    ratedKw: 180,
    gun: "Gun B",
    connectorType: "CCS2",
    maxCurrentA: 250,
    protocol: "OCPP 1.6J",
    commStatus: "Online",
    lastData: "Live (40s ago)",
    status: "Available",
    enabledForAllocation: true,
  },
];

export const BUSES_CROSS_REFERENCE: BusCrossReference[] = [
  {
    registration: "BR-01PU-0409",
    model: "EKA 9m Electric AC",
    year: 2024,
    batteryKwh: 250,
    trackingDeviceId: "TRK-GPS-88209",
    bmsId: "BMS-CATL-320-0409",
    icCardId: "32FDECF1",
    currentDuty: "111A",
    preferredLocation: "Location A",
    socSource: "BMS Telematics (CAN)",
    completeness: "Complete",
    status: "Charging",
    validFrom: "2026-01-01",
  },
  {
    registration: "BR-01PU-0410",
    model: "EKA 9m Electric AC",
    year: 2024,
    batteryKwh: 250,
    trackingDeviceId: "TRK-GPS-88210",
    bmsId: "BMS-CATL-320-0410",
    icCardId: "48A9C102",
    currentDuty: "Standby",
    preferredLocation: "Location A",
    socSource: "BMS Telematics (CAN)",
    completeness: "Complete",
    status: "Ready",
    validFrom: "2026-01-01",
  },
  {
    registration: "BR-01PU-0411",
    model: "EKA 9m Electric AC",
    year: 2024,
    batteryKwh: 250,
    trackingDeviceId: "TRK-GPS-88211",
    bmsId: "BMS-CATL-320-0411",
    icCardId: "19B4E381",
    currentDuty: "111A",
    preferredLocation: "Location A",
    socSource: "BMS Telematics (CAN)",
    completeness: "Complete",
    status: "Dispatched",
    validFrom: "2026-01-01",
  },
  {
    registration: "BR-01PU-0412",
    model: "EKA 9m Electric AC",
    year: 2024,
    batteryKwh: 250,
    trackingDeviceId: "TRK-GPS-88212",
    bmsId: "BMS-CATL-320-0412",
    icCardId: "77D2FA90",
    currentDuty: "114B",
    preferredLocation: "Location A",
    socSource: "BMS Telematics (CAN)",
    completeness: "Complete",
    status: "Allocated",
    validFrom: "2026-01-01",
  },
  {
    registration: "BR-01PU-0413",
    model: "EKA 9m Electric AC",
    year: 2024,
    batteryKwh: 250,
    trackingDeviceId: "TRK-GPS-88213",
    bmsId: "BMS-CATL-320-0413",
    icCardId: "51C8EE34",
    currentDuty: "115A",
    preferredLocation: "Location A",
    socSource: "BMS Telematics (CAN)",
    completeness: "Complete",
    status: "Hold",
    validFrom: "2026-01-01",
  },
  {
    registration: "BR-01PU-0414",
    model: "EKA 9m Electric AC",
    year: 2024,
    batteryKwh: 250,
    trackingDeviceId: "TRK-GPS-88214",
    bmsId: "BMS-CATL-320-0414",
    icCardId: "88F1AA22",
    currentDuty: "116A",
    preferredLocation: "Location A",
    socSource: "BMS Telematics (CAN)",
    completeness: "Complete",
    status: "Not Ready",
    validFrom: "2026-01-01",
  },
  {
    registration: "BR-01PU-0415",
    model: "EKA 9m Electric AC",
    year: 2024,
    batteryKwh: 250,
    trackingDeviceId: "TRK-GPS-88215",
    bmsId: "BMS-CATL-320-0415",
    icCardId: "63E9BB45",
    currentDuty: "112B",
    preferredLocation: "Location B",
    socSource: "BMS Telematics (CAN)",
    completeness: "Complete",
    status: "Charging",
    validFrom: "2026-01-01",
  },
  {
    registration: "BR-01PU-0416",
    model: "EKA 9m Electric AC",
    year: 2024,
    batteryKwh: 250,
    trackingDeviceId: "TRK-GPS-88216",
    bmsId: "BMS-CATL-320-0416",
    icCardId: "92D5CC67",
    currentDuty: "118A",
    preferredLocation: "Location B",
    socSource: "BMS Telematics (CAN)",
    completeness: "Complete",
    status: "Returned",
    validFrom: "2026-01-01",
  },
];

export const DUTIES_MASTER: DutyMaster[] = [
  {
    dutyNumber: "111A",
    serviceRef: "FIRE 101",
    route: "R-01",
    shift: "Morning (M)",
    scheduledStart: "06:00",
    scheduledEnd: "14:00",
    plannedKm: 93,
    deadKmAllowance: 4.5,
    minSocRequired: 70,
    criticality: "High",
    assignedBus: "BR-01PU-0409",
    chargingRequiredBeforeDuty: true,
    status: "Active",
  },
  {
    dutyNumber: "112B",
    serviceRef: "FIRE 102",
    route: "R-02",
    shift: "Morning (M)",
    scheduledStart: "06:30",
    scheduledEnd: "14:30",
    plannedKm: 88,
    deadKmAllowance: 4.0,
    minSocRequired: 68,
    criticality: "Normal",
    assignedBus: "BR-01PU-0415",
    chargingRequiredBeforeDuty: false,
    status: "Active",
  },
  {
    dutyNumber: "114B",
    serviceRef: "FIRE 104",
    route: "R-04",
    shift: "General (G)",
    scheduledStart: "13:45",
    scheduledEnd: "21:45",
    plannedKm: 96,
    deadKmAllowance: 5.0,
    minSocRequired: 72,
    criticality: "High",
    assignedBus: "BR-01PU-0412",
    chargingRequiredBeforeDuty: true,
    status: "Active",
  },
  {
    dutyNumber: "115A",
    serviceRef: "FIRE 105",
    route: "R-05",
    shift: "Evening (E)",
    scheduledStart: "18:00",
    scheduledEnd: "01:30",
    plannedKm: 84,
    deadKmAllowance: 3.5,
    minSocRequired: 70,
    criticality: "Normal",
    assignedBus: "BR-01PU-0413",
    chargingRequiredBeforeDuty: true,
    status: "Active",
  },
  {
    dutyNumber: "116A",
    serviceRef: "FIRE 106",
    route: "R-06",
    shift: "General (G)",
    scheduledStart: "12:40",
    scheduledEnd: "20:40",
    plannedKm: 84,
    deadKmAllowance: 4.0,
    minSocRequired: 72,
    criticality: "High",
    assignedBus: "BR-01PU-0414",
    chargingRequiredBeforeDuty: false,
    status: "Active",
  },
  {
    dutyNumber: "118A",
    serviceRef: "FIRE 108",
    route: "R-08",
    shift: "Evening (E)",
    scheduledStart: "17:30",
    scheduledEnd: "01:00",
    plannedKm: 120,
    deadKmAllowance: 6.0,
    minSocRequired: 75,
    criticality: "High",
    assignedBus: "BR-01PU-0416",
    chargingRequiredBeforeDuty: true,
    status: "Active",
  },
];

export const REASON_CODES_MASTER: ReasonCodeMaster[] = [
  {
    code: "RC-01",
    name: "Vehicle breakdown",
    category: "Technical",
    responsible: "Vehicle",
    ownerRole: "Maintenance",
    evidenceRequired: "Photo",
    approvalRequired: true,
    payableTreatment: "Non-payable",
    status: "Active",
  },
  {
    code: "RC-02",
    name: "Vehicle hold: door sensor fault",
    category: "Technical",
    responsible: "Vehicle",
    ownerRole: "Maintenance",
    evidenceRequired: "Photo",
    approvalRequired: true,
    payableTreatment: "Non-payable",
    status: "Active",
  },
  {
    code: "RC-03",
    name: "Charger unavailable",
    category: "Charging",
    responsible: "Charger",
    ownerRole: "Charging ops",
    evidenceRequired: "Charger log",
    approvalRequired: true,
    payableTreatment: "Payable",
    status: "Active",
  },
  {
    code: "RC-04",
    name: "Charging delay",
    category: "Charging",
    responsible: "Charger",
    ownerRole: "Charging ops",
    evidenceRequired: "Optional",
    approvalRequired: false,
    payableTreatment: "Payable",
    status: "Active",
  },
  {
    code: "RC-05",
    name: "Driver absent",
    category: "Operational",
    responsible: "Driver",
    ownerRole: "Duty supervisor",
    evidenceRequired: "Optional",
    approvalRequired: false,
    payableTreatment: "Non-payable",
    status: "Active",
  },
  {
    code: "RC-06",
    name: "Conductor delay",
    category: "Operational",
    responsible: "Driver",
    ownerRole: "Duty supervisor",
    evidenceRequired: "Optional",
    approvalRequired: false,
    payableTreatment: "Payable",
    status: "Active",
  },
  {
    code: "RC-07",
    name: "Route diversion or traffic",
    category: "External",
    responsible: "Route",
    ownerRole: "Control room",
    evidenceRequired: "Optional",
    approvalRequired: false,
    payableTreatment: "Payable",
    status: "Active",
  },
  {
    code: "RC-08",
    name: "Data gap (GPS)",
    category: "Data",
    responsible: "Data",
    ownerRole: "Control room",
    evidenceRequired: "GPS log",
    approvalRequired: true,
    payableTreatment: "Pending GreenCell",
    status: "Active",
  },
  {
    code: "RC-09",
    name: "Other",
    category: "Operational",
    responsible: "Other",
    ownerRole: "Operations Manager",
    evidenceRequired: "Required",
    approvalRequired: true,
    payableTreatment: "Pending GreenCell",
    status: "Active",
  },
];

export const USERS_ROLES_MASTER: UserRoleMaster[] = [
  {
    id: "usr-01",
    name: "Rajesh Sharma",
    email: "rajesh.sharma@greencellmobility.com",
    role: "Operations Manager",
    depotScope: "Patna Central (All Gates)",
    shift: "General (G)",
    status: "Active",
    lastLogin: "Today, 09:12 AM",
  },
  {
    id: "usr-02",
    name: "Vikram Singh",
    email: "vikram.singh@greencellmobility.com",
    role: "Duty Supervisor",
    depotScope: "Location A (Gate 1)",
    shift: "Morning (M)",
    status: "Active",
    lastLogin: "Today, 05:45 AM",
  },
  {
    id: "usr-03",
    name: "Amit Kumar",
    email: "amit.kumar@greencellmobility.com",
    role: "Duty Supervisor",
    depotScope: "Location B (Gate 2)",
    shift: "Evening (E)",
    status: "Active",
    lastLogin: "Yesterday, 05:15 PM",
  },
  {
    id: "usr-04",
    name: "Ramesh Yadav",
    email: "ramesh.yadav@greencellmobility.com",
    role: "Charging Operator",
    depotScope: "Gate 1 & Gate 2 Charger Bays",
    shift: "Morning (M)",
    status: "Active",
    lastLogin: "Today, 06:05 AM",
  },
  {
    id: "usr-05",
    name: "Suresh Kumar",
    email: "suresh.k@bsrtc.bihar.gov.in",
    role: "Coach Captain (Driver)",
    depotScope: "Duty 111A / Route R-01",
    shift: "Morning (M)",
    status: "Active",
    lastLogin: "Today, 06:15 AM",
  },
  {
    id: "usr-06",
    name: "Sunita Mehra",
    email: "sunita.mehra@greencellmobility.com",
    role: "MIS / Billing",
    depotScope: "Head Office Billing & Reconciliation",
    shift: "General (G)",
    status: "Active",
    lastLogin: "Today, 10:00 AM",
  },
];

export const UNMATCHED_UPLOAD_ROWS: UnmatchedUploadRow[] = [
  {
    sessionId: "S-2281",
    dateTime: "2026-10-18 10:14:22",
    chargerId: "CH-A2",
    gun: "Gun A",
    unknownIcCard: "99AA1201",
    energyKwh: 48.6,
    meterStart: 3201.4,
    meterEnd: 3250.0,
    durationMinutes: 38,
    status: "Unmatched",
  },
  {
    sessionId: "S-2282",
    dateTime: "2026-10-18 11:32:05",
    chargerId: "CH-B3",
    gun: "Gun B",
    unknownIcCard: "AA55F032",
    energyKwh: 62.4,
    meterStart: 5102.1,
    meterEnd: 5164.5,
    durationMinutes: 46,
    status: "Unmatched",
  },
  {
    sessionId: "S-2283",
    dateTime: "2026-10-19 08:20:11",
    chargerId: "CH-A4",
    gun: "Gun A",
    unknownIcCard: "32CC9810",
    energyKwh: 34.2,
    meterStart: 1890.3,
    meterEnd: 1924.5,
    durationMinutes: 28,
    status: "Unmatched",
  },
  {
    sessionId: "S-2284",
    dateTime: "2026-10-19 14:05:44",
    chargerId: "CH-A1",
    gun: "Gun B",
    unknownIcCard: "FF77B104",
    energyKwh: 71.0,
    meterStart: 6412.0,
    meterEnd: 6483.0,
    durationMinutes: 54,
    status: "Unmatched",
  },
  {
    sessionId: "S-2285",
    dateTime: "2026-10-20 09:40:19",
    chargerId: "CH-B1",
    gun: "Gun A",
    unknownIcCard: "12EE4499",
    energyKwh: 55.8,
    meterStart: 2980.2,
    meterEnd: 3036.0,
    durationMinutes: 42,
    status: "Unmatched",
  },
  {
    sessionId: "S-2286",
    dateTime: "2026-10-20 16:15:33",
    chargerId: "CH-B4",
    gun: "Gun B",
    unknownIcCard: "88BB6621",
    energyKwh: 43.5,
    meterStart: 4120.0,
    meterEnd: 4163.5,
    durationMinutes: 35,
    status: "Unmatched",
  },
  {
    sessionId: "S-2287",
    dateTime: "2026-10-21 11:10:00",
    chargerId: "CH-A2",
    gun: "Gun A",
    unknownIcCard: "55DD3387",
    energyKwh: 81.2,
    meterStart: 7210.5,
    meterEnd: 7291.7,
    durationMinutes: 59,
    status: "Unmatched",
  },
  {
    sessionId: "S-2288",
    dateTime: "2026-10-21 15:45:12",
    chargerId: "CH-B3",
    gun: "Gun A",
    unknownIcCard: "00EE9912",
    energyKwh: 39.4,
    meterStart: 5310.0,
    meterEnd: 5349.4,
    durationMinutes: 31,
    status: "Unmatched",
  },
  {
    sessionId: "S-2289",
    dateTime: "2026-10-22 07:30:50",
    chargerId: "CH-A1",
    gun: "Gun A",
    unknownIcCard: "44AA8833",
    energyKwh: 66.8,
    meterStart: 6650.0,
    meterEnd: 6716.8,
    durationMinutes: 48,
    status: "Unmatched",
  },
];

export const REJECTED_UPLOAD_ROWS: RejectedUploadRow[] = [
  {
    rowNumber: 42,
    sessionId: "S-2204",
    rawLine: "S-2204,2026-10-18,14:30:00,14:15:00,CH-A3,Gun A,32FDECF1,45.2",
    rejectionReason: "end time before start",
    startTime: "14:30:00",
    endTime: "14:15:00",
  },
  {
    rowNumber: 119,
    sessionId: "S-2241",
    rawLine: "S-2241,2026-10-19,16:45:00,16:10:00,CH-B1,Gun B,63E9BB45,38.0",
    rejectionReason: "end time before start",
    startTime: "16:45:00",
    endTime: "16:10:00",
  },
  {
    rowNumber: 204,
    sessionId: "S-2267",
    rawLine: "S-2267,2026-10-20,11:20:00,11:05:00,CH-A2,Gun A,48A9C102,22.4",
    rejectionReason: "end time before start",
    startTime: "11:20:00",
    endTime: "11:05:00",
  },
  {
    rowNumber: 315,
    sessionId: "S-2292",
    rawLine: "S-2292,2026-10-21,18:00:00,17:40:00,CH-B3,Gun A,92D5CC67,51.6",
    rejectionReason: "end time before start",
    startTime: "18:00:00",
    endTime: "17:40:00",
  },
  {
    rowNumber: 388,
    sessionId: "S-2311",
    rawLine: "S-2311,2026-10-22,13:15:00,12:50:00,CH-A4,Gun B,19B4E381,40.1",
    rejectionReason: "end time before start",
    startTime: "13:15:00",
    endTime: "12:50:00",
  },
];

export const INITIAL_AUDIT_TRAIL: AuditTrailRecord[] = [
  {
    id: "AUD-8801",
    timestamp: "2026-10-22 14:15:22",
    entity: "Charging Session",
    entityId: "Session S-2210",
    action: "Corrected",
    fieldChanged: "End Meter (kWh)",
    previousValue: "4,512.3",
    correctedValue: "4,522.3",
    correctedBy: "Supervisor 1 (Vikram Singh)",
    approvedBy: "Operations Manager (Rajesh Sharma)",
    reason: "verified against charger log",
    source: "Manual",
    status: "Approved",
  },
  {
    id: "AUD-8802",
    timestamp: "2026-10-22 11:30:10",
    entity: "Digital Duty Memo",
    entityId: "FIRE 101 / BR-01PU-0409",
    action: "Corrected",
    fieldChanged: "End Odometer (km)",
    previousValue: "6,845",
    correctedValue: "6,847",
    correctedBy: "Supervisor 1 (Vikram Singh)",
    approvedBy: "Operations Manager (Rajesh Sharma)",
    reason: "verified against manual paper memo conductor log",
    source: "Manual",
    status: "Approved",
  },
  {
    id: "AUD-8803",
    timestamp: "2026-10-21 16:40:05",
    entity: "Bus Cross-Reference",
    entityId: "BR-01PU-0416",
    action: "Updated",
    fieldChanged: "Linked IC Card ID",
    previousValue: "Unassigned",
    correctedValue: "92D5CC67",
    correctedBy: "Admin (Rajesh Sharma)",
    approvedBy: "Operations Manager (Rajesh Sharma)",
    reason: "Mapped from October upload unmatched queue",
    source: "Import",
    status: "Approved",
  },
  {
    id: "AUD-8804",
    timestamp: "2026-10-21 10:20:18",
    entity: "Bay Allocation",
    entityId: "BR-01PU-0416 / Duty 118A",
    action: "Overridden",
    fieldChanged: "Assigned Charger Bay",
    previousValue: "Location A (CH-A2 Gun A)",
    correctedValue: "Location B (CH-B3 Gun A)",
    correctedBy: "Operator Ramesh Yadav",
    approvedBy: "Operations Manager (Rajesh Sharma)",
    reason: "prevent Gate 1 queue block; +1.2 km transit evaluated and optimal",
    source: "Manual",
    status: "Approved",
  },
  {
    id: "AUD-8805",
    timestamp: "2026-10-20 18:25:00",
    entity: "Vehicle Status",
    entityId: "BR-01PU-0413",
    action: "Updated",
    fieldChanged: "Readiness Status",
    previousValue: "Ready",
    correctedValue: "Hold (RC-02 Door Sensor Fault)",
    correctedBy: "Technician Workshop (Arun K)",
    approvedBy: "Supervisor 1 (Vikram Singh)",
    reason: "DTC telematics code DTC-DOOR-02 active; awaiting latch replacement",
    source: "Integration",
    status: "Approved",
  },
];
