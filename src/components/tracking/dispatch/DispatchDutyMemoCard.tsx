import React, { useState, useMemo } from "react";
import {
  type DutyMemo,
  type RoutePoint,
} from "@/data/dispatchOpsData";
import { cn } from "@/lib/utils";
import {
  Bus,
  User,
  Route,
  Clock,
  Gauge,
  BatteryCharging,
  Zap,
  AlertTriangle,
  CheckCircle2,
  FileText,
  Send,
  Check,
  X,
  ExternalLink,
  Lock,
  Unlock,
  MapPin,
  Calendar,
  AlertCircle,
  Maximize2,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { toast } from "sonner";
import { ScannedMemoModal } from "./ScannedMemoModal";

interface DispatchDutyMemoCardProps {
  memo: DutyMemo;
  onUpdateMemo?: (updated: DutyMemo) => void;
  isMobileLayout?: boolean;
}

export function DispatchDutyMemoCard({
  memo,
  onUpdateMemo,
  isMobileLayout,
}: DispatchDutyMemoCardProps) {
  const [currentMemo, setCurrentMemo] = useState<DutyMemo>(memo);
  const [scannedModalOpen, setScannedModalOpen] = useState(false);
  const [remarksInput, setRemarksInput] = useState(currentMemo.remarks);
  const [isEditingRemarks, setIsEditingRemarks] = useState(false);

  // Auto-calculated total km
  const calculatedKm = useMemo(() => {
    return Math.max(0, currentMemo.odometerEnd - currentMemo.odometerStart);
  }, [currentMemo.odometerStart, currentMemo.odometerEnd]);

  // Difference between Odometer km and GPS km
  const kmDifference = useMemo(() => {
    return Math.abs(calculatedKm - currentMemo.gpsKm);
  }, [calculatedKm, currentMemo.gpsKm]);

  const hasKmDiscrepancy = kmDifference > 2.0;

  // Release for dispatch condition: enabled only when readiness is Ready
  const isReadinessReady = currentMemo.readinessStatus === "Ready";

  // Handle release for dispatch
  const handleReleaseForDispatch = () => {
    if (!isReadinessReady) {
      toast.error("Cannot release for dispatch", {
        description: `Bus ${currentMemo.busRegistration} readiness status is currently "${currentMemo.readinessStatus}". Must be "Ready" to dispatch.`,
      });
      return;
    }

    const updated: DutyMemo = {
      ...currentMemo,
      tripStatus: "dispatched",
    };
    setCurrentMemo(updated);
    if (onUpdateMemo) onUpdateMemo(updated);
    toast.success(`Duty ${currentMemo.duty} Released for Dispatch`, {
      description: `Bus ${currentMemo.busRegistration} dispatched with Coach Captain ${currentMemo.driver.name}.`,
    });
  };

  // Handle close trip
  const handleCloseTrip = () => {
    const updated: DutyMemo = {
      ...currentMemo,
      tripStatus: "closed",
    };
    setCurrentMemo(updated);
    if (onUpdateMemo) onUpdateMemo(updated);
    toast.success(`Trip ${currentMemo.serviceRef} Closed`, {
      description: `Final run: ${calculatedKm} km, SOC End: ${currentMemo.socEnd}%. Record sealed.`,
    });
  };

  // Save remarks
  const handleSaveRemarks = () => {
    const updated: DutyMemo = {
      ...currentMemo,
      remarks: remarksInput,
    };
    setCurrentMemo(updated);
    setIsEditingRemarks(false);
    if (onUpdateMemo) onUpdateMemo(updated);
    toast.info("Remarks updated", { description: remarksInput });
  };

  // Toggle readiness to test "Release for dispatch" button enable/disable
  const toggleReadinessStatus = () => {
    const nextStatus = currentMemo.readinessStatus === "Ready" ? "Charging" : "Ready";
    const updated: DutyMemo = {
      ...currentMemo,
      readinessStatus: nextStatus,
    };
    setCurrentMemo(updated);
    if (onUpdateMemo) onUpdateMemo(updated);
    toast.info(`Bus readiness test status toggled to "${nextStatus}"`);
  };

  return (
    <div className="space-y-4 font-sans select-none">
      {/* 1. Header Banner: BSRTC Coach Captain Memo Info */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#0089FF] bg-blue-50 dark:bg-blue-950/60 px-2.5 py-0.5 rounded-full border border-blue-200 dark:border-blue-900">
              BSRTC Coach Captain Memo
            </span>
            <span className="h-5 px-2 rounded-full bg-slate-100 dark:bg-slate-800 text-[11px] font-mono font-bold text-slate-700 dark:text-slate-300 flex items-center">
              Ref: {currentMemo.serviceRef}
            </span>
            <span
              className={cn(
                "h-5 px-2 rounded-full text-[11px] font-bold uppercase flex items-center",
                currentMemo.tripStatus === "in_service"
                  ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800"
                  : currentMemo.tripStatus === "closed"
                  ? "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
                  : "bg-blue-50 text-blue-700"
              )}
            >
              {currentMemo.tripStatus === "in_service" ? "In Service" : currentMemo.tripStatus}
            </span>
          </div>

          <div className="flex flex-wrap items-baseline gap-2.5 mt-2">
            <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-slate-100 font-mono tracking-tight">
              Duty {currentMemo.duty}
            </h2>
            <span className="text-sm font-bold text-slate-700 dark:text-slate-300 font-mono">
              • {currentMemo.busRegistration}
            </span>
            <span className="text-xs text-slate-500 font-medium">
              • Route {currentMemo.route} ({currentMemo.routeDescription})
            </span>
          </div>
        </div>

        {/* Readiness State Toggle for QA testing condition */}
        <div className="flex items-center gap-2 self-start md:self-center">
          <div className="text-right mr-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
              Readiness Gate
            </span>
            <span
              className={cn(
                "text-xs font-bold",
                isReadinessReady
                  ? "text-emerald-600 dark:text-emerald-400"
                  : "text-amber-600 dark:text-amber-400"
              )}
            >
              {currentMemo.readinessStatus}
            </span>
          </div>

          <button
            type="button"
            onClick={toggleReadinessStatus}
            title="Toggle vehicle readiness to verify Release for Dispatch requirement"
            className="text-[10px] font-semibold text-slate-500 hover:text-[#0089FF] underline px-1 cursor-pointer"
          >
            [Test: Toggle {isReadinessReady ? "Charging" : "Ready"}]
          </button>
        </div>
      </div>

      {/* 2. Validation Banner: Odometer vs GPS difference > 2 km */}
      {hasKmDiscrepancy && (
        <div className="rounded-xl border border-rose-300 dark:border-rose-900/60 bg-rose-50/70 dark:bg-rose-950/30 p-3 sm:p-4 shadow-2xs flex items-start gap-3 animate-in fade-in duration-200">
          <div className="h-7 w-7 rounded-lg bg-rose-100 dark:bg-rose-900/60 text-rose-700 dark:text-rose-300 flex items-center justify-center shrink-0 mt-0.5">
            <AlertTriangle className="h-4 w-4" />
          </div>
          <div className="flex-1 text-xs">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-rose-800 dark:text-rose-200 text-xs sm:text-sm">
                Distance Discrepancy Warning (Variance: {kmDifference.toFixed(1)} km)
              </h4>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-200/80 text-rose-900 dark:bg-rose-900/80 dark:text-rose-100 uppercase">
                &gt; 2.0 km audit threshold
              </span>
            </div>
            <p className="text-rose-700 dark:text-rose-300 mt-1 leading-relaxed text-[11px] sm:text-xs">
              Odometer distance (<strong>{calculatedKm.toFixed(1)} km</strong>) and GPS tracking distance (<strong>{currentMemo.gpsKm.toFixed(1)} km</strong>) differ by <strong>{kmDifference.toFixed(1)} km</strong>. Reconciliation review and Coach Captain verification required before trip closure.
            </p>
          </div>
        </div>
      )}

      {/* 3. Section 1: Assignment Card */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-2xs space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5 border-b border-slate-100 dark:border-slate-800 pb-2">
          <Bus className="h-3.5 w-3.5 text-[#0089FF]" />
          Section 1: Duty Assignment
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          {/* Bus */}
          <div className="p-3 rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40">
            <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Allocated Bus
            </span>
            <span className="font-mono text-sm font-bold text-slate-900 dark:text-slate-100 block mt-0.5">
              {currentMemo.busRegistration}
            </span>
            <span className="text-[11px] text-slate-500 mt-0.5 block">
              12m Electric Low-Floor
            </span>
          </div>

          {/* Driver */}
          <div className="p-3 rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40">
            <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Coach Captain (Driver 1)
            </span>
            <span className="text-xs font-bold text-slate-900 dark:text-slate-100 block mt-0.5">
              {currentMemo.driver.name}
            </span>
            <span className="text-[11px] text-slate-500 mt-0.5 block">
              {currentMemo.driver.id} • {currentMemo.driver.phone}
            </span>
          </div>

          {/* Conductor */}
          <div className="p-3 rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40">
            <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Conductor 1
            </span>
            <span className="text-xs font-bold text-slate-900 dark:text-slate-100 block mt-0.5">
              {currentMemo.conductor.name}
            </span>
            <span className="text-[11px] text-slate-500 mt-0.5 block">
              {currentMemo.conductor.id} • {currentMemo.conductor.phone}
            </span>
          </div>

          {/* Route */}
          <div className="p-3 rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40">
            <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Assigned Route
            </span>
            <span className="font-mono text-sm font-bold text-slate-900 dark:text-slate-100 block mt-0.5">
              Route {currentMemo.route}
            </span>
            <span className="text-[11px] text-slate-500 mt-0.5 block truncate" title={currentMemo.routeDescription}>
              {currentMemo.routeDescription}
            </span>
          </div>
        </div>
      </div>

      {/* 4. Section 2: Route Points Table */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-2xs space-y-3">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <Route className="h-3.5 w-3.5 text-[#0089FF]" />
            Section 2: Route Points Schedule vs Actual
          </h3>
          <span className="text-[11px] font-semibold text-slate-400">
            {currentMemo.routePoints.length} Waypoints Recorded
          </span>
        </div>

        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-slate-50 dark:bg-slate-800/60">
              <TableRow className="border-b border-slate-200 dark:border-slate-800 text-[10px] sm:text-[11px] uppercase tracking-wider font-bold text-slate-500">
                <TableHead className="py-2.5 px-3">Waypoint / Stop</TableHead>
                <TableHead className="py-2.5 px-2">Sched Arr/Dep</TableHead>
                <TableHead className="py-2.5 px-2">Actual Arr/Dep</TableHead>
                <TableHead className="py-2.5 px-2">Variance</TableHead>
                <TableHead className="py-2.5 px-3 text-right">Distance</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {currentMemo.routePoints.map((pt, i) => (
                <TableRow
                  key={pt.id}
                  className="border-b border-slate-100 dark:border-slate-800/80 text-xs"
                >
                  <TableCell className="py-2.5 px-3">
                    <div className="flex items-center gap-2">
                      <span className="h-5 w-5 rounded-full bg-slate-100 dark:bg-slate-800 text-[10px] font-bold flex items-center justify-center shrink-0">
                        {i + 1}
                      </span>
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        {pt.name}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="py-2.5 px-2 font-mono text-[11px] text-slate-600 dark:text-slate-400">
                    {pt.scheduledArrival} / {pt.scheduledDeparture}
                  </TableCell>
                  <TableCell className="py-2.5 px-2 font-mono text-[11px] font-semibold text-slate-800 dark:text-slate-200">
                    {pt.actualArrival} / {pt.actualDeparture}
                  </TableCell>
                  <TableCell className="py-2.5 px-2">
                    {pt.delayMinutes > 0 ? (
                      <span className="px-1.5 py-0.5 rounded bg-orange-50 text-orange-700 dark:bg-orange-950/60 dark:text-orange-300 text-[10px] font-bold">
                        +{pt.delayMinutes} min
                      </span>
                    ) : (
                      <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 text-[10px] font-bold">
                        On Time
                      </span>
                    )}
                  </TableCell>
                  <TableCell className="py-2.5 px-3 text-right font-mono text-[11px] text-slate-500">
                    {pt.distanceFromStartKm.toFixed(1)} km
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* 5. Section 3 & 4: Odometer & Battery SOC Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Section 3: Odometer Start / End & Auto-Calculated Distance */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-2xs space-y-3">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <Gauge className="h-3.5 w-3.5 text-[#0089FF]" />
              Section 3: Odometer & Run Distance
            </h3>
            <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">
              Auto-Calculated
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2.5 text-center">
            <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
              <span className="text-[10px] font-bold uppercase text-slate-400 block">
                Odometer Start
              </span>
              <span className="text-base font-black font-mono text-slate-800 dark:text-slate-200 block mt-1">
                {currentMemo.odometerStart.toLocaleString()}
              </span>
              <span className="text-[10px] text-slate-400">km</span>
            </div>

            <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
              <span className="text-[10px] font-bold uppercase text-slate-400 block">
                Odometer End
              </span>
              <span className="text-base font-black font-mono text-slate-800 dark:text-slate-200 block mt-1">
                {currentMemo.odometerEnd.toLocaleString()}
              </span>
              <span className="text-[10px] text-slate-400">km</span>
            </div>

            <div className="p-2.5 rounded-lg bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-800">
              <span className="text-[10px] font-bold uppercase text-emerald-700 dark:text-emerald-300 block">
                Total Odo Run
              </span>
              <span className="text-lg font-black font-mono text-emerald-700 dark:text-emerald-300 block mt-0.5">
                {calculatedKm} km
              </span>
              <span className="text-[10px] text-emerald-600 dark:text-emerald-400">
                GPS: {currentMemo.gpsKm} km
              </span>
            </div>
          </div>
        </div>

        {/* Section 4: SOC Start / End & Consumption */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-2xs space-y-3">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <BatteryCharging className="h-3.5 w-3.5 text-[#0089FF]" />
              Section 4: Battery SOC & Consumption
            </h3>
            <span className="text-[10px] font-bold text-slate-500">
              Telematics Verified
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2.5 text-center">
            <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
              <span className="text-[10px] font-bold uppercase text-slate-400 block">
                SOC Start
              </span>
              <span className="text-base font-black font-mono text-emerald-600 block mt-1">
                {currentMemo.socStart}%
              </span>
              <span className="text-[10px] text-slate-400">at dispatch</span>
            </div>

            <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
              <span className="text-[10px] font-bold uppercase text-slate-400 block">
                SOC End
              </span>
              <span className="text-base font-black font-mono text-blue-600 block mt-1">
                {currentMemo.socEnd}%
              </span>
              <span className="text-[10px] text-slate-400">at return</span>
            </div>

            <div className="p-2.5 rounded-lg bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200/80 dark:border-blue-800">
              <span className="text-[10px] font-bold uppercase text-[#0089FF] block">
                Net Delta
              </span>
              <span className="text-lg font-black font-mono text-[#0089FF] block mt-0.5">
                -{currentMemo.socStart - currentMemo.socEnd}%
              </span>
              <span className="text-[10px] text-slate-500">
                0.47% SOC / km
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 6. Section 5 & Remarks Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Section 5: Charging Section */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-2xs space-y-3">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <Zap className="h-3.5 w-3.5 text-amber-500" />
              Section 5: Charging Session
            </h3>
            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-950/60 dark:text-amber-300">
              Location A (Gate 1)
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-800/40">
              <span className="text-[10px] text-slate-400 uppercase font-semibold block">
                Scheduled Slot:
              </span>
              <strong className="text-slate-800 dark:text-slate-200 font-mono">
                {currentMemo.charging.scheduledStart} to {currentMemo.charging.scheduledEnd}
              </strong>
            </div>

            <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-800/40">
              <span className="text-[10px] text-slate-400 uppercase font-semibold block">
                Actual Start:
              </span>
              <strong className="text-slate-800 dark:text-slate-200 font-mono text-emerald-600">
                {currentMemo.charging.actualStart}
              </strong>
            </div>

            <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-800/40">
              <span className="text-[10px] text-slate-400 uppercase font-semibold block">
                Charger Assigned:
              </span>
              <strong className="text-slate-800 dark:text-slate-200">
                {currentMemo.charging.charger}
              </strong>
            </div>

            <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-800/40">
              <span className="text-[10px] text-slate-400 uppercase font-semibold block">
                Telemetry Rate:
              </span>
              <strong className="text-[#0089FF] font-mono">
                {currentMemo.charging.actualPowerKw} kW ({currentMemo.charging.energyKwh} kWh)
              </strong>
            </div>
          </div>
        </div>

        {/* Section 6: Remarks & Paper Attachment */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-2xs space-y-3">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <FileText className="h-3.5 w-3.5 text-[#0089FF]" />
              Section 6: Remarks & Scanned Attachment
            </h3>
          </div>

          {/* Remarks */}
          <div>
            <div className="flex items-center justify-between mb-1 text-[11px]">
              <span className="font-semibold text-slate-500">Coach Captain Remarks:</span>
              {!isEditingRemarks ? (
                <button
                  type="button"
                  onClick={() => setIsEditingRemarks(true)}
                  className="text-[#0089FF] hover:underline font-semibold"
                >
                  Edit
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSaveRemarks}
                  className="text-emerald-600 hover:underline font-bold"
                >
                  Save
                </button>
              )}
            </div>

            {isEditingRemarks ? (
              <div className="flex gap-2">
                <input
                  type="text"
                  value={remarksInput}
                  onChange={(e) => setRemarksInput(e.target.value)}
                  className="w-full text-xs p-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                />
              </div>
            ) : (
              <div className="p-2 rounded bg-amber-50/60 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-900/40 text-xs font-mono text-slate-800 dark:text-slate-200">
                "{currentMemo.remarks}"
              </div>
            )}
          </div>

          {/* Scanned Paper Memo Thumbnail Attachment */}
          <div className="pt-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1.5">
              Source Attachment (Scanned Paper Memo):
            </span>

            <div
              onClick={() => setScannedModalOpen(true)}
              className="group flex items-center justify-between p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:border-[#0089FF] hover:bg-blue-50/30 dark:hover:bg-slate-700/60 transition-all cursor-pointer"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                {/* Paper Thumbnail */}
                <div className="h-9 w-9 rounded bg-[#FFFDF8] border border-amber-300/80 shadow-2xs flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                  <FileText className="h-5 w-5 text-amber-600" />
                </div>
                <div className="min-w-0">
                  <span className="text-xs font-bold text-slate-900 dark:text-slate-100 block truncate group-hover:text-[#0089FF]">
                    {currentMemo.scannedMemoAttachment.title}
                  </span>
                  <span className="text-[10px] text-slate-400 block mt-0.5">
                    {currentMemo.scannedMemoAttachment.uploadDate} • {currentMemo.scannedMemoAttachment.uploadedBy}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1 text-[11px] font-semibold text-[#0089FF] shrink-0">
                <Maximize2 className="h-3.5 w-3.5" />
                <span>View</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 7. Action Strip: Release for dispatch & Close trip */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-2xs flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-xs font-bold text-slate-900 dark:text-slate-100 block">
            Dispatch Operations Control
          </span>
          <span className="text-[11px] text-slate-500">
            Readiness condition:{" "}
            <strong
              className={cn(
                isReadinessReady ? "text-emerald-600" : "text-amber-600 font-bold"
              )}
            >
              {currentMemo.readinessStatus}
            </strong>{" "}
            ({isReadinessReady ? "Release unlocked" : "Release locked until Ready"})
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Release for Dispatch Button */}
          <Button
            onClick={handleReleaseForDispatch}
            disabled={!isReadinessReady || currentMemo.tripStatus === "dispatched"}
            className={cn(
              "h-9 px-4 font-bold text-xs shadow-xs cursor-pointer transition-all active:scale-95",
              isReadinessReady && currentMemo.tripStatus !== "dispatched"
                ? "bg-[#0089FF] hover:bg-[#0070d6] text-white"
                : "bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500 cursor-not-allowed"
            )}
          >
            {isReadinessReady ? (
              <Unlock className="h-4 w-4 mr-1.5" />
            ) : (
              <Lock className="h-4 w-4 mr-1.5" />
            )}
            Release for Dispatch
          </Button>

          {/* Close Trip Button */}
          <Button
            variant="outline"
            onClick={handleCloseTrip}
            disabled={currentMemo.tripStatus === "closed"}
            className={cn(
              "h-9 px-4 font-bold text-xs border border-emerald-300 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 shadow-2xs cursor-pointer active:scale-95",
              currentMemo.tripStatus === "closed" && "opacity-50 cursor-not-allowed"
            )}
          >
            <CheckCircle2 className="h-4 w-4 mr-1.5" />
            {currentMemo.tripStatus === "closed" ? "Trip Closed" : "Close Trip"}
          </Button>
        </div>
      </div>

      {/* Scanned Paper Memo Lightbox Modal */}
      <ScannedMemoModal
        open={scannedModalOpen}
        onClose={() => setScannedModalOpen(false)}
        memoId={currentMemo.id}
      />
    </div>
  );
}
