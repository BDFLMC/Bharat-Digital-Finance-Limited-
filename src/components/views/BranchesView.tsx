import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { formatINR } from '../../utils/finance';
import {
  Building2,
  Users,
  PlusCircle,
  Phone,
  MapPin,
  ShieldCheck,
  UserCheck,
  Building,
  CheckCircle2,
  Wallet,
} from 'lucide-react';

export const BranchesView: React.FC = () => {
  const { branches, staff, activeTab, setActiveTab } = useApp();

  const currentSubTab = activeTab.includes('-')
    ? activeTab.split('-')[1]
    : 'list';

  return (
    <div id="bdfl-branches-view" className="space-y-6 animate-in fade-in duration-150">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-cinzel text-xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <Building2 className="h-6 w-6 text-blue-900 dark:text-amber-400" />
            <span>Branch Network & Staff Administration</span>
          </h1>
          <p className="text-xs text-slate-500">
            Malda district operating branches, cash vault ledgers, and employee role assignments.
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 bg-white px-2 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
        <button
          onClick={() => setActiveTab('branches-list')}
          className={`border-b-2 py-3 px-4 transition ${
            currentSubTab === 'list'
              ? 'border-amber-500 text-blue-950 dark:text-amber-400 font-bold'
              : 'border-transparent hover:text-slate-900'
          }`}
        >
          Branches ({branches.length})
        </button>
        <button
          onClick={() => setActiveTab('branches-employees')}
          className={`border-b-2 py-3 px-4 transition ${
            currentSubTab === 'employees'
              ? 'border-amber-500 text-blue-950 dark:text-amber-400 font-bold'
              : 'border-transparent hover:text-slate-900'
          }`}
        >
          Employees & Field Agents ({staff.length})
        </button>
      </div>

      {/* BRANCHES LIST */}
      {currentSubTab === 'list' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {branches.map(b => (
            <div
              key={b.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 shadow-xs space-y-4"
            >
              <div className="flex items-start justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm">{b.name}</h3>
                    <span className="rounded bg-blue-100 px-2 py-0.5 font-mono text-[10px] font-bold text-blue-900 dark:bg-blue-950 dark:text-blue-300">
                      {b.code}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">{b.address}</p>
                </div>
                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800 uppercase">
                  {b.status}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-950">
                  <span className="text-[10px] text-slate-400">Branch Cash in Vault</span>
                  <p className="font-bold font-mono text-emerald-600 dark:text-emerald-400 text-sm">
                    {formatINR(b.currentCash)}
                  </p>
                </div>

                <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-950">
                  <span className="text-[10px] text-slate-400">Branch Manager</span>
                  <p className="font-bold text-slate-900 dark:text-slate-100 text-xs">
                    {b.managerName}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-slate-100 dark:border-slate-800">
                <span className="flex items-center gap-1 font-mono">
                  <Phone className="h-3 w-3 text-amber-500" /> {b.phone}
                </span>
                <span className="font-mono">PIN: {b.pinCode}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* STAFF LIST */}
      {currentSubTab === 'employees' && (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-950 font-semibold">
              <tr>
                <th className="py-3 px-4">Employee</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Assigned Branch</th>
                <th className="py-3 px-4">Contact</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {staff.map(s => (
                <tr key={s.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-950 font-bold text-amber-400 text-xs">
                        {s.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-bold text-slate-900 dark:text-slate-100">{s.name}</p>
                        <p className="font-mono text-[10px] text-slate-400">{s.employeeId}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="font-bold text-blue-900 dark:text-amber-400 uppercase text-[11px]">
                      {s.role.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-slate-600 dark:text-slate-400 font-medium">
                    {s.branchName}
                  </td>
                  <td className="py-3.5 px-4 font-mono text-slate-500">
                    <p>{s.phone}</p>
                    <p className="text-[10px] text-slate-400">{s.email}</p>
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800 uppercase">
                      {s.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
