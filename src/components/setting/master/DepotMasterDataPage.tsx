import React, { useEffect, useMemo, useState } from "react";
import {
  BUSES_CROSS_REFERENCE,
  CHARGERS_CONNECTORS,
  CHARGING_LOCATIONS,
  DUTIES_MASTER,
  INITIAL_AUDIT_TRAIL,
  LOCATION_PENALTY_MATRIX,
  REASON_CODES_MASTER,
  REJECTED_UPLOAD_ROWS,
  UNMATCHED_UPLOAD_ROWS,
  USERS_ROLES_MASTER,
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
import {
  ColumnConfigModal,
  type ColumnConfigItem,
  type ReportColumnSettings,
} from "@/components/report/ColumnConfigModal";
import {
  DEFAULT_FILTERS,
  ReportConfigPanel,
  type ExportFormat,
  type ExportScope,
  type ReportFilterDataSource,
  type ReportFilters,
} from "@/components/report/ReportConfigPanel";
import { ReportQuickFilterBar } from "@/components/report/ReportQuickFilterBar";
import { ScheduleModal } from "@/components/report/ScheduleModal";
import { TablePaginationBar } from "@/components/common/TablePaginationBar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  CalendarClock,
  Check,
  ChevronDown,
  ChevronRight,
  Download,
  MoreVertical,
  Pin,
  Plus,
  RotateCcw,
  Search,
  Settings,
  Star,
  UploadCloud,
  X,
} from "lucide-react";
import { toast } from "sonner";
import {
  COLUMN_WIDTHS,
  createDefaultSettings,
  downloadMasterExport,
  getLocationPenaltyText,
  getMasterCellValue,
  MASTER_DETAIL_COLUMNS,
  PERMISSION_MATRIX_ROWS,
  type MasterTabId,
  type MasterViewKey,
  type PermissionMatrixRow,
} from "./masterReportConfig";

type MasterRow =
  | ChargingLocation
  | ChargerConnector
  | BusCrossReference
  | DutyMaster
  | ReasonCodeMaster
  | UserRoleMaster
  | PermissionMatrixRow
  | UnmatchedUploadRow
  | RejectedUploadRow
  | AuditTrailRecord;

function getRowKey(viewKey: MasterViewKey, row: MasterRow, idx: number): string {
  switch (viewKey) {
    case "locations":
      return (row as ChargingLocation).id;
    case "chargers": {
      const c = row as ChargerConnector;
      return `${c.chargerId}-${c.gun}-${idx}`;
    }
    case "buses":
      return (row as BusCrossReference).registration;
    case "duties":
      return (row as DutyMaster).dutyNumber;
    case "reasons":
      return (row as ReasonCodeMaster).code;
    case "users":
      return (row as UserRoleMaster).id;
    case "users-matrix":
      return (row as PermissionMatrixRow).id;
    case "upload-unmatched":
      return (row as UnmatchedUploadRow).sessionId;
    case "upload-rejected":
      return String((row as RejectedUploadRow).rowNumber);
    case "audit":
      return (row as AuditTrailRecord).id;
  }
}

const VALID_MASTER_TABS: MasterTabId[] = [
  "locations",
  "chargers",
  "buses",
  "duties",
  "reasons",
];

function resolveMasterTab(tab?: string): MasterTabId {
  return VALID_MASTER_TABS.includes(tab as MasterTabId)
    ? (tab as MasterTabId)
    : "locations";
}

export function DepotMasterDataPage({
  initialTab,
}: {
  initialTab?: MasterTabId;
}) {
  const [activeTab, setActiveTab] = useState<MasterTabId>(() =>
    resolveMasterTab(initialTab)
  );
  const [usersView, setUsersView] = useState<"users" | "users-matrix">("users");
  const [uploadView, setUploadView] = useState<
    "upload-unmatched" | "upload-rejected"
  >("upload-unmatched");

  const [isFavorite, setIsFavorite] = useState(false);
  const [filters, setFilters] = useState<ReportFilters>({
    ...DEFAULT_FILTERS,
    branches: [],
    objects: [],
  });
  const [configOpen, setConfigOpen] = useState(false);
  const [columnsOpen, setColumnsOpen] = useState(false);
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);

  const [query, setQuery] = useState("");
  const [selectedSearchField, setSelectedSearchField] = useState<string>("ALL");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [expandedKeys, setExpandedKeys] = useState<string[]>([]);

  // Interactive Data Upload IC-card mapping state
  const [unmatchedRows, setUnmatchedRows] = useState<UnmatchedUploadRow[]>(
    UNMATCHED_UPLOAD_ROWS
  );
  const [selectedMappings, setSelectedMappings] = useState<
    Record<string, string>
  >({});
  const [isUploading, setIsUploading] = useState(false);

  // Per-view column settings (persisted across tab switches)
  const [settingsByView, setSettingsByView] = useState<
    Record<MasterViewKey, ReportColumnSettings>
  >(() => ({
    locations: createDefaultSettings("locations"),
    chargers: createDefaultSettings("chargers"),
    buses: createDefaultSettings("buses"),
    duties: createDefaultSettings("duties"),
    reasons: createDefaultSettings("reasons"),
    users: createDefaultSettings("users"),
    "users-matrix": createDefaultSettings("users-matrix"),
    "upload-unmatched": createDefaultSettings("upload-unmatched"),
    "upload-rejected": createDefaultSettings("upload-rejected"),
    audit: createDefaultSettings("audit"),
  }));

  const activeViewKey: MasterViewKey =
    activeTab === "users"
      ? usersView
      : activeTab === "upload"
      ? uploadView
      : activeTab;

  const remainingUnmatched = unmatchedRows.filter(
    (r) => r.status !== "Mapped"
  ).length;

  useEffect(() => {
    const resolved = resolveMasterTab(initialTab);
    setActiveTab(resolved);
    setQuery("");
    setSelectedSearchField("ALL");
    setPage(1);
    setExpandedKeys([]);
  }, [initialTab]);

  const TAB_META: Record<MasterTabId, { label: string }> = {
    locations: { label: "Charging Locations" },
    chargers: { label: "Chargers & Connectors" },
    buses: { label: "Buses (Cross-Reference)" },
    duties: { label: "Duties" },
    reasons: { label: "Reason Codes" },
    users: { label: "Users & Roles" },
    upload: { label: "Data Upload" },
    audit: { label: "Audit Trail" },
  };

  const activeTabMeta = TAB_META[activeTab];

  // Shared Report filter data source built from Depot Locations + Fleet Registry
  const filterDataSource: ReportFilterDataSource = useMemo(() => {
    const branchMap: Record<
      string,
      { id: string; name: string; imei: string; driver?: string }[]
    > = {
      "Location A (Gate 1)": [],
      "Location B (Gate 2)": [],
    };

    BUSES_CROSS_REFERENCE.forEach((bus) => {
      const branchKey =
        bus.preferredLocation === "Location B"
          ? "Location B (Gate 2)"
          : "Location A (Gate 1)";
      branchMap[branchKey].push({
        id: bus.registration,
        name: bus.registration,
        imei: `GPS ${bus.trackingDeviceId} · BMS ${bus.bmsId}`,
        driver: `Duty ${bus.currentDuty} (${bus.status})`,
      });
    });

    return {
      companies: ["Patna BSRTC EV Depot"],
      companyBranchesMap: {
        "Patna BSRTC EV Depot": ["Location A (Gate 1)", "Location B (Gate 2)"],
      },
      branchVehiclesMap: branchMap,
      groups: ["EKA 9m Electric AC", "City Express", "Feeder Shuttle"],
      types: ["Electric Bus", "180kW DC Charger", "OCPP 1.6J"],
      brands: ["EKA Mobility", "Mindra MiCharge"],
      models: ["EKA 9m Electric AC", "Mindra MiCharge180-C2P"],
    };
  }, []);

  const objectOptions = useMemo(
    () => BUSES_CROSS_REFERENCE.map((b) => b.registration),
    []
  );

  const patchFilters = (patch: Partial<ReportFilters>) => {
    setFilters((prev) => ({ ...prev, ...patch }));
    setPage(1);
  };

  const activeSettings = settingsByView[activeViewKey];
  const visibleColumns = useMemo(
    () =>
      activeSettings.columns.filter((c) => !c.isGroupHeader && c.showable),
    [activeSettings.columns]
  );

  const frozenCount = Math.min(
    activeSettings.frozenColumnsCount ?? 0,
    visibleColumns.length
  );

  const hasExpandableDetails =
    activeViewKey === "locations" || activeViewKey === "users";
  const indexColWidth = hasExpandableDetails ? 56 : 44;

  const getStickyLeftOffset = (colIdx: number) => {
    let offset = indexColWidth;
    for (let i = 0; i < colIdx; i++) {
      offset += COLUMN_WIDTHS[visibleColumns[i].id] || 120;
    }
    return offset;
  };

  const searchableColumns = useMemo(
    () =>
      activeSettings.columns
        .filter((c) => c.showable && c.id !== "mapping" && c.id !== "action")
        .map((c) => ({ id: c.id, label: c.label })),
    [activeSettings.columns]
  );

  const selectedSearchFieldLabel =
    searchableColumns.find((c) => c.id === selectedSearchField)?.label ??
    "All fields";

  // Raw rows for current view
  const rawRows: MasterRow[] = useMemo(() => {
    switch (activeViewKey) {
      case "locations":
        return CHARGING_LOCATIONS;
      case "chargers":
        return CHARGERS_CONNECTORS;
      case "buses":
        return BUSES_CROSS_REFERENCE;
      case "duties":
        return DUTIES_MASTER;
      case "reasons":
        return REASON_CODES_MASTER;
      case "users":
        return USERS_ROLES_MASTER;
      case "users-matrix":
        return PERMISSION_MATRIX_ROWS;
      case "upload-unmatched":
        return unmatchedRows;
      case "upload-rejected":
        return REJECTED_UPLOAD_ROWS;
      case "audit":
        return INITIAL_AUDIT_TRAIL;
    }
  }, [activeViewKey, unmatchedRows]);

  // Apply Report filters + Column search + Multi-column sorting
  const filteredAndSortedRows = useMemo(() => {
    const branches = filters.branches ?? [];
    const selectedBuses = filters.objects ?? [];
    const normalizedQuery = query.trim().toLowerCase();

    const filtered = rawRows.filter((row) => {
      // 1. Report branch/location & vehicle filters
      if (branches.length > 0) {
        const allowLocA = branches.some((b) => b.includes("Location A"));
        const allowLocB = branches.some((b) => b.includes("Location B"));
        if (activeViewKey === "locations") {
          const r = row as ChargingLocation;
          if (
            (r.name === "Location A" && !allowLocA) ||
            (r.name === "Location B" && !allowLocB)
          ) {
            return false;
          }
        } else if (activeViewKey === "chargers") {
          const r = row as ChargerConnector;
          if (
            (r.location === "Location A" && !allowLocA) ||
            (r.location === "Location B" && !allowLocB)
          ) {
            return false;
          }
        } else if (activeViewKey === "buses") {
          const r = row as BusCrossReference;
          if (
            (r.preferredLocation === "Location A" && !allowLocA) ||
            (r.preferredLocation === "Location B" && !allowLocB)
          ) {
            return false;
          }
        } else if (activeViewKey === "upload-unmatched") {
          const r = row as UnmatchedUploadRow;
          const isA = r.chargerId.startsWith("CH-A");
          const isB = r.chargerId.startsWith("CH-B");
          if ((isA && !allowLocA) || (isB && !allowLocB)) {
            return false;
          }
        }
      }

      if (selectedBuses.length > 0) {
        if (activeViewKey === "buses") {
          if (!selectedBuses.includes((row as BusCrossReference).registration)) {
            return false;
          }
        } else if (activeViewKey === "duties") {
          const bus = (row as DutyMaster).assignedBus;
          if (!bus || !selectedBuses.includes(bus)) return false;
        } else if (activeViewKey === "chargers") {
          const bus = (row as ChargerConnector).connectedBus;
          if (bus && !selectedBuses.includes(bus)) return false;
        } else if (activeViewKey === "audit") {
          const id = (row as AuditTrailRecord).entityId;
          if (
            id.includes("BR-") &&
            !selectedBuses.some((reg) => id.includes(reg))
          ) {
            return false;
          }
        }
      }

      // 2. Column-scoped Search query
      if (!normalizedQuery) return true;
      if (selectedSearchField !== "ALL") {
        const val = String(
          getMasterCellValue(activeViewKey, row, selectedSearchField)
        ).toLowerCase();
        return val.includes(normalizedQuery);
      }

      return visibleColumns.some((col) =>
        String(getMasterCellValue(activeViewKey, row, col.id))
          .toLowerCase()
          .includes(normalizedQuery)
      );
    });

    // 3. Multi-column sort from ColumnConfigModal / header clicks
    const sortCols = activeSettings.columns
      .filter((c) => c.sortable && c.sortPriority !== null)
      .sort((a, b) => (a.sortPriority ?? 99) - (b.sortPriority ?? 99));

    if (sortCols.length === 0) return filtered;

    return [...filtered].sort((a, b) => {
      for (const sc of sortCols) {
        const av = getMasterCellValue(activeViewKey, a, sc.id);
        const bv = getMasterCellValue(activeViewKey, b, sc.id);
        let cmp = 0;
        if (typeof av === "number" && typeof bv === "number") {
          cmp = av - bv;
        } else {
          cmp = String(av).localeCompare(String(bv), undefined, {
            numeric: true,
          });
        }
        if (cmp !== 0) {
          return sc.sortDir === "asc" ? cmp : -cmp;
        }
      }
      return 0;
    });
  }, [
    rawRows,
    filters,
    query,
    selectedSearchField,
    visibleColumns,
    activeSettings.columns,
    activeViewKey,
  ]);

  const pageRows = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filteredAndSortedRows.slice(start, start + pageSize);
  }, [filteredAndSortedRows, page, pageSize]);

  const toggleSort = (colId: string) => {
    setSettingsByView((prev) => {
      const current = prev[activeViewKey];
      const nextCols = current.columns.map((col) => {
        if (col.id !== colId) {
          return { ...col, sortPriority: null };
        }
        if (col.sortPriority === null) {
          return { ...col, sortPriority: 1, sortDir: "asc" as const };
        }
        if (col.sortDir === "asc") {
          return { ...col, sortPriority: 1, sortDir: "desc" as const };
        }
        return { ...col, sortPriority: null };
      });
      return {
        ...prev,
        [activeViewKey]: { ...current, columns: nextCols },
      };
    });
  };

  const handleSaveColumns = (nextSettings: ReportColumnSettings) => {
    setSettingsByView((prev) => ({
      ...prev,
      [activeViewKey]: nextSettings,
    }));
    toast.success(`Column settings updated for ${activeTabMeta.label}`);
  };

  const handleResetAll = () => {
    setFilters({ ...DEFAULT_FILTERS, branches: [], objects: [] });
    setQuery("");
    setSelectedSearchField("ALL");
    setPage(1);
    setExpandedKeys([]);
    setSettingsByView((prev) => ({
      ...prev,
      [activeViewKey]: createDefaultSettings(activeViewKey),
    }));
    toast.info(`Reset filters, sorting & columns for ${activeTabMeta.label}`);
  };

  const handleExport = (
    format: ExportFormat,
    exportScope: ExportScope = "summary",
    excelMode?: "single" | "multiple"
  ) => {
    const printableCols = activeSettings.columns.filter(
      (c) => !c.isGroupHeader && c.printable
    );
    const filename = downloadMasterExport(
      activeViewKey,
      activeTabMeta.label,
      printableCols,
      filteredAndSortedRows,
      format,
      exportScope
    );
    toast.success(
      `${activeTabMeta.label} exported as ${format} (${
        exportScope === "detail" ? "Summary+details" : "Summary only"
      })`,
      {
        description: `${filename} · ${printableCols.length} columns · ${filteredAndSortedRows.length} records${
          excelMode === "single" ? " · Single Sheet" : ""
        }`,
      }
    );
  };

  const toggleExpand = (key: string) => {
    setExpandedKeys((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const handleMapSingle = (sessionId: string) => {
    const busReg = selectedMappings[sessionId];
    if (!busReg) {
      toast.error("Please select a bus registration to map this IC card.");
      return;
    }
    const row = unmatchedRows.find((r) => r.sessionId === sessionId);
    setUnmatchedRows((prev) =>
      prev.map((r) =>
        r.sessionId === sessionId
          ? { ...r, status: "Mapped" as const, mappedBusRegistration: busReg }
          : r
      )
    );
    toast.success("IC Card mapped successfully", {
      description: `Mapped IC card ${row?.unknownIcCard} to bus ${busReg} (Session ${sessionId}).`,
    });
  };

  const handleSimulateReupload = () => {
    setIsUploading(true);
    setTimeout(() => {
      setIsUploading(false);
      toast.success("Processed charger_sessions_oct.csv", {
        description: `412 rows validated: ${
          398 + unmatchedRows.filter((r) => r.status === "Mapped").length
        } matched, ${remainingUnmatched} unmatched, 5 rejected.`,
      });
    }, 500);
  };

  const renderCell = (row: MasterRow, col: ColumnConfigItem, colIdx: number) => {
    const isFrozen = colIdx < frozenCount;
    const leftOffset = isFrozen ? getStickyLeftOffset(colIdx) : undefined;
    const w = COLUMN_WIDTHS[col.id] || 125;
    const style: React.CSSProperties = {
      width: `${w}px`,
      minWidth: `${w}px`,
      maxWidth: `${w}px`,
      left: leftOffset,
    };
    const frozenClass = isFrozen
      ? cn(
          "sticky z-10 bg-white dark:bg-slate-900 group-hover:bg-slate-50/80 dark:group-hover:bg-slate-800/40",
          colIdx === frozenCount - 1 && "shadow-[2px_0_4px_rgba(0,0,0,0.06)]"
        )
      : "";

    const baseCellClass = cn(
      "px-2.5 py-2 whitespace-nowrap truncate",
      col.numeric && "text-right tabular-nums",
      frozenClass
    );

    const rawValue = getMasterCellValue(activeViewKey, row, col.id);

    // Custom formatted Report cells matching existing Master Data clarity inside pure table view
    if (activeViewKey === "locations") {
      const r = row as ChargingLocation;
      if (col.id === "code") {
        return (
          <td key={col.id} style={style} className={cn(baseCellClass, "font-mono font-bold text-[#0089FF]")}>
            {r.code}
          </td>
        );
      }
      if (col.id === "name") {
        return (
          <td key={col.id} style={style} className={cn(baseCellClass, "font-semibold text-foreground")}>
            {r.name}
          </td>
        );
      }
      if (col.id === "gridPowerKw") {
        return (
          <td key={col.id} style={style} className={cn(baseCellClass, "font-mono font-semibold text-[#0089FF]")}>
            {r.gridPowerKw} kW
          </td>
        );
      }
      if (col.id === "transferPenalty") {
        return (
          <td key={col.id} style={style} className={cn(baseCellClass, "font-mono text-indigo-600 dark:text-indigo-400 font-medium")}>
            {getLocationPenaltyText(r)}
          </td>
        );
      }
      if (col.id === "status") {
        return (
          <td key={col.id} style={style} className={baseCellClass}>
            <StatusBadge status={r.status} />
          </td>
        );
      }
    }

    if (activeViewKey === "chargers") {
      const r = row as ChargerConnector;
      if (col.id === "chargerId") {
        return (
          <td key={col.id} style={style} className={cn(baseCellClass, "font-mono font-bold text-foreground")}>
            {r.chargerId}
          </td>
        );
      }
      if (col.id === "gun") {
        return (
          <td key={col.id} style={style} className={cn(baseCellClass, "font-mono font-semibold text-slate-600 dark:text-slate-300")}>
            {r.gun}
          </td>
        );
      }
      if (col.id === "serialNumber") {
        return (
          <td key={col.id} style={style} className={cn(baseCellClass, "font-mono text-muted-foreground")}>
            {r.serialNumber}
          </td>
        );
      }
      if (col.id === "commStatus") {
        const online = r.commStatus === "Online";
        return (
          <td key={col.id} style={style} className={baseCellClass}>
            <span className="inline-flex items-center gap-1.5">
              <span
                className={cn(
                  "h-2 w-2 rounded-full shrink-0",
                  online ? "bg-emerald-500" : "bg-rose-500 animate-pulse"
                )}
              />
              <span className={online ? "text-foreground" : "text-rose-600 font-semibold"}>
                {r.commStatus}
              </span>
            </span>
          </td>
        );
      }
      if (col.id === "status" || col.id === "enabledForAllocation") {
        const label =
          col.id === "status"
            ? r.status
            : r.enabledForAllocation
            ? "Enabled"
            : "Skipped";
        return (
          <td key={col.id} style={style} className={baseCellClass}>
            <StatusBadge status={label} />
          </td>
        );
      }
      if (col.id === "connectedBus") {
        return (
          <td
            key={col.id}
            style={style}
            className={cn(
              baseCellClass,
              r.connectedBus ? "font-mono font-bold text-[#0089FF]" : "text-muted-foreground"
            )}
          >
            {r.connectedBus || "—"}
          </td>
        );
      }
    }

    if (activeViewKey === "buses") {
      const r = row as BusCrossReference;
      if (col.id === "registration") {
        return (
          <td key={col.id} style={style} className={cn(baseCellClass, "font-mono font-bold text-[#0089FF]")}>
            {r.registration}
          </td>
        );
      }
      if (
        col.id === "trackingDeviceId" ||
        col.id === "bmsId" ||
        col.id === "icCardId"
      ) {
        return (
          <td
            key={col.id}
            style={style}
            className={cn(
              baseCellClass,
              "font-mono",
              col.id === "icCardId"
                ? "font-bold text-indigo-600 dark:text-indigo-400"
                : "text-foreground"
            )}
          >
            {String(rawValue)}
          </td>
        );
      }
      if (col.id === "completeness" || col.id === "status") {
        return (
          <td key={col.id} style={style} className={baseCellClass}>
            <StatusBadge status={String(rawValue)} />
          </td>
        );
      }
    }

    if (activeViewKey === "duties") {
      const r = row as DutyMaster;
      if (col.id === "dutyNumber") {
        return (
          <td key={col.id} style={style} className={cn(baseCellClass, "font-mono font-bold text-foreground")}>
            Duty {r.dutyNumber}
          </td>
        );
      }
      if (col.id === "assignedBus") {
        return (
          <td key={col.id} style={style} className={cn(baseCellClass, "font-mono font-bold text-[#0089FF]")}>
            {r.assignedBus || "Unassigned"}
          </td>
        );
      }
      if (col.id === "minSocRequired") {
        return (
          <td key={col.id} style={style} className={cn(baseCellClass, "font-mono font-bold text-amber-600 dark:text-amber-400")}>
            {r.minSocRequired}%
          </td>
        );
      }
      if (
        col.id === "criticality" ||
        col.id === "status" ||
        col.id === "chargingRequiredBeforeDuty"
      ) {
        return (
          <td key={col.id} style={style} className={baseCellClass}>
            <StatusBadge status={String(rawValue)} />
          </td>
        );
      }
    }

    if (activeViewKey === "reasons") {
      const r = row as ReasonCodeMaster;
      if (col.id === "code") {
        return (
          <td key={col.id} style={style} className={cn(baseCellClass, "font-mono font-bold text-foreground")}>
            {r.code}
          </td>
        );
      }
      if (col.id === "name") {
        return (
          <td key={col.id} style={style} className={cn(baseCellClass, "font-semibold text-foreground")}>
            {r.name}
          </td>
        );
      }
      if (
        col.id === "category" ||
        col.id === "payableTreatment" ||
        col.id === "status" ||
        col.id === "approvalRequired"
      ) {
        return (
          <td key={col.id} style={style} className={baseCellClass}>
            <StatusBadge status={String(rawValue)} />
          </td>
        );
      }
    }

    if (activeViewKey === "users") {
      const r = row as UserRoleMaster;
      if (col.id === "name") {
        return (
          <td key={col.id} style={style} className={cn(baseCellClass, "font-semibold text-foreground")}>
            {r.name}
          </td>
        );
      }
      if (col.id === "email") {
        return (
          <td key={col.id} style={style} className={cn(baseCellClass, "font-mono text-muted-foreground")}>
            {r.email}
          </td>
        );
      }
      if (col.id === "status") {
        return (
          <td key={col.id} style={style} className={baseCellClass}>
            <StatusBadge status={r.status} />
          </td>
        );
      }
    }

    if (activeViewKey === "users-matrix") {
      const r = row as PermissionMatrixRow;
      if (col.id === "area") {
        return (
          <td key={col.id} style={style} className={cn(baseCellClass, "font-semibold text-foreground")}>
            {r.area}
          </td>
        );
      }
      return (
        <td key={col.id} style={style} className={cn(baseCellClass, "font-mono text-muted-foreground")}>
          {String(rawValue)}
        </td>
      );
    }

    if (activeViewKey === "upload-unmatched") {
      const r = row as UnmatchedUploadRow;
      const isMapped = r.status === "Mapped";
      if (col.id === "sessionId") {
        return (
          <td key={col.id} style={style} className={cn(baseCellClass, "font-mono font-bold text-foreground")}>
            {r.sessionId}
          </td>
        );
      }
      if (col.id === "unknownIcCard") {
        return (
          <td key={col.id} style={style} className={cn(baseCellClass, "font-mono font-bold text-amber-700 dark:text-amber-300")}>
            {r.unknownIcCard}
          </td>
        );
      }
      if (col.id === "energyKwh") {
        return (
          <td key={col.id} style={style} className={cn(baseCellClass, "font-mono font-semibold text-foreground")}>
            {r.energyKwh.toFixed(1)}
          </td>
        );
      }
      if (col.id === "mapping") {
        return (
          <td key={col.id} style={style} className={baseCellClass}>
            {isMapped ? (
              <span className="font-mono font-bold text-emerald-700 dark:text-emerald-300">
                {r.mappedBusRegistration}
              </span>
            ) : (
              <select
                value={selectedMappings[r.sessionId] || ""}
                onChange={(e) =>
                  setSelectedMappings((prev) => ({
                    ...prev,
                    [r.sessionId]: e.target.value,
                  }))
                }
                className="h-6.5 w-full px-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-[11px] font-medium text-slate-800 dark:text-slate-200 focus:outline-hidden focus:ring-1 focus:ring-[#0089FF]"
              >
                <option value="">Select bus to map...</option>
                {BUSES_CROSS_REFERENCE.map((b) => (
                  <option key={b.registration} value={b.registration}>
                    {b.registration} (Duty {b.currentDuty})
                  </option>
                ))}
              </select>
            )}
          </td>
        );
      }
      if (col.id === "status") {
        return (
          <td key={col.id} style={style} className={baseCellClass}>
            <StatusBadge status={r.status} />
          </td>
        );
      }
      if (col.id === "action") {
        return (
          <td key={col.id} style={style} className={baseCellClass}>
            {isMapped ? (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600">
                <Check className="h-3.5 w-3.5" /> Mapped
              </span>
            ) : (
              <button
                type="button"
                onClick={() => handleMapSingle(r.sessionId)}
                disabled={!selectedMappings[r.sessionId]}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#0089FF] hover:bg-[#0070D2] disabled:opacity-40 disabled:cursor-not-allowed text-white text-[11px] font-semibold transition-colors cursor-pointer"
              >
                <span>Map</span>
                <ArrowRight className="h-3 w-3" />
              </button>
            )}
          </td>
        );
      }
    }

    if (activeViewKey === "upload-rejected") {
      const r = row as RejectedUploadRow;
      if (col.id === "endTime" || col.id === "rejectionReason") {
        return (
          <td key={col.id} style={style} className={cn(baseCellClass, "font-semibold text-rose-600 dark:text-rose-400")}>
            {String(rawValue)}
          </td>
        );
      }
      if (col.id === "rawLine") {
        return (
          <td key={col.id} style={style} title={r.rawLine} className={cn(baseCellClass, "font-mono text-[11px] text-muted-foreground")}>
            {r.rawLine}
          </td>
        );
      }
    }

    if (activeViewKey === "audit") {
      const r = row as AuditTrailRecord;
      if (col.id === "id") {
        return (
          <td key={col.id} style={style} className={cn(baseCellClass, "font-mono font-bold text-foreground")}>
            {r.id}
          </td>
        );
      }
      if (col.id === "previousValue") {
        return (
          <td key={col.id} style={style} className={cn(baseCellClass, "font-mono text-rose-600 line-through")}>
            {r.previousValue}
          </td>
        );
      }
      if (col.id === "correctedValue") {
        return (
          <td key={col.id} style={style} className={cn(baseCellClass, "font-mono font-bold text-emerald-600 dark:text-emerald-400")}>
            {r.correctedValue}
          </td>
        );
      }
      if (col.id === "status" || col.id === "action") {
        return (
          <td key={col.id} style={style} className={baseCellClass}>
            <StatusBadge status={String(rawValue)} />
          </td>
        );
      }
    }

    return (
      <td
        key={col.id}
        style={style}
        title={String(rawValue)}
        className={cn(baseCellClass, "text-foreground")}
      >
        {String(rawValue)}
      </td>
    );
  };

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden bg-[#F0F0F0] dark:bg-slate-950 p-[10px] font-sans">
      <div className="relative flex h-full min-h-0 flex-1 flex-col overflow-hidden bg-white dark:bg-slate-900 rounded-xl border border-[#DFE3EB]/80 dark:border-slate-800 shadow-2xs">
        {/* 1. Clean Single View Title Row (matching Vehicle header) */}
      <div className="relative z-20 flex items-center justify-between px-5 pt-5 pb-2.5 shrink-0 bg-white dark:bg-slate-900 select-none">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={() => setIsFavorite((prev) => !prev)}
            className="p-1 -ml-1 rounded text-slate-400 hover:text-amber-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
            title={isFavorite ? "Remove from Favorites" : "Add to Favorites"}
          >
            <Star
              className={cn(
                "h-5 w-5 transition-colors",
                isFavorite
                  ? "fill-amber-400 text-amber-400"
                  : "text-slate-400 stroke-[2]"
              )}
            />
          </button>
          <h1 className="text-[24px] font-medium text-slate-900 dark:text-white tracking-tight truncate">
            {activeTabMeta.label}
          </h1>
        </div>
      </div>

      {/* 2. Top Single-Row Filter & Utilities Toolbar (matching Vehicle header) */}
      <div className="relative z-20 flex min-h-[42px] items-center justify-between gap-3 bg-white dark:bg-slate-900 px-5 pb-3.5 shrink-0 select-none">
        <div className="flex items-center min-w-0 flex-1 overflow-x-auto scrollbar-none gap-2.5">
          <ReportQuickFilterBar
            showDateRange={false}
            filters={filters}
            onChange={(patch) => {
              patchFilters(patch);
              toast.success("Filters updated");
            }}
            onOpenFilterDrawer={() => setConfigOpen((prev) => !prev)}
            dataSource={filterDataSource}
          />

          {activeTab === "users" && (
            <div className="inline-flex items-center rounded-md border border-[#DFE3EB] dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-0.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setUsersView("users");
                  setSelectedSearchField("ALL");
                  setPage(1);
                }}
                className={cn(
                  "px-2.5 py-1 rounded text-[11px] font-semibold transition-colors cursor-pointer",
                  usersView === "users"
                    ? "bg-white dark:bg-slate-900 text-foreground shadow-2xs"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                Users ({USERS_ROLES_MASTER.length})
              </button>
              <button
                type="button"
                onClick={() => {
                  setUsersView("users-matrix");
                  setSelectedSearchField("ALL");
                  setPage(1);
                }}
                className={cn(
                  "px-2.5 py-1 rounded text-[11px] font-semibold transition-colors cursor-pointer",
                  usersView === "users-matrix"
                    ? "bg-white dark:bg-slate-900 text-foreground shadow-2xs"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                Permission Matrix ({PERMISSION_MATRIX_ROWS.length})
              </button>
            </div>
          )}

          {activeTab === "upload" && (
            <div className="inline-flex items-center rounded-md border border-[#DFE3EB] dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-0.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setUploadView("upload-unmatched");
                  setSelectedSearchField("ALL");
                  setPage(1);
                }}
                className={cn(
                  "px-2.5 py-1 rounded text-[11px] font-semibold transition-colors cursor-pointer",
                  uploadView === "upload-unmatched"
                    ? "bg-white dark:bg-slate-900 text-foreground shadow-2xs"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                Unmatched ({remainingUnmatched})
              </button>
              <button
                type="button"
                onClick={() => {
                  setUploadView("upload-rejected");
                  setSelectedSearchField("ALL");
                  setPage(1);
                }}
                className={cn(
                  "px-2.5 py-1 rounded text-[11px] font-semibold transition-colors cursor-pointer",
                  uploadView === "upload-rejected"
                    ? "bg-white dark:bg-slate-900 text-rose-600 shadow-2xs"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                Rejected ({REJECTED_UPLOAD_ROWS.length})
              </button>
            </div>
          )}
        </div>

        {/* Right: Field Search + Primary CTA + Column Settings + More Menu */}
        <div className="flex items-center gap-2 shrink-0 ml-auto">
          <div className="relative flex h-7.5 items-center rounded-md border border-border/80 bg-background shadow-2xs focus-within:ring-2 focus-within:ring-[#0089FF]/20 focus-within:border-[#0089FF] transition-all overflow-hidden">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  title="Select specific column to search"
                  className="flex h-full items-center gap-1 border-r border-border/60 bg-muted/30 px-2.5 text-xs font-semibold text-foreground hover:bg-muted transition-colors cursor-pointer shrink-0 select-none"
                >
                  <span className="max-w-[76px] truncate">
                    {selectedSearchField === "ALL"
                      ? "All fields"
                      : selectedSearchFieldLabel}
                  </span>
                  <ChevronDown className="h-3 w-3 opacity-60" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="start"
                className="max-h-64 w-52 overflow-y-auto text-xs p-1 rounded-lg border border-border/80 bg-popover/95 backdrop-blur-md shadow-lg z-50 select-none"
              >
                <DropdownMenuItem
                  onClick={() => setSelectedSearchField("ALL")}
                  className={cn(
                    "cursor-pointer text-xs flex items-center justify-between px-2.5 py-1.5 rounded-sm transition-colors select-none",
                    selectedSearchField === "ALL"
                      ? "bg-muted font-semibold text-foreground"
                      : "text-foreground hover:bg-muted/80 font-medium"
                  )}
                >
                  <span>All fields</span>
                  {selectedSearchField === "ALL" && (
                    <Check className="h-3.5 w-3.5 text-[#0089FF]" />
                  )}
                </DropdownMenuItem>
                <DropdownMenuSeparator className="my-1 -mx-1" />
                {searchableColumns.map((c) => {
                  const isSelected = selectedSearchField === c.id;
                  return (
                    <DropdownMenuItem
                      key={c.id}
                      onClick={() => setSelectedSearchField(c.id)}
                      className={cn(
                        "cursor-pointer text-xs flex items-center justify-between px-2.5 py-1.5 rounded-sm transition-colors select-none",
                        isSelected
                          ? "bg-muted font-semibold text-foreground"
                          : "text-foreground hover:bg-muted/80 font-medium"
                      )}
                    >
                      <span className="truncate">{c.label}</span>
                      {isSelected && (
                        <Check className="h-3.5 w-3.5 text-[#0089FF]" />
                      )}
                    </DropdownMenuItem>
                  );
                })}
              </DropdownMenuContent>
            </DropdownMenu>

            <Search className="ml-2.5 h-3.5 w-3.5 text-muted-foreground shrink-0" />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder={
                selectedSearchField === "ALL"
                  ? "Search in all fields..."
                  : `Search ${selectedSearchFieldLabel}...`
              }
              className="h-full w-32 sm:w-44 bg-transparent px-2 text-xs text-foreground placeholder:text-muted-foreground/60 focus:outline-none font-medium"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="mr-1.5 rounded-full p-0.5 text-muted-foreground hover:text-foreground cursor-pointer transition-colors"
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() =>
              toast.info(`Add new ${activeTabMeta.label} record modal queued`)
            }
            className="inline-flex h-7.5 items-center gap-1.5 rounded-md bg-[#0089FF] hover:bg-[#0070d6] px-3.5 text-xs font-semibold text-white transition-all cursor-pointer shadow-xs active:scale-98 ml-1"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Record</span>
          </button>

          <IconButton
            label="Column Settings"
            onClick={() => setColumnsOpen(true)}
          >
            <Settings className="h-[18px] w-[18px] text-slate-800 dark:text-slate-200 group-hover:text-black dark:group-hover:text-white stroke-[2.2] transition-colors" />
          </IconButton>

          <Popover open={moreMenuOpen} onOpenChange={setMoreMenuOpen}>
            <Tooltip>
              <TooltipTrigger asChild>
                <PopoverTrigger asChild>
                  <button
                    type="button"
                    aria-label="More actions"
                    className="group relative inline-flex h-8 w-8 items-center justify-center rounded-md bg-transparent text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-black dark:hover:text-white transition-all cursor-pointer active:scale-95"
                  >
                    <MoreVertical className="h-[18px] w-[18px] text-slate-800 dark:text-slate-200 group-hover:text-black dark:group-hover:text-white stroke-[2.2] transition-colors" />
                  </button>
                </PopoverTrigger>
              </TooltipTrigger>
              <TooltipContent
                side="bottom"
                className="bg-[#18191b] text-white text-xs px-2.5 py-1 rounded shadow-xl border border-white/10 font-medium"
              >
                More actions
              </TooltipContent>
            </Tooltip>
            <PopoverContent
              align="end"
              sideOffset={6}
              className="w-52 p-1 rounded-lg border border-border/80 bg-popover/95 backdrop-blur-md shadow-lg select-none z-50"
            >
              {activeTab === "upload" && (
                <>
                  <button
                    type="button"
                    disabled={isUploading}
                    onClick={() => {
                      handleSimulateReupload();
                      setMoreMenuOpen(false);
                    }}
                    className="flex w-full items-center gap-2.5 px-3 py-2 text-xs font-medium rounded-md hover:bg-muted text-foreground transition-colors cursor-pointer text-left"
                  >
                    <UploadCloud className="h-3.5 w-3.5 text-slate-500" />
                    <span>{isUploading ? "Uploading..." : "Re-Upload CSV"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      toast.info(
                        "Downloading template charger_sessions_template.csv"
                      );
                      setMoreMenuOpen(false);
                    }}
                    className="flex w-full items-center gap-2.5 px-3 py-2 text-xs font-medium rounded-md hover:bg-muted text-foreground transition-colors cursor-pointer text-left"
                  >
                    <Download className="h-3.5 w-3.5 text-slate-500" />
                    <span>Download Template</span>
                  </button>
                  <div className="my-1 border-t border-border/60" />
                </>
              )}
              <button
                type="button"
                onClick={() => {
                  setScheduleOpen(true);
                  setMoreMenuOpen(false);
                }}
                className="flex w-full items-center gap-2.5 px-3 py-2 text-xs font-medium rounded-md hover:bg-muted text-foreground transition-colors cursor-pointer text-left"
              >
                <CalendarClock className="h-3.5 w-3.5 text-slate-500" />
                <span>Schedule Report</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  handleResetAll();
                  setMoreMenuOpen(false);
                }}
                className="flex w-full items-center gap-2.5 px-3 py-2 text-xs font-medium rounded-md hover:bg-muted text-foreground transition-colors cursor-pointer text-left"
              >
                <RotateCcw className="h-3.5 w-3.5 text-slate-500" />
                <span>Reset View & Columns</span>
              </button>
            </PopoverContent>
          </Popover>
        </div>
      </div>

      {/* Horizontal Divider */}
      <div className="mx-5 border-b border-[#DFE3EB] dark:border-slate-800 shrink-0" />

      {/* 4. Standard Report Table Area */}
      <div className="relative min-h-0 flex-1 overflow-auto overscroll-contain scroll-smooth pt-1 mx-5 bg-white dark:bg-slate-900">
        <table className="w-full min-w-[900px] text-xs border-collapse">
          <thead className="sticky top-0 z-20 shadow-xs">
            <tr className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 font-bold tracking-wider text-[11px] uppercase border-b border-[#DFE3EB] dark:border-slate-700 select-none">
              <th
                scope="col"
                style={{
                  width: `${indexColWidth}px`,
                  minWidth: `${indexColWidth}px`,
                  maxWidth: `${indexColWidth}px`,
                }}
                className="sticky left-0 z-30 bg-white dark:bg-slate-900 px-2.5 py-2 text-center text-slate-500 font-bold border-b border-[#DFE3EB] dark:border-slate-700"
              >
                #
              </th>
              {visibleColumns.map((col, colIdx) => {
                const isFrozen = colIdx < frozenCount;
                const leftOffset = isFrozen
                  ? getStickyLeftOffset(colIdx)
                  : undefined;
                const w = COLUMN_WIDTHS[col.id] || 125;
                const isSorted = col.sortPriority !== null;

                return (
                  <th
                    key={col.id}
                    scope="col"
                    onClick={() => col.sortable && toggleSort(col.id)}
                    style={{
                      width: `${w}px`,
                      minWidth: `${w}px`,
                      maxWidth: `${w}px`,
                      left: leftOffset,
                    }}
                    className={cn(
                      "px-2.5 py-2 font-bold border-b border-[#DFE3EB] dark:border-slate-700 whitespace-nowrap select-none",
                      col.numeric ? "text-right" : "text-left",
                      col.sortable &&
                        "cursor-pointer hover:text-[#0089FF] transition-colors",
                      isFrozen &&
                        cn(
                          "sticky z-30 bg-white dark:bg-slate-900",
                          colIdx === frozenCount - 1 &&
                            "shadow-[2px_0_4px_rgba(0,0,0,0.06)]"
                        )
                    )}
                  >
                    <span
                      className={cn(
                        "inline-flex items-center gap-1",
                        col.numeric && "justify-end"
                      )}
                    >
                      <span>{col.label}</span>
                      {col.pinned && (
                        <Pin className="h-3 w-3 text-[#0089FF] fill-[#0089FF]/20 shrink-0" />
                      )}
                      {col.sortable &&
                        isSorted &&
                        (col.sortDir === "asc" ? (
                          <ArrowUp className="h-3 w-3 text-[#0089FF] shrink-0" />
                        ) : (
                          <ArrowDown className="h-3 w-3 text-[#0089FF] shrink-0" />
                        ))}
                    </span>
                  </th>
                );
              })}
            </tr>
          </thead>

          <tbody>
            {pageRows.length === 0 ? (
              <tr>
                <td
                  colSpan={visibleColumns.length + 1}
                  className="px-4 py-14 text-center text-xs text-muted-foreground"
                >
                  No records match your search or filter criteria.
                </td>
              </tr>
            ) : (
              pageRows.map((row, idx) => {
                const key = getRowKey(activeViewKey, row, idx);
                const isExpanded = expandedKeys.includes(key);

                return (
                  <React.Fragment key={key}>
                    <tr
                      className={cn(
                        "group border-b border-border/40 transition-colors duration-150 text-xs",
                        isExpanded
                          ? "bg-blue-50/50 dark:bg-blue-950/30 font-medium"
                          : "hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                      )}
                    >
                      <td
                        style={{
                          width: `${indexColWidth}px`,
                          minWidth: `${indexColWidth}px`,
                          maxWidth: `${indexColWidth}px`,
                        }}
                        className="sticky left-0 z-10 bg-white dark:bg-slate-900 group-hover:bg-slate-50/80 dark:group-hover:bg-slate-800/40 px-2.5 py-2 text-center"
                      >
                        <div className="inline-flex items-center gap-0.5">
                          {hasExpandableDetails && (
                            <button
                              type="button"
                              onClick={() => toggleExpand(key)}
                              aria-expanded={isExpanded}
                              aria-label={
                                isExpanded
                                  ? "Collapse detail table"
                                  : "Expand detail table"
                              }
                              className="inline-flex items-center justify-center p-0.5 text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 transition-colors cursor-pointer"
                            >
                              <ChevronRight
                                className={cn(
                                  "h-4 w-4 stroke-[2.2] transition-transform duration-200",
                                  isExpanded && "rotate-90 text-[#0089FF]"
                                )}
                              />
                            </button>
                          )}
                          <span className="text-[11px] text-slate-500 tabular-nums">
                            {(page - 1) * pageSize + idx + 1}
                          </span>
                        </div>
                      </td>
                      {visibleColumns.map((col, colIdx) =>
                        renderCell(row, col, colIdx)
                      )}
                    </tr>

                    {/* Nested Second-Level Report Sub-Table for Locations (Penalty Matrix) & Users (Permissions) */}
                    {isExpanded && activeViewKey === "locations" && (
                      <tr className="border-b border-border bg-surface-muted">
                        <td
                          colSpan={visibleColumns.length + 1}
                          className="px-6 py-2"
                        >
                          <table className="w-full text-[11px]">
                            <thead>
                              <tr className="text-left text-muted-foreground">
                                <th className="py-1 font-medium">Transfer Route</th>
                                <th className="py-1 font-medium">Description</th>
                                <th className="py-1 font-medium text-right">
                                  Distance Penalty
                                </th>
                                <th className="py-1 font-medium text-right">
                                  Delay Penalty
                                </th>
                              </tr>
                            </thead>
                            <tbody>
                              {(row as ChargingLocation).name === "Location A" ? (
                                <tr className="border-t border-border/60">
                                  <td className="py-1.5 font-medium text-foreground">
                                    Location A (Gate 1) → Location B (Gate 2)
                                  </td>
                                  <td className="py-1.5 text-muted-foreground">
                                    {
                                      LOCATION_PENALTY_MATRIX.fromLocationA
                                        .toLocationB.penaltyDescription
                                    }
                                  </td>
                                  <td className="py-1.5 text-right font-mono font-semibold text-indigo-600">
                                    +
                                    {
                                      LOCATION_PENALTY_MATRIX.fromLocationA
                                        .toLocationB.extraDistanceKm
                                    }{" "}
                                    km
                                  </td>
                                  <td className="py-1.5 text-right font-mono text-muted-foreground">
                                    +
                                    {
                                      LOCATION_PENALTY_MATRIX.fromLocationA
                                        .toLocationB.extraTimeMinutes
                                    }{" "}
                                    min
                                  </td>
                                </tr>
                              ) : (
                                <tr className="border-t border-border/60">
                                  <td className="py-1.5 font-medium text-foreground">
                                    Location B (Gate 2) → Location A (Gate 1)
                                  </td>
                                  <td className="py-1.5 text-muted-foreground">
                                    {
                                      LOCATION_PENALTY_MATRIX.fromLocationB
                                        .toLocationA.penaltyDescription
                                    }
                                  </td>
                                  <td className="py-1.5 text-right font-mono font-semibold text-indigo-600">
                                    +
                                    {
                                      LOCATION_PENALTY_MATRIX.fromLocationB
                                        .toLocationA.extraDistanceKm
                                    }{" "}
                                    km
                                  </td>
                                  <td className="py-1.5 text-right font-mono text-muted-foreground">
                                    +
                                    {
                                      LOCATION_PENALTY_MATRIX.fromLocationB
                                        .toLocationA.extraTimeMinutes
                                    }{" "}
                                    min
                                  </td>
                                </tr>
                              )}
                            </tbody>
                          </table>
                        </td>
                      </tr>
                    )}

                    {isExpanded && activeViewKey === "users" && (
                      <tr className="border-b border-border bg-surface-muted">
                        <td
                          colSpan={visibleColumns.length + 1}
                          className="px-6 py-2"
                        >
                          <table className="w-full text-[11px]">
                            <thead>
                              <tr className="text-left text-muted-foreground">
                                <th className="py-1 font-medium">System Module</th>
                                <th className="py-1 font-medium">Role Access</th>
                              </tr>
                            </thead>
                            <tbody>
                              {PERMISSION_MATRIX_ROWS.map((pm) => {
                                const role = (row as UserRoleMaster).role;
                                const perm =
                                  role === "Admin"
                                    ? pm.admin
                                    : role === "Operations Manager"
                                    ? pm.ops
                                    : role === "Duty Supervisor"
                                    ? pm.sup
                                    : role === "Charging Operator"
                                    ? pm.chg
                                    : pm.mis;
                                return (
                                  <tr
                                    key={pm.id}
                                    className="border-t border-border/60"
                                  >
                                    <td className="py-1.5 font-medium text-foreground">
                                      {pm.area}
                                    </td>
                                    <td className="py-1.5 font-mono font-semibold text-[#0089FF]">
                                      {perm}
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* 5. Bottom Divider & Exact Standard Report Pagination + Reset + Download Bar */}
      <div className="mx-5 border-b border-[#DFE3EB] dark:border-slate-800 shrink-0" />
      <TablePaginationBar
        page={page}
        pageSize={pageSize}
        totalRows={filteredAndSortedRows.length}
        pageSizeOptions={[10, 20, 25, 50]}
        itemLabel="records"
        onPageChange={setPage}
        onPageSizeChange={(size) => {
          setPageSize(size);
          setPage(1);
        }}
        onReset={handleResetAll}
        onExport={(f, s, m) => handleExport(f, s, m)}
      />
      </div>

      {/* Exact Report Filter Options Side Drawer */}
      <ReportConfigPanel
        open={configOpen}
        onClose={() => setConfigOpen(false)}
        filters={filters}
        onChange={patchFilters}
        objectOptions={objectOptions}
        dataSource={filterDataSource}
        onApply={() => {
          setConfigOpen(false);
          setPage(1);
          toast.success("Filters applied — master table updated");
        }}
        onExport={(format, exportScope) =>
          handleExport(format, exportScope, "single")
        }
      />

      {/* Exact Column Setting Modal */}
      <ColumnConfigModal
        key={activeViewKey}
        open={columnsOpen}
        onClose={() => setColumnsOpen(false)}
        settings={activeSettings}
        onSave={handleSaveColumns}
        defaultColumns={createDefaultSettings(activeViewKey).columns}
        defaultDetailColumns={MASTER_DETAIL_COLUMNS}
      />

      {/* Schedule Report Modal */}
      <ScheduleModal
        open={scheduleOpen}
        onClose={() => setScheduleOpen(false)}
        currentFilters={filters}
        reportTitle={`Master Data — ${activeTabMeta.label}`}
      />
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const positive =
    status === "Active" ||
    status === "Available" ||
    status === "Enabled" ||
    status === "Complete" ||
    status === "Ready" ||
    status === "Approved" ||
    status === "Payable" ||
    status === "Mapped" ||
    status === "Yes";
  const warning =
    status === "Allocated" ||
    status === "Unmatched" ||
    status === "Pending Approval" ||
    status === "Pending GreenCell" ||
    status === "Overridden" ||
    status === "Operational" ||
    status === "Charging" ||
    status === "Required";
  const danger =
    status === "Fault" ||
    status === "Hold" ||
    status === "High" ||
    status === "Technical" ||
    status === "Not Ready";

  return (
    <span
      className={cn(
        "inline-block px-2 py-0.5 rounded-full text-[10.5px] font-semibold border",
        positive
          ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800"
          : danger
          ? "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800"
          : warning
          ? "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800"
          : "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700"
      )}
    >
      {status}
    </span>
  );
}

function IconButton({
  children,
  label,
  onClick,
}: {
  children: React.ReactNode;
  label: string;
  onClick: () => void;
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          onClick={onClick}
          aria-label={label}
          className="group relative inline-flex h-8 w-8 items-center justify-center rounded-md bg-transparent text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-black dark:hover:text-white transition-all cursor-pointer active:scale-95"
        >
          {children}
        </button>
      </TooltipTrigger>
      <TooltipContent
        side="bottom"
        className="bg-[#18191b] text-white text-xs px-2.5 py-1 rounded shadow-xl border border-white/10 font-medium"
      >
        {label}
      </TooltipContent>
    </Tooltip>
  );
}
