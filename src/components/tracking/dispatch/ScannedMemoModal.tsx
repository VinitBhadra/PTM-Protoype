import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FileText, Download, CheckCircle2, ShieldCheck, Printer, X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ScannedMemoModalProps {
  open: boolean;
  onClose: () => void;
  memoId: string;
}

export function ScannedMemoModal({
  open,
  onClose,
  memoId,
}: ScannedMemoModalProps) {
  return (
    <Dialog open={open} onOpenChange={(val) => !val && onClose()}>
      <DialogContent className="sm:max-w-2xl bg-white dark:bg-slate-900 border-[#DFE3EB] dark:border-slate-800 p-0 overflow-hidden select-none">
        <DialogHeader className="p-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 flex flex-row items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-blue-50 dark:bg-blue-950/50 flex items-center justify-center text-[#0089FF]">
              <FileText className="h-4 w-4" />
            </div>
            <div>
              <DialogTitle className="text-sm font-bold text-slate-900 dark:text-slate-100">
                BSRTC Coach Captain Memo — Original Scanned Document
              </DialogTitle>
              <p className="text-[11px] text-slate-400">
                Service Ref: FIRE 101 • Duty 111A • Bus BR-01PU-0409
              </p>
            </div>
          </div>
        </DialogHeader>

        {/* Paper Document Preview Simulation */}
        <div className="p-6 bg-slate-100 dark:bg-slate-950/80 flex justify-center overflow-y-auto max-h-[75vh]">
          <div className="w-full max-w-lg bg-[#FFFDF8] dark:bg-slate-900 border border-amber-200/80 dark:border-slate-700 shadow-md p-6 font-serif text-slate-900 dark:text-slate-100 text-xs rounded-sm space-y-4 relative">
            {/* Stamp watermark */}
            <div className="absolute right-6 top-6 border-2 border-dashed border-emerald-600/80 text-emerald-700 dark:text-emerald-400 font-sans font-bold text-[10px] uppercase px-3 py-1.5 rotate-6 rounded-md">
              <div className="text-center">BSRTC PATNA</div>
              <div className="text-center">GATE 1 DISPATCHED</div>
              <div className="text-[9px] text-center font-mono">22-OCT-2026</div>
            </div>

            {/* Header */}
            <div className="border-b-2 border-slate-900 dark:border-slate-300 pb-3 text-center">
              <h2 className="text-sm font-black tracking-wider uppercase font-sans">
                Bihar State Road Transport Corporation (BSRTC)
              </h2>
              <p className="text-[11px] font-sans text-slate-600 dark:text-slate-400">
                Patna Electric Bus Division • Coach Captain Duty Memo
              </p>
            </div>

            {/* Assignment Grid */}
            <div className="grid grid-cols-2 gap-2 text-[11px] font-sans border-b border-slate-200 dark:border-slate-800 pb-3">
              <div>
                <span className="text-slate-400 block text-[9px] uppercase">Service Ref:</span>
                <strong className="font-mono text-sm">FIRE 101</strong>
              </div>
              <div>
                <span className="text-slate-400 block text-[9px] uppercase">Duty Code:</span>
                <strong className="font-mono text-sm">111A (Route R-01)</strong>
              </div>
              <div>
                <span className="text-slate-400 block text-[9px] uppercase">Vehicle Reg:</span>
                <strong className="font-mono">BR-01PU-0409</strong>
              </div>
              <div>
                <span className="text-slate-400 block text-[9px] uppercase">Operator:</span>
                <span>GreenCell Mobility</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[9px] uppercase">Coach Captain (Driver):</span>
                <span>Driver 1 (Ramesh Kumar)</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[9px] uppercase">Conductor:</span>
                <span>Conductor 1 (Sunil Sharma)</span>
              </div>
            </div>

            {/* Odometer & SOC readings */}
            <div className="grid grid-cols-3 gap-2 font-sans text-[11px] bg-amber-50/70 dark:bg-slate-800/60 p-2.5 rounded border border-amber-200/50 dark:border-slate-700">
              <div>
                <span className="text-slate-400 block text-[9px] uppercase">Odo Start:</span>
                <span className="font-mono font-bold">6,754 km</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[9px] uppercase">Odo End:</span>
                <span className="font-mono font-bold">6,847 km</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[9px] uppercase">Total Run:</span>
                <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">93 km</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[9px] uppercase">SOC Start:</span>
                <span className="font-mono font-bold">97%</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[9px] uppercase">SOC End:</span>
                <span className="font-mono font-bold">53%</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[9px] uppercase">Net Consumption:</span>
                <span className="font-mono font-bold">44% SOC</span>
              </div>
            </div>

            {/* Remarks & Signatures */}
            <div className="font-sans text-[11px] space-y-2 pt-2">
              <div>
                <span className="text-slate-400 block text-[9px] uppercase">Remarks Recorded:</span>
                <span className="italic font-mono bg-white dark:bg-slate-800 p-1 rounded border border-slate-200 dark:border-slate-700 block">
                  "conductor delay"
                </span>
              </div>
              <div className="flex justify-between pt-6 text-[10px] text-slate-500">
                <div className="text-center">
                  <div className="font-cursive text-sm text-blue-800 dark:text-blue-300">R. Kumar</div>
                  <div className="border-t border-slate-400 pt-1">Driver 1 Signature</div>
                </div>
                <div className="text-center">
                  <div className="font-cursive text-sm text-blue-800 dark:text-blue-300">S. Sharma</div>
                  <div className="border-t border-slate-400 pt-1">Conductor 1 Signature</div>
                </div>
                <div className="text-center">
                  <div className="font-sans font-bold text-emerald-700 dark:text-emerald-400 text-xs">V. Singh</div>
                  <div className="border-t border-slate-400 pt-1">Duty Supervisor</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer controls */}
        <div className="p-3 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between">
          <span className="text-[11px] text-slate-400 font-sans">
            Scanned & verified via Gate 1 OCR Station
          </span>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={onClose}
              className="text-xs"
            >
              Close
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
