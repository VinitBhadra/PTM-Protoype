import React from "react";
import {
  type PilotBus,
  type PilotBusStatus,
} from "@/data/depotDashboardData";
import { cn } from "@/lib/utils";
import {
  AlertTriangle,
  ArrowRight,
  BatteryCharging,
  CheckCircle2,
  Clock,
  RotateCcw,
  Route,
  Send,
  XCircle,
  Zap,
} from "lucide-react";

const KANBAN_LANE_ORDER: PilotBusStatus[] = [
  "Ready",
  "Charging",
  "Allocated",
  "Dispatched",
  "Hold",
  "Not Ready",
  "Returned",
];

const LANE_THEME: Record<
  PilotBusStatus,
  {
    headerClass: string;
    countClass: string;
    icon: React.ComponentType<{ className?: string }>;
  }
> = {
  Ready: {
    headerClass:
      "bg-[#E7F8EF] text-[#007B59] dark:bg-emerald-950/60 dark:text-emerald-300",
    countClass:
      "bg-white/80 text-[#243654] dark:bg-emerald-900/70 dark:text-emerald-100",
    icon: CheckCircle2,
  },
  Charging: {
    headerClass:
      "bg-[#E6F2FF] text-[#0069CF] dark:bg-blue-950/60 dark:text-blue-300",
    countClass:
      "bg-white/80 text-[#243654] dark:bg-blue-900/70 dark:text-blue-100",
    icon: Zap,
  },
  Allocated: {
    headerClass:
      "bg-[#FFF3D9] text-[#9C5100] dark:bg-amber-950/60 dark:text-amber-300",
    countClass:
      "bg-white/80 text-[#243654] dark:bg-amber-900/70 dark:text-amber-100",
    icon: Clock,
  },
  Dispatched: {
    headerClass:
      "bg-[#EEEBFF] text-[#4D3BC4] dark:bg-indigo-950/60 dark:text-indigo-300",
    countClass:
      "bg-white/80 text-[#243654] dark:bg-indigo-900/70 dark:text-indigo-100",
    icon: Send,
  },
  Hold: {
    headerClass:
      "bg-[#FFEDF1] text-[#B32547] dark:bg-rose-950/60 dark:text-rose-300",
    countClass:
      "bg-white/80 text-[#243654] dark:bg-rose-900/70 dark:text-rose-100",
    icon: AlertTriangle,
  },
  "Not Ready": {
    headerClass:
      "bg-[#FFF0E6] text-[#A34117] dark:bg-orange-950/60 dark:text-orange-300",
    countClass:
      "bg-white/80 text-[#243654] dark:bg-orange-900/70 dark:text-orange-100",
    icon: XCircle,
  },
  Returned: {
    headerClass:
      "bg-[#EAF0F7] text-[#435470] dark:bg-slate-800 dark:text-slate-300",
    countClass:
      "bg-white/80 text-[#243654] dark:bg-slate-700 dark:text-slate-100",
    icon: RotateCcw,
  },
};

function getSocBarColor(soc: number): string {
  if (soc >= 80) return "bg-emerald-500";
  if (soc >= 50) return "bg-[#0089FF]";
  if (soc >= 30) return "bg-amber-500";
  return "bg-rose-500";
}

interface DepotKanbanBoardProps {
  buses: PilotBus[];
  onSelectBus: (bus: PilotBus) => void;
  highlightedBusId?: string | null;
}

export function DepotKanbanBoard({
  buses,
  onSelectBus,
  highlightedBusId,
}: DepotKanbanBoardProps) {
  const lanes = KANBAN_LANE_ORDER.map((status) => ({
    status,
    buses: buses.filter((b) => b.status === status),
  }));

  return (
    <div
      aria-label="Fleet Kanban board"
      className="flex items-stretch gap-2.5 min-h-full w-full min-w-max"
    >
      {lanes.map(({ status, buses: laneBuses }) => {
        const theme = LANE_THEME[status];
        const LaneIcon = theme.icon;

        return (
          <section
            key={status}
            data-lane={status}
            className="flex flex-1 flex-col min-w-[205px] w-[215px] rounded-xl bg-[#EDF1F7]/85 dark:bg-slate-800/45 border border-[#DCE4EF] dark:border-slate-800 p-2"
          >
            {/* Lane Header with Status Icon & Count */}
            <div
              className={cn(
                "flex items-center justify-between gap-1.5 px-2.5 py-2 rounded-lg mb-2 text-xs font-bold shrink-0",
                theme.headerClass
              )}
            >
              <span className="flex items-center gap-1.5 truncate">
                <LaneIcon
                  className={cn(
                    "h-3.5 w-3.5 shrink-0",
                    status === "Charging" && "animate-pulse"
                  )}
                />
                <span className="truncate">{status}</span>
              </span>
              <span
                className={cn(
                  "inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-[11px] font-bold tabular-nums shrink-0",
                  theme.countClass
                )}
              >
                {laneBuses.length}
              </span>
            </div>

            {/* Vertically Stacked Bus Cards */}
            <div className="flex flex-col gap-2 flex-1">
              {laneBuses.length === 0 ? (
                <div className="rounded-lg border border-dashed border-slate-300/80 dark:border-slate-700 px-3 py-6 text-center text-[11px] text-slate-400">
                  No buses
                </div>
              ) : (
                laneBuses.map((bus) => (
                  <DepotKanbanCard
                    key={bus.id}
                    bus={bus}
                    onClick={() => onSelectBus(bus)}
                    isHighlighted={highlightedBusId === bus.id}
                  />
                ))
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}

function DepotKanbanCard({
  bus,
  onClick,
  isHighlighted,
}: {
  bus: PilotBus;
  onClick: () => void;
  isHighlighted?: boolean;
}) {
  const showReadinessLinkAlways = bus.id === "0411" || bus.id === "0412";
  const isHoldCountdown = bus.countdown.toLowerCase().includes("hold");
  const isUrgentCountdown = bus.countdown.includes("60m");

  return (
    <article
      onClick={onClick}
      className={cn(
        "group flex flex-col rounded-lg border bg-white dark:bg-slate-900 p-2.5 shadow-2xs hover:shadow-md transition-all duration-150 cursor-pointer select-none",
        isHighlighted
          ? "border-[#0089FF] ring-2 ring-[#0089FF]/20 shadow-md"
          : "border-[#DCE4EF] dark:border-slate-800 hover:border-[#0089FF]/60"
      )}
    >
      {/* 1. Bus ID & Sub-metadata */}
      <div>
        <h3 className="text-[13px] font-bold text-slate-900 dark:text-slate-100 tracking-tight font-mono leading-tight">
          {bus.registration}
        </h3>
        <div className="flex items-center flex-wrap gap-1 mt-0.5 text-[10.5px] text-slate-500 dark:text-slate-400">
          <span className="font-semibold text-slate-700 dark:text-slate-300">
            Duty {bus.duty}
          </span>
          <span>·</span>
          <span className="inline-flex items-center gap-0.5">
            <Route className="h-2.5 w-2.5 text-slate-400" />
            {bus.route}
          </span>
          <span>·</span>
          <span>{bus.plannedKm} km</span>
        </div>
      </div>

      {/* 2. SOC Level + Required SOC + Fill Bar */}
      <div className="mt-2.5 rounded-md bg-slate-50 dark:bg-slate-800/60 p-2 border border-slate-100 dark:border-slate-800">
        <div className="flex items-baseline justify-between gap-1 text-[10.5px]">
          <span className="inline-flex items-center gap-1 font-semibold text-slate-600 dark:text-slate-300">
            <BatteryCharging className="h-3 w-3 text-[#0089FF] shrink-0" />
            <span>SOC Level</span>
          </span>
          <span className="tabular-nums">
            <strong className="text-xs font-bold text-slate-900 dark:text-slate-100">
              {bus.soc}%
            </strong>{" "}
            <span className="text-[10px] text-slate-400">
              / req {bus.requiredSoc}%
            </span>
          </span>
        </div>
        <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden mt-1.5">
          <div
            className={cn(
              "h-full rounded-full transition-all duration-300",
              getSocBarColor(bus.soc)
            )}
            style={{ width: `${Math.min(100, Math.max(0, bus.soc))}%` }}
          />
        </div>
      </div>

      {/* 3. Charger & Next Departure / Return */}
      <dl className="mt-2.5 space-y-1.5 text-[11px] border-t border-slate-100 dark:border-slate-800/80 pt-2">
        <div>
          <dt className="text-[9.5px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            CHARGER
          </dt>
          <dd
            className="font-semibold text-slate-800 dark:text-slate-200 truncate mt-0.5"
            title={bus.charger || "—"}
          >
            {bus.charger || "—"}
          </dd>
        </div>

        <div>
          <dt className="text-[9.5px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            NEXT DEPARTURE
          </dt>
          <dd className="mt-0.5">
            <span className="inline-flex items-center gap-1 font-semibold text-slate-800 dark:text-slate-200">
              <Clock className="h-3 w-3 text-slate-400 shrink-0" />
              <span>{bus.nextDeparture}</span>
            </span>
            {bus.countdown && (
              <span
                className={cn(
                  "block text-[10px] mt-0.5",
                  isUrgentCountdown
                    ? "text-orange-600 dark:text-orange-400 font-bold"
                    : isHoldCountdown
                    ? "text-rose-600 dark:text-rose-400 font-semibold"
                    : "text-slate-500 dark:text-slate-400 font-medium"
                )}
              >
                ({bus.countdown})
              </span>
            )}
          </dd>
        </div>
      </dl>

      {/* 4. Next Action */}
      <div className="mt-2 p-2 rounded-md bg-blue-50/70 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900/50">
        <span className="block text-[9.5px] font-bold uppercase tracking-wider text-[#0089FF]">
          NEXT ACTION:
        </span>
        <span className="block text-[11px] font-semibold text-slate-800 dark:text-slate-200 leading-snug mt-0.5">
          {bus.nextAction}
        </span>
      </div>

      {/* 5. Footer: Source, Updated & Readiness Detail link */}
      <footer className="mt-2.5 pt-2 border-t border-slate-100 dark:border-slate-800/80 text-[10px] text-slate-500 dark:text-slate-400 space-y-0.5">
        <div className="truncate">
          <span className="text-slate-400 dark:text-slate-500">Source: </span>
          <span className="font-medium text-slate-600 dark:text-slate-300">
            {bus.source}
          </span>
        </div>
        <div className="flex items-center justify-between gap-2">
          <div className="truncate">
            <span className="text-slate-400 dark:text-slate-500">Updated: </span>
            <span className="font-medium text-slate-600 dark:text-slate-300">
              {bus.lastUpdated}
            </span>
          </div>
          <span
            className={cn(
              "inline-flex items-center gap-0.5 font-semibold text-[#0089FF] shrink-0 transition-opacity",
              showReadinessLinkAlways
                ? "opacity-100"
                : "opacity-0 group-hover:opacity-100"
            )}
          >
            Readiness Detail <ArrowRight className="h-2.5 w-2.5" />
          </span>
        </div>
      </footer>
    </article>
  );
}
