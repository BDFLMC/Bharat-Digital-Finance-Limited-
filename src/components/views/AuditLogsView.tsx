import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  ShieldAlert,
  Search,
  Lock,
  Clock,
  User,
  FileText,
  Filter,
} from 'lucide-react';

export const AuditLogsView: React.FC = () => {
  const { auditLogs } = useApp();
  const [searchTerm, setSearchTerm] = useState('');

  const filteredLogs = auditLogs.filter(log => {
    return (
      log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.entityType.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (log.newValue && log.newValue.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (log.previousValue && log.previousValue.toLowerCase().includes(searchTerm.toLowerCase()))
    );
  });

  return (
    <div id="bdfl-audit-logs-view" className="space-y-6 animate-in fade-in duration-150">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-cinzel text-xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <Lock className="h-6 w-6 text-amber-500" />
            <span>Immutable Audit Trail & Compliance Log</span>
          </h1>
          <p className="text-xs text-slate-500">
            Cryptographically timestamped action logs for every financial transaction, disbursement, and KYC approval.
          </p>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
        <input
          type="text"
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
          placeholder="Filter audit events by user, action, customer, or transaction ID..."
          className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-4 text-xs text-slate-900 outline-none focus:border-amber-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
        />
      </div>

      {/* Audit Logs Table */}
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-950 font-semibold">
            <tr>
              <th className="py-3 px-4">Timestamp</th>
              <th className="py-3 px-4">Action</th>
              <th className="py-3 px-4">Entity</th>
              <th className="py-3 px-4">Performed By</th>
              <th className="py-3 px-4">Role</th>
              <th className="py-3 px-4">Details / Metadata</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono">
            {filteredLogs.map(log => (
              <tr key={log.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                <td className="py-3 px-4 text-slate-500 font-sans">{log.timestamp}</td>
                <td className="py-3 px-4 font-sans font-bold text-blue-900 dark:text-amber-400">
                  {log.action}
                </td>
                <td className="py-3 px-4 font-sans">
                  <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-semibold dark:bg-slate-800">
                    {log.entityType}
                  </span>
                </td>
                <td className="py-3 px-4 font-sans font-medium text-slate-900 dark:text-slate-100">
                  {log.userName}
                </td>
                <td className="py-3 px-4 font-sans text-slate-500 uppercase text-[10px]">
                  {log.userRole.replace('_', ' ')}
                </td>
                <td className="py-3 px-4 font-sans text-slate-600 dark:text-slate-400 text-[11px]">
                  {log.newValue || log.previousValue || '-'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
