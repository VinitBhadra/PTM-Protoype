import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  SlidersHorizontal,
  ArrowUp,
  ArrowDown,
  Radio,
  Gauge,
  FileText,
  ShieldCheck,
  Check,
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface SourcePrecedenceDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  currentOrder: Array<"GPS" | "Odometer" | "Manual">;
  varianceThreshold: number;
  gpsGapThreshold: number;
  onApply: (
    newOrder: Array<"GPS" | "Odometer" | "Manual">,
    newVarianceThreshold: number,
    newGpsGapThreshold: number
  ) => void;
}

export function SourcePrecedenceDrawer({
  isOpen,
  onClose,
  currentOrder,
  varianceThreshold,
  gpsGapThreshold,
  onApply,
}: SourcePrecedenceDrawerProps) {
  const [order, setOrder] = useState<Array<"GPS" | "Odometer" | "Manual">>(currentOrder);
  const [vThreshold, setVThreshold] = useState<number>(varianceThreshold);
  const [gThreshold, setGThreshold] = useState<number>(gpsGapThreshold);

  const SOURCE_META = {
    GPS: {
      name: "GPS Telematics",
      sub: "Streamax 4G OBD-II / CAN Stream (Primary)",
      icon: Radio,
      badgeColor: "text-blue-600 bg-blue-50 dark:bg-blue-950/60 border-blue-200 dark:border-blue-900",
    },
    Odometer: {
      name: "Odometer Meter",
      sub: "Vehicle instrument cluster CAN log (Secondary Fallback)",
      icon: Gauge,
      badgeColor: "text-amber-600 bg-amber-50 dark:bg-amber-950/60 border-amber-200 dark:border-amber-900",
    },
    Manual: {
      name: "Manual Memo",
      sub: "Duty supervisor paper/digital memo log (Tertiary Fallback)",
      icon: FileText,
      badgeColor: "text-purple-600 bg-purple-50 dark:bg-purple-950/60 border-purple-200 dark:border-purple-900",
    },
  };

  const handleMoveUp = (index: number) => {
    if (index === 0) return;
    const newArr = [...order];
    const temp = newArr[index - 1];
    newArr[index - 1] = newArr[index];
    newArr[index] = temp;
    setOrder(newArr);
  };

  const handleMoveDown = (index: number) => {
    if (index === order.length - 1) return;
    const newArr = [...order];
    const temp = newArr[index + 1];
    newArr[index + 1] = newArr[index];
    newArr[index] = temp;
    setOrder(newArr);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onApply(order, vThreshold, gThreshold);
    toast.success("Source precedence rules updated", {
      description: `Hierarchy: ${order.join(" → ")} • Threshold: ±${vThreshold} km • Gap limit: ${gThreshold} min`,
    });
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md font-sans text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl rounded-2xl p-5">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 dark:bg-blue-950 text-[#0089FF] border border-blue-200 dark:border-blue-900">
              <SlidersHorizontal className="h-4 w-4" />
            </div>
            <div>
              <DialogTitle className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Source Precedence & Fallback Rules
              </DialogTitle>
              <DialogDescription className="text-xs text-slate-500">
                Configure telemetry source priority and automated fallback logic (UC-04)
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          {/* 1. Precedence Reordering List */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-bold text-slate-800 dark:text-slate-200">
                Source Priority Hierarchy (Top = Highest)
              </label>
              <span className="text-[10px] text-slate-400 font-mono">
                Order evaluated per duty
              </span>
            </div>

            <div className="space-y-1.5">
              {order.map((srcKey, idx) => {
                const meta = SOURCE_META[srcKey];
                const Icon = meta.icon;

                return (
                  <div
                    key={srcKey}
                    className="flex items-center justify-between p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 font-mono font-bold text-xs">
                        #{idx + 1}
                      </div>
                      <div className={cn("p-1.5 rounded-md border", meta.badgeColor)}>
                        <Icon className="h-3.5 w-3.5" />
                      </div>
                      <div>
                        <span className="font-bold text-slate-900 dark:text-slate-100 text-xs">
                          {meta.name}
                        </span>
                        <p className="text-[10.5px] text-slate-500">
                          {meta.sub}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => handleMoveUp(idx)}
                        className="p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-30 disabled:cursor-not-allowed text-slate-600 dark:text-slate-400"
                        title="Move Up"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === order.length - 1}
                        onClick={() => handleMoveDown(idx)}
                        className="p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-30 disabled:cursor-not-allowed text-slate-600 dark:text-slate-400"
                        title="Move Down"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 2. Automated Trigger Thresholds */}
          <div className="grid grid-cols-2 gap-3 pt-1">
            {/* Variance Threshold (Red Highlight beyond 5 km) */}
            <div className="space-y-1">
              <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300">
                Variance Threshold (km)
              </label>
              <div className="relative">
                <input
                  type="number"
                  step="0.5"
                  min="1"
                  max="50"
                  value={vThreshold}
                  onChange={(e) => setVThreshold(parseFloat(e.target.value) || 5.0)}
                  className="w-full h-8 px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-mono font-bold text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-1 focus:ring-[#0089FF]"
                />
                <span className="absolute right-2.5 top-2 text-[10px] text-slate-400 font-mono">
                  km
                </span>
              </div>
              <span className="text-[10px] text-slate-400 leading-tight block">
                Highlights red when |variance| &gt; {vThreshold} km
              </span>
            </div>

            {/* GPS Gap Threshold (Fall back after 10 min) */}
            <div className="space-y-1">
              <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300">
                GPS Gap Timeout (min)
              </label>
              <div className="relative">
                <input
                  type="number"
                  step="1"
                  min="2"
                  max="60"
                  value={gThreshold}
                  onChange={(e) => setGThreshold(parseInt(e.target.value, 10) || 10)}
                  className="w-full h-8 px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-mono font-bold text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-1 focus:ring-[#0089FF]"
                />
                <span className="absolute right-2.5 top-2 text-[10px] text-slate-400 font-mono">
                  min
                </span>
              </div>
              <span className="text-[10px] text-slate-400 leading-tight block">
                Falls back to Odometer if telemetry gap &gt; {gThreshold} min
              </span>
            </div>
          </div>

          <div className="p-2.5 rounded-lg bg-blue-50/70 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900 text-[11px] text-blue-900 dark:text-blue-200 flex items-start gap-2">
            <AlertCircle className="h-3.5 w-3.5 shrink-0 text-[#0089FF] mt-0.5" />
            <span>
              Precedence changes take immediate effect across all reconciliation worksheets for 21 Oct 2026.
            </span>
          </div>

          <DialogFooter className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 rounded-lg bg-[#0089FF] hover:bg-[#0070D2] text-white text-xs font-bold transition-colors shadow-2xs"
            >
              Save & Apply Hierarchy
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
