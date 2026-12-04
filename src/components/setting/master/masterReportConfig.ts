import type {
  ColumnConfigItem,
  ReportColumnSettings,
} from "@/components/report/ColumnConfigModal";
import type {
  ExportFormat,
  ExportScope,
} from "@/components/report/ReportConfigPanel";
import {
  LOCATION_PENALTY_MATRIX,
  type AuditTrailRecord,
  type BusCrossReference,
  type ChargerConnector,
  type ChargingLocation,
  type DutyMaster,
  type ReasonCodeMaster,
  type RejectedUploadRow,
  type UnmatchedUploadRow,
  type UserRoleMaster,
} from "@/data/masterData";

export type MasterTabId =
  | "locations"
  | "chargers"
  | "buses"
  | "duties"
  | "reasons"
  | "users"
  | "upload"
  | "audit";

export type MasterViewKey =
  | "locations"
  | "chargers"
  | "buses"
  | "duties"
  | "reasons"
  | "users"
  | "users-matrix"
  | "upload-unmatched"
  | "upload-rejected"
  | "audit";

export interface PermissionMatrixRow {
  id: string;
  area: string;
  admin: string;
  ops: string;
  sup: string;
  chg: string;
  mis: string;
}

export const PERMISSION_MATRIX_ROWS: PermissionMatrixRow[] = [
  { id: "pm-1", area: "Control Board", admin: "V", ops: "V", sup: "V", chg: "V", mis: "V" },
  { id: "pm-2", area: "Readiness Inspection", admin: "V, C, E", ops: "V, A", sup: "V, C, E", chg: "V", mis: "None" },
  { id: "pm-3", area: "Charging & Allocation", admin: "V, C, E", ops: "V, A", sup: "V", chg: "V, C, E", mis: "V" },
  { id: "pm-4", area: "Dispatch & Duty Memo", admin: "V, C, E", ops: "V, A", sup: "V, C, E", chg: "V", mis: "V, X" },
  { id: "pm-5", area: "Reconciliation & Billing", admin: "V, E", ops: "V, A, X", sup: "V", chg: "None", mis: "V, X" },
  { id: "pm-6", area: "Master Data", admin: "V, C, E", ops: "V, A", sup: "V", chg: "V", mis: "V, X" },
  { id: "pm-7", area: "Audit Trail", admin: "V, X", ops: "V, X", sup: "V", chg: "None", mis: "V" },
];

function makeCol(
  id: string,
  label: string,
  index: number,
  opts: Partial<ColumnConfigItem> = {}
): ColumnConfigItem {
  return {
    id,
    label,
    showable: true,
    printable: true,
    sortable: true,
    sortPriority: index === 0 ? 1 : null,
    sortDir: opts.numeric ? "desc" : "asc",
    pinned: index < 2,
    originalIndex: index,
    ...opts,
  };
}

export const MASTER_VIEW_COLUMNS: Record<MasterViewKey, ColumnConfigItem[]> = {
  locations: [
    makeCol("code", "Code", 0),
    makeCol("name", "Location Name", 1),
    makeCol("gate", "Gate", 2),
    makeCol("depot", "Depot", 3),
    makeCol("routeNote", "Route Note", 4, { sortable: false }),
    makeCol("address", "Address", 5, { sortable: false }),
    makeCol("chargersCount", "Chargers", 6, { numeric: true }),
    makeCol("connectorsCount", "Connectors", 7, { numeric: true }),
    makeCol("gridPowerKw", "Grid Capacity (kW)", 8, { numeric: true }),
    makeCol("transferPenalty", "Cross-Gate Penalty", 9, { sortable: false }),
    makeCol("operatingHours", "Operating Hours", 10),
    makeCol("validFrom", "Valid From", 11),
    makeCol("status", "Status", 12),
  ],
  chargers: [
    makeCol("chargerId", "Charger ID", 0),
    makeCol("gun", "Gun", 1),
    makeCol("location", "Location", 2),
    makeCol("gate", "Gate", 3),
    makeCol("model", "Hardware Model", 4),
    makeCol("serialNumber", "Serial No", 5),
    makeCol("ratedKw", "Power (kW)", 6, { numeric: true }),
    makeCol("connectorType", "Connector", 7),
    makeCol("maxCurrentA", "Max Current (A)", 8, { numeric: true }),
    makeCol("protocol", "Protocol", 9),
    makeCol("commStatus", "Comm Status", 10),
    makeCol("lastData", "Last Sync", 11, { sortable: false }),
    makeCol("status", "Status", 12),
    makeCol("connectedBus", "Connected Bus", 13),
    makeCol("enabledForAllocation", "Allocation", 14),
  ],
  buses: [
    makeCol("registration", "Vehicle No", 0),
    makeCol("model", "Model", 1),
    makeCol("year", "Year", 2, { numeric: true }),
    makeCol("batteryKwh", "Battery (kWh)", 3, { numeric: true }),
    makeCol("socSource", "SOC Source", 4),
    makeCol("trackingDeviceId", "Tracking Device (GPS)", 5),
    makeCol("bmsId", "BMS Controller ID", 6),
    makeCol("icCardId", "IC Card ID", 7),
    makeCol("currentDuty", "Current Duty", 8),
    makeCol("preferredLocation", "Preferred Location", 9),
    makeCol("completeness", "Completeness", 10),
    makeCol("status", "Fleet Status", 11),
    makeCol("validFrom", "Valid From", 12),
  ],
  duties: [
    makeCol("dutyNumber", "Duty No", 0),
    makeCol("serviceRef", "Service Ref", 1),
    makeCol("route", "Route", 2),
    makeCol("shift", "Shift", 3),
    makeCol("scheduledStart", "Start Time", 4),
    makeCol("scheduledEnd", "End Time", 5),
    makeCol("plannedKm", "Planned (km)", 6, { numeric: true }),
    makeCol("deadKmAllowance", "Dead Run (km)", 7, { numeric: true }),
    makeCol("minSocRequired", "Min SOC %", 8, { numeric: true }),
    makeCol("assignedBus", "Assigned Bus", 9),
    makeCol("chargingRequiredBeforeDuty", "Pre-Duty Charge", 10),
    makeCol("criticality", "Criticality", 11),
    makeCol("status", "Status", 12),
  ],
  reasons: [
    makeCol("code", "Code", 0),
    makeCol("name", "Reason Name", 1),
    makeCol("category", "Category", 2),
    makeCol("responsible", "Responsible Party", 3),
    makeCol("ownerRole", "Owner Role", 4),
    makeCol("evidenceRequired", "Required Evidence", 5),
    makeCol("approvalRequired", "Approval Req.", 6),
    makeCol("payableTreatment", "Payable Settlement", 7),
    makeCol("status", "Status", 8),
  ],
  users: [
    makeCol("name", "User Name", 0),
    makeCol("email", "Email", 1),
    makeCol("role", "Role Designation", 2),
    makeCol("depotScope", "Depot Scope", 3),
    makeCol("shift", "Shift Assigned", 4),
    makeCol("lastLogin", "Last Active Session", 5),
    makeCol("status", "Status", 6),
  ],
  "users-matrix": [
    makeCol("area", "System Module", 0),
    makeCol("admin", "Admin", 1, { pinned: false }),
    makeCol("ops", "Operations Mgr", 2, { pinned: false }),
    makeCol("sup", "Duty Supervisor", 3, { pinned: false }),
    makeCol("chg", "Charging Operator", 4, { pinned: false }),
    makeCol("mis", "MIS / Billing", 5, { pinned: false }),
  ],
  "upload-unmatched": [
    makeCol("sessionId", "Session ID", 0),
    makeCol("dateTime", "Session Timestamp", 1),
    makeCol("chargerId", "Charger ID", 2),
    makeCol("gun", "Gun", 3),
    makeCol("unknownIcCard", "Unknown IC Card", 4),
    makeCol("energyKwh", "Energy (kWh)", 5, { numeric: true }),
    makeCol("meterStart", "Meter Start", 6, { numeric: true }),
    makeCol("meterEnd", "Meter End", 7, { numeric: true }),
    makeCol("durationMinutes", "Duration (min)", 8, { numeric: true }),
    makeCol("mapping", "Map to Bus Registration", 9, { sortable: false, printable: false }),
    makeCol("status", "Status", 10),
    makeCol("action", "Action", 11, { sortable: false, printable: false }),
  ],
  "upload-rejected": [
    makeCol("rowNumber", "Row #", 0, { numeric: true }),
    makeCol("sessionId", "Session ID", 1),
    makeCol("startTime", "Start Timestamp", 2),
    makeCol("endTime", "End Timestamp", 3),
    makeCol("rejectionReason", "Rejection Reason", 4),
    makeCol("rawLine", "Raw CSV Data Preview", 5, { sortable: false }),
  ],
  audit: [
    makeCol("id", "Audit ID", 0),
    makeCol("timestamp", "Timestamp", 1),
    makeCol("entity", "Entity", 2),
    makeCol("entityId", "Record ID", 3),
    makeCol("action", "Action", 4),
    makeCol("fieldChanged", "Field Changed", 5),
    makeCol("previousValue", "Previous Value", 6),
    makeCol("correctedValue", "Corrected Value", 7),
    makeCol("correctedBy", "Corrected By", 8),
    makeCol("approvedBy", "Approved By", 9),
    makeCol("reason", "Reason / Justification", 10, { sortable: false }),
    makeCol("source", "Source", 11),
    makeCol("status", "Audit Status", 12),
  ],
};

export const MASTER_DETAIL_COLUMNS: ColumnConfigItem[] = [
  makeCol("attribute", "Detail Attribute", 0, { pinned: true }),
  makeCol("value", "Configured Value", 1, { pinned: false }),
  makeCol("notes", "Operational Context", 2, { pinned: false, sortable: false }),
];

export const COLUMN_WIDTHS: Record<string, number> = {
  code: 90,
  name: 155,
  gate: 90,
  depot: 155,
  routeNote: 260,
  address: 280,
  chargersCount: 95,
  connectorsCount: 105,
  gridPowerKw: 135,
  transferPenalty: 180,
  operatingHours: 135,
  validFrom: 105,
  status: 115,
  chargerId: 105,
  gun: 85,
  location: 115,
  model: 175,
  serialNumber: 120,
  ratedKw: 105,
  connectorType: 95,
  maxCurrentA: 120,
  protocol: 105,
  commStatus: 150,
  lastData: 125,
  connectedBus: 130,
  enabledForAllocation: 110,
  registration: 130,
  year: 75,
  batteryKwh: 115,
  socSource: 165,
  trackingDeviceId: 150,
  bmsId: 160,
  icCardId: 115,
  currentDuty: 110,
  preferredLocation: 135,
  completeness: 115,
  dutyNumber: 95,
  serviceRef: 110,
  route: 90,
  shift: 120,
  scheduledStart: 100,
  scheduledEnd: 100,
  plannedKm: 110,
  deadKmAllowance: 115,
  minSocRequired: 105,
  assignedBus: 130,
  chargingRequiredBeforeDuty: 130,
  criticality: 100,
  category: 110,
  responsible: 130,
  ownerRole: 150,
  evidenceRequired: 140,
  approvalRequired: 115,
  payableTreatment: 145,
  email: 245,
  role: 165,
  depotScope: 205,
  lastLogin: 155,
  area: 195,
  admin: 120,
  ops: 130,
  sup: 130,
  chg: 135,
  mis: 120,
  sessionId: 105,
  dateTime: 160,
  unknownIcCard: 135,
  energyKwh: 115,
  meterStart: 110,
  meterEnd: 110,
  durationMinutes: 120,
  mapping: 200,
  action: 120,
  rowNumber: 80,
  startTime: 135,
  endTime: 135,
  rejectionReason: 190,
  rawLine: 320,
  id: 100,
  timestamp: 155,
  entity: 145,
  entityId: 185,
  fieldChanged: 155,
  previousValue: 160,
  correctedValue: 165,
  correctedBy: 205,
  approvedBy: 225,
  reason: 270,
  source: 105,
};

export function createDefaultSettings(viewKey: MasterViewKey): ReportColumnSettings {
  const cols = MASTER_VIEW_COLUMNS[viewKey].map((c) => ({ ...c }));
  const frozenCount = cols.filter((c) => c.pinned).length;
  return {
    columns: cols,
    detailColumns: MASTER_DETAIL_COLUMNS.map((c) => ({ ...c })),
    frozenColumnsCount: frozenCount,
    detailFrozenColumnsCount: 1,
    detailDownloadMode: "multiple",
    detailScreenSetting: "summary",
    exportDataScope: "summary",
  };
}

export function getLocationPenaltyText(loc: ChargingLocation): string {
  const p =
    loc.name === "Location A"
      ? LOCATION_PENALTY_MATRIX.fromLocationA.toLocationB
      : LOCATION_PENALTY_MATRIX.fromLocationB.toLocationA;
  return `+${p.extraDistanceKm} km (+${p.extraTimeMinutes} min)`;
}

export function getMasterCellValue(
  viewKey: MasterViewKey,
  row: unknown,
  colId: string
): string | number {
  switch (viewKey) {
    case "locations": {
      const r = row as ChargingLocation;
      if (colId === "transferPenalty") return getLocationPenaltyText(r);
      return (r as unknown as Record<string, string | number>)[colId] ?? "";
    }
    case "chargers": {
      const r = row as ChargerConnector;
      if (colId === "enabledForAllocation") {
        return r.enabledForAllocation ? "Enabled" : "Skipped";
      }
      if (colId === "connectedBus") return r.connectedBus || "—";
      return (r as unknown as Record<string, string | number>)[colId] ?? "";
    }
    case "buses": {
      const r = row as BusCrossReference;
      return (r as unknown as Record<string, string | number>)[colId] ?? "";
    }
    case "duties": {
      const r = row as DutyMaster;
      if (colId === "chargingRequiredBeforeDuty") {
        return r.chargingRequiredBeforeDuty ? "Required" : "Optional";
      }
      if (colId === "assignedBus") return r.assignedBus || "Unassigned";
      return (r as unknown as Record<string, string | number>)[colId] ?? "";
    }
    case "reasons": {
      const r = row as ReasonCodeMaster;
      if (colId === "approvalRequired") return r.approvalRequired ? "Yes" : "No";
      return (r as unknown as Record<string, string | number>)[colId] ?? "";
    }
    case "users": {
      const r = row as UserRoleMaster;
      return (r as unknown as Record<string, string | number>)[colId] ?? "";
    }
    case "users-matrix": {
      const r = row as PermissionMatrixRow;
      return (r as unknown as Record<string, string | number>)[colId] ?? "";
    }
    case "upload-unmatched": {
      const r = row as UnmatchedUploadRow;
      if (colId === "mapping") return r.mappedBusRegistration || "";
      if (colId === "action") return r.status === "Mapped" ? "Mapped" : "Map to Bus";
      return (r as unknown as Record<string, string | number>)[colId] ?? "";
    }
    case "upload-rejected": {
      const r = row as RejectedUploadRow;
      return (r as unknown as Record<string, string | number>)[colId] ?? "";
    }
    case "audit": {
      const r = row as AuditTrailRecord;
      return (r as unknown as Record<string, string | number>)[colId] ?? "";
    }
  }
}

const escapeCsvCell = (value: string | number) => {
  const text = String(value);
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

export function downloadMasterExport(
  viewKey: MasterViewKey,
  title: string,
  printableCols: ColumnConfigItem[],
  rows: unknown[],
  format: ExportFormat,
  scope: ExportScope
): string {
  const headers = printableCols.map((c) => c.label);
  const lines: (string | number)[][] = [headers];
  for (const row of rows) {
    lines.push(printableCols.map((c) => getMasterCellValue(viewKey, row, c.id)));
  }

  const csv = lines.map((line) => line.map(escapeCsvCell).join(",")).join("\n");
  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const ext = format === "CSV" ? "csv" : format.toLowerCase();
  const filename = `master-data-${slug}-${scope}.${ext}`;
  const mime =
    format === "CSV"
      ? "text/csv;charset=utf-8"
      : format === "XLS"
      ? "application/vnd.ms-excel"
      : "text/plain;charset=utf-8";

  if (typeof window !== "undefined") {
    const url = URL.createObjectURL(new Blob([csv], { type: mime }));
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }
  return filename;
}
