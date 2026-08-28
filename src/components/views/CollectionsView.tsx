import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { LoanInstallment, Loan, Payment, PaymentReceipt } from '../../types';
import { formatINR } from '../../utils/finance';
import {
  Coins,
  Search,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Printer,
  Calendar,
  User,
  MapPin,
  FileSpreadsheet,
  Receipt,
  Download,
  Filter,
  Check,
} from 'lucide-react';

export const CollectionsView: React.FC = () => {
  const {
    loans,
    installments,
    payments,
    receipts,
    customers,
    activeTab,
    setActiveTab,
    setLoanForPayment,
    setSelectedReceiptForModal,
    currentUser,
  } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [filterMode, setFilterMode] = useState<string>('all');
  const [selectedLoanForSchedule, setSelectedLoanForSchedule] = useState<string>(loans[0]?.id || '');

  const currentSubTab = activeTab.includes('-')
    ? activeTab.split('-')[1]
    : 'today';

  // Active loans for today's route
  const activeLoans = loans.filter(l => l.status === 'active');

  // Filtered payments
  const filteredPayments = payments.filter(p => {
    const matchesSearch =
      p.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.receiptNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.loanAccountNo.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesMode = filterMode === 'all' || p.paymentMethod === filterMode;
    return matchesSearch && matchesMode;
  });

  // Filtered receipts
  const filteredReceipts = receipts.filter(r => {
    return (
      r.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.receiptNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.loanAccountNo.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  const activeLoanSchedule = loans.find(l => l.id === selectedLoanForSchedule) || loans[0];
  const activeLoanInstallments = installments.filter(i => i.loanId === activeLoanSchedule?.id);

  // Today metrics
  const todayTotalTarget = activeLoans.reduce((sum, l) => sum + (l.installmentAmount || l.dailyInstallment || 0), 0);
  const todayTotalCollected = payments
    .filter(p => p.status === 'success' && p.paymentDate.startsWith('2026'))
    .reduce((sum, p) => sum + p.amount, 0);

  const handleExportCSV = () => {
    const headers = 'Receipt No,Date,Customer Name,Loan Account,Amount,Method,Collector\n';
    const rows = filteredPayments
      .map(p => `"${p.receiptNo}","${p.paymentDate}","${p.customerName}","${p.loanAccountNo}",${p.amount},"${p.paymentMethod}","${p.collectedByName}"`)
      .join('\n');
    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `BDFL_Collections_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  return (
    <div id="bdfl-collections-view" className="space-y-6 animate-in fade-in duration-150">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-cinzel text-xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <Coins className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
            <span>Doorstep Daily Collection Management</span>
          </h1>
          <p className="text-xs text-slate-500">
            120-day daily repayment route monitoring, mobile payment capture, and verified receipt issuance.
          </p>
        </div>

        <button
          onClick={handleExportCSV}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-xs hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
        >
          <Download className="h-4 w-4" /> Export Ledger CSV
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 bg-white px-2 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 overflow-x-auto">
        <button
          onClick={() => setActiveTab('collections-today')}
          className={`border-b-2 py-3 px-4 transition whitespace-nowrap ${
            currentSubTab === 'today'
              ? 'border-amber-500 text-blue-950 dark:text-amber-400 font-bold'
              : 'border-transparent hover:text-slate-900 dark:hover:text-slate-100'
          }`}
        >
          Today's Field Route ({activeLoans.length})
        </button>
        <button
          onClick={() => setActiveTab('collections-schedule')}
          className={`border-b-2 py-3 px-4 transition whitespace-nowrap ${
            currentSubTab === 'schedule'
              ? 'border-amber-500 text-blue-950 dark:text-amber-400 font-bold'
              : 'border-transparent hover:text-slate-900 dark:hover:text-slate-100'
          }`}
        >
          120-Day Schedule Matrix
        </button>
        <button
          onClick={() => setActiveTab('collections-history')}
          className={`border-b-2 py-3 px-4 transition whitespace-nowrap ${
            currentSubTab === 'history'
              ? 'border-amber-500 text-blue-950 dark:text-amber-400 font-bold'
              : 'border-transparent hover:text-slate-900 dark:hover:text-slate-100'
          }`}
        >
          Payment History ({payments.length})
        </button>
        <button
          onClick={() => setActiveTab('collections-receipts')}
          className={`border-b-2 py-3 px-4 transition whitespace-nowrap ${
            currentSubTab === 'receipts'
              ? 'border-amber-500 text-blue-950 dark:text-amber-400 font-bold'
              : 'border-transparent hover:text-slate-900 dark:hover:text-slate-100'
          }`}
        >
          Digital Receipts ({receipts.length})
        </button>
      </div>

      {/* SUB-VIEW 1: TODAY'S FIELD ROUTE */}
      {currentSubTab === 'today' && (
        <div className="space-y-6">
          {/* Route Summary KPI */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 shadow-xs">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Today Route Target
              </span>
              <p className="mt-1 text-xl font-black text-blue-900 dark:text-amber-400">
                {formatINR(todayTotalTarget)}
              </p>
              <p className="text-[10px] text-slate-400">120-Day daily installments scheduled</p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 shadow-xs">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Total Realized in Drawer
              </span>
              <p className="mt-1 text-xl font-black text-emerald-600 dark:text-emerald-400">
                {formatINR(todayTotalCollected)}
              </p>
              <p className="text-[10px] text-slate-400">Doorstep field collections completed</p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 shadow-xs">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Efficiency Index
              </span>
              <p className="mt-1 text-xl font-black text-purple-700 dark:text-purple-300">
                {Math.round((todayTotalCollected / (todayTotalTarget || 1)) * 100)}%
              </p>
              <p className="text-[10px] text-slate-400">Malda English Bazar & Kaliachak</p>
            </div>
          </div>

          {/* Active Field Route Cards */}
          <div className="space-y-3">
            {activeLoans.map(loan => {
              const cust = customers.find(c => c.id === loan.customerId);
              return (
                <div
                  key={loan.id}
                  className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 shadow-xs transition hover:border-amber-400/80"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={cust?.photoUrl || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&auto=format&fit=crop&q=80'}
                        alt={loan.customerName}
                        className="h-12 w-12 rounded-xl object-cover border-2 border-amber-400/80 shadow-xs"
                        referrerPolicy="no-referrer"
                      />
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm">
                            {loan.customerName}
                          </h3>
                          <span className="font-mono text-xs text-blue-900 dark:text-amber-400 font-bold">
                            {loan.loanAccountNo}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500">
                          {cust?.village}, {cust?.postOffice} ({cust?.pinCode}) • Phone: {loan.customerPhone}
                        </p>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          Progress: Day {loan.paidInstallmentsCount} / 120 • Assigned: {loan.assignedEmployeeName}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-4 border-t sm:border-t-0 pt-3 sm:pt-0 border-slate-100 dark:border-slate-800">
                      <div className="text-left sm:text-right">
                        <span className="text-[10px] text-slate-400">Scheduled Due:</span>
                        <p className="text-base font-extrabold text-blue-900 dark:text-amber-400">
                          {formatINR(loan.installmentAmount || loan.dailyInstallment || 0)}
                        </p>
                        {loan.overdueAmount > 0 && (
                          <span className="text-[10px] font-bold text-rose-600">
                            +{formatINR(loan.overdueAmount)} Arrears
                          </span>
                        )}
                      </div>

                      <button
                        onClick={() => setLoanForPayment(loan)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-md transition hover:bg-emerald-700 whitespace-nowrap"
                      >
                        <Coins className="h-4 w-4" /> Collect ₹{(loan.installmentAmount || loan.dailyInstallment || 0) + loan.overdueAmount}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SUB-VIEW 2: 120-DAY SCHEDULE MATRIX */}
      {currentSubTab === 'schedule' && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 shadow-xs">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Select Loan Account to Inspect Schedule:
            </label>
            <select
              value={selectedLoanForSchedule}
              onChange={e => setSelectedLoanForSchedule(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 bg-white p-2.5 text-xs font-semibold text-slate-900 outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              {loans.map(l => (
                <option key={l.id} value={l.id}>
                  {l.loanAccountNo} - {l.customerName} ({l.status.toUpperCase()}) - Sanctioned: {formatINR(l.principal)}
                </option>
              ))}
            </select>
          </div>

          {activeLoanSchedule && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 shadow-xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800 gap-2">
                <div>
                  <h3 className="font-bold text-slate-900 dark:text-slate-100">
                    {activeLoanSchedule.customerName} • 120 Daily Cycles
                  </h3>
                  <p className="text-xs text-slate-500">
                    {activeLoanSchedule.paidInstallmentsCount} of 120 days cleared • Balance: {formatINR(activeLoanSchedule.totalRemaining)}
                  </p>
                </div>

                <div className="flex items-center gap-2 text-xs">
                  <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> Paid</span>
                  <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-rose-500" /> Overdue</span>
                  <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-slate-300" /> Pending</span>
                </div>
              </div>

              {/* Grid of 120 days */}
              <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-10 lg:grid-cols-12 gap-2 text-center text-xs">
                {activeLoanInstallments.map(inst => (
                  <div
                    key={inst.id}
                    className={`rounded-xl p-2 border transition ${
                      inst.status === 'paid'
                        ? 'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300'
                        : inst.status === 'overdue'
                        ? 'border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300 font-bold'
                        : 'border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400'
                    }`}
                  >
                    <span className="block text-[10px] font-bold">Day {inst.installmentNo}</span>
                    <span className="block font-mono text-[11px]">₹{inst.expectedAmount}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* SUB-VIEW 3: PAYMENT HISTORY */}
      {currentSubTab === 'history' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                placeholder="Search payments by receipt, customer, loan no..."
                className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-4 text-xs text-slate-900 outline-none focus:border-amber-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>
            <select
              value={filterMode}
              onChange={e => setFilterMode(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white py-2 px-3 text-xs font-semibold text-slate-700 outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
            >
              <option value="all">All Payment Modes</option>
              <option value="Cash">Cash</option>
              <option value="UPI">UPI</option>
              <option value="Bank Transfer">Bank Transfer</option>
            </select>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-950 font-semibold">
                <tr>
                  <th className="py-3 px-4">Receipt No</th>
                  <th className="py-3 px-4">Date & Time</th>
                  <th className="py-3 px-4">Borrower</th>
                  <th className="py-3 px-4">Loan Account</th>
                  <th className="py-3 px-4">Mode</th>
                  <th className="py-3 px-4">Collector</th>
                  <th className="py-3 px-4 text-right">Amount (₹)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredPayments.map(p => (
                  <tr key={p.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                    <td className="py-3 px-4 font-mono font-bold text-blue-900 dark:text-amber-400">
                      {p.receiptNo}
                    </td>
                    <td className="py-3 px-4 text-slate-500">{p.paymentDate}</td>
                    <td className="py-3 px-4 font-semibold text-slate-900 dark:text-slate-100">{p.customerName}</td>
                    <td className="py-3 px-4 font-mono text-slate-500">{p.loanAccountNo}</td>
                    <td className="py-3 px-4">
                      <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-semibold dark:bg-slate-800">
                        {p.paymentMethod}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-600 dark:text-slate-400">{p.collectedByName}</td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-emerald-600 dark:text-emerald-400">
                      +{formatINR(p.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SUB-VIEW 4: DIGITAL RECEIPTS */}
      {currentSubTab === 'receipts' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredReceipts.map(rcpt => (
              <div
                key={rcpt.id}
                onClick={() => setSelectedReceiptForModal(rcpt)}
                className="cursor-pointer rounded-2xl border border-slate-200 bg-white p-4 shadow-xs transition hover:border-amber-500/80 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 space-y-3"
              >
                <div className="flex items-center justify-between border-b border-slate-100 pb-2 dark:border-slate-800">
                  <span className="font-mono text-xs font-bold text-blue-900 dark:text-amber-400">
                    {rcpt.receiptNo}
                  </span>
                  <span className="font-mono text-xs font-bold text-emerald-600">
                    {formatINR(rcpt.paymentReceived)}
                  </span>
                </div>

                <div className="text-xs space-y-1">
                  <p className="font-bold text-slate-900 dark:text-slate-100">{rcpt.customerName}</p>
                  <p className="text-[11px] text-slate-500 font-mono">{rcpt.loanAccountNo}</p>
                  <p className="text-[10px] text-slate-400">{rcpt.paymentDate} • {rcpt.paymentMethod}</p>
                </div>

                <div className="flex items-center justify-between border-t border-slate-100 pt-2 text-[10px] text-slate-500 dark:border-slate-800">
                  <span>Collector: {rcpt.collectorName}</span>
                  <span className="font-bold text-blue-600 hover:underline dark:text-amber-400">
                    View Receipt →
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
