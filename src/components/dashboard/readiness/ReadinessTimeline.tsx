import React from "react";
import { cn } from "@/lib/utils";
import { History, Clock, ArrowDownCircle, Zap, Sparkles } from "lucide-react";
import type { ReadinessTimelineItem } from "@/data/depotDashboardData";

interface ReadinessTimelineProps {
  timeline: ReadinessTimelineItem[];
  busRegistration: string;
}

export function ReadinessTimeline({
  timeline,
  busRegistration,
}: ReadinessTimelineProps) {
  const getEventIcon = (event: string) => {
    const lower = event.toLowerCase();
    if (lower.includes("returned")) {
      return <ArrowDownCircle className="h-3.5 w-3.5 text-blue-500" />;
    }
    if (lower.includes("charged") || lower.includes("charging")) {
      return <Zap className="h-3.5 w-3.5 text-amber-500" />;
    }
    if (lower.includes("cleaning")) {
      return <Sparkles className="h-3.5 w-3.5 text-indigo-500" />;
    }
    return <Clock className="h-3.5 w-3.5 text-slate-500" />;
  };

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-2xs">
      <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
          <History className="h-4 w-4 text-[#0089FF]" />
          Status Timeline
        </h3>
        <span className="text-[11px] font-mono font-bold text-slate-700 dark:text-slate-300">
          {busRegistration}
        </span>
      </div>

      <div className="pt-4 relative pl-5 space-y-4">
        {/* Continuous vertical line */}
        <div className="absolute left-2.5 top-5 bottom-4 w-0.5 bg-slate-200 dark:bg-slate-800" />

        {timeline.map((item, idx) => (
          <div key={idx} className="relative group">
            {/* Dot / Icon */}
            <div className="absolute -left-5 top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 shadow-2xs group-hover:border-[#0089FF] transition-colors">
              {getEventIcon(item.event)}
            </div>

            <div className="text-xs pl-2">
              <span className="font-bold text-slate-900 dark:text-slate-100 block leading-tight">
                {item.event}
              </span>
              <span className="text-[11px] text-slate-400 font-medium mt-0.5 block">
                {item.time}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
