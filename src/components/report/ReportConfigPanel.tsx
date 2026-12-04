import {
  Bookmark,
  BookmarkPlus,
  Check,
  ChevronDown,
  ChevronRight,
  ChevronsUpDown,
  Download,
  FileCode,
  FileSpreadsheet,
  FileText,
  Maximize2,
  Minimize2,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  BRANCHES,
  COMPANIES,
  COMPARATORS,
  DURATION_UNITS,
  VEHICLE_BRANDS,
  VEHICLE_MODELS,
  VEHICLE_TYPES,
  getBranchesForCompanies,
  getGroupsForBranches,
  getVehiclesForBranches,
} from "@/data/reports";
import { fleetObjects } from "@/data/fleet";
import { useSidebarState } from "@/lib/useSidebarState";
import { cn } from "@/lib/utils";

export type ReportFilters = {
  durationStatus: string;
  durationCompare: string;
  durationUnit: string;
  durationValue: string;
  distanceCompare: string;
  distanceValue: string;
  durationFormat: "hhmm" | "decimal";
  datePreset: string;
  from: string;
  to: string;
  enableTimeRange?: boolean;
  fromTime?: string;
  toTime?: string;
  companies?: string[];
  branches?: string[];
  groups?: string[];
  types?: string[];
  brands?: string[];
  models?: string[];
  objects: string[];
};

export const DEFAULT_FILTERS: ReportFilters = {
  durationStatus: "All",
  durationCompare: "Greater Than",
  durationUnit: "Hour",
  durationValue: "",
  distanceCompare: "Greater Than",
  distanceValue: "",
  durationFormat: "hhmm",
  datePreset: "Today",
  from: "2026-09-02",
  to: "2026-09-02",
  enableTimeRange: true,
  fromTime: "00:00",
  toTime: "23:59",
  companies: [],
  branches: [],
  groups: [],
  types: [],
  brands: [],
  models: [],
  objects: [],
};

export interface SavedFilterPreset {
  id: string;
  name: string;
  createdAt: string;
  filters: Partial<ReportFilters>;
}

export interface ReportFilterVehicleItem {
  id: string;
  name: string;
  imei: string;
  driver?: string;
}

export interface ReportFilterDataSource {
  companies: string[];
  companyBranchesMap: Record<string, string[]>;
  branchVehiclesMap: Record<string, ReportFilterVehicleItem[]>;
  groups?: string[];
  types?: string[];
  brands?: string[];
  models?: string[];
  savedPresets?: SavedFilterPreset[];
  storageKey?: string;
}

export const DEFAULT_SAVED_PRESETS: SavedFilterPreset[] = [
  {
    id: "preset-hp-fleet",
    name: "HP Branch Heavy Fleet",
    createdAt: "2026-10-15",
    filters: {
      companies: ["FleetCorp"],
      branches: ["HP Branch 1"],
      types: ["Truck"],
      distanceCompare: "Greater Than",
      distanceValue: "50",
      durationCompare: "Greater Than",
      durationUnit: "Hour",
      durationValue: "2",
      objects: ["v1", "v2"],
    },
  },
  {
    id: "preset-long-distance",
    name: "Long Distance Haul (>100km)",
    createdAt: "2026-10-28",
    filters: {
      durationCompare: "Greater Than",
      durationUnit: "Hour",
      durationValue: "4",
      distanceCompare: "Greater Than",
      distanceValue: "100",
      objects: [],
    },
  },
];

function getFilterSummaryText(f: Partial<ReportFilters>): string {
  const parts = [];
  if (f.objects && f.objects.length > 0) {
    parts.push(`${f.objects.length} vehicles`);
  }
  if (f.branches && f.branches.length > 0) {
    parts.push(f.branches.join(", "));
  }
  if (f.types && f.types.length > 0) {
    parts.push(f.types.join(", "));
  }
  if (f.distanceValue) {
    parts.push(`Dist ${f.distanceCompare === "Greater Than" ? ">" : "<"} ${f.distanceValue}km`);
  }
  if (f.durationValue) {
    parts.push(`Dur ${f.durationCompare === "Greater Than" ? ">" : "<"} ${f.durationValue}${f.durationUnit ? f.durationUnit.charAt(0).toLowerCase() : "h"}`);
  }
  return parts.length > 0 ? parts.join(" • ") : "All vehicles (no extra filters)";
}

export type ExportFormat = "XLS" | "PDF" | "CSV";
export type ExportScope = "summary" | "detail";

/**
 * Single Select Dropdown visually matching the report design system:
 * - h-7.5 sleek trigger
 * - Clear placeholder
 * - Checkmark indicator on active item
 * - Floating popover with custom scrollbar
 */
function SelectDropdown({
  value,
  options,
  onChange,
  className,
  placeholder,
}: {
  value: string;
  options: string[];
  onChange: (v: string) => void;
  className?: string;
  placeholder?: string;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    if (open) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [open]);

  return (
    <div ref={ref} className={cn("relative", className)}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className={cn(
          "flex h-9 w-full items-center justify-between rounded-lg border border-input/80 bg-background px-3 text-xs shadow-2xs transition-all hover:border-[#0089FF]/60 hover:bg-muted/40 focus:outline-none focus:ring-2 focus:ring-[#0089FF]/20 focus:border-[#0089FF] cursor-pointer select-none",
          open && "border-[#0089FF] ring-2 ring-[#0089FF]/20 bg-muted/40",
        )}
      >
        <span
          className={cn(
            "truncate",
            value
              ? "text-foreground font-medium"
              : "text-muted-foreground/60 font-medium italic",
          )}
        >
          {value || placeholder || "Select"}
        </span>
        <ChevronDown
          className={cn(
            "h-3.5 w-3.5 text-muted-foreground shrink-0 opacity-70 transition-transform duration-200 ml-1",
            open && "rotate-180",
          )}
        />
      </button>

      {open && (
        <div className="absolute top-full left-0 right-0 z-50 mt-1 max-h-52 overflow-y-auto rounded-lg border border-border/80 bg-popover/95 backdrop-blur-md p-1 shadow-xl animate-in fade-in-0 zoom-in-95 select-none custom-scrollbar">
          {options.map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => {
                onChange(opt);
                setOpen(false);
              }}
              className={cn(
                "flex w-full items-center justify-between rounded-md px-2 py-1.5 text-left text-xs transition-colors cursor-pointer select-none",
                value === opt
                  ? "bg-muted font-semibold text-foreground"
                  : "text-foreground hover:bg-muted/80 font-medium",
              )}
            >
              <span className="truncate">{opt}</span>
              {value === opt && (
                <Check className="h-3.5 w-3.5 text-[#0089FF] shrink-0" />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * Universal Multi-Select Dropdown matching the title frame styling visually:
 * - h-7.5 sleek trigger
 * - FirstItem +Count formatted display
 * - Real-time search box
 * - Select all checkbox
 * - Red warning message when 0 items selected
 * - Clear / Cancel / Apply footer
 */
function UniversalMultiSelectDropdown({
  label,
  selected,
  options,
  onChange,
  className,
  placeholder,
}: {
  label: string;
  selected: string[];
  options: string[];
  onChange: (next: string[]) => void;
  className?: string;
  placeholder?: string;
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [draft, setDraft] = useState<string[]>(selected);
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (open) {
      setDraft(selected);
      setSearch("");
    }
  }, [open, selected]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    if (open) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [open]);

  const filteredOptions = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return options;
    return options.filter((opt) => opt.toLowerCase().includes(q));
  }, [options, search]);

  const isAllDraftSelected =
    filteredOptions.length > 0 &&
    filteredOptions.every((opt) => draft.includes(opt));

  const toggleDraft = (opt: string) => {
    if (draft.includes(opt)) {
      setDraft(draft.filter((s) => s !== opt));
    } else {
      setDraft([...draft, opt]);
    }
  };

  const toggleAllDraft = () => {
    if (isAllDraftSelected) {
      setDraft(draft.filter((s) => !filteredOptions.includes(s)));
    } else {
      setDraft([...new Set([...draft, ...filteredOptions])]);
    }
  };

  const handleApply = () => {
    onChange(draft);
    setOpen(false);
  };

  const handleCancel = () => {
    setDraft(selected);
    setOpen(false);
  };

  const handleClear = () => {
    setDraft([]);
  };

  return (
    <div ref={ref} className={cn("relative", className)}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className={cn(
          "flex h-9 w-full items-center justify-between rounded-lg border border-input/80 bg-background px-3 text-xs shadow-2xs transition-all hover:border-[#0089FF]/60 hover:bg-muted/40 focus:outline-none focus:ring-2 focus:ring-[#0089FF]/20 focus:border-[#0089FF] cursor-pointer select-none",
          open && "border-[#0089FF] ring-2 ring-[#0089FF]/20 bg-muted/40",
        )}
      >
        <div className="flex items-center min-w-0 flex-1 overflow-hidden">
          {!selected || selected.length === 0 ? (
            <span className="text-muted-foreground/60 font-medium italic truncate">
              {placeholder || `Select ${label}`}
            </span>
          ) : (
            <>
              <span className="text-foreground font-medium truncate">
                {selected[0]}
              </span>
              {selected.length > 1 && (
                <span className="ml-1.5 inline-flex items-center px-1.5 py-0.2 rounded text-[10px] font-medium bg-[#0089FF]/10 text-[#0089FF] border border-[#0089FF]/20 shrink-0">
                  +{selected.length - 1}
                </span>
              )}
            </>
          )}
        </div>
        <ChevronDown
          className={cn(
            "h-3.5 w-3.5 text-muted-foreground shrink-0 opacity-70 transition-transform duration-200 ml-1",
            open && "rotate-180",
          )}
        />
      </button>

      {open && (
        <div className="absolute top-full left-0 right-0 z-50 mt-1 w-full rounded-xl border border-border/80 bg-popover/95 backdrop-blur-md shadow-2xl animate-in fade-in-0 zoom-in-95 select-none overflow-hidden flex flex-col">
          {/* Header Row */}
          <div className="p-2.5 pb-2 border-b border-border/60 bg-muted/20 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-foreground">
                Select {label}
              </span>
              <span className="text-[10px] font-semibold text-[#0089FF] bg-[#0089FF]/10 px-2 py-0.5 rounded-full">
                {draft.length} selected
              </span>
            </div>

            {/* Search Box */}
            <div className="flex h-7 items-center gap-1.5 rounded-md border border-input bg-background px-2 shadow-2xs focus-within:ring-2 focus-within:ring-[#0089FF]/20 focus-within:border-[#0089FF] transition-all">
              <Search className="h-3 w-3 text-muted-foreground shrink-0" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={`Search ${label.toLowerCase()}...`}
                className="h-full flex-1 bg-transparent text-xs text-foreground placeholder:text-muted-foreground/60 focus:outline-none font-medium"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="rounded-md p-0.5 text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  <X className="h-2.5 w-2.5" />
                </button>
              )}
            </div>
          </div>

          {/* Select All Checkbox */}
          <div className="px-3 py-1.5 border-b border-border/60 flex items-center justify-between bg-muted/10">
            <label className="flex items-center gap-2 cursor-pointer select-none w-full text-xs font-semibold text-foreground">
              <input
                type="checkbox"
                checked={isAllDraftSelected}
                onChange={toggleAllDraft}
                className="h-3.5 w-3.5 rounded border-input text-brand focus:ring-brand accent-[#0089FF] cursor-pointer"
              />
              <span>Select All</span>
            </label>
          </div>

          {/* Options List */}
          <div className="max-h-48 overflow-y-auto p-1 space-y-0.5 custom-scrollbar">
            {filteredOptions.map((opt) => {
              const isChecked = draft.includes(opt);
              return (
                <label
                  key={opt}
                  className="flex items-center gap-2 rounded-md px-2 py-1.5 text-xs text-foreground transition-colors cursor-pointer select-none hover:bg-muted/80 font-medium"
                >
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => toggleDraft(opt)}
                    className="rounded border-input text-[#0089FF] cursor-pointer h-3.5 w-3.5 accent-[#0089FF]"
                  />
                  <span className={cn("truncate", isChecked && "font-semibold text-foreground")}>
                    {opt}
                  </span>
                </label>
              );
            })}

            {filteredOptions.length === 0 && (
              <div className="p-3 text-center text-xs text-muted-foreground italic">
                No {label.toLowerCase()} found
              </div>
            )}
          </div>

          {/* Footer Toolbar */}
          <div className="p-2 px-3 border-t border-border/70 flex items-center justify-between bg-muted/20">
            <button
              type="button"
              onClick={handleClear}
              className="text-xs text-muted-foreground hover:text-foreground font-semibold cursor-pointer transition-colors"
            >
              Clear
            </button>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleCancel}
                className="px-2.5 py-1 text-xs rounded-md border border-border/80 bg-background hover:bg-muted font-medium text-foreground cursor-pointer transition-all active:scale-98 shadow-2xs"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleApply}
                className="px-3.5 py-1 text-xs rounded-md font-semibold text-white bg-[#0089FF] hover:bg-[#0070d6] shadow-xs transition-all active:scale-98 cursor-pointer"
              >
                Apply
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function ReportConfigPanel({
  open,
  onClose,
  filters,
  onChange,
  objectOptions,
  onApply,
  onExport,
  dataSource,
}: {
  open: boolean;
  onClose: () => void;
  filters: ReportFilters;
  onChange: (patch: Partial<ReportFilters>) => void;
  objectOptions: { id: string; label: string; imei: string; branch: string }[];
  onApply: () => void;
  onExport?: (format: ExportFormat, scope: ExportScope) => void;
  dataSource?: ReportFilterDataSource;
}) {
  const { isCollapsed } = useSidebarState();
  const selectedCompanies = filters.companies || [];
  const selectedBranches = filters.branches || [];
  const selectedGroups = filters.groups || [];
  const selectedTypes = filters.types || [];
  const selectedVehicleIds = filters.objects || [];

  const presetStorageKey =
    dataSource?.storageKey || "trakzee_report_saved_filters";
  const initialPresets = dataSource?.savedPresets || DEFAULT_SAVED_PRESETS;

  // Filter Overlay Popover State
  const [filterOverlayOpen, setFilterOverlayOpen] = useState(false);

  // Saved Filters State
  const [savedFilters, setSavedFilters] = useState<SavedFilterPreset[]>(() => {
    if (typeof window !== "undefined") {
      try {
        const stored = localStorage.getItem(presetStorageKey);
        if (stored) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed) && parsed.length > 0) {
            return parsed;
          }
        }
      } catch (e) {
        console.error("Failed to read saved filters from localStorage", e);
      }
    }
    return initialPresets;
  });

  const [selectedSavedFilterId, setSelectedSavedFilterId] = useState<string | null>(null);
  const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [savePresetName, setSavePresetName] = useState("");

  // Sync savedFilters to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(presetStorageKey, JSON.stringify(savedFilters));
    } catch (e) {
      console.error("Failed to write saved filters to localStorage", e);
    }
  }, [savedFilters, presetStorageKey]);

  const selectedSavedFilter = useMemo(() => {
    return savedFilters.find((f) => f.id === selectedSavedFilterId) || null;
  }, [savedFilters, selectedSavedFilterId]);

  const handleApplySavedPreset = (preset: SavedFilterPreset) => {
    setSelectedSavedFilterId(preset.id);
    onChange({
      ...preset.filters,
    });
    toast.success(`Loaded filter preset: "${preset.name}"`);
  };

  const handleSavePresetSubmit = () => {
    const trimmed = savePresetName.trim();
    if (!trimmed) {
      toast.error("Please enter a preset name");
      return;
    }

    const existingIndex = savedFilters.findIndex(
      (f) => f.name.toLowerCase() === trimmed.toLowerCase()
    );

    const newPreset: SavedFilterPreset = {
      id: existingIndex >= 0 ? savedFilters[existingIndex].id : `preset-${Date.now()}`,
      name: trimmed,
      createdAt: new Date().toISOString().slice(0, 10),
      filters: {
        companies: filters.companies || [],
        branches: filters.branches || [],
        groups: filters.groups || [],
        types: filters.types || [],
        brands: filters.brands || [],
        models: filters.models || [],
        durationCompare: filters.durationCompare,
        durationUnit: filters.durationUnit,
        durationValue: filters.durationValue,
        distanceCompare: filters.distanceCompare,
        distanceValue: filters.distanceValue,
        objects: filters.objects || [],
      },
    };

    if (existingIndex >= 0) {
      const next = [...savedFilters];
      next[existingIndex] = newPreset;
      setSavedFilters(next);
      toast.success(`Updated preset: "${trimmed}"`);
    } else {
      setSavedFilters([newPreset, ...savedFilters]);
      toast.success(`Filter preset "${trimmed}" saved`);
    }

    setSelectedSavedFilterId(newPreset.id);
    setIsSaveModalOpen(false);
    setSavePresetName("");
  };

  const handleDeletePreset = (id: string, name: string) => {
    setSavedFilters((prev) => prev.filter((p) => p.id !== id));
    if (selectedSavedFilterId === id) {
      setSelectedSavedFilterId(null);
    }
    toast.success(`Deleted preset: "${name}"`);
  };

  const resolveBranchesForCompanies = useCallback(
    (comps: string[]): string[] => {
      if (!dataSource) return getBranchesForCompanies(comps);
      const map = dataSource.companyBranchesMap;
      if (!comps || comps.length === 0 || comps.includes("All")) {
        const all = new Set<string>();
        Object.values(map).forEach((bList) =>
          bList.forEach((b) => all.add(b)),
        );
        return Array.from(all);
      }
      const set = new Set<string>();
      for (const c of comps) {
        (map[c] || []).forEach((b) => set.add(b));
      }
      return Array.from(set);
    },
    [dataSource],
  );

  const resolveVehiclesForBranches = useCallback(
    (brs: string[]) => {
      if (!dataSource) return getVehiclesForBranches(brs);
      const map = dataSource.branchVehiclesMap;
      const target =
        !brs || brs.length === 0 || brs.includes("All")
          ? Object.keys(map)
          : brs;
      const out: (ReportFilterVehicleItem & { branch: string })[] = [];
      for (const b of target) {
        for (const v of map[b] || []) {
          out.push({ ...v, branch: b });
        }
      }
      return out;
    },
    [dataSource],
  );

  // 1. Company Options
  const companyOptions = useMemo(() => {
    if (dataSource) return dataSource.companies.filter((c) => c !== "All");
    return COMPANIES.filter((c) => c !== "All");
  }, [dataSource]);

  // 2. Available Branches dynamically filtered by selected companies
  const availableBranches = useMemo(() => {
    return resolveBranchesForCompanies(selectedCompanies);
  }, [resolveBranchesForCompanies, selectedCompanies]);

  const branchOptions = availableBranches;

  // 3. Group Options dynamically filtered by selected branches
  const availableGroups = useMemo(() => {
    if (dataSource?.groups) return dataSource.groups;
    return getGroupsForBranches(selectedBranches);
  }, [dataSource, selectedBranches]);

  const groupOptions = useMemo(() => {
    return availableGroups.length > 0
      ? availableGroups
      : ["HP Group", "Trucks", "Buses", "Cars", "Cold Chain"];
  }, [availableGroups]);

  // 4. Type Options
  const typeOptions = useMemo(() => {
    if (dataSource?.types) return dataSource.types;
    return VEHICLE_TYPES.filter((t) => t !== "All");
  }, [dataSource]);

  // 5. Brand Options
  const brandOptions = useMemo(() => {
    if (dataSource?.brands) return dataSource.brands;
    return [
      "Ashok Leyland",
      ...VEHICLE_BRANDS.filter((b) => b !== "All" && b !== "Ashok Leyland"),
    ];
  }, [dataSource]);

  // 6. Model Options
  const modelOptions = useMemo(() => {
    if (dataSource?.models) return dataSource.models;
    return [
      "10 Wheel",
      ...VEHICLE_MODELS.filter((m) => m !== "All" && m !== "10 Wheel"),
    ];
  }, [dataSource]);

  // 7. Active Branches taking selection and available branches into account
  const activeBranches = useMemo(() => {
    if (
      !selectedBranches ||
      selectedBranches.length === 0 ||
      selectedBranches.includes("All")
    ) {
      return availableBranches;
    }
    const valid = selectedBranches.filter((b) => availableBranches.includes(b));
    return valid.length > 0 ? valid : availableBranches;
  }, [selectedBranches, availableBranches]);

  // 8. Dynamically filter vehicles based on active branches
  const allFilteredVehicles = useMemo(() => {
    return resolveVehiclesForBranches(activeBranches);
  }, [resolveVehiclesForBranches, activeBranches]);

  const allFilteredVehicleIds = useMemo(() => {
    return allFilteredVehicles.map((v) => v.id);
  }, [allFilteredVehicles]);

  // Active Secondary Filter Count for Badge
  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (selectedCompanies.length > 0 && !selectedCompanies.includes("All"))
      count++;
    if (selectedBranches.length > 0 && !selectedBranches.includes("All"))
      count++;
    return count;
  }, [selectedCompanies, selectedBranches]);

  // Cascading Company and Branch change handlers
  const handleCompanyChange = (companies: string[]) => {
    const newAvailBranches = resolveBranchesForCompanies(companies);
    const nextBranches = (filters.branches || []).filter((b) =>
      newAvailBranches.includes(b),
    );
    const newAvailVehicles = resolveVehiclesForBranches(
      nextBranches.length > 0 ? nextBranches : newAvailBranches,
    );
    const newAvailVehicleIds = newAvailVehicles.map((v) => v.id);
    const nextObjects = (filters.objects || []).filter((id) =>
      newAvailVehicleIds.includes(id),
    );
    onChange({
      companies,
      branches: nextBranches,
      objects: nextObjects,
    });
  };

  const handleBranchChange = (branches: string[]) => {
    const newAvailVehicles = resolveVehiclesForBranches(
      branches.length > 0 ? branches : availableBranches,
    );
    const newAvailVehicleIds = newAvailVehicles.map((v) => v.id);
    const nextObjects = (filters.objects || []).filter((id) =>
      newAvailVehicleIds.includes(id),
    );
    onChange({
      branches,
      objects: nextObjects,
    });
  };

  // Vehicle Search State
  const [vehicleSearch, setVehicleSearch] = useState("");

  // Vehicle list height resizer state (allows user to drag or toggle size bigger/smaller)
  const [vehicleListHeight, setVehicleListHeight] = useState<number>(190);
  const isResizingVehicleList = useRef(false);
  const resizeStartY = useRef(0);
  const resizeStartHeight = useRef(190);

  const startResizeVehicleList = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      isResizingVehicleList.current = true;
      resizeStartY.current = e.clientY;
      resizeStartHeight.current = vehicleListHeight;

      const handleMouseMove = (event: MouseEvent) => {
        if (!isResizingVehicleList.current) return;
        const delta = event.clientY - resizeStartY.current;
        const newHeight = Math.min(
          Math.max(resizeStartHeight.current + delta, 100),
          550,
        );
        setVehicleListHeight(newHeight);
      };

      const handleMouseUp = () => {
        isResizingVehicleList.current = false;
        document.removeEventListener("mousemove", handleMouseMove);
        document.removeEventListener("mouseup", handleMouseUp);
        document.body.style.cursor = "";
        document.body.style.userSelect = "";
      };

      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleMouseUp);
      document.body.style.cursor = "ns-resize";
      document.body.style.userSelect = "none";
    },
    [vehicleListHeight],
  );

  // Branch Accordion Open/Collapsed State
  const [openBranchGroups, setOpenBranchGroups] = useState<string[]>(() => [
    ...(dataSource ? Object.keys(dataSource.branchVehiclesMap) : []),
    "Indonesia",
    "Thailand",
    "Valsad",
    "Planet Eco AL Khabaisi",
    "Planet Eco AL Nakheel",
    "HP Branch 1",
    "HP Branch 2",
    "Delhi Branch",
    "Mumbai Branch",
    "Planet Eco Abu Dhabi",
    "Planet Eco Ajman",
  ]);

  // Group vehicles by Branch for the tree view
  const groupedVehicles = useMemo(() => {
    const q = vehicleSearch.trim().toLowerCase();
    const map = new Map<
      string,
      { id: string; name: string; imei: string; branch: string; driver?: string }[]
    >();

    for (const branch of activeBranches) {
      const vList = allFilteredVehicles.filter((v) => v.branch === branch);
      const matched = vList.filter((v) => {
        if (!q) return true;
        const matchName = v.name.toLowerCase().includes(q);
        const matchImei = v.imei.toLowerCase().includes(q);
        const matchBranch = v.branch.toLowerCase().includes(q);
        const matchDriver = (v.driver || "").toLowerCase().includes(q);
        return matchName || matchImei || matchBranch || matchDriver;
      });
      if (matched.length > 0) {
        map.set(branch, matched);
      }
    }

    return Array.from(map.entries()).map(([branch, vehicles]) => ({
      branch,
      vehicles,
    }));
  }, [activeBranches, allFilteredVehicles, vehicleSearch]);

  const allVehiclesSelected =
    allFilteredVehicleIds.length > 0 &&
    allFilteredVehicleIds.every((id) => selectedVehicleIds.includes(id));

  const someVehiclesSelected =
    selectedVehicleIds.length > 0 && !allVehiclesSelected;

  const toggleSelectAllVehicles = () => {
    if (allVehiclesSelected) {
      onChange({ objects: [] });
    } else {
      onChange({ objects: allFilteredVehicleIds });
    }
  };

  const toggleBranchVehicles = (branchVehicles: { id: string }[]) => {
    const branchIds = branchVehicles.map((v) => v.id);
    const allInBranchSelected = branchIds.every((id) =>
      selectedVehicleIds.includes(id),
    );

    if (allInBranchSelected) {
      onChange({
        objects: selectedVehicleIds.filter((id) => !branchIds.includes(id)),
      });
    } else {
      onChange({
        objects: Array.from(new Set([...selectedVehicleIds, ...branchIds])),
      });
    }
  };

  const toggleVehicle = (id: string) => {
    if (selectedVehicleIds.includes(id)) {
      onChange({ objects: selectedVehicleIds.filter((vId) => vId !== id) });
    } else {
      onChange({ objects: [...selectedVehicleIds, id] });
    }
  };

  const toggleBranchAccordion = (branch: string) => {
    setOpenBranchGroups((prev) =>
      prev.includes(branch)
        ? prev.filter((b) => b !== branch)
        : [...prev, branch],
    );
  };

  const toggleAllBranchAccordions = () => {
    if (openBranchGroups.length === groupedVehicles.length) {
      setOpenBranchGroups([]);
    } else {
      setOpenBranchGroups(groupedVehicles.map((g) => g.branch));
    }
  };

  const handleReset = () => {
    setSelectedSavedFilterId(null);
    onChange({
      companies: [],
      branches: [],
      groups: [],
      types: [],
      brands: [],
      models: [],
      durationCompare: "Greater Than",
      durationUnit: "Hour",
      durationValue: "",
      distanceCompare: "Greater Than",
      distanceValue: "",
      objects: [],
    });
    setVehicleSearch("");
    toast.info("Report filter options reset to default");
  };

  const handleDrawerApply = () => {
    onApply();
    onClose();
  };

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  return (
    <>
      {/* Side Panel Backdrop with layer blur in the background matching Schedule Report */}
      {open ? (
        <button
          type="button"
          aria-label="Close filter panel"
          onClick={onClose}
          className={cn(
            "fixed top-[45px] bottom-0 right-0 z-40 bg-black/40 backdrop-blur-sm transition-all duration-300 cursor-pointer animate-in fade-in duration-200",
            isCollapsed ? "left-0 sm:left-[60px]" : "left-0 sm:left-[200px]"
          )}
        />
      ) : null}

      {/* Standard Side Panel Drawer matching Schedule Report reference */}
      <aside
        aria-hidden={!open}
        aria-label="Report filter options"
        className={cn(
          "fixed right-0 top-[45px] bottom-0 z-50 flex w-full max-w-[460px] xl:max-w-[480px] flex-col border-l border-border bg-background shadow-2xl transition-transform duration-300 ease-out overflow-hidden select-none",
          open ? "translate-x-0" : "pointer-events-none translate-x-full",
        )}
      >
        {/* Standardized 56px Header matching Schedule Report reference */}
        <header className="flex h-[56px] items-center justify-between border-b border-border px-6 bg-background select-none shrink-0">
          <h2 className="text-[16px] font-semibold tracking-tight text-foreground truncate">
            Filter Options
          </h2>
          <button
            type="button"
            aria-label="Close filter"
            onClick={onClose}
            className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </header>

        {/* Main Body: Scrollable with top filter bar, chips, vehicle list box, and form dropdowns below */}
        <div className="flex-1 min-h-0 overflow-y-auto p-5 space-y-4 custom-scrollbar">
          {/* 0. Saved Filter Presets Dropdown Bar */}
          <div className="rounded-xl border border-border/80 bg-slate-50/70 dark:bg-slate-900/40 p-2.5 shadow-2xs space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <Bookmark className="h-3.5 w-3.5 text-[#0089FF]" />
                <span className="text-[11px] font-semibold text-foreground">Saved Filter Preset</span>
              </div>
              {selectedSavedFilter ? (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Active Preset
                </span>
              ) : (
                <span className="text-[10px] font-medium text-muted-foreground/70 italic">
                  Custom / Unsaved
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              <div className="relative flex-1 min-w-0">
                <SelectDropdown
                  value={selectedSavedFilter?.name || ""}
                  options={savedFilters.map((f) => f.name)}
                  onChange={(presetName) => {
                    const match = savedFilters.find((f) => f.name === presetName);
                    if (match) {
                      handleApplySavedPreset(match);
                    }
                  }}
                  placeholder={
                    savedFilters.length > 0
                      ? `Select saved preset (${savedFilters.length} available)...`
                      : "No saved presets yet"
                  }
                />
              </div>

              {selectedSavedFilter && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedSavedFilterId(null);
                    toast.info("Unlinked saved preset (filters kept)");
                  }}
                  title="Unlink active preset"
                  className="h-9 px-2 text-[11px] font-medium rounded-lg border border-border/80 bg-background hover:bg-muted text-muted-foreground hover:text-foreground transition-colors cursor-pointer shrink-0"
                >
                  Unlink
                </button>
              )}
            </div>
          </div>

          {/* 1. Top Search Bar with Embedded Filter/Edit Button */}
          <div className="relative shrink-0">
            <div className="flex h-9 items-center gap-2 rounded-lg border border-input/80 bg-background px-3 shadow-2xs focus-within:ring-2 focus-within:ring-[#0089FF]/20 focus-within:border-[#0089FF] hover:border-[#0089FF]/60 transition-all">
              <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
              <input
                type="text"
                value={vehicleSearch}
                onChange={(e) => setVehicleSearch(e.target.value)}
                placeholder="Select vehicle"
                aria-label="Search vehicles"
                className="h-full flex-1 bg-transparent text-xs font-medium text-foreground placeholder:font-medium placeholder:italic placeholder:text-muted-foreground/60 focus:outline-none min-w-0"
              />

              {vehicleSearch && (
                <button
                  type="button"
                  onClick={() => setVehicleSearch("")}
                  className="text-muted-foreground hover:text-foreground cursor-pointer p-0.5 rounded mr-0.5"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}

              {/* Filter Button */}
              <button
                type="button"
                onClick={() => setFilterOverlayOpen(!filterOverlayOpen)}
                className="flex items-center gap-1 px-1.5 py-1 text-xs font-semibold text-[#0089FF] hover:text-[#0070d6] transition-colors cursor-pointer select-none shrink-0 active:scale-95"
                title="Filter by Company and Branch"
              >
                <SlidersHorizontal className="h-3.5 w-3.5 text-[#0089FF]" />
                <span>Filter</span>
                {activeFilterCount > 0 && (
                  <span className="px-1.5 py-0.2 rounded-full text-[9px] font-bold leading-tight bg-[#0089FF] text-white">
                    {activeFilterCount}
                  </span>
                )}
              </button>
            </div>

            {/* Floating Filter Options Overlay Popover for Company and Branch */}
            {filterOverlayOpen && (
              <>
                <div
                  className="fixed inset-0 z-40 bg-black/10"
                  onClick={() => setFilterOverlayOpen(false)}
                />
                <div className="absolute top-full left-0 right-0 z-50 mt-1.5 rounded-xl border border-border/80 bg-card p-4 shadow-2xl backdrop-blur-xl animate-in fade-in-0 zoom-in-95 space-y-3 custom-scrollbar">
                  {/* Company */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-semibold text-foreground">
                      Company
                    </label>
                    <UniversalMultiSelectDropdown
                      label="Company"
                      selected={selectedCompanies}
                      options={companyOptions}
                      onChange={handleCompanyChange}
                      placeholder="Select Company"
                    />
                  </div>

                  {/* Branch */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-semibold text-foreground">
                      Branch
                    </label>
                    <UniversalMultiSelectDropdown
                      label="Branch"
                      selected={selectedBranches}
                      options={branchOptions}
                      onChange={handleBranchChange}
                      placeholder="Select Branch"
                    />
                  </div>

                  {/* Overlay Footer */}
                  <div className="flex items-center justify-between pt-2 border-t border-border/60">
                    <button
                      type="button"
                      onClick={() => {
                        const allVehicles = resolveVehiclesForBranches(
                          dataSource
                            ? Object.keys(dataSource.branchVehiclesMap)
                            : BRANCHES,
                        );
                        const allIds = allVehicles.map((v) => v.id);
                        const nextObjects = (filters.objects || []).filter((id) =>
                          allIds.includes(id),
                        );
                        onChange({
                          companies: [],
                          branches: [],
                          objects: nextObjects,
                        });
                      }}
                      className="text-xs text-muted-foreground hover:text-foreground font-semibold cursor-pointer transition-colors"
                    >
                      Reset
                    </button>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setFilterOverlayOpen(false)}
                        className="px-2.5 py-1 text-xs rounded-md border border-border/80 bg-background hover:bg-muted font-medium text-foreground cursor-pointer transition-all active:scale-98 shadow-2xs"
                      >
                        Close
                      </button>
                      <button
                        type="button"
                        onClick={() => setFilterOverlayOpen(false)}
                        className="px-3.5 py-1 rounded-md bg-[#0089FF] text-white text-xs font-semibold hover:bg-[#0070d6] cursor-pointer shadow-xs transition-all active:scale-98"
                      >
                        Done
                      </button>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* 2. Vehicle Checklist Section (Resizable) */}
          <div className="rounded-xl border border-border/80 bg-card overflow-hidden shadow-2xs">
            {/* Master Select all toolbar */}
            <div className="flex items-center justify-between border-b border-border/60 bg-muted/40 px-3 py-2 shrink-0 select-none">
              <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-foreground">
                <input
                  type="checkbox"
                  checked={allVehiclesSelected}
                  ref={(el) => {
                    if (el) el.indeterminate = someVehiclesSelected;
                  }}
                  onChange={toggleSelectAllVehicles}
                  className="rounded border-input text-[#0089FF] cursor-pointer h-3.5 w-3.5 accent-[#0089FF]"
                />
                <span>Select all</span>
              </label>

              <div className="flex items-center gap-2">
                <span className="text-[11px] font-medium text-muted-foreground">
                  {selectedVehicleIds.length === 0
                    ? `All (${allFilteredVehicleIds.length})`
                    : `${selectedVehicleIds.length} / ${allFilteredVehicleIds.length} selected`}
                </span>
                <button
                  type="button"
                  onClick={toggleAllBranchAccordions}
                  className="text-[10px] text-muted-foreground hover:text-[#0089FF] font-semibold flex items-center gap-0.5 cursor-pointer p-0.5 rounded hover:bg-muted"
                  title="Expand/Collapse All Branches"
                >
                  <ChevronsUpDown className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setVehicleListHeight((prev) => (prev > 220 ? 190 : 340))
                  }
                  className="text-[10px] text-muted-foreground hover:text-[#0089FF] font-semibold flex items-center gap-0.5 cursor-pointer p-0.5 rounded hover:bg-muted ml-0.5"
                  title={
                    vehicleListHeight > 220
                      ? "Compact height"
                      : "Expand height"
                  }
                >
                  {vehicleListHeight > 220 ? (
                    <Minimize2 className="h-3 w-3" />
                  ) : (
                    <Maximize2 className="h-3 w-3" />
                  )}
                </button>
              </div>
            </div>

            {/* Scrollable Bounded Branch List with Chevrons and Badges */}
            <div
              style={{
                height: `${vehicleListHeight}px`,
                maxHeight: `${vehicleListHeight}px`,
              }}
              className="overflow-y-auto p-1 divide-y divide-border/40 custom-scrollbar transition-[height] duration-75 ease-out"
            >
              {groupedVehicles.map(({ branch, vehicles }) => {
                const isExpanded =
                  openBranchGroups.includes(branch) ||
                  vehicleSearch.trim() !== "";
                const branchIds = vehicles.map((v) => v.id);
                const selectedBranchCount = vehicles.filter((v) =>
                  selectedVehicleIds.includes(v.id),
                ).length;
                const isBranchAllSelected =
                  selectedBranchCount === vehicles.length &&
                  vehicles.length > 0;
                const isBranchSomeSelected =
                  selectedBranchCount > 0 && !isBranchAllSelected;

                return (
                  <div key={branch} className="py-1">
                    {/* Branch Accordion Header */}
                    <div className="flex items-center justify-between rounded-md px-2 py-1.5 hover:bg-muted/50 transition-colors select-none">
                      <div className="flex items-center gap-2 min-w-0">
                        <input
                          type="checkbox"
                          aria-label={`Select all vehicles in ${branch}`}
                          checked={isBranchAllSelected}
                          ref={(el) => {
                            if (el) el.indeterminate = isBranchSomeSelected;
                          }}
                          onChange={() => toggleBranchVehicles(vehicles)}
                          className="rounded border-input text-[#0089FF] cursor-pointer h-3.5 w-3.5 accent-[#0089FF]"
                        />
                        <button
                          type="button"
                          onClick={() => toggleBranchAccordion(branch)}
                          className="flex items-center gap-1.5 text-xs font-semibold text-foreground hover:text-[#0089FF] transition-colors cursor-pointer text-left truncate"
                        >
                          <ChevronRight
                            className={cn(
                              "h-3.5 w-3.5 text-muted-foreground transition-transform duration-150",
                              isExpanded && "rotate-90",
                            )}
                          />
                          <span className="truncate">{branch}</span>
                          <span className="text-[10px] tabular-nums text-muted-foreground font-normal">
                            [{vehicles.length}]
                          </span>
                        </button>
                      </div>
                      <span className="text-[10px] font-semibold text-muted-foreground bg-muted/80 px-1.5 py-0.5 rounded-full">
                        {selectedBranchCount}/{vehicles.length}
                      </span>
                    </div>

                    {/* Branch Vehicles Sub-List */}
                    {isExpanded && (
                      <div className="mt-1 pl-6 pr-2 space-y-0.5">
                        {vehicles.map((v) => {
                          const isChecked = selectedVehicleIds.includes(v.id);
                          return (
                            <label
                              key={v.id}
                              className="flex items-center justify-between rounded-md px-2 py-1.5 text-xs transition-colors cursor-pointer select-none hover:bg-muted/60 text-foreground font-medium"
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <input
                                  type="checkbox"
                                  checked={isChecked}
                                  onChange={() => toggleVehicle(v.id)}
                                  className="rounded border-input text-[#0089FF] cursor-pointer h-3.5 w-3.5 accent-[#0089FF]"
                                />
                                <Truck className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                                <div className="min-w-0 truncate">
                                  <span className="block truncate leading-tight text-xs font-semibold">
                                    {v.name}
                                  </span>
                                  <span className="block text-[10px] text-muted-foreground truncate leading-tight font-normal">
                                    {v.imei} · {v.driver}
                                  </span>
                                </div>
                              </div>
                            </label>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}

              {groupedVehicles.length === 0 && (
                <div className="p-6 text-center text-xs text-muted-foreground italic">
                  No vehicles found matching &ldquo;{vehicleSearch}&rdquo;
                </div>
              )}
            </div>

            {/* Interactive Resizer Bar at the bottom with grab indicator & bottom-right resize corner */}
            <div
              onMouseDown={startResizeVehicleList}
              onDoubleClick={() =>
                setVehicleListHeight((prev) => (prev > 220 ? 190 : 340))
              }
              className="relative flex h-3.5 w-full cursor-ns-resize items-center justify-center border-t border-border/60 bg-muted/20 hover:bg-muted/60 transition-colors select-none group"
              title="Drag to resize length (Double-click to expand/collapse)"
            >
              <div className="h-1 w-8 rounded-full bg-muted-foreground/30 group-hover:bg-[#0089FF] transition-colors" />
              <div
                className="absolute right-1 bottom-0.5 text-muted-foreground/40 group-hover:text-[#0089FF] transition-colors pointer-events-none"
                title="Resize handle"
              >
                <svg width="6" height="6" viewBox="0 0 6 6" fill="currentColor">
                  <circle cx="5" cy="5" r="1" />
                  <circle cx="5" cy="1" r="1" />
                  <circle cx="1" cy="5" r="1" />
                </svg>
              </div>
            </div>
          </div>

          {/* 4. Filter Form Fields directly matching Reference Image (Group, Type, Brand, Model, Thresholds) */}
          <div className="space-y-3 pt-1">
            {/* Group */}
            <div className="space-y-1">
              <label className="block text-[11px] font-semibold text-foreground">
                Group
              </label>
              <UniversalMultiSelectDropdown
                label="Group"
                selected={filters.groups || []}
                options={groupOptions}
                onChange={(groups) => onChange({ groups })}
                placeholder="Select Group"
              />
            </div>

            {/* Type */}
            <div className="space-y-1">
              <label className="block text-[11px] font-semibold text-foreground">
                Type
              </label>
              <UniversalMultiSelectDropdown
                label="Type"
                selected={filters.types || []}
                options={typeOptions}
                onChange={(types) => onChange({ types })}
                placeholder="Select Type"
              />
            </div>

            {/* Brand */}
            <div className="space-y-1">
              <label className="block text-[11px] font-semibold text-foreground">
                Brand
              </label>
              <SelectDropdown
                value={filters.brands?.[0] || ""}
                options={brandOptions}
                onChange={(b) => onChange({ brands: [b] })}
                placeholder="Select Brand"
              />
            </div>

            {/* Model */}
            <div className="space-y-1">
              <label className="block text-[11px] font-semibold text-foreground">
                Model
              </label>
              <SelectDropdown
                value={filters.models?.[0] || ""}
                options={modelOptions}
                onChange={(m) => onChange({ models: [m] })}
                placeholder="Select Model"
              />
            </div>

            {/* Duration Threshold */}
            <div className="space-y-1">
              <label className="block text-[11px] font-semibold text-foreground">
                Duration Threshold
              </label>
              <div className="grid grid-cols-12 gap-1.5">
                <div className="col-span-5">
                  <SelectDropdown
                    value={filters.durationCompare || "Greater Than"}
                    options={COMPARATORS}
                    onChange={(durationCompare) =>
                      onChange({ durationCompare })
                    }
                    placeholder="Comparator"
                  />
                </div>
                <div className="col-span-4">
                  <SelectDropdown
                    value={filters.durationUnit || "Hour"}
                    options={DURATION_UNITS}
                    onChange={(durationUnit) => onChange({ durationUnit })}
                    placeholder="Unit"
                  />
                </div>
                <div className="col-span-3">
                  <input
                    type="text"
                    value={filters.durationValue || ""}
                    onChange={(e) =>
                      onChange({ durationValue: e.target.value })
                    }
                    placeholder="e.g. 5"
                    className="h-9 w-full rounded-lg border border-input/80 bg-background px-3 text-xs font-medium text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:border-[#0089FF] focus:ring-2 focus:ring-[#0089FF]/20 shadow-2xs transition-all"
                  />
                </div>
              </div>
            </div>

            {/* Distance Threshold (km) */}
            <div className="space-y-1">
              <label className="block text-[11px] font-semibold text-foreground">
                Distance Threshold (km)
              </label>
              <div className="grid grid-cols-12 gap-1.5">
                <div className="col-span-7">
                  <SelectDropdown
                    value={filters.distanceCompare || "Greater Than"}
                    options={COMPARATORS}
                    onChange={(distanceCompare) =>
                      onChange({ distanceCompare })
                    }
                    placeholder="Comparator"
                  />
                </div>
                <div className="col-span-5">
                  <input
                    type="text"
                    value={filters.distanceValue || ""}
                    onChange={(e) =>
                      onChange({ distanceValue: e.target.value })
                    }
                    placeholder="e.g. 5"
                    className="h-9 w-full rounded-lg border border-input/80 bg-background px-3 text-xs font-medium text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:border-[#0089FF] focus:ring-2 focus:ring-[#0089FF]/20 shadow-2xs transition-all"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Standardized Drawer Footer matching Schedule Report reference (h-[56px]) */}
        <footer className="flex h-[56px] items-center justify-between border-t border-border px-5 bg-background select-none shrink-0 gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setSavePresetName(selectedSavedFilter ? `${selectedSavedFilter.name} (Copy)` : "");
                setIsSaveModalOpen(true);
              }}
              title="Save current filters as preset"
              className="h-9 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shadow-2xs active:scale-98 shrink-0"
            >
              Save
            </button>

            <button
              type="button"
              onClick={() => setIsDeleteModalOpen(true)}
              disabled={savedFilters.length === 0}
              title={savedFilters.length === 0 ? "No saved filters to delete" : "Delete saved filter presets"}
              className={cn(
                "h-9 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shadow-2xs active:scale-98 shrink-0",
                savedFilters.length === 0 && "opacity-50 cursor-not-allowed hover:bg-white dark:hover:bg-slate-900"
              )}
            >
              Delete
            </button>
          </div>

          <div className="flex items-center gap-2">
            {/* Export CTA Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  title="Export report in XLS, PDF, or CSV format"
                  className="h-9 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shadow-2xs active:scale-98 shrink-0 flex items-center gap-1.5"
                >
                  <Download className="h-3.5 w-3.5 text-slate-500" />
                  <span>Export</span>
                  <ChevronDown className="h-3 w-3 opacity-60 ml-0.5" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                side="top"
                sideOffset={8}
                className="w-36 p-1 rounded-lg border border-border/80 bg-popover/95 backdrop-blur-md shadow-lg select-none z-50 animate-in fade-in-0 zoom-in-95"
              >
                <DropdownMenuItem
                  onClick={() => {
                    if (onExport) {
                      onExport("XLS", "summary");
                    } else {
                      toast.success("Exporting report as XLS...");
                    }
                  }}
                  className="flex items-center gap-2 px-2.5 py-2 text-xs font-medium rounded-md cursor-pointer text-foreground hover:bg-muted transition-colors"
                >
                  <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>XLS</span>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => {
                    if (onExport) {
                      onExport("PDF", "summary");
                    } else {
                      window.print();
                      toast.success("Print dialog opened for PDF export");
                    }
                  }}
                  className="flex items-center gap-2 px-2.5 py-2 text-xs font-medium rounded-md cursor-pointer text-foreground hover:bg-muted transition-colors"
                >
                  <FileText className="h-3.5 w-3.5 text-rose-600 dark:text-rose-400" />
                  <span>PDF</span>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => {
                    if (onExport) {
                      onExport("CSV", "summary");
                    } else {
                      toast.success("Exporting report as CSV...");
                    }
                  }}
                  className="flex items-center gap-2 px-2.5 py-2 text-xs font-medium rounded-md cursor-pointer text-foreground hover:bg-muted transition-colors"
                >
                  <FileCode className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                  <span>CSV</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <button
              type="button"
              onClick={handleDrawerApply}
              className="h-9 rounded-lg bg-[#0089FF] hover:bg-[#0070d6] px-5 sm:px-6 text-xs font-semibold text-white transition-all cursor-pointer shadow-xs active:scale-98 shrink-0"
            >
              Apply
            </button>
          </div>
        </footer>
        {/* Save Filter Overlay */}
        {isSaveModalOpen && (
          <div className="absolute inset-0 z-50 bg-background/95 backdrop-blur-md flex flex-col justify-between p-5 animate-in fade-in duration-200">
            <div className="space-y-4">
              {/* Header */}
              <div className="flex items-center justify-between pb-3 border-b border-border">
                <div className="flex items-center gap-2">
                  <div className="h-8 w-8 rounded-lg bg-[#0089FF]/10 text-[#0089FF] flex items-center justify-center">
                    <BookmarkPlus className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-foreground">Save Filter Preset</h3>
                    <p className="text-[11px] text-muted-foreground">Save current criteria for quick one-click reuse</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsSaveModalOpen(false)}
                  className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Input */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">Preset Name *</label>
                <input
                  type="text"
                  autoFocus
                  value={savePresetName}
                  onChange={(e) => setSavePresetName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleSavePresetSubmit();
                  }}
                  placeholder="e.g. HP Branch Heavy Fleet"
                  className="h-9 w-full rounded-lg border border-input bg-background px-3 text-xs font-medium text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:border-[#0089FF] focus:ring-2 focus:ring-[#0089FF]/20 transition-all"
                />
              </div>

              {/* Summary of current active filters */}
              <div className="space-y-1.5 rounded-lg border border-border/70 bg-muted/30 p-3">
                <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider block">
                  Current Filter Summary
                </span>
                <p className="text-xs font-medium text-foreground">
                  {getFilterSummaryText(filters)}
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  <span className="text-[10px] px-2 py-0.5 rounded-md bg-background border border-border text-foreground font-mono">
                    {filters.objects?.length || 0} Vehicles Selected
                  </span>
                  {filters.branches?.length ? (
                    <span className="text-[10px] px-2 py-0.5 rounded-md bg-background border border-border text-foreground">
                      {filters.branches.length} Branches
                    </span>
                  ) : null}
                  {filters.types?.length ? (
                    <span className="text-[10px] px-2 py-0.5 rounded-md bg-background border border-border text-foreground">
                      {filters.types.join(", ")}
                    </span>
                  ) : null}
                  {filters.distanceValue ? (
                    <span className="text-[10px] px-2 py-0.5 rounded-md bg-background border border-border text-foreground">
                      Dist {filters.distanceCompare} {filters.distanceValue} km
                    </span>
                  ) : null}
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-2 pt-4 border-t border-border">
              <button
                type="button"
                onClick={() => setIsSaveModalOpen(false)}
                className="h-9 px-4 rounded-lg border border-input bg-background hover:bg-muted text-xs font-semibold text-foreground transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSavePresetSubmit}
                disabled={!savePresetName.trim()}
                className="h-9 px-5 rounded-lg bg-[#0089FF] hover:bg-[#0070d6] disabled:opacity-50 text-xs font-semibold text-white transition-all cursor-pointer shadow-xs"
              >
                Save Filter Preset
              </button>
            </div>
          </div>
        )}

        {/* Delete Filter Overlay */}
        {isDeleteModalOpen && (
          <div className="absolute inset-0 z-50 bg-background/95 backdrop-blur-md flex flex-col justify-between p-5 animate-in fade-in duration-200">
            <div className="space-y-4 flex-1 min-h-0 flex flex-col">
              {/* Header */}
              <div className="flex items-center justify-between pb-3 border-b border-border shrink-0">
                <div className="flex items-center gap-2">
                  <div className="h-8 w-8 rounded-lg bg-rose-500/10 text-rose-500 flex items-center justify-center">
                    <Trash2 className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-foreground">Delete Filter Presets</h3>
                    <p className="text-[11px] text-muted-foreground">Select any preset you want to permanently remove</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsDeleteModalOpen(false)}
                  className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Preset List */}
              <div className="flex-1 min-h-0 overflow-y-auto space-y-2 py-1 custom-scrollbar">
                {savedFilters.length === 0 ? (
                  <div className="py-12 text-center space-y-2">
                    <Bookmark className="h-8 w-8 text-muted-foreground/40 mx-auto" />
                    <p className="text-xs font-semibold text-muted-foreground">No saved filter presets</p>
                    <p className="text-[11px] text-muted-foreground/70">
                      Configure your filters and click "Save" to create one.
                    </p>
                  </div>
                ) : (
                  savedFilters.map((preset) => {
                    const isActive = selectedSavedFilterId === preset.id;
                    return (
                      <div
                        key={preset.id}
                        className={cn(
                          "flex items-center justify-between p-3 rounded-lg border transition-all",
                          isActive
                            ? "border-[#0089FF]/60 bg-[#0089FF]/5"
                            : "border-border/80 bg-card hover:border-border"
                        )}
                      >
                        <div className="flex-1 min-w-0 pr-2">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-semibold text-foreground truncate">
                              {preset.name}
                            </span>
                            {isActive && (
                              <span className="text-[9px] font-bold text-[#0089FF] bg-[#0089FF]/10 px-1.5 py-0.2 rounded-full border border-[#0089FF]/20">
                                Active
                              </span>
                            )}
                          </div>
                          <p className="text-[10px] text-muted-foreground truncate mt-0.5">
                            {getFilterSummaryText(preset.filters)}
                          </p>
                          <span className="text-[9px] text-muted-foreground/60 block mt-0.5">
                            Saved {preset.createdAt}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleDeletePreset(preset.id, preset.name)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-semibold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-900/50 border border-rose-200 dark:border-rose-900/40 transition-colors cursor-pointer shrink-0 active:scale-95"
                          title={`Delete "${preset.name}"`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Delete</span>
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-end pt-4 border-t border-border shrink-0">
              <button
                type="button"
                onClick={() => setIsDeleteModalOpen(false)}
                className="h-9 px-5 rounded-lg bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 dark:hover:bg-slate-200 text-xs font-semibold text-white dark:text-slate-900 transition-colors cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </aside>
    </>
  );
}
