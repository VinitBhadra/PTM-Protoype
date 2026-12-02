import React, { useState } from "react";
import {
  BUSES_CROSS_REFERENCE,
  type BusCrossReference,
} from "@/data/masterData";
import { Bus, Search, CheckCircle2, AlertCircle, CreditCard, Cpu, Radio, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";

export function BusesCrossReferenceTab() {
  const [buses] = useState<BusCrossReference[]>(BUSES_CROSS_REFERENCE);
  const [searchQuery, setSearchQuery] = useState("");

  const filtered = buses.filter(
    (b) =>
      b.registration.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.trackingDeviceId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.bmsId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.icCardId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.currentDuty.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-4">
      {/* Search and Summary */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2 max-w-sm flex-1">
          <div className="relative w-full">
            <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search registration, tracking GPS device, BMS ID, IC card..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-8.5 pl-8 pr-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-[#0089FF]/30"
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-800 text-xs font-bold">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
            <span>Cross-Reference: 8 of 8 Buses Complete</span>
          </div>
        </div>
      </div>

      {/* Buses Cross-Reference Registry Table */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-white dark:bg-slate-900 shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/50 text-slate-500 font-semibold text-[11px]">
                <th className="py-2.5 px-3">Vehicle Registration</th>
                <th className="py-2.5 px-3">Model & Battery</th>
                <th className="py-2.5 px-3">Tracking Device (GPS)</th>
                <th className="py-2.5 px-3">BMS Controller ID</th>
                <th className="py-2.5 px-3">Assigned IC Card ID</th>
                <th className="py-2.5 px-3">Duty & Base</th>
                <th className="py-2.5 px-3 text-center">Completeness</th>
                <th className="py-2.5 px-3 text-center">Fleet Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {filtered.map((bus) => (
                <tr
                  key={bus.registration}
                  className="hover:bg-slate-50/60 dark:hover:bg-slate-800/30 transition-colors"
                >
                  {/* Registration */}
                  <td className="py-2.5 px-3">
                    <div className="flex items-center gap-1.5">
                      <Bus className="h-3.5 w-3.5 text-[#0089FF]" />
                      <span className="font-mono font-bold text-slate-900 dark:text-slate-100 text-xs">
                        {bus.registration}
                      </span>
                    </div>
                  </td>

                  {/* Model & Battery */}
                  <td className="py-2.5 px-3">
                    <div className="font-medium text-slate-800 dark:text-slate-200">
                      {bus.model}
                    </div>
                    <span className="text-[10px] text-slate-400 font-mono">
                      {bus.batteryKwh} kWh • {bus.socSource}
                    </span>
                  </td>

                  {/* Tracking Device (Streamax GPS) */}
                  <td className="py-2.5 px-3">
                    <div className="flex items-center gap-1.5 font-mono text-slate-800 dark:text-slate-200 font-semibold">
                      <Radio className="h-3 w-3 text-emerald-500" />
                      <span>{bus.trackingDeviceId}</span>
                    </div>
                    <span className="text-[10px] text-slate-400">Streamax 4G Telematics</span>
                  </td>

                  {/* BMS ID */}
                  <td className="py-2.5 px-3">
                    <div className="flex items-center gap-1.5 font-mono text-slate-800 dark:text-slate-200 font-semibold">
                      <Cpu className="h-3 w-3 text-[#0089FF]" />
                      <span>{bus.bmsId}</span>
                    </div>
                    <span className="text-[10px] text-slate-400">CAN Bus Telemetry</span>
                  </td>

                  {/* IC Card ID */}
                  <td className="py-2.5 px-3">
                    <div className="flex items-center gap-1.5 font-mono font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 px-2 py-0.5 rounded border border-indigo-200 dark:border-indigo-900 w-fit">
                      <CreditCard className="h-3 w-3 text-indigo-500" />
                      <span>{bus.icCardId}</span>
                    </div>
                  </td>

                  {/* Duty & Base */}
                  <td className="py-2.5 px-3">
                    <div className="font-semibold text-slate-800 dark:text-slate-200">
                      Duty {bus.currentDuty}
                    </div>
                    <span className="text-[10px] text-slate-400">
                      {bus.preferredLocation}
                    </span>
                  </td>

                  {/* Completeness */}
                  <td className="py-2.5 px-3 text-center">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold border border-emerald-200 dark:border-emerald-800">
                      <CheckCircle2 className="h-3 w-3" />
                      {bus.completeness}
                    </span>
                  </td>

                  {/* Fleet Status */}
                  <td className="py-2.5 px-3 text-center">
                    <span className={cn(
                      "inline-block px-2 py-0.5 rounded-full text-[10px] font-bold border",
                      bus.status === "Ready" || bus.status === "Active"
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950 dark:border-emerald-800"
                        : bus.status === "Charging"
                        ? "bg-blue-50 text-[#0089FF] border-blue-200 dark:bg-blue-950 dark:border-blue-900"
                        : bus.status === "Allocated"
                        ? "bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950 dark:border-purple-900"
                        : bus.status === "Hold"
                        ? "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950 dark:border-rose-900"
                        : "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950 dark:border-amber-900"
                    )}>
                      {bus.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
