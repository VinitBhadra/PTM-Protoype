import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useNavigate, useLocation, useSearch } from "@tanstack/react-router";
import {
  Settings,
  ChevronRight,
  Search,
  Check,
  ArrowRight,
  X,
  Sliders,
  SlidersHorizontal,
  Layers,
  Sparkles,
  MapPin,
  Briefcase,
  CircleGauge,
  Truck,
  ShieldAlert,
  Wrench,
  CreditCard,
  Package,
  UploadCloud,
  ShieldCheck,
  Server,
  Fuel,
  Code2,
  Headphones,
  type ComponentType,
} from "lucide-react";
import { useState, useMemo, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import {
  SETTING_CATEGORIES,
  ALL_SETTINGS,
  SETTING_CATEGORY_GROUPS,
  type SettingCategoryNode,
  type SettingSubItem,
  type SettingTreeItem,
} from "@/data/settings";
import { cn } from "@/lib/utils";
import { useSideMenuViewMode } from "@/lib/useSideMenuViewMode";
import { SideMenuFullView, type FullViewCategory } from "./SideMenuFullView";
import { LayoutGrid } from "lucide-react";

const CATEGORY_ICONS: Record<string, ComponentType<{ className?: string }>> = {
  general: Sliders,
  master: Layers,
  address_geofence: MapPin,
  job: Briefcase,
  tire: CircleGauge,
  trailer: Truck,
  block: ShieldAlert,
  technician: Wrench,
  billing: CreditCard,
  parts_master: Package,
  bulk_action: UploadCloud,
  compliance: ShieldCheck,
  customized: SlidersHorizontal,
  system: Server,
  fuel: Fuel,
  developers: Code2,
  cs: Headphones,
};

export function SettingsMenu({ collapsed }: { collapsed?: boolean }) {
  const [open, setOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string>("general");
  const [activeSubParentId, setActiveSubParentId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const menuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const navigate = useNavigate();
  const location = useLocation();
  const search = useSearch({ strict: false }) as {
    category?: string;
    tab?: string;
    section?: string;
  };

  const isMasterDataPath = location.pathname.startsWith("/master-data");
  const isSettingsRoute =
    location.pathname.startsWith("/setting") || isMasterDataPath;
  const currentTab = isMasterDataPath
    ? "master_data"
    : search?.tab || "vehicle";
  const currentSection =
    currentTab === "master_data" ? search?.section || "locations" : undefined;
  const { sideMenuViewMode, setSideMenuViewMode } = useSideMenuViewMode();

  const fullViewCategories = useMemo<FullViewCategory[]>(() => {
    const descMap: Record<string, string> = {"general":"Company profile, branch structures, users, roles, and organizational hierarchy.","master":"Vehicles, drivers, sensors, SIM cards, trailers, and device calibrations.","customized":"Automated alert rules, geofence zones, points of interest, and route lines.","system":"Security audit logs, system parameters, API keys, and platform integrations.","address_geofence":"Geofence boundary polygons, landmark addresses, and spatial definitions.","job":"Field dispatch jobs, workflow states, task templates, and driver assignments.","tire":"Tire inventory, pressure threshold profiles, and axle configuration standards.","trailer":"Trailer assets, coupling hardware, and chassis registration records.","block":"Vehicle immobilizer controls, engine kill switches, and anti-theft rules.","technician":"Field service technicians, repair team dispatch, and workshop assignments.","billing":"Billing cycles, payment gateways, invoice templates, and license packages.","parts_master":"Spare parts catalogue, inventory stock alerts, and maintenance items.","bulk_action":"Mass vehicle import/export, batch firmware commands, and bulk updates.","compliance":"Statutory fleet certifications, emission norms, and regulatory checks.","fuel":"Fuel sensor calibration charts, tank capacity lookup, and fuel type configs.","developers":"REST APIs, Webhooks, telemetry streaming sockets, and developer keys.","cs":"Customer success channels, ticketing setup, and customer care workflows."};
    return SETTING_CATEGORIES.map((cat) => {
      const Icon = CATEGORY_ICONS[cat.category] || Sliders;
      const desc = descMap[cat.category] || "Configuration profiles, master definitions, and administrative settings.";
      const flattenedItems = cat.items.flatMap((item) =>
        item.subItems?.length
          ? item.subItems.map((sub) => ({
              id: `${item.id}::${sub.id}`,
              name: `${item.name} › ${sub.name}`,
              category: item.categoryLabel,
            }))
          : [
              {
                id: item.id,
                name: item.name,
                category: item.categoryLabel,
              },
            ]
      );
      return {
        id: cat.category,
        label: cat.label,
        icon: Icon,
        countLabel: `${flattenedItems.length} Modules available`,
        description: desc,
        items: flattenedItems,
        primaryActionLabel: "Configure Module",
      };
    });
  }, []);

  const currentCategory = isMasterDataPath
    ? "master"
    : search?.category || "general";

  // Automatically switch active category & sub-menu to current route when opened
  useEffect(() => {
    if (open) {
      setSearchQuery("");
      if (currentCategory && SETTING_CATEGORIES.some((c) => c.category === currentCategory)) {
        setActiveCategory(currentCategory);
      }
      if (currentCategory === "master" && currentTab === "master_data") {
        setActiveSubParentId("master_data");
      } else {
        setActiveSubParentId(null);
      }
    }
  }, [open, currentCategory, currentTab]);

  // Click outside and ESC listeners
  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(e.target as Node) &&
        triggerRef.current &&
        !triggerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const selectedCategoryNode: SettingCategoryNode = useMemo(() => {
    return (
      SETTING_CATEGORIES.find((c) => c.category === activeCategory) ??
      SETTING_CATEGORIES[0]!
    );
  }, [activeCategory]);

  const activeSubMenuParent = useMemo(() => {
    if (!activeSubParentId) return null;
    return (
      selectedCategoryNode.items.find(
        (item) => item.id === activeSubParentId && item.subItems?.length
      ) ?? null
    );
  }, [selectedCategoryNode, activeSubParentId]);

  // Global search across all setting items & nested sub-items
  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const results: {
      key: string;
      name: string;
      badgeLabel: string;
      item: SettingTreeItem;
      subItem?: SettingSubItem;
    }[] = [];

    ALL_SETTINGS.forEach((s) => {
      if (s.subItems?.length) {
        s.subItems.forEach((sub) => {
          if (
            sub.name.toLowerCase().includes(q) ||
            (sub.description || "").toLowerCase().includes(q) ||
            s.name.toLowerCase().includes(q) ||
            sub.id.toLowerCase().includes(q)
          ) {
            results.push({
              key: `${s.id}::${sub.id}`,
              name: sub.name,
              badgeLabel: `${s.categoryLabel} › ${s.name}`,
              item: s,
              subItem: sub,
            });
          }
        });
      } else if (
        s.name.toLowerCase().includes(q) ||
        s.categoryLabel.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q) ||
        s.id.toLowerCase().includes(q)
      ) {
        results.push({
          key: s.id,
          name: s.name,
          badgeLabel: s.categoryLabel,
          item: s,
        });
      }
    });

    return results;
  }, [searchQuery]);

  const handleSelectSetting = (item: SettingTreeItem) => {
    setOpen(false);
    navigate({
      to: "/setting",
      search: {
        category: item.category,
        tab: item.id,
      } as Record<string, unknown>,
    });
  };

  const handleSelectSubSetting = (
    parentItem: SettingTreeItem,
    subItem: SettingSubItem
  ) => {
    setOpen(false);
    navigate({
      to: "/setting",
      search: {
        category: parentItem.category,
        tab: parentItem.id,
        section: subItem.id,
      } as Record<string, unknown>,
    });
  };

  const triggerButton = (
    <button
      ref={triggerRef}
      type="button"
      aria-label="Setting"
      onClick={() => setOpen((prev) => !prev)}
      className={cn(
        "group flex w-full h-10 items-center rounded-xl transition-colors duration-200 cursor-pointer select-none overflow-hidden",
        collapsed ? "justify-center px-0" : "px-2.5",
        open || isSettingsRoute
          ? "bg-[#0089FF] text-white shadow-lg shadow-[#0089FF]/35 font-semibold"
          : "text-slate-400 hover:bg-white/10 hover:text-white font-medium"
      )}
    >
      <div className="flex h-5 w-5 shrink-0 items-center justify-center">
        <Settings
          className={cn(
            "h-5 w-5 shrink-0 transition-transform duration-200",
            open || isSettingsRoute ? "text-white" : "text-slate-400 group-hover:text-white group-hover:scale-105"
          )}
        />
      </div>
      <div
        className={cn(
          "overflow-hidden whitespace-nowrap transition-all duration-300 ease-in-out",
          collapsed
            ? "w-0 max-w-0 opacity-0 m-0 p-0 pointer-events-none"
            : "max-w-[130px] opacity-100 translate-x-0 ml-3"
        )}
      >
        <span
          className={cn(
            "leading-tight tracking-tight block truncate text-xs",
            open || isSettingsRoute ? "font-semibold text-white" : "font-medium text-slate-300 group-hover:text-white"
          )}
        >
          Setting
        </span>
      </div>
    </button>
  );

  return (
    <div className="w-full relative">
      {collapsed ? (
        <Tooltip>
          <TooltipTrigger asChild>{triggerButton}</TooltipTrigger>
          <TooltipContent
            side="right"
            sideOffset={12}
            className="bg-[#18191b] text-white text-xs px-2.5 py-1 rounded shadow-xl border border-white/10 font-medium"
          >
            Setting
          </TooltipContent>
        </Tooltip>
      ) : (
        triggerButton
      )}

      {open && typeof document !== "undefined" && sideMenuViewMode === "full" && (
        createPortal(
          <SideMenuFullView
            title="Settings & Configuration Explorer"
            subtitle="Explore all system preferences, fleet masters, and administrative modules"
            collapsed={collapsed}
            categories={fullViewCategories}
            activeItemId={
              currentTab === "master_data" && currentSection
                ? `master_data::${currentSection}`
                : currentTab
            }
            onSelectItem={(item) => {
              if (item.id.includes("::")) {
                const [parentId, subId] = item.id.split("::");
                const parent = ALL_SETTINGS.find((s) => s.id === parentId);
                const sub = parent?.subItems?.find((x) => x.id === subId);
                if (parent && sub) {
                  handleSelectSubSetting(parent, sub);
                  return;
                }
              }
              const settingItem = ALL_SETTINGS.find((s) => s.id === item.id);
              if (settingItem) handleSelectSetting(settingItem);
            }}
            onConfigureModule={(cat) => {
              const firstItem = cat.items[0];
              if (firstItem) {
                if (firstItem.id.includes("::")) {
                  const [parentId, subId] = firstItem.id.split("::");
                  const parent = ALL_SETTINGS.find((s) => s.id === parentId);
                  const sub = parent?.subItems?.find((x) => x.id === subId);
                  if (parent && sub) {
                    handleSelectSubSetting(parent, sub);
                    return;
                  }
                }
                const settingItem = ALL_SETTINGS.find((s) => s.id === firstItem.id);
                if (settingItem) handleSelectSetting(settingItem);
              }
            }}
            onClose={() => setOpen(false)}
            searchPlaceholder="Search 60+ settings, master rules, configs..."
          />,
          document.body
        )
      )}

      {open && typeof document !== "undefined" && sideMenuViewMode === "standard" && (
        createPortal(
          <>
            {/* Backdrop for outside click dismiss with blur effect */}
            <div
              className={cn("fixed inset-0 top-[45px] z-40 bg-black/40 backdrop-blur-sm transition-all animate-in fade-in duration-200", collapsed ? "left-[60px]" : "left-[200px]")}
              onClick={() => setOpen(false)}
            />

            {/* Bottom-Anchored Flyout Panel with 10px bottom & left margin */}
            <div
              ref={menuRef}
              className={cn(
                "fixed bottom-[10px] z-50 flex flex-col w-auto min-w-[460px] max-h-[calc(100vh-65px)] overflow-hidden rounded-2xl border border-slate-700/60 bg-[#0B1736]/98 p-0 text-slate-100 shadow-2xl backdrop-blur-2xl ring-1 ring-white/10 animate-in fade-in slide-in-from-left-2 duration-150 transition-[max-width]",
                activeSubMenuParent ? "max-w-[740px]" : "max-w-[500px]",
                collapsed ? "left-[70px]" : "left-[210px]"
              )}
            >
            {/* Top Search & Filter Header */}
            <div className="border-b border-slate-800/80 bg-slate-900/60 px-3 py-2.5">
              <div className="relative flex items-center rounded-lg border border-slate-700/60 bg-slate-950/60 px-2.5 py-1.5 focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500/30 transition-all">
                <Search className="h-3.5 w-3.5 text-slate-400 shrink-0 mr-2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search 60+ settings, master rules, configs..."
                  className="h-full flex-1 bg-transparent text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none"
                  autoFocus
                />
                {searchQuery ? (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="text-slate-400 hover:text-slate-200 cursor-pointer p-0.5 rounded"
                  >
                    <X className="h-3 w-3" />
                  </button>
                ) : (
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="text-[10px] font-mono text-slate-500 bg-slate-800/60 border border-slate-700/50 px-1.5 py-0.5 rounded">
                      70+ Settings
                    </span>
                    <button
                      type="button"
                      title="Switch to Full View"
                      onClick={() => setSideMenuViewMode("full")}
                      className="flex items-center gap-1 px-1.5 py-0.5 rounded bg-slate-800/60 hover:bg-[#0089FF] hover:text-white border border-slate-700/50 text-[10px] font-semibold text-slate-400 transition-colors cursor-pointer"
                    >
                      <LayoutGrid className="h-3 w-3" />
                      <span>Full</span>
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Content Body: Instant Search Mode OR Multi-Column Cascading Mode */}
            {searchQuery.trim() ? (
              /* Instant Search Results View */
              <div className="max-h-[68vh] min-h-[220px] overflow-y-auto overscroll-contain p-2 space-y-1 scrollbar-thin scrollbar-thumb-slate-800">
                {searchResults.length === 0 ? (
                  <div className="py-12 text-center text-xs text-slate-400">
                    <Search className="mx-auto h-6 w-6 opacity-30 mb-2" />
                    No settings found matching &ldquo;{searchQuery}&rdquo;
                  </div>
                ) : (
                  searchResults.map(({ key, name, badgeLabel, item, subItem }) => {
                    const isSelected = subItem
                      ? item.id === currentTab &&
                        subItem.id === currentSection &&
                        isSettingsRoute
                      : item.id === currentTab && isSettingsRoute;
                    return (
                      <div
                        key={key}
                        onClick={() =>
                          subItem
                            ? handleSelectSubSetting(item, subItem)
                            : handleSelectSetting(item)
                        }
                        className={cn(
                          "flex w-full items-center justify-between rounded-lg px-3 py-1.5 text-left text-xs transition-all group cursor-pointer",
                          isSelected
                            ? "bg-blue-600 text-white font-semibold shadow-md"
                            : "text-slate-200 hover:bg-slate-800/80 hover:text-white",
                        )}
                      >
                        <span className="font-medium truncate">{name}</span>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <span
                            className={cn(
                              "text-[10px] font-medium px-2 py-0.5 rounded-full",
                              isSelected
                                ? "bg-white/20 text-white"
                                : "bg-slate-800 text-slate-300 border border-slate-700/60",
                            )}
                          >
                            {badgeLabel}
                          </span>
                          {isSelected ? (
                            <Check className="h-3.5 w-3.5 text-white ml-1" />
                          ) : (
                            <ArrowRight className="h-3.5 w-3.5 opacity-0 group-hover:opacity-100 transition-opacity text-slate-400 ml-1" />
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            ) : (
              /* 2/3-Column Categorized Cascading View */
              <div className="flex divide-x divide-slate-800/80 text-xs">
                {/* Left Column: Categories List with Groups */}
                <div className="flex w-[215px] shrink-0 flex-col py-2 max-h-[72vh] overflow-y-auto overscroll-contain space-y-3 scrollbar-thin scrollbar-thumb-slate-800">
                  {SETTING_CATEGORY_GROUPS.map((group) => (
                    <div key={group.groupLabel} className="space-y-0.5 px-1.5">
                      <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        {group.groupLabel}
                      </div>
                      {group.categoryKeys.map((catKey) => {
                        const cat = SETTING_CATEGORIES.find(
                          (c) => c.category === catKey,
                        );
                        if (!cat) return null;
                        const Icon = CATEGORY_ICONS[cat.category] || Sliders;
                        const isActive =
                          cat.category === selectedCategoryNode.category;

                        const handleSelectCat = () => {
                          setActiveCategory(cat.category);
                          setActiveSubParentId(
                            cat.category === "master" &&
                              currentTab === "master_data"
                              ? "master_data"
                              : null
                          );
                        };

                        return (
                          <button
                            key={cat.category}
                            type="button"
                            onMouseEnter={handleSelectCat}
                            onClick={handleSelectCat}
                            className={cn(
                              "flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left transition-all duration-100 cursor-pointer group",
                              isActive
                                ? "bg-blue-600/20 text-blue-300 font-semibold border border-blue-500/30 shadow-xs"
                                : "text-slate-300 hover:bg-slate-800/60 hover:text-white border border-transparent",
                            )}
                          >
                            <div className="flex min-w-0 items-center gap-2">
                              <Icon
                                className={cn(
                                  "h-3.5 w-3.5 shrink-0 transition-colors",
                                  isActive
                                    ? "text-blue-400"
                                    : "text-slate-400 group-hover:text-slate-200",
                                )}
                              />
                              <span className="truncate">{cat.label}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <span
                                className={cn(
                                  "text-[10px] font-mono px-1.5 py-0.2 rounded transition-colors",
                                  isActive
                                    ? "bg-blue-500/30 text-blue-200"
                                    : "bg-slate-800/80 text-slate-400 group-hover:text-slate-300",
                                )}
                              >
                                {cat.items.length}
                              </span>
                              <ChevronRight
                                className={cn(
                                  "h-3 w-3 shrink-0 transition-transform",
                                  isActive
                                    ? "text-blue-400 translate-x-0.5"
                                    : "text-slate-600 opacity-40",
                                )}
                              />
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  ))}
                </div>

                {/* Middle Column: Sub-items List */}
                <div className="flex w-[245px] shrink-0 flex-col py-2 bg-slate-950/40 max-h-[72vh] overflow-y-auto overscroll-contain scrollbar-thin scrollbar-thumb-slate-800">
                  {/* Category Subtitle Header */}
                  <div className="px-3 pb-2 mb-1 border-b border-slate-800/60 flex items-center justify-between">
                    <span className="text-[11px] font-bold text-slate-300 flex items-center gap-1.5">
                      {selectedCategoryNode.label} Configuration
                    </span>
                    <span className="text-[10px] font-mono text-slate-400">
                      {selectedCategoryNode.items.length} items
                    </span>
                  </div>

                  {/* Sub-item List */}
                  <div className="space-y-0.5 px-1.5">
                    {selectedCategoryNode.items.map((item: SettingTreeItem) => {
                      const hasNestedSubItems = Boolean(item.subItems?.length);
                      const isSubOpen = activeSubMenuParent?.id === item.id;
                      const isSelected =
                        item.id === currentTab && isSettingsRoute;

                      return (
                        <button
                          key={item.id}
                          type="button"
                          onMouseEnter={() =>
                            setActiveSubParentId(
                              hasNestedSubItems ? item.id : null
                            )
                          }
                          onClick={() =>
                            hasNestedSubItems
                              ? setActiveSubParentId(item.id)
                              : handleSelectSetting(item)
                          }
                          className={cn(
                            "flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs transition-all duration-100 group cursor-pointer",
                            isSelected
                              ? "bg-blue-600 text-white font-semibold shadow-md"
                              : isSubOpen
                              ? "bg-blue-600/20 text-blue-300 font-semibold border border-blue-500/30"
                              : "text-slate-300 hover:bg-slate-800/70 hover:text-white",
                          )}
                        >
                          <span className="font-medium truncate">{item.name}</span>
                          <div className="flex items-center gap-1 shrink-0">
                            {hasNestedSubItems ? (
                              <ChevronRight
                                className={cn(
                                  "h-3.5 w-3.5 shrink-0 transition-transform",
                                  isSelected
                                    ? "text-white"
                                    : isSubOpen
                                    ? "text-blue-400 translate-x-0.5"
                                    : "text-slate-400 group-hover:text-white",
                                )}
                              />
                            ) : isSelected ? (
                              <Check className="h-3.5 w-3.5 text-white ml-1" />
                            ) : (
                              <ArrowRight className="h-3.5 w-3.5 opacity-0 group-hover:opacity-100 transition-opacity text-slate-400 ml-1" />
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Right Column (3rd Level): Nested Master Data Sub-modules */}
                {activeSubMenuParent?.subItems && (
                  <div className="flex w-[240px] shrink-0 flex-col py-2 bg-slate-950/70 max-h-[72vh] overflow-y-auto overscroll-contain scrollbar-thin scrollbar-thumb-slate-800 animate-in fade-in slide-in-from-left-1 duration-150">
                    <div className="px-3 pb-2 mb-1 border-b border-slate-800/60 flex items-center justify-between">
                      <span className="text-[11px] font-bold text-slate-300">
                        {activeSubMenuParent.name}
                      </span>
                      <span className="text-[10px] font-mono text-slate-400">
                        {activeSubMenuParent.subItems.length} items
                      </span>
                    </div>

                    <div className="space-y-0.5 px-1.5">
                      {activeSubMenuParent.subItems.map((sub) => {
                        const isSubSelected =
                          currentTab === activeSubMenuParent.id &&
                          currentSection === sub.id &&
                          isSettingsRoute;

                        return (
                          <button
                            key={sub.id}
                            type="button"
                            onClick={() =>
                              handleSelectSubSetting(activeSubMenuParent, sub)
                            }
                            className={cn(
                              "flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs transition-all duration-100 group cursor-pointer",
                              isSubSelected
                                ? "bg-blue-600 text-white font-semibold shadow-md"
                                : "text-slate-300 hover:bg-slate-800/70 hover:text-white",
                            )}
                          >
                            <span className="font-medium truncate">
                              {sub.name}
                            </span>
                            <div className="flex items-center gap-1 shrink-0">
                              {isSubSelected ? (
                                <Check className="h-3.5 w-3.5 text-white ml-1" />
                              ) : (
                                <ArrowRight className="h-3.5 w-3.5 opacity-0 group-hover:opacity-100 transition-opacity text-slate-400 ml-1" />
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Footer Quick Status Bar */}
            <div className="flex items-center justify-between border-t border-slate-800/80 bg-slate-950/80 px-3 py-1.5 text-[10px] text-slate-400">
              <div className="flex items-center gap-1.5">
                <Sparkles className="h-3 w-3 text-blue-400" />
                <span>17 Categories · 70+ Settings</span>
              </div>
              <span className="text-slate-400 font-mono">Click to open</span>
            </div>
          </div>
        </>,
        document.body
      ))}
    </div>
  );
}
