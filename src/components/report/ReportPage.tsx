import {
  Star,
  Plus,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  BarChart3,
  CalendarClock,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CornerDownLeft,
  Download,
  HelpCircle,
  Loader2,
  MoreVertical,
  Pin,
  Play,
  RefreshCw,
  Search,
  Settings,
  SlidersHorizontal,
  Sparkles,
  X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { useLocation, useNavigate, useSearch } from "@tanstack/react-router";
import { FavoriteToggle } from "@/components/chrome/FavoritesMenu";
import { Skeleton } from "@/components/ui/skeleton";
import { DriverJobSummaryReport } from "@/components/report/DriverJobSummaryReport";
import { ReportQuickFilterBar } from "@/components/report/ReportQuickFilterBar";
import {
  ReportTabStrip,
  DEFAULT_REPORT_TABS,
  type ReportTab,
} from "@/components/report/ReportTabStrip";
import {
  DEFAULT_FILTERS,
  ReportConfigPanel,
  type ExportFormat,
  type ExportScope,
  type ReportFilters,
} from "@/components/report/ReportConfigPanel";
import { ReportModals, type ModalKind } from "@/components/report/ReportModals";
import {
  ColumnConfigModal,
  DEFAULT_COLUMN_SETTINGS,
  type ColumnConfigItem,
  type ReportColumnSettings,
} from "@/components/report/ColumnConfigModal";
import {
  ChartConfigModal,
  DEFAULT_CHART_CONFIG,
  type ChartConfig,
} from "@/components/report/ChartConfigModal";
import { ProgressComparisonOverlay } from "@/components/report/ProgressComparisonOverlay";
import { ScheduleModal } from "@/components/report/ScheduleModal";
import { ExportPopover } from "@/components/report/ExportPopover";
import { TablePaginationBar } from "@/components/common/TablePaginationBar";
import { MediaGalleryReport } from "@/components/report/MediaGalleryReport";
import { ChargingStatusReport } from "@/components/report/bms/ChargingStatusReport";
import { KmReconciliationReport } from "@/components/report/reconciliation/KmReconciliationReport";
import { TemperatureSummaryReport } from "@/components/report/TemperatureSummaryReport";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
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
import { fleetObjects, travelRows, type TravelRow } from "@/data/fleet";
import {
  findReport,
  getBranchesForCompanies,
  getVehiclesForBranches,
} from "@/data/reports";
import { dailyRowsFor, detailRowsFor, type DailyRow } from "@/data/travelDrill";
import { downloadReport } from "@/lib/export";
import { cn } from "@/lib/utils";
import { useLayoutMode } from "@/lib/useLayoutMode";

const SEARCHABLE_COLUMNS: { id: string; label: string }[] = [
  { id: "vehicleNo", label: "Vehicle No" },
  { id: "driver", label: "Driver" },
  { id: "company", label: "Company" },
  { id: "startLocation", label: "Start Location" },
  { id: "endLocation", label: "End Location" },
  { id: "distance", label: "Distance" },
  { id: "avgSpeed", label: "Avg Speed" },
  { id: "maxSpeed", label: "Max Speed" },
  { id: "tollCost", label: "Toll Cost" },
  { id: "alerts", label: "Alerts" },
];

const PAGE_SIZES = [10, 20, 50];

const DEFAULT_COLUMN_WIDTHS: Record<string, number> = {
  vehicleNo: 145,
  employeeNo: 130,
  imei: 135,
  startLocation: 170,
  startOdometer: 135,
  firstIgnitionOn: 140,
  distance: 110,
  idleVsInactive: 160,
  running: 145,
  idle: 135,
  stop: 135,
  inactive: 145,
  duration: 135,
  workDuration: 130,
  workingDays: 115,
  maxStoppage: 125,
  noOfIdle: 105,
  endOdometer: 135,
  lastIgnitionOff: 140,
  overSpeedTimes: 140,
  costDistance: 115,
  costDuration: 115,
  driver: 140,
  company: 140,
  endLocation: 170,
  avgSpeed: 100,
  maxSpeed: 100,
  tollCost: 105,
  alerts: 90,
};

const objectOptions = fleetObjects.map((o) => ({
  id: o.id,
  label: o.name,
  imei: o.imei,
  branch: o.branch,
}));

const LEVEL_TITLE = [
  "Travel Summary",
  "Travel Daily Summary",
  "Travel Detail",
] as const;

// Helper to convert "HH:MM:SS" to seconds
function parseDurationToSeconds(timeStr: string): number {
  if (!timeStr) return 0;
  const parts = timeStr.split(":").map(Number);
  if (parts.length === 3) {
    return (parts[0] || 0) * 3600 + (parts[1] || 0) * 60 + (parts[2] || 0);
  }
  if (parts.length === 2) {
    return (parts[0] || 0) * 60 + (parts[1] || 0);
  }
  return Number(timeStr) || 0;
}

// Helper to extract numeric value for chart metric
function getMetricValue(row: TravelRow, metricName: string): number {
  switch (metricName) {
    case "Running":
      return parseDurationToSeconds(row.running);
    case "Idle":
      return parseDurationToSeconds(row.idle);
    case "Stop":
      return parseDurationToSeconds(row.stop);
    case "Inactive":
      return parseDurationToSeconds("00:00:00");
    case "Duration":
      return parseDurationToSeconds("24:00:00");
    case "Work Duration":
      return parseDurationToSeconds("08:00:00");
    case "Distance":
      return row.distance;
    case "Max Speed":
      return row.maxSpeed;
    default:
      return parseDurationToSeconds(row.running);
  }
}

// Helper to format metric display string
function formatMetricDisplay(row: TravelRow, metricName: string): string {
  switch (metricName) {
    case "Running":
      return row.running;
    case "Idle":
      return row.idle;
    case "Stop":
      return row.stop;
    case "Inactive":
      return "00:00:00";
    case "Duration":
      return "24:00:00";
    case "Work Duration":
      return "08:00:00";
    case "Distance":
      return row.distance.toFixed(2) + " km";
    case "Max Speed":
      return row.maxSpeed + " km/h";
    default:
      return "-";
  }
}

export function ReportPage() {
  const navigate = useNavigate();
  const { isSingle } = useLayoutMode();
  const search = useSearch({ strict: false }) as { type?: string };
  const searchType = search?.type || "today-activity";

  // Multi-Report Tabs State
  const [tabs, setTabs] = useState<ReportTab[]>(() => {
    if (typeof window !== "undefined") {
      try {
        const saved = localStorage.getItem("trakzee_report_tabs_v5");
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length > 0) {
            if (!parsed.some((t: any) => t.reportId === "media-gallery")) {
              parsed.splice(1, 0, {
                id: "tab-media-gallery",
                reportId: "media-gallery",
                title: "Media Gallery",
                isFavorite: false,
              });
            }
            return parsed;
          }
        }
      } catch {}
    }
    return DEFAULT_REPORT_TABS;
  });

  const [activeTabId, setActiveTabId] = useState<string>(() => {
    const existing = tabs.find((t) => t.reportId === searchType);
    return existing ? existing.id : (tabs[0]?.id || "tab-today-activity");
  });

  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem("trakzee_report_tabs_v5", JSON.stringify(tabs));
      } catch {}
    }
  }, [tabs]);

  // Synchronize tabs when search URL type changes
  useEffect(() => {
    if (!searchType) return;
    const existing = tabs.find((t) => t.reportId === searchType);
    if (existing) {
      setActiveTabId(existing.id);
    } else {
      const rep = findReport(searchType);
      const newTab: ReportTab = {
        id: `tab-${searchType}`,
        reportId: searchType,
        title: rep?.name || searchType,
        isFavorite: false,
      };
      setTabs((prev) => {
        if (prev.some((t) => t.reportId === searchType || t.id === newTab.id)) {
          return prev;
        }
        return [...prev, newTab];
      });
      setActiveTabId(newTab.id);
    }
  }, [searchType]);

  const activeTab = useMemo(
    () =>
      tabs.find((t) => t.id === activeTabId) ||
      tabs.find((t) => t.reportId === searchType) ||
      tabs[0] ||
      DEFAULT_REPORT_TABS[0],
    [tabs, activeTabId, searchType],
  );

  const currentReportId = isSingle ? searchType : (activeTab?.reportId || searchType);

  const handleAddTab = (reportItem: { id: string; name: string }) => {
    const existing = tabs.find((t) => t.reportId === reportItem.id);
    if (existing) {
      setActiveTabId(existing.id);
      navigate({
        to: "/report",
        search: { type: existing.reportId } as Record<string, unknown>,
      });
      return;
    }
    const newTab: ReportTab = {
      id: `tab-${reportItem.id}-${Date.now()}`,
      reportId: reportItem.id,
      title: reportItem.name,
      isFavorite: false,
    };
    setTabs((prev) => [...prev, newTab]);
    setActiveTabId(newTab.id);
    navigate({
      to: "/report",
      search: { type: newTab.reportId } as Record<string, unknown>,
    });
  };

  const handleCloseTab = (tabId: string) => {
    if (tabs.length <= 1) return;
    const nextTabs = tabs.filter((t) => t.id !== tabId);
    setTabs(nextTabs);
    if (activeTabId === tabId) {
      const nextActive = nextTabs[0];
      setActiveTabId(nextActive?.id || "");
      if (nextActive) {
        navigate({
          to: "/report",
          search: { type: nextActive.reportId } as Record<string, unknown>,
        });
      }
    }
  };

  const handleToggleFavorite = (tabId: string) => {
    setTabs((prev) =>
      prev.map((t) =>
        t.id === tabId ? { ...t, isFavorite: !t.isFavorite } : t,
      ),
    );
  };

  const [configOpen, setConfigOpen] = useState(false);
  const [configTab, setConfigTab] = useState<"quick" | "advanced">("quick");
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [modal, setModal] = useState<ModalKind>(null);
  const [filters, setFilters] = useState<ReportFilters>(DEFAULT_FILTERS);
  const [loading, setLoading] = useState(false);
  const [loaded, setLoaded] = useState(true);

  // Chart Comparison Configuration State (Synchronized with chart settings modal)
  const [chartConfig, setChartConfig] = useState<ChartConfig>(() => {
    if (typeof window !== "undefined") {
      try {
        const saved = localStorage.getItem("fleet-report-chart-config-v2");
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed?.header && parsed?.xAxis && parsed?.yAxis) return parsed;
        }
      } catch {}
    }
    return DEFAULT_CHART_CONFIG;
  });

  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(
          "fleet-report-chart-config-v2",
          JSON.stringify(chartConfig),
        );
      } catch {}
    }
  }, [chartConfig]);

  // Column Configuration state with persistence
  const [columnSettings, setColumnSettings] = useState<ReportColumnSettings>(
    () => {
      if (typeof window !== "undefined") {
        try {
          const saved = localStorage.getItem("fleet-report-columns-v3");
          if (saved) {
            const parsed = JSON.parse(saved);
            if (parsed?.columns?.length) return parsed;
          }
        } catch {}
      }
      return DEFAULT_COLUMN_SETTINGS;
    },
  );

  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(
          "fleet-report-columns-v3",
          JSON.stringify(columnSettings),
        );
      } catch {}
    }
  }, [columnSettings]);

  // Update comparison column label to match chartConfig.header dynamically
  const visibleColumns = useMemo(() => {
    return columnSettings.columns
      .filter((c) => !c.isGroupHeader && c.showable)
      .map((c) => {
        let col = c;
        if (col.id === "idleVsInactive") {
          col = { ...col, label: chartConfig.header };
        }
        // Ensure known column groups are preserved
        if ((col.id === "avgSpeed" || col.id === "maxSpeed") && !col.group) {
          col = { ...col, group: "Speed" };
        }
        if ((col.id === "costDistance" || col.id === "costDuration") && !col.group) {
          col = { ...col, group: "Cost based on" };
        }
        return col;
      });
  }, [columnSettings.columns, chartConfig.header]);

  // Group contiguous visible columns by `col.group` for 2-tier table header
  const headerGroups = useMemo(() => {
    type GroupItem =
      | { type: "single"; col: ColumnConfigItem; colIdx: number }
      | {
          type: "group";
          name: string;
          items: { col: ColumnConfigItem; colIdx: number }[];
        };

    const groups: GroupItem[] = [];
    let currentGroup: {
      type: "group";
      name: string;
      items: { col: ColumnConfigItem; colIdx: number }[];
    } | null = null;

    visibleColumns.forEach((col, colIdx) => {
      if (col.group) {
        if (currentGroup && currentGroup.name === col.group) {
          currentGroup.items.push({ col, colIdx });
        } else {
          currentGroup = {
            type: "group",
            name: col.group,
            items: [{ col, colIdx }],
          };
          groups.push(currentGroup);
        }
      } else {
        currentGroup = null;
        groups.push({ type: "single", col, colIdx });
      }
    });

    return groups;
  }, [visibleColumns]);

  const hasGroupedHeaders = useMemo(() => {
    return headerGroups.some((g) => g.type === "group");
  }, [headerGroups]);

  // Column resizing state with persistent storage
  const [colWidths, setColWidths] = useState<Record<string, number>>(() => {
    if (typeof window !== "undefined") {
      try {
        const saved = localStorage.getItem("fleet-report-col-widths-v2");
        if (saved) return { ...DEFAULT_COLUMN_WIDTHS, ...JSON.parse(saved) };
      } catch {}
    }
    return DEFAULT_COLUMN_WIDTHS;
  });

  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(
          "fleet-report-col-widths-v2",
          JSON.stringify(colWidths),
        );
      } catch {}
    }
  }, [colWidths]);

  const [resizingCol, setResizingCol] = useState<string | null>(null);
  const startXRef = useRef(0);
  const startWidthRef = useRef(0);
  const resizingColRef = useRef<string | null>(null);

  const startResize = useCallback(
    (colId: string, e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      resizingColRef.current = colId;
      setResizingCol(colId);
      startXRef.current = e.clientX;
      startWidthRef.current =
        colWidths[colId] || DEFAULT_COLUMN_WIDTHS[colId] || 110;

      const onMouseMove = (moveEvent: MouseEvent) => {
        if (!resizingColRef.current) return;
        const delta = moveEvent.clientX - startXRef.current;
        const newWidth = Math.max(60, startWidthRef.current + delta);
        setColWidths((prev) => ({
          ...prev,
          [resizingColRef.current!]: newWidth,
        }));
      };

      const onMouseUp = () => {
        resizingColRef.current = null;
        setResizingCol(null);
        window.removeEventListener("mousemove", onMouseMove);
        window.removeEventListener("mouseup", onMouseUp);
        document.body.style.cursor = "";
        document.body.style.userSelect = "";
      };

      document.body.style.cursor = "col-resize";
      document.body.style.userSelect = "none";
      window.addEventListener("mousemove", onMouseMove);
      window.addEventListener("mouseup", onMouseUp);
    },
    [colWidths],
  );

  const [sort, setSort] = useState<{ key: string; dir: "asc" | "desc" }>({
    key: "distance",
    dir: "desc",
  });

  const toggleSort = (key: string) => {
    setSort((prev) => ({
      key,
      dir: prev.key === key && prev.dir === "asc" ? "desc" : "asc",
    }));
  };

  const [expanded, setExpanded] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const [selectedSearchField, setSelectedSearchField] = useState<string>("ALL");
  const [pageSize, setPageSize] = useState(10);
  const [pageSizeOpen, setPageSizeOpen] = useState(false);
  const [page, setPage] = useState(1);

  const selectedSearchFieldLabel = useMemo(() => {
    if (selectedSearchField === "ALL" || selectedSearchField === "all")
      return "All Fields";
    const found = visibleColumns.find((c) => c.id === selectedSearchField);
    return found ? found.label : "All Fields";
  }, [selectedSearchField, visibleColumns]);

  /* drill-down state */
  const [level, setLevel] = useState<0 | 1 | 2>(0);
  const [drillVehicle, setDrillVehicle] = useState<TravelRow | null>(null);
  const [drillDay, setDrillDay] = useState<DailyRow | null>(null);
  const history = useRef<{ level: 0 | 1 | 2 }[]>([]);

  const timer = useRef<number | null>(null);
  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current);
    },
    [],
  );

  const patchFilters = useCallback(
    (patch: Partial<ReportFilters>) => setFilters((f) => ({ ...f, ...patch })),
    [],
  );

  const load = useCallback((message: string) => {
    setLoading(true);
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      setLoading(false);
      setLoaded(true);
      toast.success(message);
    }, 1200);
  }, []);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = travelRows.filter((r) => {
      // 1. Company Filter
      if (
        filters.companies &&
        filters.companies.length > 0 &&
        !filters.companies.includes("All")
      ) {
        const companyBranches = getBranchesForCompanies(filters.companies);
        const matchDirect = filters.companies.includes(r.company);
        const matchBranch = r.branch && companyBranches.includes(r.branch);
        if (!matchDirect && !matchBranch) {
          return false;
        }
      }

      // 2. Branch Filter
      if (
        filters.branches &&
        filters.branches.length > 0 &&
        !filters.branches.includes("All")
      ) {
        if (!r.branch || !filters.branches.includes(r.branch)) {
          return false;
        }
      }

      // 3. Object / Vehicle Filter
      if (
        filters.objects &&
        filters.objects.length > 0 &&
        !filters.objects.includes("All")
      ) {
        if (!filters.objects.includes(r.vehicleNo) && !filters.objects.includes(r.id)) {
          return false;
        }
      }

      // 4. Group Filter
      if (
        filters.groups &&
        filters.groups.length > 0 &&
        !filters.groups.includes("All")
      ) {
        if (!r.group || !filters.groups.includes(r.group)) {
          return false;
        }
      }

      // 5. Type Filter
      if (
        filters.types &&
        filters.types.length > 0 &&
        !filters.types.includes("All")
      ) {
        if (!r.vehicleType || !filters.types.includes(r.vehicleType)) {
          return false;
        }
      }

      // 6. Brand Filter
      if (
        filters.brands &&
        filters.brands.length > 0 &&
        !filters.brands.includes("All") &&
        filters.brands[0] !== ""
      ) {
        if (!r.brand || r.brand !== filters.brands[0]) {
          return false;
        }
      }

      // 7. Model Filter
      if (
        filters.models &&
        filters.models.length > 0 &&
        !filters.models.includes("All") &&
        filters.models[0] !== ""
      ) {
        if (!r.model || r.model !== filters.models[0]) {
          return false;
        }
      }

      // 8. Duration Threshold
      if (filters.durationValue && filters.durationValue.trim() !== "") {
        const thresholdVal = parseFloat(filters.durationValue);
        if (!isNaN(thresholdVal)) {
          const metricSec = getMetricValue(r, filters.durationStatus || "Running");
          let metricVal = metricSec / 3600; // default Hour
          if (filters.durationUnit === "Minute") metricVal = metricSec / 60;
          if (filters.durationUnit === "Day") metricVal = metricSec / 86400;

          if (filters.durationCompare === "Greater Than" && !(metricVal >= thresholdVal)) return false;
          if (filters.durationCompare === "Less Than" && !(metricVal <= thresholdVal)) return false;
          if (filters.durationCompare === "Equal To" && Math.abs(metricVal - thresholdVal) > 0.5) return false;
        }
      }

      // 9. Distance Threshold
      if (filters.distanceValue && filters.distanceValue.trim() !== "") {
        const thresholdDist = parseFloat(filters.distanceValue);
        if (!isNaN(thresholdDist)) {
          if (filters.distanceCompare === "Greater Than" && !(r.distance >= thresholdDist)) return false;
          if (filters.distanceCompare === "Less Than" && !(r.distance <= thresholdDist)) return false;
          if (filters.distanceCompare === "Equal To" && Math.abs(r.distance - thresholdDist) > 1) return false;
        }
      }

      if (q === "") return true;
      if (selectedSearchField !== "ALL" && selectedSearchField !== "all") {
        const val = (r as any)[selectedSearchField];
        return (
          val !== undefined &&
          val !== null &&
          String(val).toLowerCase().includes(q)
        );
      }
      return visibleColumns.some((col) => {
        const val = (r as any)[col.id];
        return (
          val !== undefined &&
          val !== null &&
          String(val).toLowerCase().includes(q)
        );
      });
    });

    return [...list].sort((a, b) => {
      const activeSortKey = sort.key;
      const dir = sort.dir === "asc" ? 1 : -1;
      const av = (a as any)[activeSortKey] ?? 0;
      const bv = (b as any)[activeSortKey] ?? 0;
      if (typeof av === "number" && typeof bv === "number") {
        return (av - bv) * dir;
      }
      return String(av).localeCompare(String(bv)) * dir;
    });
  }, [
    query,
    selectedSearchField,
    sort,
    filters.companies,
    filters.branches,
    filters.objects,
    filters.groups,
    filters.types,
    filters.brands,
    filters.models,
    filters.durationValue,
    filters.durationCompare,
    filters.durationUnit,
    filters.durationStatus,
    filters.distanceValue,
    filters.distanceCompare,
    visibleColumns,
  ]);

  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));
  const pageRows = useMemo(
    () => rows.slice((page - 1) * pageSize, page * pageSize),
    [rows, page, pageSize],
  );

  // Summary Totals Calculation for the Top Summary Row (matching Image 3 reference)
  const summaryTotals = useMemo(() => {
    const totalDist = rows.reduce((acc, r) => acc + r.distance, 0);
    const totalRunningSec = rows.reduce(
      (acc, r) => acc + parseDurationToSeconds(r.running),
      0,
    );
    const totalIdleSec = rows.reduce(
      (acc, r) => acc + parseDurationToSeconds(r.idle),
      0,
    );
    const totalStopSec = rows.reduce(
      (acc, r) => acc + parseDurationToSeconds(r.stop),
      0,
    );
    const totalInactiveSec = 79 * 3600 + 40 * 60 + 30; // 79:40:30
    const totalAlerts = rows.reduce((acc, r) => acc + r.alerts, 0);

    const formatSec = (s: number) => {
      const h = Math.floor(s / 3600);
      const m = Math.floor((s % 3600) / 60);
      const sc = s % 60;
      return (
        String(h).padStart(2, "0") +
        ":" +
        String(m).padStart(2, "0") +
        ":" +
        String(sc).padStart(2, "0")
      );
    };

    return {
      distance: totalDist.toFixed(2),
      running: formatSec(totalRunningSec),
      idle: formatSec(totalIdleSec),
      stop: formatSec(totalStopSec),
      inactive: formatSec(totalInactiveSec),
      duration: "85:40",
      workingDays: "11.0",
      maxStoppage: "09:16:0",
      noOfIdle: "358.0",
      alerts: totalAlerts,
    };
  }, [rows]);

  const drillToDaily = (r: TravelRow) => {
    history.current.push({ level });
    setDrillVehicle(r);
    setLevel(1);
    toast.info("Daily summary for " + r.vehicleNo, {
      description: r.driver + " · " + r.company,
    });
  };

  const drillToDetail = (d: DailyRow) => {
    history.current.push({ level });
    setDrillDay(d);
    setLevel(2);
    toast.info("Travel detail for " + d.date, {
      description: (drillVehicle?.vehicleNo ?? "") + " · " + d.driver,
    });
  };

  const goBack = () => {
    const prev = history.current.pop();
    if (!prev) {
      setLevel(0);
      setDrillVehicle(null);
      setDrillDay(null);
      return;
    }
    setLevel(prev.level);
    if (prev.level === 0) setDrillVehicle(null);
    if (prev.level <= 1) setDrillDay(null);
  };

  const resetToRoot = () => {
    history.current = [];
    setLevel(0);
    setDrillVehicle(null);
    setDrillDay(null);
  };

  const dailyRows: DailyRow[] = useMemo(
    () => (drillVehicle ? dailyRowsFor(drillVehicle) : []),
    [drillVehicle],
  );

  const detailRows = useMemo(
    () =>
      drillVehicle && drillDay ? detailRowsFor(drillVehicle, drillDay) : [],
    [drillVehicle, drillDay],
  );

  const reportMeta =
    findReport(currentReportId) ||
    findReport(searchType) ||
    findReport("today-activity") ||
    findReport("travel");

  const handleExport = (
    format: ExportFormat,
    exportScope: ExportScope,
    excelMode: "single" | "multiple" = "multiple",
    extraMsg = "",
  ) => {
    const printableColNames = columnSettings.columns
      .filter((c) => !c.isGroupHeader && c.printable)
      .map((c) => c.label);

    const currentTitle =
      level === 0
        ? reportMeta?.name || "Today Activity"
        : level === 1
          ? "Travel Daily Summary"
          : "Travel Detail";

    downloadReport(rows, format, exportScope);
    toast.success(
      currentTitle +
        " exported as " +
        format +
        " (" +
        (exportScope === "detail" ? "Detail Report" : "Summary Report") +
        ")" +
        (extraMsg ? " — " + extraMsg : ""),
      {
        description:
          printableColNames.length +
          " printable columns · " +
          (excelMode === "multiple" ? "Multiple Sheets" : "Single Sheet"),
      },
    );
  };

  const first = rows.length === 0 ? 0 : (page - 1) * pageSize + 1;
  const last = Math.min(page * pageSize, rows.length);
  const frozenCount = columnSettings.frozenColumnsCount ?? 0;
  const getStickyLeftOffset = useCallback(
    (colIdx: number) => {
      let offset = 36; // '#' column fixed width
      for (let i = 0; i < colIdx; i++) {
        const prevCol = visibleColumns[i];
        if (prevCol) {
          offset +=
            colWidths[prevCol.id] || DEFAULT_COLUMN_WIDTHS[prevCol.id] || 110;
        }
      }
      return offset + "px";
    },
    [visibleColumns, colWidths],
  );

  const isFirstTabActive = tabs.length > 0 && activeTabId === tabs[0].id;

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden bg-[#F0F0F0] dark:bg-slate-950 p-[10px]">
      <div className="relative flex h-full min-h-0 flex-1 flex-col overflow-hidden bg-white dark:bg-slate-900 rounded-xl border border-[#DFE3EB]/80 dark:border-slate-800 shadow-2xs">
      {/* 1. Conditional Header: Tabbed View vs Single Screen View (matching reference media_1789714484140.png) */}
      {!isSingle ? (
        <ReportTabStrip
          tabs={tabs}
          activeTabId={activeTabId}
          level={level}
          onGoBack={goBack}
          onSelectTab={(tabId) => {
            setActiveTabId(tabId);
            const selected = tabs.find((t) => t.id === tabId);
            if (selected) {
              navigate({
                to: "/report",
                search: { type: selected.reportId } as Record<string, unknown>,
              });
            }
          }}
          onCloseTab={handleCloseTab}
          onAddTab={handleAddTab}
          onToggleFavorite={handleToggleFavorite}
        />
      ) : (
        /* Title Row for Single View */
        <div className="flex items-center justify-between px-5 pt-5 pb-2.5 select-none shrink-0 bg-white dark:bg-slate-900">
          <div className="flex items-center gap-2">
            {level > 0 ? (
              <button
                type="button"
                onClick={goBack}
                className="p-1 -ml-1 rounded text-slate-700 dark:text-slate-200 hover:text-[#0089FF] hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
                title="Go Back"
              >
                <ChevronLeft className="h-5 w-5 stroke-[2.5]" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleToggleFavorite(activeTab?.id || activeTabId)}
                className="p-1 -ml-1 rounded text-slate-400 hover:text-amber-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
                title={activeTab?.isFavorite ? "Remove from Favorites" : "Add to Favorites"}
              >
                <Star
                  className={cn(
                    "h-5 w-5 transition-colors",
                    activeTab?.isFavorite ? "fill-amber-400 text-amber-400" : "text-slate-400 stroke-[2]"
                  )}
                />
              </button>
            )}
            <h1 className="text-[24px] font-medium text-slate-900 dark:text-white tracking-tight">
              {level === 0 ? (activeTab?.title || reportMeta?.name || "Vehicle") : LEVEL_TITLE[level]}
            </h1>
          </div>
        </div>
      )}

      {/* 2. Main Content Area: Media Gallery vs Charging Status vs Reconciliation vs Standard Activity Report */}
      {currentReportId === "media-gallery" ? (
        <MediaGalleryReport />
      ) : currentReportId === "charging-status" ? (
        <ChargingStatusReport />
      ) : currentReportId === "reconciliation" ? (
        <KmReconciliationReport />
      ) : (
        <>
          {/* Standard Report Toolbar */}
          {!isSingle ? (
            <>
              {/* Tabbed Toolbar */}
              <div className="relative z-10 flex min-h-[48px] items-center justify-between gap-4 bg-white dark:bg-slate-900 px-5 pt-3.5 pb-3.5 shrink-0 select-none">
            {/* Left: Quick Filters */}
            <div className="flex items-center min-w-0 flex-1 overflow-x-auto scrollbar-none gap-2.5">
              <ReportQuickFilterBar
                filters={filters}
                onChange={(patch) => {
                  setFilters((prev) => ({ ...prev, ...patch }));
                  load("Filters updated");
                }}
                onOpenFilterDrawer={() => setConfigOpen((prev) => !prev)}
              />
            </div>

            {/* Right: Search + Utilities */}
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
                        {selectedSearchField === "ALL" || selectedSearchField === "all"
                          ? "All"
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
                        (selectedSearchField === "ALL" || selectedSearchField === "all")
                          ? "bg-muted font-semibold text-foreground"
                          : "text-foreground hover:bg-muted/80 hover:text-foreground font-medium",
                      )}
                    >
                      <span>All Fields</span>
                      {(selectedSearchField === "ALL" || selectedSearchField === "all") && (
                        <Check className="h-3.5 w-3.5 text-[#0089FF]" />
                      )}
                    </DropdownMenuItem>
                    <DropdownMenuSeparator className="my-1 -mx-1" />
                    {visibleColumns.map((c) => {
                      const isSelected = selectedSearchField === c.id;
                      return (
                        <DropdownMenuItem
                          key={c.id}
                          onClick={() => setSelectedSearchField(c.id)}
                          className={cn(
                            "cursor-pointer text-xs flex items-center justify-between px-2.5 py-1.5 rounded-sm transition-colors select-none",
                            isSelected
                              ? "bg-muted font-semibold text-foreground"
                              : "text-foreground hover:bg-muted/80 hover:text-foreground font-medium",
                          )}
                        >
                          <span className="truncate">{c.label}</span>
                          {isSelected && <Check className="h-3.5 w-3.5 text-[#0089FF]" />}
                        </DropdownMenuItem>
                      );
                    })}
                  </DropdownMenuContent>
                </DropdownMenu>

                <Search className="ml-2.5 h-3.5 w-3.5 text-muted-foreground shrink-0" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={
                    selectedSearchField === "ALL" || selectedSearchField === "all"
                      ? "Search in all fields..."
                      : `Search ${selectedSearchFieldLabel}...`
                  }
                  className="h-full w-36 sm:w-44 bg-transparent px-2 text-xs text-foreground placeholder:text-muted-foreground/60 focus:outline-none font-medium"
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
                <IconButton label="Schedule report" onClick={() => setScheduleOpen(true)}>
                  <CalendarClock className="h-[18px] w-[18px] text-slate-800 dark:text-slate-200 group-hover:text-black dark:group-hover:text-white stroke-[2.2] transition-colors" />
                </IconButton>
                <IconButton label="Column Settings" onClick={() => setModal("columns")}>
                  <Settings className="h-[18px] w-[18px] text-slate-800 dark:text-slate-200 group-hover:text-black dark:group-hover:text-white stroke-[2.2] transition-colors" />
                </IconButton>
              </div>
            </div>
          </div>
          {/* Horizontal divider with 20px space from left and right */}
          <div className="mx-5 border-b border-[#DFE3EB] dark:border-slate-800 shrink-0" />
        </>
      ) : (
        <>
          {/* Single Screen Toolbar Row */}
          <div className="relative z-20 flex min-h-[48px] items-center justify-between gap-4 bg-white dark:bg-slate-900 px-5 pt-1 pb-3.5 shrink-0 select-none">
            {/* Left: Quick Filters */}
            <div className="flex items-center min-w-0 flex-1 overflow-x-auto scrollbar-none gap-2.5">
              <ReportQuickFilterBar
                filters={filters}
                onChange={(patch) => {
                  setFilters((prev) => ({ ...prev, ...patch }));
                  load("Filters updated");
                }}
                onOpenFilterDrawer={() => setConfigOpen((prev) => !prev)}
              />
            </div>

            {/* Right: Search + Utilities */}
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
                        {selectedSearchField === "ALL" || selectedSearchField === "all"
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
                        (selectedSearchField === "ALL" || selectedSearchField === "all")
                          ? "bg-muted font-semibold text-foreground"
                          : "text-foreground hover:bg-muted/80 hover:text-foreground font-medium",
                      )}
                    >
                      <span>All fields</span>
                      {(selectedSearchField === "ALL" || selectedSearchField === "all") && (
                        <Check className="h-3.5 w-3.5 text-[#0089FF]" />
                      )}
                    </DropdownMenuItem>
                    <DropdownMenuSeparator className="my-1 -mx-1" />
                    {visibleColumns.map((c) => {
                      const isSelected = selectedSearchField === c.id;
                      return (
                        <DropdownMenuItem
                          key={c.id}
                          onClick={() => setSelectedSearchField(c.id)}
                          className={cn(
                            "cursor-pointer text-xs flex items-center justify-between px-2.5 py-1.5 rounded-sm transition-colors select-none",
                            isSelected
                              ? "bg-muted font-semibold text-foreground"
                              : "text-foreground hover:bg-muted/80 hover:text-foreground font-medium",
                          )}
                        >
                          <span className="truncate">{c.label}</span>
                          {isSelected && <Check className="h-3.5 w-3.5 text-[#0089FF]" />}
                        </DropdownMenuItem>
                      );
                    })}
                  </DropdownMenuContent>
                </DropdownMenu>

                <Search className="ml-2.5 h-3.5 w-3.5 text-muted-foreground shrink-0" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={
                    selectedSearchField === "ALL" || selectedSearchField === "all"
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
                <IconButton label="Schedule report" onClick={() => setScheduleOpen(true)}>
                  <CalendarClock className="h-[18px] w-[18px] text-slate-800 dark:text-slate-200 group-hover:text-black dark:group-hover:text-white stroke-[2.2] transition-colors" />
                </IconButton>
                <IconButton label="Column Settings" onClick={() => setModal("columns")}>
                  <Settings className="h-[18px] w-[18px] text-slate-800 dark:text-slate-200 group-hover:text-black dark:group-hover:text-white stroke-[2.2] transition-colors" />
                </IconButton>
              </div>
            </div>
          </div>
          {/* Horizontal divider with 20px space from left and right */}
          <div className="mx-5 border-b border-[#DFE3EB] dark:border-slate-800 shrink-0" />
        </>
      )}

      {/* Table Scroll Area */}
      <div className="relative min-h-0 flex-1 overflow-auto overscroll-contain scroll-smooth pt-1 mx-5 bg-white dark:bg-slate-900">
        {level === 0 ? (
            <table className="w-full min-w-[1000px] text-xs border-collapse">
              <thead className="sticky top-0 z-20 shadow-xs">
                {/* Column Titles Header Row (Row 1: Standalone headers with rowSpan=2 + Group categories with colSpan) */}
                <tr className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 font-bold tracking-wider text-[11px] uppercase border-b border-[#DFE3EB] dark:border-slate-700 select-none">
                  <th
                    scope="col"
                    rowSpan={hasGroupedHeaders ? 2 : 1}
                    className="sticky left-0 z-30 w-10 min-w-[40px] max-w-[40px] bg-white dark:bg-slate-900 px-3 py-2 text-center text-slate-500 font-bold border-b border-[#DFE3EB] dark:border-slate-700 align-middle"
                  >
                    #
                  </th>
                  {headerGroups.map((groupItem, gIdx) => {
                    if (groupItem.type === "single") {
                      const { col: c, colIdx } = groupItem;
                      const isFrozen = colIdx < frozenCount;
                      const leftOffset = isFrozen ? getStickyLeftOffset(colIdx) : undefined;
                      const w = colWidths[c.id] || DEFAULT_COLUMN_WIDTHS[c.id] || 110;

                      if (c.id === "idleVsInactive") {
                        return (
                          <th
                            key={c.id}
                            scope="col"
                            rowSpan={hasGroupedHeaders ? 2 : 1}
                            style={{
                              width: w + "px",
                              minWidth: w + "px",
                              maxWidth: w + "px",
                              left: leftOffset,
                            }}
                            title={c.label}
                            className={cn(
                              "group relative px-2.5 py-2 font-bold text-slate-900 dark:text-slate-100 overflow-hidden text-ellipsis whitespace-nowrap select-none text-left bg-white dark:bg-slate-800 border-b border-[#DFE3EB] dark:border-slate-700 align-middle",
                              isFrozen &&
                                cn(
                                  "sticky z-30 bg-white dark:bg-slate-800",
                                  colIdx === frozenCount - 1 && "shadow-[2px_0_4px_rgba(0,0,0,0.12)]",
                                ),
                            )}
                          >
                            <div className="flex items-center justify-between gap-1 overflow-hidden">
                              <span className="truncate">{c.label}</span>
                              <ProgressComparisonOverlay
                                config={chartConfig}
                                onSave={setChartConfig}
                              />
                            </div>

                            {/* Interactive Drag Resizer Handle */}
                            <div
                              role="separator"
                              onMouseDown={(e) => startResize(c.id, e)}
                              onClick={(e) => e.stopPropagation()}
                              className={cn(
                                "absolute right-0 top-0 bottom-0 w-2.5 cursor-col-resize z-40 transition-colors",
                                "hover:bg-blue-400/80 active:bg-blue-500",
                                resizingCol === c.id && "bg-blue-400",
                              )}
                              title="Drag to resize column"
                            />
                          </th>
                        );
                      }

                      return (
                        <th
                          key={c.id}
                          scope="col"
                          rowSpan={hasGroupedHeaders ? 2 : 1}
                          style={{
                            width: w + "px",
                            minWidth: w + "px",
                            maxWidth: w + "px",
                            left: leftOffset,
                          }}
                          onClick={() => {
                            if (c.sortable) {
                              toggleSort(c.id);
                            }
                          }}
                          title={c.label}
                          className={cn(
                            "group relative px-2.5 py-2 font-bold text-slate-900 dark:text-slate-100 overflow-hidden text-ellipsis whitespace-nowrap select-none bg-white dark:bg-slate-800 border-b border-[#DFE3EB] dark:border-slate-700 align-middle",
                            c.numeric ? "text-right" : "text-left",
                            c.sortable && "cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700/60",
                            isFrozen &&
                              cn(
                                "sticky z-30 bg-white dark:bg-slate-800",
                                colIdx === frozenCount - 1 && "shadow-[2px_0_4px_rgba(0,0,0,0.12)]",
                              ),
                          )}
                        >
                          <div
                            className={cn(
                              "flex items-center gap-1 overflow-hidden",
                              c.numeric ? "justify-end flex-row-reverse" : "justify-start",
                            )}
                          >
                            <span className="truncate">{c.label}</span>
                            {isFrozen && (
                              <Pin
                                className="h-3 w-3 fill-blue-600 text-blue-600 shrink-0"
                                title="Pinned column on left"
                              />
                            )}
                            {c.sortable &&
                              (sort.key === c.id ? (
                                <ArrowUp className="h-3 w-3 text-blue-600 dark:text-blue-400 shrink-0" />
                              ) : (
                                <ArrowDown className="h-3 w-3 text-blue-600 dark:text-blue-400 shrink-0" />
                              ))}
                          </div>

                          {/* Interactive Drag Resizer Handle */}
                          <div
                            role="separator"
                            onMouseDown={(e) => startResize(c.id, e)}
                            onClick={(e) => e.stopPropagation()}
                            className={cn(
                              "absolute right-0 top-0 bottom-0 w-2.5 cursor-col-resize z-40 transition-colors",
                              "hover:bg-blue-400/80 active:bg-blue-500",
                              resizingCol === c.id && "bg-blue-400",
                            )}
                            title="Drag to resize column"
                          />
                        </th>
                      );
                    }

                    // Group Category Header (e.g. "Speed" or "Cost based on")
                    const isFirstItemFrozen = groupItem.items[0].colIdx < frozenCount;
                    const groupLeftOffset = isFirstItemFrozen
                      ? getStickyLeftOffset(groupItem.items[0].colIdx)
                      : undefined;

                    return (
                      <th
                        key={`group-${groupItem.name}-${gIdx}`}
                        colSpan={groupItem.items.length}
                        scope="colgroup"
                        style={{
                          left: groupLeftOffset,
                        }}
                        className={cn(
                          "text-center font-bold text-[11px] uppercase tracking-wider select-none",
                          "bg-slate-100/90 dark:bg-slate-800/90 text-slate-700 dark:text-slate-200 border-b border-l border-r border-[#DFE3EB] dark:border-slate-700 py-1.5 px-2",
                          isFirstItemFrozen && "sticky z-30",
                        )}
                      >
                        <div className="flex items-center justify-center gap-1.5 py-0.5">
                          <span className="font-bold tracking-wider">{groupItem.name}</span>
                        </div>
                      </th>
                    );
                  })}
                </tr>

                {/* Sub-Column Titles Row (Row 2: Only renders sub-columns for grouped categories like AVG, MAX, Distance, Duration) */}
                {hasGroupedHeaders && (
                  <tr className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 font-bold tracking-wider text-[11px] uppercase border-b border-[#DFE3EB] dark:border-slate-700 select-none">
                    {headerGroups
                      .filter((g): g is Extract<typeof g, { type: "group" }> => g.type === "group")
                      .flatMap((group) =>
                        group.items.map((item, itemIdx) => ({
                          ...item,
                          isFirstInGroup: itemIdx === 0,
                        }))
                      )
                      .map(({ col: c, colIdx, isFirstInGroup }) => {
                        const isFrozen = colIdx < frozenCount;
                        const leftOffset = isFrozen ? getStickyLeftOffset(colIdx) : undefined;
                        const w = colWidths[c.id] || DEFAULT_COLUMN_WIDTHS[c.id] || 110;

                        return (
                          <th
                            key={c.id}
                            scope="col"
                            style={{
                              width: w + "px",
                              minWidth: w + "px",
                              maxWidth: w + "px",
                              left: leftOffset,
                            }}
                            onClick={() => {
                              if (c.sortable) {
                                toggleSort(c.id);
                              }
                            }}
                            title={c.label}
                            className={cn(
                              "group relative px-2.5 py-1.5 font-bold text-slate-900 dark:text-slate-100 overflow-hidden text-ellipsis whitespace-nowrap select-none bg-white dark:bg-slate-800 border-b border-r border-[#DFE3EB] dark:border-slate-700 text-[10.5px]",
                              isFirstInGroup && "border-l border-[#DFE3EB] dark:border-slate-700",
                              c.numeric ? "text-right" : "text-left",
                              c.sortable && "cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700/60",
                              isFrozen &&
                                cn(
                                  "sticky z-30 bg-white dark:bg-slate-800",
                                  colIdx === frozenCount - 1 && "shadow-[2px_0_4px_rgba(0,0,0,0.12)]",
                                ),
                            )}
                          >
                            <div
                              className={cn(
                                "flex items-center gap-1 overflow-hidden",
                                c.numeric ? "justify-end flex-row-reverse" : "justify-start",
                              )}
                            >
                              <span className="truncate">{c.label}</span>
                              {c.sortable &&
                                (sort.key === c.id ? (
                                  <ArrowUp className="h-3 w-3 text-blue-600 dark:text-blue-400 shrink-0" />
                                ) : (
                                  <ArrowDown className="h-3 w-3 text-blue-600 dark:text-blue-400 shrink-0" />
                                ))}
                            </div>

                            {/* Interactive Drag Resizer Handle */}
                            <div
                              role="separator"
                              onMouseDown={(e) => startResize(c.id, e)}
                              onClick={(e) => e.stopPropagation()}
                              className={cn(
                                "absolute right-0 top-0 bottom-0 w-2.5 cursor-col-resize z-40 transition-colors",
                                "hover:bg-blue-400/80 active:bg-blue-500",
                                resizingCol === c.id && "bg-blue-400",
                              )}
                              title="Drag to resize column"
                            />
                          </th>
                        );
                      })}
                  </tr>
                )}

                {/* Overall Totals / Summary Row */}
                <tr className="bg-card dark:bg-slate-900 text-[11px] font-bold text-foreground border-b border-[#DFE3EB] dark:border-slate-700 h-[38px]">
                  <td className="sticky left-0 z-20 w-10 min-w-[40px] max-w-[40px] bg-white dark:bg-slate-900 px-3 py-2 text-center text-foreground font-bold text-sm border-b border-[#DFE3EB] dark:border-slate-700">
                    ∑
                  </td>
                  {visibleColumns.map((col, colIdx) => {
                    const isFrozen = colIdx < frozenCount;
                    const leftOffset = isFrozen
                      ? getStickyLeftOffset(colIdx)
                      : undefined;
                    const w =
                      colWidths[col.id] || DEFAULT_COLUMN_WIDTHS[col.id] || 110;

                    const isGroupCol = Boolean(col.group);
                    const isFirstGroupCol =
                      isGroupCol && !visibleColumns[colIdx - 1]?.group;
                    const groupBorderClass = isGroupCol
                      ? cn(
                          "border-r border-[#DFE3EB] dark:border-slate-700",
                          isFirstGroupCol &&
                            "border-l border-[#DFE3EB] dark:border-slate-700",
                        )
                      : "";

                    const frozenSummaryClass = cn(
                      isFrozen && "sticky z-20 bg-card dark:bg-slate-900 shadow-xs",
                      isFrozen &&
                        colIdx === frozenCount - 1 &&
                        "shadow-[2px_0_4px_rgba(0,0,0,0.08)]",
                      groupBorderClass,
                    );

                    const commonProps = {
                      style: {
                        width: w + "px",
                        minWidth: w + "px",
                        maxWidth: w + "px",
                        left: leftOffset,
                      },
                    };

                    switch (col.id) {
                      case "distance":
                        return (
                          <td
                            key={col.id}
                            {...commonProps}
                            className={cn(
                              "px-2.5 py-2 text-right tabular-nums truncate text-blue-600 dark:text-blue-400",
                              frozenSummaryClass,
                            )}
                            title={summaryTotals.distance}
                          >
                            {summaryTotals.distance}
                          </td>
                        );
                      case "idleVsInactive":
                        return (
                          <td
                            key={col.id}
                            {...commonProps}
                            className={cn(
                              "px-2.5 py-2 truncate",
                              frozenSummaryClass,
                            )}
                          >
                            <div
                              className="flex items-center justify-center w-full min-w-[60px] max-w-[120px] mx-auto py-1"
                              title="Summary Overall Proportion"
                            >
                              <div className="h-1.5 w-full bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden flex shadow-2xs">
                                <div
                                  style={{ width: "75%" }}
                                  className="bg-[#0089FF] h-full"
                                />
                                <div
                                  style={{ width: "25%" }}
                                  className="bg-[#FF7A00] h-full"
                                />
                              </div>
                            </div>
                          </td>
                        );
                      case "running":
                        return (
                          <td
                            key={col.id}
                            {...commonProps}
                            className={cn(
                              "px-2.5 py-2 truncate text-emerald-600 dark:text-emerald-400",
                              frozenSummaryClass,
                            )}
                            title={summaryTotals.running}
                          >
                            {summaryTotals.running}
                          </td>
                        );
                      case "idle":
                        return (
                          <td
                            key={col.id}
                            {...commonProps}
                            className={cn(
                              "px-2.5 py-2 truncate text-amber-600 dark:text-amber-400",
                              frozenSummaryClass,
                            )}
                            title={summaryTotals.idle}
                          >
                            {summaryTotals.idle}
                          </td>
                        );
                      case "stop":
                        return (
                          <td
                            key={col.id}
                            {...commonProps}
                            className={cn(
                              "px-2.5 py-2 truncate text-rose-600 dark:text-rose-400",
                              frozenSummaryClass,
                            )}
                            title={summaryTotals.stop}
                          >
                            {summaryTotals.stop}
                          </td>
                        );
                      case "inactive":
                        return (
                          <td
                            key={col.id}
                            {...commonProps}
                            className={cn(
                              "px-2.5 py-2 truncate text-muted-foreground",
                              frozenSummaryClass,
                            )}
                            title={summaryTotals.inactive}
                          >
                            {summaryTotals.inactive}
                          </td>
                        );
                      case "duration":
                        return (
                          <td
                            key={col.id}
                            {...commonProps}
                            className={cn(
                              "px-2.5 py-2 truncate",
                              frozenSummaryClass,
                            )}
                            title={summaryTotals.duration}
                          >
                            {summaryTotals.duration}
                          </td>
                        );
                      case "workingDays":
                        return (
                          <td
                            key={col.id}
                            {...commonProps}
                            className={cn(
                              "px-2.5 py-2 text-center truncate",
                              frozenSummaryClass,
                            )}
                            title={summaryTotals.workingDays}
                          >
                            {summaryTotals.workingDays}
                          </td>
                        );
                      case "maxStoppage":
                        return (
                          <td
                            key={col.id}
                            {...commonProps}
                            className={cn(
                              "px-2.5 py-2 truncate",
                              frozenSummaryClass,
                            )}
                            title={summaryTotals.maxStoppage}
                          >
                            {summaryTotals.maxStoppage}
                          </td>
                        );
                      case "noOfIdle":
                        return (
                          <td
                            key={col.id}
                            {...commonProps}
                            className={cn(
                              "px-2.5 py-2 text-right tabular-nums truncate",
                              frozenSummaryClass,
                            )}
                            title={summaryTotals.noOfIdle}
                          >
                            {summaryTotals.noOfIdle}
                          </td>
                        );
                      case "alerts":
                        return (
                          <td
                            key={col.id}
                            {...commonProps}
                            className={cn(
                              "px-2.5 py-2 text-right tabular-nums truncate",
                              frozenSummaryClass,
                            )}
                            title={String(summaryTotals.alerts)}
                          >
                            {summaryTotals.alerts}
                          </td>
                        );
                      default:
                        return (
                          <td
                            key={col.id}
                            {...commonProps}
                            className={cn(
                              "px-2.5 py-2 text-muted-foreground/40 truncate",
                              frozenSummaryClass,
                            )}
                          >
                            -
                          </td>
                        );
                    }
                  })}
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  Array.from({ length: 8 }).map((_, rIdx) => (
                    <tr key={rIdx} className="border-b border-slate-200/60 dark:border-slate-800/60 h-10 animate-pulse">
                      <td className="w-10 min-w-[40px] max-w-[40px] px-3 py-2 text-center">
                        <Skeleton className="h-4 w-5 mx-auto rounded bg-slate-200/80 dark:bg-slate-800/80" />
                      </td>
                      {visibleColumns.map((col, cIdx) => {
                        const isGroupCol = Boolean(col.group);
                        const isFirstGroupCol =
                          isGroupCol && !visibleColumns[cIdx - 1]?.group;
                        return (
                          <td
                            key={col.id}
                            className={cn(
                              "px-2.5 py-2",
                              isGroupCol &&
                                "border-r border-[#DFE3EB] dark:border-slate-700",
                              isFirstGroupCol &&
                                "border-l border-[#DFE3EB] dark:border-slate-700",
                            )}
                          >
                            <Skeleton className="h-4 w-full rounded bg-slate-200/80 dark:bg-slate-800/80" />
                          </td>
                        );
                      })}
                    </tr>
                  ))
                ) : !loaded ? (
                  <tr>
                    <td
                      colSpan={visibleColumns.length + 1}
                      className="px-3 py-16 text-center text-xs text-muted-foreground"
                    >
                      No records loaded. Open the Filter panel and press “Apply
                      Filter”.
                    </td>
                  </tr>
                ) : (
                  pageRows.map((r, index) => (
                    <ReportRow
                      key={r.id}
                      row={r}
                      rowIndex={(page - 1) * pageSize + index + 1}
                      columns={visibleColumns}
                      colSpan={visibleColumns.length + 1}
                      frozenCount={frozenCount}
                      chartConfig={chartConfig}
                      colWidths={colWidths}
                      getStickyLeftOffset={getStickyLeftOffset}
                      open={expanded.includes(r.id)}
                      onToggle={() =>
                        setExpanded((e) =>
                          e.includes(r.id)
                            ? e.filter((x) => x !== r.id)
                            : [...e, r.id],
                        )
                      }
                      onDrill={() => drillToDaily(r)}
                    />
                  ))
                )}
                {loaded && !loading && rows.length === 0 ? (
                  <tr>
                    <td
                      colSpan={visibleColumns.length + 1}
                      className="px-3 py-12 text-center text-muted-foreground"
                    >
                      No vehicles match your search.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          ) : level === 1 ? (
            <SimpleTable
              loading={loading}
              headers={[
                "Date",
                "Day",
                "Driver",
                "Start Location",
                "Distance",
                "Running",
                "Stop",
                "Idle",
                "Max Speed",
                "Alerts",
              ]}
              numeric={[4, 8, 9]}
              rows={dailyRows.map((d) => ({
                key: d.id,
                onDoubleClick: () => drillToDetail(d),
                cells: [
                  d.date,
                  d.day,
                  d.driver,
                  d.startLocation,
                  d.distance.toFixed(2),
                  d.running,
                  d.stop,
                  d.idle,
                  d.maxSpeed,
                  d.alerts,
                ],
              }))}
              hint="Double-click a day to open Travel Detail"
            />
          ) : (
            <SimpleTable
              loading={loading}
              headers={[
                "Date",
                "Time",
                "IGN",
                "Location",
                "Speed",
                "Distance",
                "Latitude",
                "Longitude",
              ]}
              numeric={[4, 5, 6, 7]}
              rows={detailRows.map((p) => ({
                key: p.id,
                cells: [
                  p.date,
                  p.time,
                  p.ignition,
                  p.location,
                  p.speed,
                  p.distance.toFixed(2),
                  p.latitude,
                  p.longitude,
                ],
              }))}
            />
          )}

        {loading ? (
          <div className="absolute inset-0 z-20 flex items-center justify-center bg-surface/75 backdrop-blur-xs">
            <span className="inline-flex items-center gap-2 text-xs text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" /> Loading report…
            </span>
          </div>
        ) : null}
      </div>

      {/* Horizontal divider with 20px space from left and right */}
          <div className="mx-5 border-b border-[#DFE3EB] dark:border-slate-800 shrink-0" />

            {/* Standard Application Bottom Frame with Centered HubSpot-Style Pagination */}
      <TablePaginationBar
        page={page}
        pageSize={pageSize}
        totalRows={rows.length}
        pageSizeOptions={PAGE_SIZES}
        itemLabel="records"
        disabled={level !== 0}
        onPageChange={(p) => setPage(p)}
        onPageSizeChange={(s) => {
          setPageSize(s);
          setPage(1);
        }}
        onReset={() => {
          setFilters(DEFAULT_FILTERS);
          setQuery("");
          setSelectedSearchField("ALL");
          resetToRoot();
          setPage(1);
          load("Filters and view reset");
        }}
        onExport={(f, s, m) => handleExport(f, s, m)}
      />
      </>
      )}
    </div>


      <ScheduleModal
        open={scheduleOpen}
        onClose={() => setScheduleOpen(false)}
        currentFilters={filters}
        reportTitle="Travel Summary"
      />

      {/* Filter Options Side Panel with Backdrop Blur (matching Schedule Report) */}
      <ReportConfigPanel
        open={configOpen}
        onClose={() => setConfigOpen(false)}
        filters={filters}
        onChange={patchFilters}
        objectOptions={objectOptions}
        onApply={() => {
          setConfigOpen(false);
          setPage(1);
          resetToRoot();
          load("Filters applied — report loaded");
        }}
        onExport={(format, exportScope) =>
          handleExport(format, exportScope, "downloaded without loading")
        }
      />

      <ReportModals
        kind={modal}
        onClose={() => setModal(null)}
        columnSettings={columnSettings}
        onSaveColumnSettings={setColumnSettings}
        chartConfig={chartConfig}
        onSaveChartConfig={setChartConfig}
      />
    </div>
  );
}

function SimpleTable({
  headers,
  rows,
  numeric = [],
  hint,
  loading = false,
}: {
  headers: string[];
  rows: {
    key: string;
    cells: (string | number)[];
    onDoubleClick?: () => void;
  }[];
  numeric?: number[];
  hint?: string;
  loading?: boolean;
}) {
  return (
    <table className="w-full min-w-[900px] text-xs">
      <thead className="sticky top-0 z-10 shadow-xs">
        <tr className="bg-white text-slate-900 dark:bg-slate-800 dark:text-slate-100 font-bold tracking-wider text-[11px] uppercase border-b border-[#DFE3EB] dark:border-slate-700">
          {headers.map((h, i) => (
            <th
              key={h}
              scope="col"
              className={cn(
                " px-2.5 py-2 font-bold text-slate-900 dark:text-slate-100 ",
                i === 0 && "rounded-tl-xl",
                numeric.includes(i) ? "text-right" : "text-left",
              )}
            >
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {loading ? (
          Array.from({ length: 8 }).map((_, rIdx) => (
            <tr key={rIdx} className="border-b border-border/60 h-9 animate-pulse">
              {headers.map((_, cIdx) => (
                <td key={cIdx} className="px-2.5 py-1.5">
                  <Skeleton className="h-4 w-full rounded bg-slate-200/80 dark:bg-slate-800/80" />
                </td>
              ))}
            </tr>
          ))
        ) : (
          rows.map((r) => (
            <tr
              key={r.key}
              onDoubleClick={r.onDoubleClick}
              className={cn(
                "border-b border-border transition-colors duration-150 hover:bg-muted",
                r.onDoubleClick && "cursor-pointer",
              )}
            >
              {r.cells.map((c, i) => (
                <td
                  key={r.key + "-" + i}
                  className={cn(
                    "px-2.5 py-1.5",
                    numeric.includes(i) && "text-right tabular-nums",
                  )}
                >
                  {c}
                </td>
              ))}
            </tr>
          ))
        )}
        {hint ? (
          <tr>
            <td
              colSpan={headers.length}
              className="px-2.5 py-2 text-[11px] text-muted-foreground"
            >
              {hint}
            </td>
          </tr>
        ) : null}
      </tbody>
    </table>
  );
}

function IconButton({
  label,
  onClick,
  disabled,
  children,
  className,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          aria-label={label}
          onClick={onClick}
          disabled={disabled}
          className={cn(
            "toolbar-icon-btn inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-800 dark:text-slate-200 hover:text-black dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-all cursor-pointer active:scale-95 disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-slate-800 disabled:cursor-not-allowed group",
            className,
          )}
        >
          {children}
        </button>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}

function ReportRow({
  row,
  rowIndex,
  open,
  onToggle,
  onDrill,
  columns,
  colSpan,
  frozenCount = 0,
  chartConfig,
  colWidths,
  getStickyLeftOffset,
}: {
  row: TravelRow;
  rowIndex: number;
  open: boolean;
  onToggle: () => void;
  onDrill: () => void;
  columns: ColumnConfigItem[];
  colSpan: number;
  frozenCount?: number;
  chartConfig: ChartConfig;
  colWidths: Record<string, number>;
  getStickyLeftOffset: (idx: number) => string;
}) {
  const rowIdNum =
    parseInt(String(row.id).replace(/\D/g, "") || String(rowIndex), 10) ||
    rowIndex ||
    1;
  const employeeNo = "EMP-" + (1000 + rowIdNum);
  const imeiNo = "8610" + String(10000000 + rowIdNum * 987654).slice(0, 8);
  const startOdometer = (124000 + rowIdNum * 520).toLocaleString();
  const endOdometer = (
    124000 +
    rowIdNum * 520 +
    Math.round(row.distance)
  ).toLocaleString();
  const firstIgnitionOn = row.trips[0]?.firstIgnitionOn || "07:15 AM";
  const lastIgnitionOff =
    row.trips[row.trips.length - 1]?.lastIgnitionOn || "08:45 PM";
  const noOfIdle = Math.max(1, Math.round(row.alerts * 1.5));
  const overSpeedTimes = row.alerts > 3 ? "2 times" : "0 times";
  const costDistance = "₹" + (row.tollCost * 3).toLocaleString();
  const costDuration = "₹" + (row.tollCost * 2).toLocaleString();

  const cellFor = (col: ColumnConfigItem, colIdx: number) => {
    const isFrozen = colIdx < frozenCount;
    const leftOffset = isFrozen ? getStickyLeftOffset(colIdx) : undefined;
    const w = colWidths[col.id] || DEFAULT_COLUMN_WIDTHS[col.id] || 110;

    const isGroupCol = Boolean(col.group);
    const isFirstGroupCol = isGroupCol && !columns[colIdx - 1]?.group;
    const groupCellBorder = isGroupCol
      ? cn(
          "border-r border-[#DFE3EB] dark:border-slate-700",
          isFirstGroupCol && "border-l border-[#DFE3EB] dark:border-slate-700",
        )
      : "";

    const frozenClass = cn(
      isFrozen &&
        "sticky z-10 bg-white dark:bg-slate-900 group-hover:bg-slate-50 dark:group-hover:bg-slate-800/90 shadow-xs",
      isFrozen &&
        colIdx === frozenCount - 1 &&
        "shadow-[2px_0_4px_rgba(0,0,0,0.08)]",
      groupCellBorder,
    );

    const cellStyle = {
      width: w + "px",
      minWidth: w + "px",
      maxWidth: w + "px",
      left: leftOffset,
    };

    switch (col.id) {
      case "vehicleNo":
        return (
          <td
            key={col.id}
            style={cellStyle}
            className={cn(
              "px-2.5 py-1.5 font-mono text-xs font-semibold text-foreground truncate",
              frozenClass,
            )}
            title={row.vehicleNo}
          >
            {row.vehicleNo}
          </td>
        );
      case "employeeNo":
        return (
          <td
            key={col.id}
            style={cellStyle}
            className={cn(
              "px-2.5 py-1.5 text-muted-foreground font-mono text-xs truncate",
              frozenClass,
            )}
            title={employeeNo}
          >
            {employeeNo}
          </td>
        );
      case "imei":
        return (
          <td
            key={col.id}
            style={cellStyle}
            className={cn(
              "px-2.5 py-1.5 text-muted-foreground font-mono text-[11px] tracking-wide truncate",
              frozenClass,
            )}
            title={imeiNo}
          >
            {imeiNo}
          </td>
        );
      case "startLocation":
        return (
          <td
            key={col.id}
            style={cellStyle}
            className={cn(
              "px-2.5 py-1.5 font-medium text-foreground truncate",
              frozenClass,
            )}
            title={row.startLocation}
          >
            {row.startLocation}
          </td>
        );
      case "startOdometer":
        return (
          <td
            key={col.id}
            style={cellStyle}
            className={cn(
              "px-2.5 py-1.5 text-right font-mono text-xs tabular-nums text-foreground truncate",
              frozenClass,
            )}
            title={startOdometer}
          >
            {startOdometer}
          </td>
        );
      case "firstIgnitionOn":
        return (
          <td
            key={col.id}
            style={cellStyle}
            className={cn(
              "px-2.5 py-1.5 text-muted-foreground font-mono text-[11px] truncate",
              frozenClass,
            )}
            title={firstIgnitionOn}
          >
            {firstIgnitionOn}
          </td>
        );
      case "distance":
        return (
          <td
            key={col.id}
            style={cellStyle}
            className={cn(
              "px-2.5 py-1.5 text-right font-mono text-xs font-bold text-blue-600 dark:text-blue-400 tabular-nums truncate",
              frozenClass,
            )}
            title={row.distance.toFixed(2)}
          >
            {row.distance.toFixed(2)}
          </td>
        );
      case "idleVsInactive": {
        const xVal = getMetricValue(row, chartConfig.xAxis);
        const yVal = getMetricValue(row, chartConfig.yAxis);
        const total = xVal + yVal;
        const xPct = total > 0 ? (xVal / total) * 100 : 50;
        const yPct = total > 0 ? (yVal / total) * 100 : 50;
        const xDisp = formatMetricDisplay(row, chartConfig.xAxis);
        const yDisp = formatMetricDisplay(row, chartConfig.yAxis);

        return (
          <td
            key={col.id}
            style={cellStyle}
            className={cn("px-2.5 py-1.5 truncate", frozenClass)}
          >
            <div
              className="flex items-center justify-center w-full min-w-[60px] max-w-[120px] mx-auto py-1"
              title={
                chartConfig.xAxis +
                ": " +
                xDisp +
                " (" +
                xPct.toFixed(0) +
                "%) | " +
                chartConfig.yAxis +
                ": " +
                yDisp +
                " (" +
                yPct.toFixed(0) +
                "%)"
              }
            >
              <div className="h-2 w-full bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden flex shadow-2xs">
                <div
                  style={{ width: xPct + "%" }}
                  className="bg-[#0089FF] h-full transition-all duration-300"
                />
                <div
                  style={{ width: yPct + "%" }}
                  className="bg-[#FF7A00] h-full transition-all duration-300"
                />
              </div>
            </div>
          </td>
        );
      }
      case "running":
        return (
          <td
            key={col.id}
            style={cellStyle}
            className={cn(
              "px-2.5 py-1.5 font-mono text-xs font-semibold text-emerald-600 dark:text-emerald-400 truncate",
              frozenClass,
            )}
            title={row.running}
          >
            {row.running}
          </td>
        );
      case "idle":
        return (
          <td
            key={col.id}
            style={cellStyle}
            className={cn(
              "px-2.5 py-1.5 font-mono text-xs font-medium text-amber-600 dark:text-amber-400 truncate",
              frozenClass,
            )}
            title={row.idle}
          >
            {row.idle}
          </td>
        );
      case "stop":
        return (
          <td
            key={col.id}
            style={cellStyle}
            className={cn(
              "px-2.5 py-1.5 font-mono text-xs font-medium text-rose-600 dark:text-rose-400 truncate",
              frozenClass,
            )}
            title={row.stop}
          >
            {row.stop}
          </td>
        );
      case "inactive":
        return (
          <td
            key={col.id}
            style={cellStyle}
            className={cn(
              "px-2.5 py-1.5 truncate text-muted-foreground",
              frozenClass,
            )}
            title="00:00:00"
          >
            00:00:00
          </td>
        );
      case "duration":
        return (
          <td
            key={col.id}
            style={cellStyle}
            className={cn(
              "px-2.5 py-1.5 truncate text-muted-foreground",
              frozenClass,
            )}
            title="24:00:00"
          >
            24:00:00
          </td>
        );
      case "workDuration":
        return (
          <td
            key={col.id}
            style={cellStyle}
            className={cn(
              "px-2.5 py-1.5 truncate text-muted-foreground",
              frozenClass,
            )}
            title="08:00:00"
          >
            08:00:00
          </td>
        );
      case "workingDays":
        return (
          <td
            key={col.id}
            style={cellStyle}
            className={cn("px-2.5 py-1.5 text-center truncate", frozenClass)}
            title="1"
          >
            1
          </td>
        );
      case "maxStoppage":
        return (
          <td
            key={col.id}
            style={cellStyle}
            className={cn(
              "px-2.5 py-1.5 truncate text-muted-foreground",
              frozenClass,
            )}
            title="04:15:00"
          >
            04:15:00
          </td>
        );
      case "noOfIdle":
        return (
          <td
            key={col.id}
            style={cellStyle}
            className={cn(
              "px-2.5 py-1.5 text-right tabular-nums truncate",
              frozenClass,
            )}
            title={String(noOfIdle)}
          >
            {noOfIdle}
          </td>
        );
      case "avgSpeed":
        return (
          <td
            key={col.id}
            style={cellStyle}
            className={cn(
              "px-2.5 py-1.5 text-right tabular-nums truncate",
              frozenClass,
            )}
            title={row.avgSpeed + " km/h"}
          >
            {row.avgSpeed}
          </td>
        );
      case "maxSpeed":
        return (
          <td
            key={col.id}
            style={cellStyle}
            className={cn(
              "px-2.5 py-1.5 text-right tabular-nums font-medium truncate",
              frozenClass,
            )}
            title={row.maxSpeed + " km/h"}
          >
            {row.maxSpeed}
          </td>
        );
      case "costDistance":
        return (
          <td
            key={col.id}
            style={cellStyle}
            className={cn(
              "px-2.5 py-1.5 text-right tabular-nums truncate font-medium",
              frozenClass,
            )}
            title={costDistance}
          >
            {costDistance}
          </td>
        );
      case "costDuration":
        return (
          <td
            key={col.id}
            style={cellStyle}
            className={cn(
              "px-2.5 py-1.5 text-right tabular-nums truncate font-medium",
              frozenClass,
            )}
            title={costDuration}
          >
            {costDuration}
          </td>
        );
      case "overSpeed":
        return (
          <td
            key={col.id}
            style={cellStyle}
            className={cn(
              "px-2.5 py-1.5 text-center truncate text-muted-foreground",
              frozenClass,
            )}
            title={overSpeedTimes}
          >
            {overSpeedTimes}
          </td>
        );
      case "alerts":
        return (
          <td
            key={col.id}
            style={cellStyle}
            className={cn(
              "px-2.5 py-1.5 text-right tabular-nums truncate",
              frozenClass,
            )}
            title={String(row.alerts)}
          >
            <span
              className={cn(
                "rounded px-1.5 py-0.5 font-medium",
                row.alerts > 4
                  ? "bg-danger/10 text-danger"
                  : "bg-muted text-muted-foreground",
              )}
            >
              {String(row.alerts).padStart(2, "0")}
            </span>
          </td>
        );
      case "endOdometer":
        return (
          <td
            key={col.id}
            style={cellStyle}
            className={cn(
              "px-2.5 py-1.5 text-right tabular-nums truncate",
              frozenClass,
            )}
            title={endOdometer}
          >
            {endOdometer}
          </td>
        );
      case "lastIgnitionOff":
        return (
          <td
            key={col.id}
            style={cellStyle}
            className={cn(
              "px-2.5 py-1.5 text-muted-foreground truncate",
              frozenClass,
            )}
            title={lastIgnitionOff}
          >
            {lastIgnitionOff}
          </td>
        );
      case "endLocation":
        return (
          <td
            key={col.id}
            style={cellStyle}
            className={cn("px-2.5 py-1.5 truncate", frozenClass)}
            title={row.endLocation}
          >
            {row.endLocation}
          </td>
        );
      case "playback":
        return (
          <td
            key={col.id}
            style={cellStyle}
            className={cn("px-2.5 py-1.5 text-center", frozenClass)}
          >
            <button
              type="button"
              aria-label={"Play trip playback for " + row.vehicleNo}
              onClick={() =>
                toast.success("Playback started", {
                  description:
                    row.vehicleNo +
                    " · " +
                    row.startLocation +
                    " → " +
                    row.endLocation,
                })
              }
              className="inline-flex h-5 w-5 items-center justify-center rounded border border-input bg-background text-muted-foreground transition-colors duration-150 hover:bg-brand hover:text-brand-foreground cursor-pointer"
            >
              <Play className="h-3 w-3" />
            </button>
          </td>
        );
      case "distanceUnit":
        return (
          <td
            key={col.id}
            style={cellStyle}
            className={cn(
              "px-2.5 py-1.5 text-center text-muted-foreground truncate",
              frozenClass,
            )}
          >
            km
          </td>
        );
      case "company":
        return (
          <td
            key={col.id}
            style={cellStyle}
            className={cn("px-2.5 py-1.5 truncate", frozenClass)}
            title={row.company}
          >
            {row.company}
          </td>
        );
      case "driver":
        return (
          <td
            key={col.id}
            style={cellStyle}
            className={cn(
              "px-2.5 py-1.5 truncate text-muted-foreground",
              frozenClass,
            )}
            title={row.driver}
          >
            {row.driver}
          </td>
        );
      default:
        return (
          <td
            key={col.id}
            style={cellStyle}
            className={cn(
              "px-2.5 py-1.5 text-muted-foreground truncate",
              frozenClass,
            )}
          >
            -
          </td>
        );
    }
  };

  return (
    <>
      <tr
        onDoubleClick={onDrill}
        title="Double-click to open daily summary"
        className={cn(
          "group cursor-pointer border-b border-border/40 transition-colors duration-150 text-xs",
          open
            ? "bg-blue-50/50 dark:bg-blue-950/30 font-medium"
            : "hover:bg-slate-50/80 dark:hover:bg-slate-800/40",
        )}
      >
        <td className="sticky left-0 z-10 w-10 min-w-[40px] max-w-[40px] bg-white dark:bg-slate-900 group-hover:bg-slate-50/70 dark:group-hover:bg-slate-800/40 px-3 py-2 text-center">
          <button
            type="button"
            onClick={onToggle}
            aria-expanded={open}
            aria-label={
              (open ? "Collapse" : "Expand") + " trips for " + row.vehicleNo
            }
            className="table-expand-btn inline-flex items-center justify-center p-0.5 bg-transparent border-0 text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 transition-colors cursor-pointer"
          >
            <ChevronRight
              className={cn(
                "h-4 w-4 stroke-[2.2] transition-transform duration-200",
                open && "rotate-90 text-[#0089FF]",
              )}
            />
          </button>
        </td>
        {columns.map((col, idx) => cellFor(col, idx))}
      </tr>
      {open ? (
        <tr className="border-b border-border bg-surface-muted">
          <td colSpan={colSpan} className="px-6 py-2">
            <table className="w-full text-[11px]">
              <thead>
                <tr className="text-left text-muted-foreground">
                  <th className="py-1 font-medium">Date</th>
                  <th className="py-1 font-medium">First ignition</th>
                  <th className="py-1 font-medium">Start location</th>
                  <th className="py-1 text-right font-medium">Distance</th>
                  <th className="py-1 font-medium">Running</th>
                  <th className="py-1 font-medium">Idle</th>
                  <th className="py-1 font-medium">Stop</th>
                  <th className="py-1 text-right font-medium">Alerts</th>
                  <th className="py-1 font-medium">Last ignition</th>
                  <th className="py-1 font-medium">End location</th>
                  <th className="py-1 font-medium text-center">Playback</th>
                </tr>
              </thead>
              <tbody>
                {row.trips.map((t, i) => (
                  <tr
                    key={row.id + "-" + i}
                    className="border-t border-border/60"
                  >
                    <td className="py-1">{t.date}</td>
                    <td className="py-1">{t.firstIgnitionOn}</td>
                    <td className="py-1">{t.startLocation}</td>
                    <td className="py-1 text-right tabular-nums">
                      {t.distance.toFixed(2)}
                    </td>
                    <td className="py-1">{t.running}</td>
                    <td className="py-1">{t.idle}</td>
                    <td className="py-1">{t.stop}</td>
                    <td className="py-1 text-right tabular-nums">{t.alerts}</td>
                    <td className="py-1">{t.lastIgnitionOn}</td>
                    <td className="py-1">{t.endLocation}</td>
                    <td className="py-1 text-center">
                      <button
                        type="button"
                        aria-label={
                          "Play trip " + (i + 1) + " for " + row.vehicleNo
                        }
                        onClick={() =>
                          toast.success("Playback started", {
                            description:
                              row.vehicleNo +
                              " · " +
                              t.startLocation +
                              " → " +
                              t.endLocation,
                          })
                        }
                        className="inline-flex h-5 w-5 items-center justify-center rounded border border-input bg-background text-muted-foreground transition-colors duration-150 hover:bg-brand hover:text-brand-foreground cursor-pointer"
                      >
                        <Play className="h-3 w-3" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </td>
        </tr>
      ) : null}
    </>
  );
}
