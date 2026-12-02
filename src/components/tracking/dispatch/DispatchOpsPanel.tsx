import React, { useState } from "react";
import { INITIAL_DUTY_MEMO, type DutyMemo } from "@/data/dispatchOpsData";
import { DispatchDutyMemoCard } from "./DispatchDutyMemoCard";
import { cn } from "@/lib/utils";
import {
  FileText,
  Search,
  Filter,
  RefreshCw,
  Bus,
  Maximize2,
  ChevronRight,
  Send,
  CheckCircle2,
} from "lucide-react";
import { toast } from "sonner";
import { Link } from "@tanstack/react-router";

interface DispatchOpsPanelProps {
  query?: string;
  isStandalone?: boolean;
}

export function DispatchOpsPanel({ query = "", isStandalone = false }: DispatchOpsPanelProps) {
  const [memo, setMemo] = useState<DutyMemo>(INITIAL_DUTY_MEMO);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [activeMemoId, setActiveMemoId] = useState<string>("memo-111A");

  const memosList: {
    id: string;
    duty: string;
    serviceRef: string;
    bus: string;
    route: string;
    status: string;
  }[] = [
    {
      id: "memo-111A",
      duty: "111A",
      serviceRef: "FIRE 101",
      bus: "BR-01PU-0409",
      route: "R-01",
      status: "In Service",
    },
    {
      id: "memo-112B",
      duty: "112B",
      serviceRef: "FIRE 102",
      bus: "BR-01PU-0410",
      route: "R-02",
      status: "Ready",
    },
    {
      id: "memo-113A",
      duty: "113A",
      serviceRef: "FIRE 103",
      bus: "BR-01PU-0411",
      route: "R-03",
      status: "Dispatched",
    },
  ];

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
      toast.success("Dispatch operations telematics refreshed", {
        description: "Odometer readings and GPS tracking synced.",
      });
    }, 400);
  };

  return (
    <div className={cn("flex flex-col h-full bg-[#F8FAFC] dark:bg-slate-950 font-sans select-none", isStandalone ? "p-4 sm:p-6 max-w-7xl mx-auto" : "p-3 sm:p-4")}>
      {/* Top Header inside Tracking Panel */}
      <div className="flex items-center justify-between mb-3 pb-2.5 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 dark:bg-blue-950 text-[#0089FF] border border-blue-200/80 dark:border-blue-900">
            <Send className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100">
              Dispatch Ops — BSRTC Digital Duty Memo
            </h2>
            <span className="text-[10px] text-slate-400">
              Coach Captain Memo & Trip Reconciliation
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleRefresh}
            title="Refresh dispatch telematics"
            className="h-7 w-7 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer shadow-2xs"
          >
            <RefreshCw
              className={cn("h-3.5 w-3.5", isRefreshing && "animate-spin text-[#0089FF]")}
            />
          </button>

          {!isStandalone && (
            <Link
              to="/dispatch-ops"
              title="Open full-screen Dispatch Ops"
              className="h-7 px-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center gap-1 text-[11px] font-semibold hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer shadow-2xs"
            >
              <Maximize2 className="h-3 w-3" />
              <span className="hidden sm:inline">Expand</span>
            </Link>
          )}
        </div>
      </div>

      {/* Quick Duty Selector Chips */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2.5 mb-2 scrollbar-none">
        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 shrink-0 mr-1">
          Active Duties:
        </span>
        {memosList.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => {
              setActiveMemoId(m.id);
              if (m.id === "memo-111A") {
                setMemo(INITIAL_DUTY_MEMO);
              }
            }}
            className={cn(
              "h-6.5 px-2.5 rounded-lg border text-xs font-semibold flex items-center gap-1.5 shrink-0 transition-all cursor-pointer",
              activeMemoId === m.id
                ? "bg-[#0089FF] text-white border-[#0089FF] shadow-2xs font-bold"
                : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50"
            )}
          >
            <span>Duty {m.duty}</span>
            <span
              className={cn(
                "h-3.5 px-1 rounded-full text-[9px] font-bold",
                activeMemoId === m.id
                  ? "bg-white/20 text-white"
                  : "bg-slate-100 dark:bg-slate-700 text-slate-500"
              )}
            >
              {m.serviceRef}
            </span>
          </button>
        ))}
      </div>

      {/* Main Memo Card */}
      <div className="flex-1 overflow-y-auto">
        <DispatchDutyMemoCard memo={memo} onUpdateMemo={setMemo} />
      </div>
    </div>
  );
}
