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
  AVAILABLE_OVERRIDE_CHARGERS,
  type AllocationQueueBus,
} from "@/data/allocationQueueData";
import { AlertCircle, SlidersHorizontal, Check } from "lucide-react";
import { toast } from "sonner";

interface AllocationOverrideModalProps {
  bus: AllocationQueueBus | null;
  isOpen: boolean;
  onClose: () => void;
  onConfirmOverride: (
    busId: string,
    reason: "charger busy" | "operator decision" | "bus issue" | "other",
    selectedCharger: string,
    notes: string
  ) => void;
}

export function AllocationOverrideModal({
  bus,
  isOpen,
  onClose,
  onConfirmOverride,
}: AllocationOverrideModalProps) {
  const [reason, setReason] = useState<
    "charger busy" | "operator decision" | "bus issue" | "other"
  >("operator decision");
  const [selectedCharger, setSelectedCharger] = useState<string>(
    AVAILABLE_OVERRIDE_CHARGERS[0]?.label || ""
  );
  const [notes, setNotes] = useState("");

  if (!bus) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason) {
      toast.error("Override reason required", {
        description: "Please select an operational reason for overriding the advisory allocation.",
      });
      return;
    }

    onConfirmOverride(bus.id, reason, selectedCharger, notes);
    toast.success(`Allocation overridden for ${bus.registration}`, {
      description: `Reassigned to ${selectedCharger} (Reason: ${reason})`,
    });
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md font-sans text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl rounded-2xl p-5">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-50 dark:bg-amber-950/60 text-amber-600 border border-amber-200 dark:border-amber-900">
              <SlidersHorizontal className="h-4 w-4" />
            </div>
            <div>
              <DialogTitle className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Override Advisory Allocation
              </DialogTitle>
              <DialogDescription className="text-xs text-slate-500">
                Vehicle: <span className="font-mono font-bold text-slate-700 dark:text-slate-300">{bus.registration}</span> • Duty {bus.nextDuty} (Departs {bus.departureTime})
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          {/* Current Advisory Recommendation */}
          <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
            <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Algorithm Recommendation
            </span>
            <div className="flex items-center justify-between mt-1 text-xs font-semibold text-slate-800 dark:text-slate-200">
              <span>{bus.recommendedLocation} ({bus.recommendedGate})</span>
              <span className="font-mono text-[#0089FF]">{bus.recommendedCharger}</span>
            </div>
          </div>

          {/* Override Reason (Required) */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-800 dark:text-slate-200">
              Override Reason <span className="text-rose-500">*</span>
            </label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: "charger busy", label: "Charger busy" },
                { id: "operator decision", label: "Operator decision" },
                { id: "bus issue", label: "Bus issue" },
                { id: "other", label: "Other" },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() =>
                    setReason(
                      opt.id as
                        | "charger busy"
                        | "operator decision"
                        | "bus issue"
                        | "other"
                    )
                  }
                  className={`flex items-center justify-between px-3 py-2 text-xs font-medium rounded-lg border text-left transition-colors ${
                    reason === opt.id
                      ? "border-[#0089FF] bg-blue-50/70 dark:bg-blue-950/40 text-[#0089FF] font-bold shadow-2xs"
                      : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 hover:bg-slate-50"
                  }`}
                >
                  <span>{opt.label}</span>
                  {reason === opt.id && <Check className="h-3.5 w-3.5 text-[#0089FF]" />}
                </button>
              ))}
            </div>
          </div>

          {/* Alternate Charger Selection */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-800 dark:text-slate-200">
              Assign Alternate Charger Bay
            </label>
            <select
              value={selectedCharger}
              onChange={(e) => setSelectedCharger(e.target.value)}
              className="w-full h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-[#0089FF]/30"
            >
              {AVAILABLE_OVERRIDE_CHARGERS.map((ch) => (
                <option key={ch.id} value={ch.label}>
                  {ch.label}
                </option>
              ))}
            </select>
          </div>

          {/* Operational Notes */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-800 dark:text-slate-200">
              Operational Notes (Optional)
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Redirected to CH-B3 due to physical queue block at Gate 1 ramp..."
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-[#0089FF]/30"
            />
          </div>

          <div className="flex items-center gap-2 p-2 rounded-lg bg-amber-50/60 dark:bg-amber-950/30 text-amber-800 dark:text-amber-200 text-[11px] border border-amber-200/60 dark:border-amber-900/40">
            <AlertCircle className="h-4 w-4 shrink-0 text-amber-600" />
            <span>Manual overrides are logged for dispatch audit compliance.</span>
          </div>

          <DialogFooter className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 rounded-lg bg-[#0089FF] hover:bg-[#0070D2] text-white text-xs font-bold transition-colors shadow-2xs"
            >
              Confirm Override
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
