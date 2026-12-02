import React, { useState } from "react";
import {
  USERS_ROLES_MASTER,
  type UserRoleMaster,
} from "@/data/masterData";
import { Users, Search, ShieldCheck, Mail, Lock, Check } from "lucide-react";
import { cn } from "@/lib/utils";

export function UsersRolesTab() {
  const [users] = useState<UserRoleMaster[]>(USERS_ROLES_MASTER);
  const [searchQuery, setSearchQuery] = useState("");

  const filtered = users.filter(
    (u) =>
      u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.depotScope.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-5">
      {/* Search and Summary */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2 max-w-sm flex-1">
          <div className="relative w-full">
            <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search user name, email, role, depot scope..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-8.5 pl-8 pr-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-[#0089FF]/30"
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-500 font-semibold">
            {users.length} Active Platform Users
          </span>
        </div>
      </div>

      {/* Users Table */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-white dark:bg-slate-900 shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/50 text-slate-500 font-semibold text-[11px]">
                <th className="py-2.5 px-3">User & Contact</th>
                <th className="py-2.5 px-3">Role Designation</th>
                <th className="py-2.5 px-3">Depot Scope</th>
                <th className="py-2.5 px-3">Shift Assigned</th>
                <th className="py-2.5 px-3">Last Active Session</th>
                <th className="py-2.5 px-3 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {filtered.map((u) => (
                <tr
                  key={u.id}
                  className="hover:bg-slate-50/60 dark:hover:bg-slate-800/30 transition-colors"
                >
                  {/* Name & Email */}
                  <td className="py-2.5 px-3">
                    <div className="flex items-center gap-2">
                      <div className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900/50 text-[#0089FF] font-bold text-xs">
                        {u.name.charAt(0)}
                      </div>
                      <div>
                        <span className="font-bold text-slate-900 dark:text-slate-100">
                          {u.name}
                        </span>
                        <span className="block text-[10.5px] text-slate-400 font-mono">
                          {u.email}
                        </span>
                      </div>
                    </div>
                  </td>

                  {/* Role */}
                  <td className="py-2.5 px-3">
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {u.role}
                    </span>
                  </td>

                  {/* Scope */}
                  <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400 font-medium">
                    {u.depotScope}
                  </td>

                  {/* Shift */}
                  <td className="py-2.5 px-3 text-slate-700 dark:text-slate-300">
                    {u.shift}
                  </td>

                  {/* Last Login */}
                  <td className="py-2.5 px-3 text-slate-500 text-[11px] font-mono">
                    {u.lastLogin}
                  </td>

                  {/* Status */}
                  <td className="py-2.5 px-3 text-center">
                    <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                      {u.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Role Permission Matrix Card */}
      <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/60 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Lock className="h-4 w-4 text-[#0089FF]" />
            <h4 className="font-bold text-slate-900 dark:text-slate-100 text-xs">
              Role Access & Permission Matrix (Section 5.5)
            </h4>
          </div>
          <span className="text-[10.5px] text-slate-400 font-mono">
            V = View, C = Create, E = Edit, A = Approve, X = Export
          </span>
        </div>

        <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-[10.5px] text-slate-500 font-semibold">
                <th className="py-2 px-3">System Module</th>
                <th className="py-2 px-3 text-center">Admin</th>
                <th className="py-2 px-3 text-center">Operations Mgr</th>
                <th className="py-2 px-3 text-center">Duty Supervisor</th>
                <th className="py-2 px-3 text-center">Charging Operator</th>
                <th className="py-2 px-3 text-center">MIS / Billing</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 font-mono text-[11px]">
              {[
                { area: "Control Board", admin: "V", ops: "V", sup: "V", chg: "V", mis: "V" },
                { area: "Readiness Inspection", admin: "V, C, E", ops: "V, A", sup: "V, C, E", chg: "V", mis: "None" },
                { area: "Charging & Allocation", admin: "V, C, E", ops: "V, A", sup: "V", chg: "V, C, E", mis: "V" },
                { area: "Dispatch & Duty Memo", admin: "V, C, E", ops: "V, A", sup: "V, C, E", chg: "V", mis: "V, X" },
                { area: "Reconciliation & Billing", admin: "V, E", ops: "V, A, X", sup: "V", chg: "None", mis: "V, X" },
                { area: "Master Data", admin: "V, C, E", ops: "V, A", sup: "V", chg: "V", mis: "V, X" },
                { area: "Audit Trail", admin: "V, X", ops: "V, X", sup: "V", chg: "None", mis: "V" },
              ].map((row) => (
                <tr key={row.area} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20">
                  <td className="py-2 px-3 font-sans font-semibold text-slate-800 dark:text-slate-200">
                    {row.area}
                  </td>
                  <td className="py-2 px-3 text-center font-bold text-blue-600">{row.admin}</td>
                  <td className="py-2 px-3 text-center font-bold text-emerald-600">{row.ops}</td>
                  <td className="py-2 px-3 text-center text-slate-700 dark:text-slate-300">{row.sup}</td>
                  <td className="py-2 px-3 text-center text-slate-700 dark:text-slate-300">{row.chg}</td>
                  <td className="py-2 px-3 text-center text-indigo-600 font-bold">{row.mis}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
