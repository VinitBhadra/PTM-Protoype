import React from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  type PilotBus,
  getStatusColor,
} from "@/data/depotDashboardData";
import { cn } from "@/lib/utils";
import {
  BatteryCharging,
  Clock,
  Zap,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  RotateCcw,
  Send,
  HelpCircle,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface DepotBusTableProps {
  buses: PilotBus[];
  onSelectBus: (bus: PilotBus) => void;
  selectedBusId?: string;
}

export function DepotBusTable({
  buses,
  onSelectBus,
  selectedBusId,
}: DepotBusTableProps) {
  const getSocColor = (soc: number) => {
    if (soc >= 80) return "bg-emerald-500";
    if (soc >= 50) return "bg-[#0089FF]";
    if (soc >= 30) return "bg-amber-500";
    return "bg-rose-500";
  };

  const getStatusIcon = (status: PilotBus["status"]) => {
    switch (status) {
      case "Ready":
        return <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />;
      case "Charging":
        return <Zap className="h-3.5 w-3.5 text-[#0089FF] animate-pulse" />;
      case "Allocated":
        return <Clock className="h-3.5 w-3.5 text-amber-600" />;
      case "Dispatched":
        return <Send className="h-3.5 w-3.5 text-indigo-600" />;
      case "Hold":
        return <AlertTriangle className="h-3.5 w-3.5 text-rose-600" />;
      case "Not Ready":
        return <XCircle className="h-3.5 w-3.5 text-orange-600" />;
      case "Returned":
        return <RotateCcw className="h-3.5 w-3.5 text-slate-600" />;
      default:
        return <HelpCircle className="h-3.5 w-3.5 text-slate-500" />;
    }
  };

  return (
    <div className="rounded-xl border border-[#DFE3EB]/90 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs overflow-hidden">
      <div className="overflow-x-auto">
        <Table>
          <TableHeader className="bg-slate-50 dark:bg-slate-800/60">
            <TableRow className="border-b border-slate-200 dark:border-slate-800 text-[11px] uppercase tracking-wider font-bold text-slate-500 dark:text-slate-400">
              <TableHead className="py-3 px-4">Registration</TableHead>
              <TableHead className="py-3 px-3">Duty & Route</TableHead>
              <TableHead className="py-3 px-3">SOC %</TableHead>
              <TableHead className="py-3 px-3">Status</TableHead>
              <TableHead className="py-3 px-3">Charger</TableHead>
              <TableHead className="py-3 px-3">Next Departure</TableHead>
              <TableHead className="py-3 px-3">Next Action</TableHead>
              <TableHead className="py-3 px-3">Source & Updated</TableHead>
              <TableHead className="py-3 px-4 text-right">Readiness</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {buses.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={9}
                  className="py-12 text-center text-sm text-slate-500 dark:text-slate-400"
                >
                  No pilot buses match the selected filter criteria.
                </TableCell>
              </TableRow>
            ) : (
              buses.map((bus) => {
                const colors = getStatusColor(bus.status);
                const isSelected = selectedBusId === bus.id;

                return (
                  <TableRow
                    key={bus.id}
                    onClick={() => onSelectBus(bus)}
                    className={cn(
                      "cursor-pointer border-b border-slate-100 dark:border-slate-800/80 transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/50",
                      isSelected && "bg-blue-50/50 dark:bg-blue-950/40"
                    )}
                  >
                    {/* 1. Registration */}
                    <TableCell className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-slate-900 dark:text-slate-100">
                          {bus.registration}
                        </span>
                      </div>
                    </TableCell>

                    {/* 2. Duty & Route */}
                    <TableCell className="py-3 px-3">
                      <div className="text-xs">
                        <span className="font-semibold text-slate-800 dark:text-slate-200">
                          {bus.duty}
                        </span>
                        <span className="text-slate-400 mx-1">•</span>
                        <span className="text-slate-600 dark:text-slate-400">
                          {bus.route}
                        </span>
                        <div className="text-[10px] text-slate-400 mt-0.5">
                          {bus.plannedKm} km planned
                        </div>
                      </div>
                    </TableCell>

                    {/* 3. SOC */}
                    <TableCell className="py-3 px-3">
                      <div className="w-28">
                        <div className="flex items-center justify-between text-xs mb-1">
                          <span className="font-bold text-slate-900 dark:text-slate-100">
                            {bus.soc}%
                          </span>
                          <span className="text-[10px] text-slate-400">
                            req {bus.requiredSoc}%
                          </span>
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                          <div
                            className={cn("h-full", getSocColor(bus.soc))}
                            style={{ width: `${Math.min(100, Math.max(5, bus.soc))}%` }}
                          />
                        </div>
                      </div>
                    </TableCell>

                    {/* 4. Status Badge */}
                    <TableCell className="py-3 px-3">
                      <div
                        className={cn(
                          "inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full border text-[11px] font-bold whitespace-nowrap",
                          colors.badge
                        )}
                      >
                        {getStatusIcon(bus.status)}
                        <span>{bus.status}</span>
                      </div>
                    </TableCell>

                    {/* 5. Charger */}
                    <TableCell className="py-3 px-3">
                      <span className="text-xs font-medium text-slate-800 dark:text-slate-200">
                        {bus.charger}
                      </span>
                    </TableCell>

                    {/* 6. Next Departure & Countdown */}
                    <TableCell className="py-3 px-3">
                      <div className="text-xs">
                        <span className="font-semibold text-slate-800 dark:text-slate-200">
                          {bus.nextDeparture}
                        </span>
                        {bus.countdown && (
                          <div
                            className={cn(
                              "text-[10px] font-bold mt-0.5",
                              bus.countdown.includes("60m")
                                ? "text-orange-600 dark:text-orange-400 font-extrabold"
                                : bus.countdown.includes("Hold")
                                ? "text-rose-600 dark:text-rose-400"
                                : "text-slate-500 dark:text-slate-400"
                            )}
                          >
                            {bus.countdown}
                          </div>
                        )}
                      </div>
                    </TableCell>

                    {/* 7. Next Action */}
                    <TableCell className="py-3 px-3 max-w-[200px]">
                      <span className="text-xs font-medium text-slate-800 dark:text-slate-200 block truncate" title={bus.nextAction}>
                        {bus.nextAction}
                      </span>
                    </TableCell>

                    {/* 8. Source & Last Updated */}
                    <TableCell className="py-3 px-3">
                      <div className="text-[11px] text-slate-600 dark:text-slate-400">
                        <div>{bus.source}</div>
                        <div className="text-[10px] text-slate-400">{bus.lastUpdated}</div>
                      </div>
                    </TableCell>

                    {/* 9. Action */}
                    <TableCell className="py-3 px-4 text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectBus(bus);
                        }}
                        className="h-7 px-2 text-xs font-semibold text-[#0089FF] hover:bg-blue-50 dark:hover:bg-blue-950/50"
                      >
                        Detail
                        <ChevronRight className="h-3 w-3 ml-1" />
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
