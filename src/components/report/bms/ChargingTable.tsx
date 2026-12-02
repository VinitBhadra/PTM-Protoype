import React from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Zap, Clock, AlertTriangle, CheckCircle2, ChevronRight, Bus } from "lucide-react";
import type { ChargerUnit, ChargingGun } from "@/data/chargingControlData";

interface ChargingTableProps {
  chargers: ChargerUnit[];
  onSelectGun: (charger: ChargerUnit, gun: ChargingGun) => void;
}

export function ChargingTable({ chargers, onSelectGun }: ChargingTableProps) {
  // Flatten chargers into 16 connector rows
  const connectors = chargers.flatMap((c) => [
    { charger: c, gun: c.gunA },
    { charger: c, gun: c.gunB },
  ]);

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs overflow-hidden">
      <div className="overflow-x-auto">
        <Table>
          <TableHeader className="bg-slate-50 dark:bg-slate-800/60">
            <TableRow className="border-b border-slate-200 dark:border-slate-800 text-[11px] uppercase tracking-wider font-bold text-slate-500">
              <TableHead className="py-3 px-4">Connector</TableHead>
              <TableHead className="py-3 px-3">Location & Gate</TableHead>
              <TableHead className="py-3 px-3">Status</TableHead>
              <TableHead className="py-3 px-3">Connected Bus</TableHead>
              <TableHead className="py-3 px-3">Live Power</TableHead>
              <TableHead className="py-3 px-3">SOC %</TableHead>
              <TableHead className="py-3 px-3">Elapsed Time</TableHead>
              <TableHead className="py-3 px-4 text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {connectors.map(({ charger, gun }) => {
              const isFault = gun.status === "fault" || charger.isFaulted;
              const isCharging = gun.status === "charging";
              const isAllocated = gun.status === "allocated";

              return (
                <TableRow
                  key={`${charger.id}-${gun.gunId}`}
                  onClick={() => onSelectGun(charger, gun)}
                  className="cursor-pointer border-b border-slate-100 dark:border-slate-800/80 hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors text-xs"
                >
                  <TableCell className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-slate-900 dark:text-slate-100">
                        {charger.name} • {gun.label}
                      </span>
                    </div>
                  </TableCell>

                  <TableCell className="py-3 px-3">
                    <span className="text-slate-700 dark:text-slate-300">
                      {charger.location} ({charger.gate})
                    </span>
                  </TableCell>

                  <TableCell className="py-3 px-3">
                    {isFault ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 dark:bg-rose-950 dark:text-rose-300 border border-rose-200">
                        <AlertTriangle className="h-3 w-3" />
                        Fault: comms loss
                      </span>
                    ) : isCharging ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-[#0089FF] dark:bg-blue-950 dark:text-blue-300 border border-blue-200">
                        <Zap className="h-3 w-3 animate-pulse" />
                        Charging
                      </span>
                    ) : isAllocated ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300 border border-amber-200">
                        <Clock className="h-3 w-3" />
                        Allocated
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-200">
                        <CheckCircle2 className="h-3 w-3" />
                        Available
                      </span>
                    )}
                  </TableCell>

                  <TableCell className="py-3 px-3">
                    {gun.connectedBus ? (
                      <div className="flex items-center gap-1.5 font-mono font-bold text-slate-800 dark:text-slate-200">
                        <Bus className="h-3.5 w-3.5 text-[#0089FF]" />
                        <span>{gun.connectedBus}</span>
                      </div>
                    ) : (
                      <span className="text-slate-400 italic">—</span>
                    )}
                  </TableCell>

                  <TableCell className="py-3 px-3 font-mono font-bold">
                    {isCharging ? (
                      <span className="text-[#0089FF]">{gun.livePowerKw.toFixed(1)} kW</span>
                    ) : (
                      <span className="text-slate-400">0.0 kW</span>
                    )}
                  </TableCell>

                  <TableCell className="py-3 px-3">
                    {gun.soc !== undefined ? (
                      <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
                        {gun.soc}%
                      </span>
                    ) : (
                      <span className="text-slate-400">—</span>
                    )}
                  </TableCell>

                  <TableCell className="py-3 px-3 text-slate-500">
                    {gun.elapsedTime || "Idle"}
                  </TableCell>

                  <TableCell className="py-3 px-4 text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectGun(charger, gun);
                      }}
                      className="h-7 px-2 text-xs font-semibold text-[#0089FF]"
                    >
                      Detail
                      <ChevronRight className="h-3 w-3 ml-1" />
                    </Button>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
