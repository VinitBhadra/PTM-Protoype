import React, { useState } from "react";
import {
  REASON_CODES_MASTER,
  type ReasonCodeMaster,
} from "@/data/masterData";
import { AlertCircle, Search, ShieldCheck, Check, X, SlidersHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";

export function ReasonCodesTab() {
  const [reasons] = useState<ReasonCodeMaster[]>(REASON_CODES_MASTER);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("All");

  const categories = ["All", "Technical", "Charging", "Operational", "External", "Data"];

  const filtered = reasons.filter((r) => {
    const matchesSearch =
      r.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.responsible.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.ownerRole.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCat = categoryFilter === "All" || r.category === categoryFilter;
    return matchesSearch && matchesCat;
  });

  return (
    <div className="space-y-4">
      {/* Search and Category Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-2 flex-1">
          <div className="relative w-full max-w-xs">
            <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search reason code, name, responsible..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-8.5 pl-8 pr-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-[#0089FF]/30"
            />
          </div>

          <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-0.5 rounded-lg text-xs overflow-x-auto">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={cn(
                  "px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors shrink-0",
                  categoryFilter === cat
                    ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow-2xs font-bold"
                    : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
                )}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-500 font-semibold">
            {reasons.length} Seed Operational Reason Codes
          </span>
        </div>
      </div>

      {/* Reason Codes Table */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-white dark:bg-slate-900 shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/50 text-slate-500 font-semibold text-[11px]">
                <th className="py-2.5 px-3">Code & Name</th>
                <th className="py-2.5 px-3">Category</th>
                <th className="py-2.5 px-3">Responsible Party</th>
                <th className="py-2.5 px-3">Owner Role</th>
                <th className="py-2.5 px-3">Required Evidence</th>
                <th className="py-2.5 px-3 text-center">Approval Req.</th>
                <th className="py-2.5 px-3">Payable Settlement</th>
                <th className="py-2.5 px-3 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {filtered.map((r) => (
                <tr
                  key={r.code}
                  className="hover:bg-slate-50/60 dark:hover:bg-slate-800/30 transition-colors"
                >
                  {/* Code & Name */}
                  <td className="py-2.5 px-3">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-black text-slate-900 dark:text-slate-100 text-xs px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800">
                        {r.code}
                      </span>
                      <span className="font-bold text-slate-800 dark:text-slate-200">
                        {r.name}
                      </span>
                    </div>
                  </td>

                  {/* Category */}
                  <td className="py-2.5 px-3">
                    <span className={cn(
                      "inline-block px-2 py-0.5 rounded text-[10.5px] font-semibold",
                      r.category === "Technical"
                        ? "bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300"
                        : r.category === "Charging"
                        ? "bg-blue-50 text-[#0089FF] dark:bg-blue-950/60 dark:text-blue-300"
                        : r.category === "Operational"
                        ? "bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300"
                        : r.category === "External"
                        ? "bg-purple-50 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300"
                        : "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300"
                    )}>
                      {r.category}
                    </span>
                  </td>

                  {/* Responsible Party */}
                  <td className="py-2.5 px-3 font-medium text-slate-700 dark:text-slate-300">
                    {r.responsible}
                  </td>

                  {/* Owner Role */}
                  <td className="py-2.5 px-3 font-semibold text-slate-800 dark:text-slate-200">
                    {r.ownerRole}
                  </td>

                  {/* Evidence */}
                  <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400 font-mono text-[11px]">
                    {r.evidenceRequired}
                  </td>

                  {/* Approval Required */}
                  <td className="py-2.5 px-3 text-center">
                    {r.approvalRequired ? (
                      <span className="inline-flex items-center gap-0.5 text-emerald-600 dark:text-emerald-400 font-bold text-[11px]">
                        <Check className="h-3 w-3" /> Yes
                      </span>
                    ) : (
                      <span className="text-slate-400 text-[11px]">No</span>
                    )}
                  </td>

                  {/* Payable Treatment */}
                  <td className="py-2.5 px-3">
                    <span className={cn(
                      "inline-block px-2 py-0.5 rounded text-[10px] font-bold",
                      r.payableTreatment === "Payable"
                        ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                        : r.payableTreatment === "Non-payable"
                        ? "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
                        : "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
                    )}>
                      {r.payableTreatment}
                    </span>
                  </td>

                  {/* Status */}
                  <td className="py-2.5 px-3 text-center">
                    <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                      {r.status}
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
