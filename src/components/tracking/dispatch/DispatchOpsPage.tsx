import React from "react";
import { DispatchOpsPanel } from "./DispatchOpsPanel";
import { ArrowLeft, Send } from "lucide-react";
import { Link } from "@tanstack/react-router";

export function DispatchOpsPage() {
  return (
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden bg-[#F0F0F0] dark:bg-slate-950 p-[10px] font-sans">
      <div className="relative flex h-full min-h-0 flex-1 flex-col overflow-hidden bg-[#F8FAFC] dark:bg-slate-900 rounded-xl border border-[#DFE3EB]/80 dark:border-slate-800 shadow-2xs">
      {/* 48px Header matching Trakzee Theme */}
      <header className="flex h-[48px] min-h-[48px] items-center justify-between border-b border-[#DFE3EB]/90 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 sm:px-5 shrink-0 select-none shadow-2xs z-10">
        <div className="flex items-center gap-3">
          <Link
            to="/tracking"
            className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#DFE3EB] dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
            title="Back to Live Tracking"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>

          <div className="flex items-baseline gap-2">
            <h1 className="text-[15px] sm:text-base font-bold text-slate-900 dark:text-slate-100 tracking-tight">
              Dispatch Operations (Dispatch Ops)
            </h1>
            <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950 text-[#0089FF] text-[11px] font-bold border border-blue-200 dark:border-blue-900">
              <Send className="h-3 w-3" />
              Tracking Section
            </span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        <DispatchOpsPanel isStandalone={true} />
      </main>
      </div>
    </div>
  );
}
