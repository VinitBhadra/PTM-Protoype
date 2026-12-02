import React, { useRef, useState } from "react";
import { cn } from "@/lib/utils";
import {
  CheckCircle2,
  AlertTriangle,
  Clock,
  Camera,
  Check,
  X,
  Sparkles,
  ShieldAlert,
  Paperclip,
  Image as ImageIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import type { ReadinessChecklistItem } from "@/data/depotDashboardData";

interface ReadinessChecklistProps {
  items: ReadinessChecklistItem[];
  onToggleItem: (id: string, newStatus: "done" | "pending" | "issue") => void;
  onAttachPhoto?: (itemId: string, fileName: string) => void;
}

export function ReadinessChecklist({
  items,
  onToggleItem,
  onAttachPhoto,
}: ReadinessChecklistProps) {
  const [attachedPhotos, setAttachedPhotos] = useState<Record<string, string>>({
    cleaning: "cleaning_cabin_preview.jpg",
  });
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [activePhotoItemId, setActivePhotoItemId] = useState<string | null>(null);

  const handleCameraClick = (itemId: string) => {
    setActivePhotoItemId(itemId);
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && activePhotoItemId) {
      const fileName = file.name;
      setAttachedPhotos((prev) => ({
        ...prev,
        [activePhotoItemId]: fileName,
      }));
      toast.success(`Photo attached for inspection item`, {
        description: fileName,
      });
      if (onAttachPhoto) {
        onAttachPhoto(activePhotoItemId, fileName);
      }
    }
    // reset input
    if (e.target) e.target.value = "";
  };

  return (
    <div className="space-y-3">
      {/* Hidden file input for camera/attachment */}
      <input
        type="file"
        ref={fileInputRef}
        accept="image/*"
        capture="environment"
        onChange={handleFileChange}
        className="hidden"
      />

      <div className="flex items-center justify-between mb-1">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Inspection Checklist Items (Duty Supervisor)
        </h3>
        <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
          {items.filter((i) => i.status === "done").length} / {items.length} Done
        </span>
      </div>

      <div className="space-y-2.5">
        {items.map((item) => {
          const isDone = item.status === "done";
          const isIssue = item.status === "issue";
          const isPending = item.status === "pending";
          const photo = attachedPhotos[item.id];

          return (
            <div
              key={item.id}
              className={cn(
                "rounded-xl border p-3 sm:p-4 transition-all duration-150 flex flex-col sm:flex-row sm:items-center justify-between gap-3",
                isDone
                  ? "border-emerald-200/90 bg-emerald-50/20 dark:border-emerald-900/50 dark:bg-emerald-950/20"
                  : isIssue
                  ? "border-rose-200/90 bg-rose-50/20 dark:border-rose-900/50 dark:bg-rose-950/20"
                  : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs"
              )}
            >
              {/* Item Details */}
              <div className="flex items-start gap-3 min-w-0 flex-1">
                <div
                  className={cn(
                    "flex h-8 w-8 items-center justify-center rounded-lg shrink-0 mt-0.5",
                    isDone
                      ? "bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300"
                      : isIssue
                      ? "bg-rose-100 dark:bg-rose-900/50 text-rose-700 dark:text-rose-300"
                      : "bg-amber-100 dark:bg-amber-900/50 text-amber-700 dark:text-amber-300"
                  )}
                >
                  {isDone ? (
                    <CheckCircle2 className="h-4 w-4" />
                  ) : isIssue ? (
                    <AlertTriangle className="h-4 w-4" />
                  ) : (
                    <Clock className="h-4 w-4" />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline gap-2">
                    <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100">
                      {item.label}
                    </span>
                    <span
                      className={cn(
                        "px-1.5 py-0.5 rounded text-[10px] font-bold uppercase",
                        isDone
                          ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                          : isIssue
                          ? "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300"
                          : "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300"
                      )}
                    >
                      {item.status}
                    </span>
                  </div>

                  {/* Metadata: Completed By and Timestamp */}
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                    {item.completedBy && (
                      <span>
                        By: <strong className="text-slate-700 dark:text-slate-300">{item.completedBy}</strong>
                      </span>
                    )}
                    {item.timestamp && (
                      <>
                        <span>•</span>
                        <span>Time: <strong>{item.timestamp}</strong></span>
                      </>
                    )}
                  </div>

                  {/* Attached photo preview tag */}
                  {photo && (
                    <div className="mt-1.5 flex items-center gap-1.5 text-[11px] font-medium text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/50 px-2 py-0.5 rounded-md w-fit">
                      <ImageIcon className="h-3 w-3 shrink-0" />
                      <span className="truncate max-w-[200px]">{photo}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Action Controls: Large Tick & Camera Button for Mobile/Desktop */}
              <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                {/* Camera / Photo Attachment Button */}
                <button
                  type="button"
                  onClick={() => handleCameraClick(item.id)}
                  title="Attach inspection photo / camera capture"
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#DFE3EB] dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 hover:border-[#0089FF]/50 transition-all cursor-pointer shadow-2xs active:scale-95"
                >
                  <Camera className="h-4 w-4 text-slate-600 dark:text-slate-300" />
                </button>

                {/* Large Tick Button */}
                <button
                  type="button"
                  onClick={() => onToggleItem(item.id, isDone ? "pending" : "done")}
                  title={isDone ? "Mark as Pending" : "Mark as Done"}
                  className={cn(
                    "flex h-9 min-w-[76px] items-center justify-center gap-1.5 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer shadow-2xs active:scale-95",
                    isDone
                      ? "bg-emerald-600 text-white hover:bg-emerald-700 shadow-xs"
                      : "border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-emerald-50 hover:text-emerald-700 hover:border-emerald-300"
                  )}
                >
                  <Check className="h-4 w-4 stroke-[2.5]" />
                  <span>{isDone ? "Done" : "Mark"}</span>
                </button>

                {/* Issue Button */}
                <button
                  type="button"
                  onClick={() => onToggleItem(item.id, isIssue ? "pending" : "issue")}
                  title="Flag Issue"
                  className={cn(
                    "flex h-9 w-9 items-center justify-center rounded-lg border text-xs font-bold transition-all cursor-pointer shadow-2xs active:scale-95",
                    isIssue
                      ? "bg-rose-600 text-white border-rose-600 shadow-xs"
                      : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-400 hover:text-rose-600 hover:border-rose-300 hover:bg-rose-50"
                  )}
                >
                  <AlertTriangle className="h-4 w-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
