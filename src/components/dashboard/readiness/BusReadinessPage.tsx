import React, { useCallback, useMemo, useState } from "react";
import {
  INITIAL_PILOT_BUSES,
  type PilotBus,
  getStatusColor,
} from "@/data/depotDashboardData";
import { ReportQuickFilterBar } from "@/components/report/ReportQuickFilterBar";
import {
  DEFAULT_FILTERS,
  ReportConfigPanel,
  type ExportFormat,
  type ExportScope,
  type ReportFilterDataSource,
  type ReportFilters,
} from "@/components/report/ReportConfigPanel";
import {
  ColumnConfigModal,
  type ColumnConfigItem,
  type ReportColumnSettings,
} from "@/components/report/ColumnConfigModal";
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
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  CalendarClock,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Lock,
  Pin,
  Search,
  Settings,
  Star,
  Unlock,
  X,
} from "lucide-react";
import { toast } from "sonner";

const SEARCHABLE_COLUMNS: { id: string; label: string }[] = [
  { id: "registration", label: "Vehicle No" },
  { id: "duty", label: "Duty" },
  { id: "route", label: "Route" },
  { id: "status", label: "Status" },
  { id: "charger", label: "Charger" },
  { id: "nextAction", label: "Next Action" },
];

const DEFAULT_READINESS_SUMMARY_COLUMNS: ColumnConfigItem[] = [
  {
    id: "registration",
    label: "Vehicle No",
    showable: true,
    printable: true,
    sortable: true,
    sortPriority: 1,
    sortDir: "asc",
    pinned: true,
    originalIndex: 0,
  },
  {
    id: "duty",
    label: "Duty",
    showable: true,
    printable: true,
    sortable: true,
    sortPriority: null,
    sortDir: "asc",
    pinned: true,
    originalIndex: 1,
  },
  {
    id: "route",
    label: "Route",
    showable: true,
    printable: true,
    sortable: true,
    sortPriority: null,
    sortDir: "asc",
    pinned: false,
    originalIndex: 2,
  },
  {
    id: "plannedKm",
    label: "Planned (km)",
    showable: true,
    printable: true,
    sortable: true,
    sortPriority: null,
    sortDir: "desc",
    numeric: true,
    pinned: false,
    originalIndex: 3,
  },
  {
    id: "soc",
    label: "SOC %",
    showable: true,
    printable: true,
    sortable: true,
    sortPriority: null,
    sortDir: "desc",
    numeric: true,
    pinned: false,
    originalIndex: 4,
  },
  {
    id: "requiredSoc",
    label: "Req SOC %",
    showable: true,
    printable: true,
    sortable: true,
    sortPriority: null,
    sortDir: "desc",
    numeric: true,
    pinned: false,
    originalIndex: 5,
  },
  {
    id: "status",
    label: "Status",
    showable: true,
    printable: true,
    sortable: true,
    sortPriority: null,
    sortDir: "asc",
    pinned: false,
    originalIndex: 6,
  },
  {
    id: "checklist",
    label: "Checklist",
    showable: true,
    printable: true,
    sortable: true,
    sortPriority: null,
    sortDir: "asc",
    pinned: false,
    originalIndex: 7,
  },
  {
    id: "supervisor",
    label: "Supervisor",
    showable: true,
    printable: true,
    sortable: true,
    sortPriority: null,
    sortDir: "asc",
    pinned: false,
    originalIndex: 8,
  },
  {
    id: "operations",
    label: "Operations",
    showable: true,
    printable: true,
    sortable: true,
    sortPriority: null,
    sortDir: "asc",
    pinned: false,
    originalIndex: 9,
  },
  {
    id: "nextDeparture",
    label: "Next Departure",
    showable: true,
    printable: true,
    sortable: true,
    sortPriority: null,
    sortDir: "asc",
    pinned: false,
    originalIndex: 10,
  },
  {
    id: "charger",
    label: "Charger",
    showable: true,
    printable: true,
    sortable: false,
    sortPriority: null,
    sortDir: "asc",
    pinned: false,
    originalIndex: 11,
  },
  {
    id: "lastUpdated",
    label: "Last Sync",
    showable: true,
    printable: true,
    sortable: false,
    sortPriority: null,
    sortDir: "asc",
    pinned: false,
    originalIndex: 12,
  },
];

const DEFAULT_READINESS_DETAIL_COLUMNS: ColumnConfigItem[] = [
  {
    id: "label",
    label: "Inspection Item",
    showable: true,
    printable: true,
    sortable: true,
    sortPriority: 1,
    sortDir: "asc",
    pinned: true,
    originalIndex: 0,
  },
  {
    id: "status",
    label: "Status",
    showable: true,
    printable: true,
    sortable: true,
    sortPriority: null,
    sortDir: "asc",
    pinned: false,
    originalIndex: 1,
  },
  {
    id: "completedBy",
    label: "Checked By",
    showable: true,
    printable: true,
    sortable: false,
    sortPriority: null,
    sortDir: "asc",
    pinned: false,
    originalIndex: 2,
  },
  {
    id: "timestamp",
    label: "Timestamp",
    showable: true,
    printable: true,
    sortable: false,
    sortPriority: null,
    sortDir: "asc",
    pinned: false,
    originalIndex: 3,
  },
  {
    id: "notes",
    label: "OBD / Notes",
    showable: true,
    printable: true,
    sortable: false,
    sortPriority: null,
    sortDir: "asc",
    pinned: false,
    originalIndex: 4,
  },
  {
    id: "mark",
    label: "Mark",
    showable: true,
    printable: false,
    sortable: false,
    sortPriority: null,
    sortDir: "asc",
    pinned: false,
    originalIndex: 5,
  },
];

const DEFAULT_READINESS_COLUMN_SETTINGS: ReportColumnSettings = {
  columns: DEFAULT_READINESS_SUMMARY_COLUMNS,
  detailColumns: DEFAULT_READINESS_DETAIL_COLUMNS,
  frozenColumnsCount: 2,
  detailFrozenColumnsCount: 1,
  detailDownloadMode: "multiple",
  detailScreenSetting: "summary",
  exportDataScope: "summary",
};

const COLUMN_WIDTHS: Record<string, number> = {
  registration: 135,
  duty: 85,
  route: 85,
  plannedKm: 115,
  soc: 85,
  requiredSoc: 100,
  status: 115,
  checklist: 95,
  supervisor: 110,
  operations: 110,
  nextDeparture: 175,
  charger: 165,
  lastUpdated: 120,
};

function getBusBranch(bus: PilotBus): string {
  if (bus.chargerLocation === "Location A") return "Location A (Gate 1)";
  if (bus.chargerLocation === "Location B") return "Location B (Gate 2)";
  return "Depot Holding";
}

function IconButton({
  label,
  children,
  onClick,
}: {
  label: string;
  children: React.ReactNode;
  onClick?: () => void;
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          aria-label={label}
          onClick={onClick}
          className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-800 dark:text-slate-200 hover:text-black dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-all cursor-pointer active:scale-95 group"
        >
          {children}
        </button>
      </TooltipTrigger>
      <TooltipContent side="bottom">{label}</TooltipContent>
    </Tooltip>
  );
}

export function BusReadinessPage() {
  const [buses, setBuses] = useState<PilotBus[]>(INITIAL_PILOT_BUSES);
  const [isFavorite, setIsFavorite] = useState(false);

  // Filters, Config Drawer, Column Setting Modal & Schedule Modal (matching ReportPage)
  const [filters, setFilters] = useState<ReportFilters>(DEFAULT_FILTERS);
  const [configOpen, setConfigOpen] = useState(false);
  const [columnsOpen, setColumnsOpen] = useState(false);
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [columnSettings, setColumnSettings] = useState<ReportColumnSettings>(
    DEFAULT_READINESS_COLUMN_SETTINGS
  );

  // Search, sort & pagination state
  const [query, setQuery] = useState("");
  const [selectedSearchField, setSelectedSearchField] = useState<string>("ALL");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Expandable second-level table rows + Level 1 drilldown table
  const [expandedIds, setExpandedIds] = useState<string[]>(["0409"]);
  const [detailBusId, setDetailBusId] = useState<string | null>(null);

  const patchFilters = (patch: Partial<ReportFilters>) => {
    setFilters((prev) => ({ ...prev, ...patch }));
    setPage(1);
  };

  // Build ReportFilterDataSource from Pilot Buses for ReportQuickFilterBar & ReportConfigPanel
  const filterDataSource: ReportFilterDataSource = useMemo(() => {
    const branchMap: Record<
      string,
      { id: string; name: string; imei: string; driver?: string }[]
    > = {
      "Location A (Gate 1)": [],
      "Location B (Gate 2)": [],
      "Depot Holding": [],
    };

    buses.forEach((bus) => {
      const branch = getBusBranch(bus);
      branchMap[branch].push({
        id: bus.id,
        name: bus.registration,
        imei: `Duty ${bus.duty} · Route ${bus.route}`,
        driver: `${bus.soc}% SOC (${bus.status})`,
      });
    });

    return {
      companies: ["Patna BSRTC EV Depot"],
      companyBranchesMap: {
        "Patna BSRTC EV Depot": [
          "Location A (Gate 1)",
          "Location B (Gate 2)",
          "Depot Holding",
        ],
      },
      branchVehiclesMap: branchMap,
      groups: ["EV Fleet", "City Express", "Feeder Shuttle"],
      types: ["EV Bus", "AC Coach", "City Bus"],
      brands: ["Tata Motors", "Ashok Leyland", "Olectra", "JBM"],
      models: ["Starbus EV 12m", "Starbus EV 9m", "K9 Electric"],
      storageKey: "trakzee_readiness_saved_filters_v1",
      savedPresets: [
        {
          id: "readiness-gate-1",
          name: "Location A (Gate 1) Charging",
          createdAt: "2026-10-22",
          filters: {
            branches: ["Location A (Gate 1)"],
          },
        },
        {
          id: "readiness-long-duty",
          name: "Long Duty Routes (>90 km)",
          createdAt: "2026-10-22",
          filters: {
            distanceCompare: "Greater Than",
            distanceValue: "90",
          },
        },
      ],
    };
  }, [buses]);

  const objectOptions = useMemo(
    () =>
      buses.map((b) => ({
        id: b.id,
        label: b.registration,
        imei: `Duty ${b.duty}`,
        branch: getBusBranch(b),
      })),
    [buses]
  );

  // Visible columns & detail columns driven by ColumnConfigModal
  const visibleSummaryColumns = useMemo(
    () => columnSettings.columns.filter((c) => !c.isGroupHeader && c.showable),
    [columnSettings.columns]
  );

  const visibleDetailColumns = useMemo(
    () =>
      (
        columnSettings.detailColumns || DEFAULT_READINESS_DETAIL_COLUMNS
      ).filter((c) => c.showable),
    [columnSettings.detailColumns]
  );

  const frozenCount = columnSettings.frozenColumnsCount ?? 0;

  const getStickyLeftOffset = useCallback(
    (colIdx: number) => {
      let offset = 44; // '#' + expand column width
      for (let i = 0; i < colIdx; i++) {
        const prev = visibleSummaryColumns[i];
        if (prev) {
          offset += COLUMN_WIDTHS[prev.id] || 110;
        }
      }
      return offset + "px";
    },
    [visibleSummaryColumns]
  );

  // Active sort column(s) from ColumnConfigModal
  const activeSortCols = useMemo(
    () =>
      visibleSummaryColumns
        .filter((c) => c.sortable && c.sortPriority !== null)
        .sort((a, b) => (a.sortPriority || 99) - (b.sortPriority || 99)),
    [visibleSummaryColumns]
  );

  const toggleSort = (colId: string) => {
    setColumnSettings((prev) => {
      const target = prev.columns.find((c) => c.id === colId);
      if (!target || !target.sortable) return prev;
      const nextDir: "asc" | "desc" =
        target.sortPriority === 1 && target.sortDir === "asc" ? "desc" : "asc";
      return {
        ...prev,
        columns: prev.columns.map((c) =>
          c.id === colId
            ? { ...c, sortPriority: 1, sortDir: nextDir }
            : { ...c, sortPriority: null }
        ),
      };
    });
  };

  // Filtered + Sorted buses
  const filteredBuses = useMemo(() => {
    const q = query.trim().toLowerCase();
    const selectedBranches = (filters.branches || []).filter(
      (b) => b !== "All"
    );
    const selectedVehicleIds = (filters.objects || []).filter(
      (id) => id !== "All"
    );
    const distVal = filters.distanceValue
      ? Number(filters.distanceValue)
      : null;

    const list = buses.filter((bus) => {
      if (selectedBranches.length > 0) {
        const busBranch = getBusBranch(bus);
        if (!selectedBranches.includes(busBranch)) return false;
      }

      if (selectedVehicleIds.length > 0) {
        if (!selectedVehicleIds.includes(bus.id)) return false;
      }

      if (distVal !== null && !Number.isNaN(distVal)) {
        if (
          filters.distanceCompare === "Greater Than" &&
          !(bus.plannedKm > distVal)
        ) {
          return false;
        }
        if (
          filters.distanceCompare === "Less Than" &&
          !(bus.plannedKm < distVal)
        ) {
          return false;
        }
        if (
          filters.distanceCompare === "Equal To" &&
          !(bus.plannedKm === distVal)
        ) {
          return false;
        }
      }

      if (q) {
        if (selectedSearchField === "registration") {
          return bus.registration.toLowerCase().includes(q);
        }
        if (selectedSearchField === "duty") {
          return bus.duty.toLowerCase().includes(q);
        }
        if (selectedSearchField === "route") {
          return bus.route.toLowerCase().includes(q);
        }
        if (selectedSearchField === "status") {
          return bus.status.toLowerCase().includes(q);
        }
        if (selectedSearchField === "charger") {
          return (bus.charger || "").toLowerCase().includes(q);
        }
        if (selectedSearchField === "nextAction") {
          return bus.nextAction.toLowerCase().includes(q);
        }
        return (
          bus.registration.toLowerCase().includes(q) ||
          bus.duty.toLowerCase().includes(q) ||
          bus.route.toLowerCase().includes(q) ||
          bus.status.toLowerCase().includes(q) ||
          (bus.charger || "").toLowerCase().includes(q) ||
          bus.nextAction.toLowerCase().includes(q)
        );
      }

      return true;
    });

    if (activeSortCols.length > 0) {
      return [...list].sort((a, b) => {
        for (const col of activeSortCols) {
          let cmp = 0;
          if (col.id === "plannedKm") cmp = a.plannedKm - b.plannedKm;
          else if (col.id === "soc") cmp = a.soc - b.soc;
          else if (col.id === "requiredSoc")
            cmp = a.requiredSoc - b.requiredSoc;
          else if (col.id === "duty") cmp = a.duty.localeCompare(b.duty);
          else if (col.id === "route") cmp = a.route.localeCompare(b.route);
          else if (col.id === "status") cmp = a.status.localeCompare(b.status);
          else if (col.id === "nextDeparture")
            cmp = a.nextDeparture.localeCompare(b.nextDeparture);
          else if (col.id === "checklist") {
            const aDone = a.readiness.checklist.filter(
              (i) => i.status === "done"
            ).length;
            const bDone = b.readiness.checklist.filter(
              (i) => i.status === "done"
            ).length;
            cmp = aDone - bDone;
          } else if (col.id === "supervisor") {
            cmp = a.readiness.supervisorApproval.localeCompare(
              b.readiness.supervisorApproval
            );
          } else if (col.id === "operations") {
            cmp = a.readiness.operationsApproval.localeCompare(
              b.readiness.operationsApproval
            );
          } else {
            cmp = a.registration.localeCompare(b.registration);
          }
          if (cmp !== 0) {
            return col.sortDir === "asc" ? cmp : -cmp;
          }
        }
        return 0;
      });
    }

    return list;
  }, [buses, filters, query, selectedSearchField, activeSortCols]);

  const pageRows = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filteredBuses.slice(start, start + pageSize);
  }, [filteredBuses, page, pageSize]);

  const currentDetailBus = useMemo(() => {
    if (!detailBusId) return null;
    return buses.find((b) => b.id === detailBusId) || null;
  }, [buses, detailBusId]);

  const toggleExpand = (busId: string) => {
    setExpandedIds((prev) =>
      prev.includes(busId)
        ? prev.filter((id) => id !== busId)
        : [...prev, busId]
    );
  };

  const handleResetAll = () => {
    setFilters(DEFAULT_FILTERS);
    setQuery("");
    setSelectedSearchField("ALL");
    setDetailBusId(null);
    setPage(1);
    toast.info("Filters and view reset");
  };

  const handleExport = (
    format: ExportFormat,
    exportScope: ExportScope = "summary",
    excelMode?: "single" | "multiple"
  ) => {
    const printableCols = columnSettings.columns.filter(
      (c) => !c.isGroupHeader && c.printable
    );
    toast.success(
      `Bus Readiness Detail & Checklist exported as ${format} (${
        exportScope === "detail" ? "Summary+details" : "Summary only"
      })`,
      {
        description: `${printableCols.length} printable columns · ${filteredBuses.length} records${
          excelMode === "single" ? " · Single Sheet" : ""
        }`,
      }
    );
  };

  // Readiness mutations
  const handleToggleChecklistItem = (
    busId: string,
    itemId: string,
    newStatus: "done" | "pending" | "issue"
  ) => {
    setBuses((prev) =>
      prev.map((bus) => {
        if (bus.id !== busId) return bus;
        const updatedChecklist = bus.readiness.checklist.map((item) =>
          item.id === itemId
            ? {
                ...item,
                status: newStatus,
                timestamp: newStatus === "done" ? "Just now" : item.timestamp,
                completedBy:
                  newStatus === "done" ? "Duty Supervisor" : item.completedBy,
              }
            : item
        );
        const cleaningItem = updatedChecklist.find((i) => i.id === "cleaning");
        const nextDetail =
          cleaningItem?.status === "done" && bus.status === "Not Ready"
            ? "Cleaning completed; supervisor approval pending"
            : bus.statusDetail;

        return {
          ...bus,
          statusDetail: nextDetail,
          readiness: {
            ...bus.readiness,
            checklist: updatedChecklist,
          },
        };
      })
    );
    toast.info(`Updated checklist item status to ${newStatus}`);
  };

  const handleApprove = (
    busId: string,
    type: "supervisor" | "operations"
  ) => {
    const isSupervisor = type === "supervisor";
    setBuses((prev) =>
      prev.map((bus) => {
        if (bus.id !== busId) return bus;
        const nextSupervisor = isSupervisor
          ? "Approved"
          : bus.readiness.supervisorApproval;
        const nextOperations = !isSupervisor
          ? "Approved"
          : bus.readiness.operationsApproval;

        const bothApproved =
          nextSupervisor === "Approved" && nextOperations === "Approved";

        return {
          ...bus,
          status: bothApproved ? "Ready" : bus.status,
          statusDetail: bothApproved
            ? "Dual approval complete; ready for dispatch"
            : bus.statusDetail,
          nextAction: bothApproved
            ? "Assign driver and generate duty memo"
            : bus.nextAction,
          readiness: {
            ...bus.readiness,
            supervisorApproval: nextSupervisor,
            operationsApproval: nextOperations,
            timeline: [
              ...bus.readiness.timeline,
              {
                time: "Just now",
                event: `${
                  isSupervisor ? "Duty Supervisor" : "Operations Manager"
                } approval granted`,
                type: "success",
              },
            ],
          },
        };
      })
    );
    toast.success(
      `${isSupervisor ? "Supervisor" : "Operations"} approval recorded`
    );
  };

  const handleToggleHold = (bus: PilotBus) => {
    const isHold = bus.status === "Hold";
    setBuses((prev) =>
      prev.map((item) => {
        if (item.id !== bus.id) return item;
        if (isHold) {
          const nextStatus =
            item.soc >= item.requiredSoc ? "Ready" : "Not Ready";
          return {
            ...item,
            status: nextStatus,
            statusDetail: "Released from hold",
            nextAction:
              item.soc >= item.requiredSoc
                ? "Ready for dispatch release"
                : "Complete cleaning and approve",
            readiness: {
              ...item.readiness,
              holdReason: undefined,
              supervisorApproval: "Approved",
              timeline: [
                ...item.readiness.timeline,
                {
                  time: "Just now",
                  event: "Released from Hold by Duty Supervisor",
                  type: "success",
                },
              ],
            },
          };
        }

        return {
          ...item,
          status: "Hold",
          statusDetail: "Hold (supervisor lock)",
          nextAction: "Awaiting maintenance release",
          readiness: {
            ...item.readiness,
            holdReason: "Supervisor operational hold",
            timeline: [
              ...item.readiness.timeline,
              {
                time: "Just now",
                event: "Placed on Hold by Duty Supervisor",
                type: "warning",
              },
            ],
          },
        };
      })
    );
    toast[isHold ? "success" : "warning"](
      isHold
        ? `${bus.registration} released from hold`
        : `${bus.registration} placed on Hold`
    );
  };

  const selectedSearchFieldLabel =
    SEARCHABLE_COLUMNS.find((c) => c.id === selectedSearchField)?.label ?? "All";

  const renderSummaryCell = (
    bus: PilotBus,
    col: ColumnConfigItem,
    colIdx: number
  ) => {
    const isFrozen = colIdx < frozenCount;
    const leftOffset = isFrozen ? getStickyLeftOffset(colIdx) : undefined;
    const w = COLUMN_WIDTHS[col.id] || 110;
    const frozenClass = isFrozen
      ? cn(
          "sticky z-10 bg-white dark:bg-slate-900 group-hover:bg-slate-50/80 dark:group-hover:bg-slate-800/40",
          colIdx === frozenCount - 1 && "shadow-[2px_0_4px_rgba(0,0,0,0.06)]"
        )
      : "";
    const style: React.CSSProperties = {
      width: `${w}px`,
      minWidth: `${w}px`,
      maxWidth: `${w}px`,
      left: leftOffset,
    };

    const doneCount = bus.readiness.checklist.filter(
      (i) => i.status === "done"
    ).length;
    const totalItems = bus.readiness.checklist.length;
    const isSocSufficient = bus.soc >= bus.requiredSoc;

    switch (col.id) {
      case "registration":
        return (
          <td
            key={col.id}
            style={style}
            className={cn("px-2.5 py-1.5 whitespace-nowrap", frozenClass)}
          >
            <button
              type="button"
              onClick={() => setDetailBusId(bus.id)}
              className="font-mono font-bold text-[#0089FF] hover:underline cursor-pointer"
            >
              {bus.registration}
            </button>
          </td>
        );
      case "duty":
        return (
          <td
            key={col.id}
            style={style}
            className={cn(
              "px-2.5 py-1.5 font-medium text-foreground whitespace-nowrap",
              frozenClass
            )}
          >
            {bus.duty}
          </td>
        );
      case "route":
        return (
          <td
            key={col.id}
            style={style}
            className={cn(
              "px-2.5 py-1.5 text-muted-foreground whitespace-nowrap",
              frozenClass
            )}
          >
            {bus.route}
          </td>
        );
      case "plannedKm":
        return (
          <td
            key={col.id}
            style={style}
            className={cn(
              "px-2.5 py-1.5 text-right tabular-nums whitespace-nowrap",
              frozenClass
            )}
          >
            {bus.plannedKm}
          </td>
        );
      case "soc":
        return (
          <td
            key={col.id}
            style={style}
            className={cn(
              "px-2.5 py-1.5 text-right tabular-nums font-semibold whitespace-nowrap",
              isSocSufficient
                ? "text-emerald-600 dark:text-emerald-400"
                : "text-rose-600 dark:text-rose-400",
              frozenClass
            )}
          >
            {bus.soc}%
          </td>
        );
      case "requiredSoc":
        return (
          <td
            key={col.id}
            style={style}
            className={cn(
              "px-2.5 py-1.5 text-right tabular-nums text-muted-foreground whitespace-nowrap",
              frozenClass
            )}
          >
            {bus.requiredSoc}%
          </td>
        );
      case "status":
        return (
          <td
            key={col.id}
            style={style}
            className={cn("px-2.5 py-1.5 whitespace-nowrap", frozenClass)}
          >
            <span
              className={cn(
                "inline-flex items-center px-2 py-0.5 rounded border text-[11px] font-medium",
                getStatusColor(bus.status).badge
              )}
            >
              {bus.status}
            </span>
          </td>
        );
      case "checklist":
        return (
          <td
            key={col.id}
            style={style}
            className={cn(
              "px-2.5 py-1.5 text-center tabular-nums font-medium whitespace-nowrap",
              frozenClass
            )}
          >
            {doneCount}/{totalItems}
          </td>
        );
      case "supervisor":
        return (
          <td
            key={col.id}
            style={style}
            className={cn("px-2.5 py-1.5 whitespace-nowrap", frozenClass)}
          >
            <ApprovalText status={bus.readiness.supervisorApproval} />
          </td>
        );
      case "operations":
        return (
          <td
            key={col.id}
            style={style}
            className={cn("px-2.5 py-1.5 whitespace-nowrap", frozenClass)}
          >
            <ApprovalText status={bus.readiness.operationsApproval} />
          </td>
        );
      case "nextDeparture":
        return (
          <td
            key={col.id}
            style={style}
            className={cn("px-2.5 py-1.5 whitespace-nowrap", frozenClass)}
          >
            <span className="font-medium text-foreground">
              {bus.nextDeparture}
            </span>{" "}
            <span className="text-[11px] text-muted-foreground">
              ({bus.countdown})
            </span>
          </td>
        );
      case "charger":
        return (
          <td
            key={col.id}
            style={style}
            className={cn(
              "px-2.5 py-1.5 text-muted-foreground whitespace-nowrap truncate",
              frozenClass
            )}
          >
            {bus.charger || "—"}
          </td>
        );
      case "lastUpdated":
        return (
          <td
            key={col.id}
            style={style}
            className={cn(
              "px-2.5 py-1.5 text-muted-foreground font-mono text-[11px] whitespace-nowrap",
              frozenClass
            )}
          >
            {bus.lastUpdated}
          </td>
        );
      default:
        return (
          <td
            key={col.id}
            style={style}
            className={cn("px-2.5 py-1.5 text-muted-foreground", frozenClass)}
          >
            —
          </td>
        );
    }
  };

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden bg-[#F0F0F0] dark:bg-slate-950 p-[10px] font-sans">
      <div className="relative flex h-full min-h-0 flex-1 flex-col overflow-hidden bg-white dark:bg-slate-900 rounded-xl border border-[#DFE3EB]/80 dark:border-slate-800 shadow-2xs">
        {/* 1. Single View Report Title Row (matching ReportPage Single View) */}
        <div className="flex items-center justify-between px-5 pt-5 pb-2.5 select-none shrink-0 bg-white dark:bg-slate-900">
          <div className="flex items-center gap-2 min-w-0">
            {currentDetailBus ? (
              <button
                type="button"
                onClick={() => setDetailBusId(null)}
                className="p-1 -ml-1 rounded text-slate-700 dark:text-slate-200 hover:text-[#0089FF] hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
                title="Go Back"
              >
                <ChevronLeft className="h-5 w-5 stroke-[2.5]" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setIsFavorite((prev) => !prev)}
                className="p-1 -ml-1 rounded text-slate-400 hover:text-amber-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
                title={
                  isFavorite ? "Remove from Favorites" : "Add to Favorites"
                }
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
            )}
            <h1 className="text-[24px] font-medium text-slate-900 dark:text-white tracking-tight truncate">
              {currentDetailBus
                ? `${currentDetailBus.registration} — Readiness Detail`
                : "Bus Readiness Detail & Checklist"}
            </h1>
          </div>
        </div>

        {/* 2. Standard Single Screen Report Toolbar Row (matching Image 3) */}
        <div className="relative z-20 flex min-h-[48px] items-center justify-between gap-4 bg-white dark:bg-slate-900 px-5 pt-1 pb-3.5 shrink-0 select-none">
          {/* Left: ReportQuickFilterBar (identical format & behavior) */}
          <div className="flex items-center min-w-0 flex-1 overflow-x-auto scrollbar-none gap-2.5">
            <ReportQuickFilterBar
              filters={filters}
              onChange={(patch) => {
                patchFilters(patch);
                toast.success("Filters updated");
              }}
              onOpenFilterDrawer={() => setConfigOpen((prev) => !prev)}
              dataSource={filterDataSource}
            />
          </div>

          {/* Right: Column Search + Schedule Report + Column Setting (exact match to Image 3) */}
          <div className="flex items-center gap-2.5 shrink-0 ml-auto">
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
                  {SEARCHABLE_COLUMNS.map((c) => {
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
                className="h-full w-36 sm:w-48 bg-transparent px-2 text-xs text-foreground placeholder:text-muted-foreground/60 focus:outline-none font-medium"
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

            <div className="flex items-center gap-0.5 shrink-0">
              <IconButton
                label="Schedule report"
                onClick={() => setScheduleOpen(true)}
              >
                <CalendarClock className="h-[18px] w-[18px] text-slate-800 dark:text-slate-200 group-hover:text-black dark:group-hover:text-white stroke-[2.2] transition-colors" />
              </IconButton>
              <IconButton
                label="Column Settings"
                onClick={() => setColumnsOpen(true)}
              >
                <Settings className="h-[18px] w-[18px] text-slate-800 dark:text-slate-200 group-hover:text-black dark:group-hover:text-white stroke-[2.2] transition-colors" />
              </IconButton>
            </div>
          </div>
        </div>

        {/* Horizontal divider with 20px space from left and right */}
        <div className="mx-5 border-b border-[#DFE3EB] dark:border-slate-800 shrink-0" />

        {/* 3. Main Report Table Area */}
        <div className="relative min-h-0 flex-1 overflow-auto overscroll-contain scroll-smooth pt-1 mx-5 bg-white dark:bg-slate-900">
          {!currentDetailBus ? (
            <table className="w-full min-w-[1000px] text-xs border-collapse">
              <thead className="sticky top-0 z-20 shadow-xs">
                <tr className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 font-bold tracking-wider text-[11px] uppercase border-b border-[#DFE3EB] dark:border-slate-700 select-none">
                  <th
                    scope="col"
                    className="sticky left-0 z-30 w-11 min-w-[44px] max-w-[44px] bg-white dark:bg-slate-900 px-2.5 py-2 text-center text-slate-500 font-bold border-b border-[#DFE3EB] dark:border-slate-700"
                  >
                    #
                  </th>
                  {visibleSummaryColumns.map((col, colIdx) => {
                    const isFrozen = colIdx < frozenCount;
                    const leftOffset = isFrozen
                      ? getStickyLeftOffset(colIdx)
                      : undefined;
                    const w = COLUMN_WIDTHS[col.id] || 110;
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
                          {col.sortable && isSorted && (
                            col.sortDir === "asc" ? (
                              <ArrowUp className="h-3 w-3 text-[#0089FF] shrink-0" />
                            ) : (
                              <ArrowDown className="h-3 w-3 text-[#0089FF] shrink-0" />
                            )
                          )}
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
                      colSpan={visibleSummaryColumns.length + 1}
                      className="px-4 py-14 text-center text-xs text-muted-foreground"
                    >
                      No vehicles match your filter criteria.
                    </td>
                  </tr>
                ) : (
                  pageRows.map((bus, idx) => {
                    const isExpanded = expandedIds.includes(bus.id);
                    return (
                      <React.Fragment key={bus.id}>
                        <tr
                          onDoubleClick={() => setDetailBusId(bus.id)}
                          title="Double-click to open readiness detail table"
                          className={cn(
                            "group cursor-pointer border-b border-border/40 transition-colors duration-150 text-xs",
                            isExpanded
                              ? "bg-blue-50/50 dark:bg-blue-950/30 font-medium"
                              : "hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                          )}
                        >
                          <td className="sticky left-0 z-10 w-11 min-w-[44px] max-w-[44px] bg-white dark:bg-slate-900 group-hover:bg-slate-50/80 dark:group-hover:bg-slate-800/40 px-2.5 py-2 text-center">
                            <div className="inline-flex items-center gap-0.5">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toggleExpand(bus.id);
                                }}
                                aria-expanded={isExpanded}
                                aria-label={
                                  (isExpanded ? "Collapse" : "Expand") +
                                  " checklist for " +
                                  bus.registration
                                }
                                className="table-expand-btn inline-flex items-center justify-center p-0.5 bg-transparent border-0 text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 transition-colors cursor-pointer"
                              >
                                <ChevronRight
                                  className={cn(
                                    "h-4 w-4 stroke-[2.2] transition-transform duration-200",
                                    isExpanded && "rotate-90 text-[#0089FF]"
                                  )}
                                />
                              </button>
                              <span className="text-[11px] text-slate-500 tabular-nums">
                                {(page - 1) * pageSize + idx + 1}
                              </span>
                            </div>
                          </td>
                          {visibleSummaryColumns.map((col, colIdx) =>
                            renderSummaryCell(bus, col, colIdx)
                          )}
                        </tr>

                        {/* Second-Level Nested Sub-Table (driven by Detail Report columns) */}
                        {isExpanded && (
                          <tr className="border-b border-border bg-surface-muted">
                            <td
                              colSpan={visibleSummaryColumns.length + 1}
                              className="px-6 py-2"
                            >
                              <table className="w-full text-[11px]">
                                <thead>
                                  <tr className="text-left text-muted-foreground">
                                    {visibleDetailColumns.map((dCol) => (
                                      <th
                                        key={dCol.id}
                                        className={cn(
                                          "py-1 font-medium",
                                          dCol.id === "mark" && "text-center"
                                        )}
                                      >
                                        {dCol.label}
                                      </th>
                                    ))}
                                  </tr>
                                </thead>
                                <tbody>
                                  {bus.readiness.checklist.map((item) => {
                                    const isDone = item.status === "done";
                                    const isIssue = item.status === "issue";
                                    return (
                                      <tr
                                        key={bus.id + "-" + item.id}
                                        className="border-t border-border/60"
                                      >
                                        {visibleDetailColumns.map((dCol) => {
                                          if (dCol.id === "label") {
                                            return (
                                              <td
                                                key={dCol.id}
                                                className="py-1 font-medium text-foreground"
                                              >
                                                {item.label}
                                              </td>
                                            );
                                          }
                                          if (dCol.id === "status") {
                                            return (
                                              <td
                                                key={dCol.id}
                                                className="py-1"
                                              >
                                                <span
                                                  className={cn(
                                                    "font-medium capitalize",
                                                    isDone
                                                      ? "text-emerald-600 dark:text-emerald-400"
                                                      : isIssue
                                                      ? "text-rose-600 dark:text-rose-400"
                                                      : "text-amber-600 dark:text-amber-400"
                                                  )}
                                                >
                                                  {item.status}
                                                </span>
                                              </td>
                                            );
                                          }
                                          if (dCol.id === "completedBy") {
                                            return (
                                              <td
                                                key={dCol.id}
                                                className="py-1 text-muted-foreground"
                                              >
                                                {item.completedBy || "—"}
                                              </td>
                                            );
                                          }
                                          if (dCol.id === "timestamp") {
                                            return (
                                              <td
                                                key={dCol.id}
                                                className="py-1 text-muted-foreground tabular-nums"
                                              >
                                                {item.timestamp || "—"}
                                              </td>
                                            );
                                          }
                                          if (dCol.id === "notes") {
                                            return (
                                              <td
                                                key={dCol.id}
                                                className="py-1 text-muted-foreground"
                                              >
                                                {item.id === "diag"
                                                  ? bus.readiness
                                                      .diagnosticAlerts ===
                                                    "None"
                                                    ? "No active DTCs"
                                                    : bus.readiness
                                                        .diagnosticAlerts
                                                  : bus.statusDetail || "—"}
                                              </td>
                                            );
                                          }
                                          if (dCol.id === "mark") {
                                            return (
                                              <td
                                                key={dCol.id}
                                                className="py-1 text-center"
                                              >
                                                <div className="inline-flex items-center gap-1">
                                                  <button
                                                    type="button"
                                                    onClick={() =>
                                                      handleToggleChecklistItem(
                                                        bus.id,
                                                        item.id,
                                                        isDone
                                                          ? "pending"
                                                          : "done"
                                                      )
                                                    }
                                                    title={
                                                      isDone
                                                        ? "Marked complete (click to revert)"
                                                        : "Mark as complete"
                                                    }
                                                    aria-label={`Mark ${item.label}`}
                                                    className={cn(
                                                      "inline-flex h-5 w-5 items-center justify-center rounded border transition-colors duration-150 cursor-pointer",
                                                      isDone
                                                        ? "border-emerald-600 bg-emerald-600 text-white hover:bg-emerald-700"
                                                        : "border-input bg-background text-muted-foreground hover:bg-brand hover:text-brand-foreground"
                                                    )}
                                                  >
                                                    <Check className="h-3 w-3 stroke-[2.5]" />
                                                  </button>
                                                  <button
                                                    type="button"
                                                    onClick={() =>
                                                      handleToggleChecklistItem(
                                                        bus.id,
                                                        item.id,
                                                        isIssue
                                                          ? "pending"
                                                          : "issue"
                                                      )
                                                    }
                                                    title={
                                                      isIssue
                                                        ? "Clear issue flag"
                                                        : "Flag issue"
                                                    }
                                                    aria-label={`Flag issue on ${item.label}`}
                                                    className={cn(
                                                      "inline-flex h-5 w-5 items-center justify-center rounded border transition-colors duration-150 cursor-pointer",
                                                      isIssue
                                                        ? "border-rose-600 bg-rose-600 text-white"
                                                        : "border-input bg-background text-muted-foreground hover:text-rose-600 hover:border-rose-300"
                                                    )}
                                                  >
                                                    <AlertTriangle className="h-3 w-3" />
                                                  </button>
                                                </div>
                                              </td>
                                            );
                                          }
                                          return null;
                                        })}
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
          ) : (
            /* Level 1 Drilldown: Pure Report Table Format for Selected Vehicle */
            <div className="space-y-4 py-2">
              <table className="w-full min-w-[900px] text-xs border-collapse">
                <thead className="sticky top-0 z-10 shadow-xs">
                  <tr className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 font-bold tracking-wider text-[11px] uppercase border-b border-[#DFE3EB] dark:border-slate-700">
                    <th className="px-2.5 py-2 text-left">Vehicle No</th>
                    <th className="px-2.5 py-2 text-left">Duty & Route</th>
                    <th className="px-2.5 py-2 text-right">Planned (km)</th>
                    <th className="px-2.5 py-2 text-right">SOC % / Req</th>
                    <th className="px-2.5 py-2 text-left">Status</th>
                    <th className="px-2.5 py-2 text-left">OBD Diagnostics</th>
                    <th className="px-2.5 py-2 text-center">Supervisor</th>
                    <th className="px-2.5 py-2 text-center">Operations</th>
                    <th className="px-2.5 py-2 text-center">Hold / Release</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-border/60 text-xs">
                    <td className="px-2.5 py-2 font-mono font-bold text-foreground">
                      {currentDetailBus.registration}
                    </td>
                    <td className="px-2.5 py-2">
                      Duty {currentDetailBus.duty} · Route{" "}
                      {currentDetailBus.route}
                    </td>
                    <td className="px-2.5 py-2 text-right tabular-nums">
                      {currentDetailBus.plannedKm}
                    </td>
                    <td className="px-2.5 py-2 text-right tabular-nums font-semibold">
                      {currentDetailBus.soc}% / {currentDetailBus.requiredSoc}%
                    </td>
                    <td className="px-2.5 py-2">
                      <span
                        className={cn(
                          "inline-flex items-center px-2 py-0.5 rounded border text-[11px] font-medium",
                          getStatusColor(currentDetailBus.status).badge
                        )}
                      >
                        {currentDetailBus.status}
                      </span>
                    </td>
                    <td className="px-2.5 py-2 text-muted-foreground">
                      {currentDetailBus.readiness.diagnosticAlerts === "None"
                        ? "No active DTCs"
                        : currentDetailBus.readiness.diagnosticAlerts}
                    </td>
                    <td className="px-2.5 py-2 text-center">
                      <div className="inline-flex items-center gap-1.5">
                        <ApprovalText
                          status={currentDetailBus.readiness.supervisorApproval}
                        />
                        {currentDetailBus.readiness.supervisorApproval !==
                          "Approved" && (
                          <button
                            type="button"
                            onClick={() =>
                              handleApprove(currentDetailBus.id, "supervisor")
                            }
                            title="Approve Supervisor Sign-off"
                            className="inline-flex h-5 w-5 items-center justify-center rounded border border-input bg-background text-muted-foreground hover:bg-emerald-600 hover:text-white hover:border-emerald-600 transition-colors cursor-pointer"
                          >
                            <Check className="h-3 w-3" />
                          </button>
                        )}
                      </div>
                    </td>
                    <td className="px-2.5 py-2 text-center">
                      <div className="inline-flex items-center gap-1.5">
                        <ApprovalText
                          status={currentDetailBus.readiness.operationsApproval}
                        />
                        {currentDetailBus.readiness.operationsApproval !==
                          "Approved" && (
                          <button
                            type="button"
                            onClick={() =>
                              handleApprove(currentDetailBus.id, "operations")
                            }
                            title="Approve Operations Sign-off"
                            className="inline-flex h-5 w-5 items-center justify-center rounded border border-input bg-background text-muted-foreground hover:bg-emerald-600 hover:text-white hover:border-emerald-600 transition-colors cursor-pointer"
                          >
                            <Check className="h-3 w-3" />
                          </button>
                        )}
                      </div>
                    </td>
                    <td className="px-2.5 py-2 text-center">
                      <button
                        type="button"
                        onClick={() => handleToggleHold(currentDetailBus)}
                        title={
                          currentDetailBus.status === "Hold"
                            ? "Release bus from Hold"
                            : "Place bus on Hold"
                        }
                        className={cn(
                          "inline-flex h-6 w-6 items-center justify-center rounded border transition-colors cursor-pointer",
                          currentDetailBus.status === "Hold"
                            ? "border-emerald-600 bg-emerald-600 text-white"
                            : "border-input bg-background text-muted-foreground hover:text-rose-600 hover:border-rose-300"
                        )}
                      >
                        {currentDetailBus.status === "Hold" ? (
                          <Unlock className="h-3 w-3" />
                        ) : (
                          <Lock className="h-3 w-3" />
                        )}
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>

              <table className="w-full min-w-[900px] text-xs border-collapse">
                <thead className="sticky top-0 z-10 shadow-xs">
                  <tr className="bg-white text-slate-900 dark:bg-slate-800 dark:text-slate-100 font-bold tracking-wider text-[11px] uppercase border-b border-[#DFE3EB] dark:border-slate-700">
                    <th className="w-10 px-2.5 py-2 text-center">#</th>
                    <th className="px-2.5 py-2 text-left">
                      Inspection Checklist Item
                    </th>
                    <th className="px-2.5 py-2 text-left">Status</th>
                    <th className="px-2.5 py-2 text-left">Completed By</th>
                    <th className="px-2.5 py-2 text-left">Timestamp</th>
                    <th className="px-2.5 py-2 text-center">Mark</th>
                  </tr>
                </thead>
                <tbody>
                  {currentDetailBus.readiness.checklist.map((item, idx) => {
                    const isDone = item.status === "done";
                    const isIssue = item.status === "issue";
                    return (
                      <tr
                        key={item.id}
                        className="border-b border-border transition-colors duration-150 hover:bg-muted/50"
                      >
                        <td className="px-2.5 py-1.5 text-center tabular-nums text-muted-foreground">
                          {idx + 1}
                        </td>
                        <td className="px-2.5 py-1.5 font-medium text-foreground">
                          {item.label}
                        </td>
                        <td className="px-2.5 py-1.5">
                          <span
                            className={cn(
                              "font-medium capitalize",
                              isDone
                                ? "text-emerald-600 dark:text-emerald-400"
                                : isIssue
                                ? "text-rose-600 dark:text-rose-400"
                                : "text-amber-600 dark:text-amber-400"
                            )}
                          >
                            {item.status}
                          </span>
                        </td>
                        <td className="px-2.5 py-1.5 text-muted-foreground">
                          {item.completedBy || "—"}
                        </td>
                        <td className="px-2.5 py-1.5 text-muted-foreground tabular-nums">
                          {item.timestamp || "—"}
                        </td>
                        <td className="px-2.5 py-1.5 text-center">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() =>
                                handleToggleChecklistItem(
                                  currentDetailBus.id,
                                  item.id,
                                  isDone ? "pending" : "done"
                                )
                              }
                              title={
                                isDone
                                  ? "Marked complete (click to revert)"
                                  : "Mark as complete"
                              }
                              className={cn(
                                "inline-flex h-5 w-5 items-center justify-center rounded border transition-colors cursor-pointer",
                                isDone
                                  ? "border-emerald-600 bg-emerald-600 text-white"
                                  : "border-input bg-background text-muted-foreground hover:bg-brand hover:text-brand-foreground"
                              )}
                            >
                              <Check className="h-3 w-3 stroke-[2.5]" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleToggleChecklistItem(
                                  currentDetailBus.id,
                                  item.id,
                                  isIssue ? "pending" : "issue"
                                )
                              }
                              title={
                                isIssue ? "Clear issue flag" : "Flag issue"
                              }
                              className={cn(
                                "inline-flex h-5 w-5 items-center justify-center rounded border transition-colors cursor-pointer",
                                isIssue
                                  ? "border-rose-600 bg-rose-600 text-white"
                                  : "border-input bg-background text-muted-foreground hover:text-rose-600 hover:border-rose-300"
                              )}
                            >
                              <AlertTriangle className="h-3 w-3" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              <table className="w-full min-w-[900px] text-xs border-collapse">
                <thead className="sticky top-0 z-10 shadow-xs">
                  <tr className="bg-white text-slate-900 dark:bg-slate-800 dark:text-slate-100 font-bold tracking-wider text-[11px] uppercase border-b border-[#DFE3EB] dark:border-slate-700">
                    <th className="w-10 px-2.5 py-2 text-center">#</th>
                    <th className="px-2.5 py-2 text-left">Timestamp</th>
                    <th className="px-2.5 py-2 text-left">Timeline Event</th>
                    <th className="px-2.5 py-2 text-left">Source</th>
                  </tr>
                </thead>
                <tbody>
                  {currentDetailBus.readiness.timeline.map((tl, idx) => (
                    <tr
                      key={idx}
                      className="border-b border-border transition-colors duration-150 hover:bg-muted/50"
                    >
                      <td className="px-2.5 py-1.5 text-center tabular-nums text-muted-foreground">
                        {idx + 1}
                      </td>
                      <td className="px-2.5 py-1.5 tabular-nums text-muted-foreground">
                        {tl.time}
                      </td>
                      <td className="px-2.5 py-1.5 font-medium text-foreground">
                        {tl.event}
                      </td>
                      <td className="px-2.5 py-1.5 text-muted-foreground">
                        {currentDetailBus.source}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Bottom Divider & Standard Pagination Bar with Reset + Download Options (Image 3) */}
        <div className="mx-5 border-b border-[#DFE3EB] dark:border-slate-800 shrink-0" />
        <TablePaginationBar
          page={page}
          pageSize={pageSize}
          totalRows={filteredBuses.length}
          pageSizeOptions={[10, 20, 50]}
          itemLabel="records"
          disabled={Boolean(currentDetailBus)}
          onPageChange={setPage}
          onPageSizeChange={(size) => {
            setPageSize(size);
            setPage(1);
          }}
          onReset={handleResetAll}
          onExport={(f, s, m) => handleExport(f, s, m)}
        />
      </div>

      {/* Exact Report Filter Options Side Panel (Image 1) */}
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
          setDetailBusId(null);
          toast.success("Filters applied — report loaded");
        }}
        onExport={(format, exportScope) =>
          handleExport(format, exportScope, "single")
        }
      />

      {/* Exact Column Setting Modal (Image 2) */}
      <ColumnConfigModal
        open={columnsOpen}
        onClose={() => setColumnsOpen(false)}
        settings={columnSettings}
        onSave={setColumnSettings}
        defaultColumns={DEFAULT_READINESS_SUMMARY_COLUMNS}
        defaultDetailColumns={DEFAULT_READINESS_DETAIL_COLUMNS}
      />

      {/* Schedule Report Modal */}
      <ScheduleModal
        open={scheduleOpen}
        onClose={() => setScheduleOpen(false)}
        currentFilters={filters}
        reportTitle="Bus Readiness Detail & Checklist"
      />
    </div>
  );
}

function ApprovalText({
  status,
}: {
  status: "Approved" | "Pending" | "Rejected";
}) {
  return (
    <span
      className={cn(
        "text-xs font-medium",
        status === "Approved"
          ? "text-emerald-600 dark:text-emerald-400"
          : status === "Rejected"
          ? "text-rose-600 dark:text-rose-400"
          : "text-amber-600 dark:text-amber-400"
      )}
    >
      {status}
    </span>
  );
}
