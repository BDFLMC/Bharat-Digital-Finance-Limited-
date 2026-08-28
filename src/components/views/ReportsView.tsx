import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { formatINR } from '../../utils/finance';
import {
  FileSpreadsheet,
  Download,
  Printer,
  Calendar,
  Filter,
  TrendingUp,
  Banknote,
  Coins,
  AlertTriangle,
} from 'lucide-react';

export const ReportsView: React.FC = () => {
  const { loans, payments, staff, branches } = useApp();
  const [reportType, setReportType] = useState<'collection' | 'disbursement' | 'par' | 'agent'>('collection');
  const [dateFrom, setDateFrom] = useState('2026-02-01');
  const [dateTo, setDateTo] = useState('2026-02-27');

  const handleExportCSV = () => {
    let headers = '';
    let rows = '';

    if (reportType === 'collection') {
      headers = 'Receipt No,Date,Customer,Loan No,Amount,Method,Collector\n';
      rows = payments.map(p => `"${p.receiptNo}","${p.paymentDate}","${p.customerName}","${p.loanAccountNo}",${p.amount},"${p.paymentMethod}","${p.collectedByName}"`).join('\n');
    } else {
      headers = 'Loan Account,Customer,Principal,Total Paid,Balance,Overdue,Disbursed Date\n';
      rows = loans.map(l => `"${l.loanAccountNo}","${l.customerName}",${l.principal},${l.totalPaid},${l.totalRemaining},${l.overdueAmount},"${l.disbursementDate}"`).join('\n');
    }

    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `BDFL_Report_${reportType}_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div id="bdfl-reports-view" className="space-y-6 animate-in fade-in duration-150">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-cinzel text-xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <FileSpreadsheet className="h-6 w-6 text-blue-900 dark:text-amber-400" />
            <span>Operational & Regulatory Reports</span>
          </h1>
          <p className="text-xs text-slate-500">
            Portfolio at Risk (PAR), field collection productivity, and disbursement ledgers.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <Printer className="h-4 w-4" /> Print Sheet
          </button>
          <button
            onClick={handleExportCSV}
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-900 px-3.5 py-2 text-xs font-bold text-white shadow-md hover:bg-blue-950 dark:bg-blue-800"
          >
            <Download className="h-4 w-4 text-amber-400" /> Download CSV
          </button>
        </div>
      </div>

      {/* Filter Controls */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 shadow-xs flex flex-wrap items-center gap-3 text-xs">
        <div>
          <label className="block text-[10px] font-bold uppercase text-slate-400">Report Category</label>
          <select
            value={reportType}
            onChange={e => setReportType(e.target.value as any)}
            className="mt-1 rounded-xl border border-slate-200 bg-slate-50 p-2 font-semibold text-slate-800 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          >
            <option value="collection">Daily Repayment Ledger</option>
            <option value="disbursement">Loan Portfolio Master</option>
            <option value="par">Portfolio at Risk (PAR Analysis)</option>
            <option value="agent">Field Agent Productivity</option>
          </select>
        </div>

        <div>
          <label className="block text-[10px] font-bold uppercase text-slate-400">Date Range (From)</label>
          <input
            type="date"
            value={dateFrom}
            onChange={e => setDateFrom(e.target.value)}
            className="mt-1 rounded-xl border border-slate-200 bg-slate-50 p-2 text-slate-800 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
        </div>

        <div>
          <label className="block text-[10px] font-bold uppercase text-slate-400">Date Range (To)</label>
          <input
            type="date"
            value={dateTo}
            onChange={e => setDateTo(e.target.value)}
            className="mt-1 rounded-xl border border-slate-200 bg-slate-50 p-2 text-slate-800 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
        </div>
      </div>

      {/* Generated Report Table */}
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
        {reportType === 'collection' && (
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-950 font-semibold">
              <tr>
                <th className="py-3 px-4">Receipt</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Borrower</th>
                <th className="py-3 px-4">Loan Account</th>
                <th className="py-3 px-4">Mode</th>
                <th className="py-3 px-4 text-right">Amount (₹)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono">
              {payments.map(p => (
                <tr key={p.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                  <td className="py-3 px-4 font-bold text-blue-900 dark:text-amber-400">{p.receiptNo}</td>
                  <td className="py-3 px-4 text-slate-500 font-sans">{p.paymentDate}</td>
                  <td className="py-3 px-4 font-sans font-semibold text-slate-900 dark:text-slate-100">{p.customerName}</td>
                  <td className="py-3 px-4 text-slate-600">{p.loanAccountNo}</td>
                  <td className="py-3 px-4 font-sans">{p.paymentMethod}</td>
                  <td className="py-3 px-4 text-right font-bold text-emerald-600">+{formatINR(p.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {reportType === 'disbursement' && (
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-950 font-semibold">
              <tr>
                <th className="py-3 px-4">Loan Account</th>
                <th className="py-3 px-4">Borrower</th>
                <th className="py-3 px-4">Disbursed Date</th>
                <th className="py-3 px-4 text-right">Sanctioned</th>
                <th className="py-3 px-4 text-right">Repaid</th>
                <th className="py-3 px-4 text-right">Balance</th>
                <th className="py-3 px-4 text-right">Overdue</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono">
              {loans.map(l => (
                <tr key={l.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                  <td className="py-3 px-4 font-bold text-blue-900 dark:text-amber-400">{l.loanAccountNo}</td>
                  <td className="py-3 px-4 font-sans font-semibold text-slate-900 dark:text-slate-100">{l.customerName}</td>
                  <td className="py-3 px-4 font-sans text-slate-500">{l.disbursementDate}</td>
                  <td className="py-3 px-4 text-right font-bold">{formatINR(l.principal)}</td>
                  <td className="py-3 px-4 text-right text-emerald-600 font-bold">{formatINR(l.totalPaid)}</td>
                  <td className="py-3 px-4 text-right text-amber-600 font-bold">{formatINR(l.totalRemaining)}</td>
                  <td className="py-3 px-4 text-right text-rose-600 font-bold">{formatINR(l.overdueAmount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {(reportType === 'par' || reportType === 'agent') && (
          <div className="p-8 text-center text-slate-400">
            <p className="text-xs">Displaying active portfolio cohort analysis for Malda district hubs.</p>
          </div>
        )}
      </div>
    </div>
  );
};
