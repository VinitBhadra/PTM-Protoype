import React, { useState } from "react";
import { ChargingLocationsTab } from "./ChargingLocationsTab";
import { ChargersConnectorsTab } from "./ChargersConnectorsTab";
import { BusesCrossReferenceTab } from "./BusesCrossReferenceTab";
import { DutiesTab } from "./DutiesTab";
import { ReasonCodesTab } from "./ReasonCodesTab";
import { UsersRolesTab } from "./UsersRolesTab";
import { DataUploadTab } from "./DataUploadTab";
import { AuditTrailTab } from "./AuditTrailTab";
import {
  Layers,
  MapPin,
  Zap,
  Bus,
  CalendarClock,
  AlertCircle,
  Users,
  UploadCloud,
  History,
  Download,
  Plus,
  SlidersHorizontal,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export type MasterTab =
  | "locations"
  | "chargers"
  | "buses"
  | "duties"
  | "reasons"
  | "users"
  | "upload"
  | "audit";

interface DepotMasterDataPageProps {
  initialTab?: MasterTab;
}

export function DepotMasterDataPage({
  initialTab = "locations",
}: DepotMasterDataPageProps) {
  const [activeTab, setActiveTab] = useState<MasterTab>(initialTab);

  const TABS = [
    {
      id: "locations" as const,
      label: "Charging Locations",
      icon: MapPin,
      badge: "2",
    },
    {
      id: "chargers" as const,
      label: "Chargers & Connectors",
      icon: Zap,
      badge: "8 (16 Guns)",
    },
    {
      id: "buses" as const,
      label: "Buses (Cross-Reference)",
      icon: Bus,
      badge: "8 Pilot",
    },
    {
      id: "duties" as const,
      label: "Duties",
      icon: CalendarClock,
      badge: "6",
    },
    {
      id: "reasons" as const,
      label: "Reason Codes",
      icon: AlertCircle,
      badge: "9",
    },
    {
      id: "users" as const,
      label: "Users & Roles",
      icon: Users,
      badge: "6",
    },
    {
      id: "upload" as const,
      label: "Data Upload",
      icon: UploadCloud,
      badge: "412 Rows",
    },
    {
      id: "audit" as const,
      label: "Audit Trail",
      icon: History,
      badge: "Log",
    },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-slate-50/60 dark:bg-slate-950 font-sans select-none p-4 sm:p-6 space-y-4">
      {/* 1. Header Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950 text-[#0089FF] border border-blue-200/80 dark:border-blue-900 shadow-2xs">
            <Layers className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
                Master Data
              </h1>
              <span className="text-[10.5px] font-bold px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-950 text-[#0089FF] border border-blue-200 dark:border-blue-900">
                Admin
              </span>
            </div>
            <p className="text-xs text-slate-500 font-medium">
              Settings • Master registry, hardware cross-referencing, data upload & audit compliance
            </p>
          </div>
        </div>

        {/* Global Master Actions */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => toast.success("Master registry schema exported to Excel")}
            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-semibold transition-colors shadow-2xs"
          >
            <Download className="h-3.5 w-3.5 text-slate-500" />
            <span>Export Schema</span>
          </button>
          <button
            type="button"
            onClick={() => toast.info("Opening Add Master Record modal...")}
            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-[#0089FF] hover:bg-[#0070D2] text-white text-xs font-bold transition-colors shadow-2xs"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Record</span>
          </button>
        </div>
      </div>

      {/* 2. Primary Tabs Navigation Bar */}
      <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none border-b border-slate-200 dark:border-slate-800 pb-px">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "group relative flex items-center gap-2 px-3 py-2 text-xs font-bold rounded-t-lg transition-all border-b-2 whitespace-nowrap cursor-pointer",
                isActive
                  ? "border-[#0089FF] text-[#0089FF] bg-blue-50/50 dark:bg-blue-950/40"
                  : "border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100/60 dark:hover:bg-slate-800/40"
              )}
            >
              <Icon className={cn("h-4 w-4", isActive ? "text-[#0089FF]" : "text-slate-400 group-hover:text-slate-600")} />
              <span>{tab.label}</span>
              <span
                className={cn(
                  "text-[10px] font-mono px-1.5 py-0.2 rounded-full",
                  isActive
                    ? "bg-[#0089FF] text-white"
                    : "bg-slate-200/80 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
                )}
              >
                {tab.badge}
              </span>
            </button>
          );
        })}
      </div>

      {/* 3. Tab Body Content */}
      <div className="pt-2">
        {activeTab === "locations" && <ChargingLocationsTab />}
        {activeTab === "chargers" && <ChargersConnectorsTab />}
        {activeTab === "buses" && <BusesCrossReferenceTab />}
        {activeTab === "duties" && <DutiesTab />}
        {activeTab === "reasons" && <ReasonCodesTab />}
        {activeTab === "users" && <UsersRolesTab />}
        {activeTab === "upload" && <DataUploadTab />}
        {activeTab === "audit" && <AuditTrailTab />}
      </div>
    </div>
  );
}
