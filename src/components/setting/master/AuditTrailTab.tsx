import React, { useState } from "react";
import {
  INITIAL_AUDIT_TRAIL,
  type AuditTrailRecord,
} from "@/data/masterData";
import {
  History,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  ArrowRight,
  Download,
  FileCheck2,
  UserCheck,
  ShieldAlert,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export function AuditTrailTab() {
  const [records] = useState<AuditTrailRecord[]>(INITIAL_AUDIT_TRAIL);
  const [searchQuery, setSearchQuery] = useState("");
  const [actionFilter, setActionFilter] = useState<string>("All");

  const actions = ["All", "Corrected", "Overridden", "Updated", "Mapped"];

  const filtered = records.filter((r) => {
    const matchesSearch =
      r.entityId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.fieldChanged.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.correctedBy.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.approvedBy.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.reason.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesAct = actionFilter === "All" || r.action === actionFilter;
    return matchesSearch && matchesAct;
  });

  return (
    <div className="space-y-4">
      {/* Search and Action Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-2 flex-1">
          <div className="relative w-full max-w-xs">
            <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search audit trail by entity, user, reason..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-8.5 pl-8 pr-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-[#0089FF]/30"
            />
          </div>

          <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-0.5 rounded-lg text-xs overflow-x-auto">
            {actions.map((act) => (
              <button
                key={act}
                type="button"
                onClick={() => setActionFilter(act)}
                className={cn(
                  "px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors shrink-0",
                  actionFilter === act
                    ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow-2xs font-bold"
                    : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
                )}
              >
                {act}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => toast.success("Audit trail log exported to CSV")}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 text-xs font-semibold transition-colors shadow-2xs"
          >
            <Download className="h-3.5 w-3.5 text-slate-500" />
            <span>Export Audit Log</span>
          </button>
        </div>
      </div>

      {/* Featured Highlighted Sample Banner (as required by prompt) */}
      <div className="p-3.5 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60 text-xs space-y-1">
        <div className="flex items-center justify-between text-amber-900 dark:text-amber-200 font-bold">
          <span className="flex items-center gap-1.5">
            <FileCheck2 className="h-4 w-4 text-amber-600" />
            Audited Meter Correction (Sample Case)
          </span>
          <span className="text-[10px] font-mono bg-white dark:bg-slate-900 px-2 py-0.5 rounded border border-amber-200 dark:border-amber-800">
            UC-03 Compliance Log
          </span>
        </div>
        <p className="font-mono text-xs text-amber-950 dark:text-amber-100 font-semibold leading-relaxed">
          &ldquo;Session S-2210 end meter corrected 4,512.3 to 4,522.3 by Supervisor 1, approved by Operations Manager, reason: verified against charger log&rdquo;
        </p>
      </div>

      {/* Audit Trail Log Table */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-white dark:bg-slate-900 shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/50 text-slate-500 font-semibold text-[11px]">
                <th className="py-2.5 px-3">Audit ID & Timestamp</th>
                <th className="py-2.5 px-3">Entity & Record ID</th>
                <th className="py-2.5 px-3">Field & Diff (Before → After)</th>
                <th className="py-2.5 px-3">Corrected By</th>
                <th className="py-2.5 px-3">Approved By</th>
                <th className="py-2.5 px-3">Operational Reason / Justification</th>
                <th className="py-2.5 px-3 text-center">Audit Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {filtered.map((item) => (
                <tr
                  key={item.id}
                  className="hover:bg-slate-50/60 dark:hover:bg-slate-800/30 transition-colors"
                >
                  {/* Audit ID & Time */}
                  <td className="py-2.5 px-3">
                    <span className="font-mono font-bold text-slate-900 dark:text-slate-100 text-xs">
                      {item.id}
                    </span>
                    <span className="block text-[10px] text-slate-400 font-mono">
                      {item.timestamp}
                    </span>
                  </td>

                  {/* Entity & ID */}
                  <td className="py-2.5 px-3">
                    <span className="font-bold text-slate-800 dark:text-slate-200">
                      {item.entityId}
                    </span>
                    <span className="block text-[10px] text-slate-400">
                      {item.entity} • {item.source}
                    </span>
                  </td>

                  {/* Field & Diff */}
                  <td className="py-2.5 px-3">
                    <span className="block font-bold text-slate-700 dark:text-slate-300 text-[11px]">
                      {item.fieldChanged}
                    </span>
                    <div className="flex items-center gap-1.5 font-mono text-[11px] mt-0.5">
                      <span className="text-rose-600 line-through bg-rose-50 dark:bg-rose-950/60 px-1 rounded">
                        {item.previousValue}
                      </span>
                      <ArrowRight className="h-3 w-3 text-slate-400" />
                      <span className="text-emerald-600 font-bold bg-emerald-50 dark:bg-emerald-950/60 px-1 rounded">
                        {item.correctedValue}
                      </span>
                    </div>
                  </td>

                  {/* Corrected By */}
                  <td className="py-2.5 px-3 font-medium text-slate-800 dark:text-slate-200">
                    {item.correctedBy}
                  </td>

                  {/* Approved By */}
                  <td className="py-2.5 px-3 font-semibold text-slate-900 dark:text-slate-100">
                    <div className="flex items-center gap-1 text-emerald-700 dark:text-emerald-300">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                      <span>{item.approvedBy}</span>
                    </div>
                  </td>

                  {/* Reason */}
                  <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400 italic text-[11px] max-w-xs">
                    &ldquo;{item.reason}&rdquo;
                  </td>

                  {/* Status */}
                  <td className="py-2.5 px-3 text-center">
                    <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                      {item.status}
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
