import React from 'react';
import { Loan, Payment } from '../../types';
import { formatINR } from '../../utils/finance';
import { X, Printer, Download, FileText, ArrowDownLeft, ArrowUpRight } from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface LoanStatementModalProps {
  loan: Loan | null;
  onClose: () => void;
}

export const LoanStatementModal: React.FC<LoanStatementModalProps> = ({ loan, onClose }) => {
  const { payments, settings } = useApp();

  if (!loan) return null;

  // Build running statement
  const loanPayments = payments.filter(p => p.loanId === loan.id && p.status === 'success');
  
  // Create entries
  const entries: Array<{
    date: string;
    description: string;
    type: 'debit' | 'credit';
    debit: number;
    credit: number;
    balance: number;
    refNo?: string;
  }> = [];

  // 1. Initial Disbursement (Debit)
  let runningBalance = loan.totalPayable;
  entries.push({
    date: loan.disbursementDate,
    description: `Loan Disbursement (${loan.disbursementMethod}) - Principal: ${formatINR(loan.principal)} + Interest: ${formatINR(loan.interestAmount)}`,
    type: 'debit',
    debit: loan.totalPayable,
    credit: 0,
    balance: runningBalance,
    refNo: loan.disbursementReference || loan.loanAccountNo,
  });

  // 2. Repayments (Credit)
  // Sort payments chronological
  const sortedPayments = [...loanPayments].sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  
  sortedPayments.forEach((p, idx) => {
    runningBalance = Math.max(0, runningBalance - p.amount);
    entries.push({
      date: p.paymentDate.split(' ')[0] || p.createdAt.split(' ')[0],
      description: `Daily Repayment Installment (${p.paymentMethod}) - Collector: ${p.collectedByName}`,
      type: 'credit',
      debit: 0,
      credit: p.amount,
      balance: runningBalance,
      refNo: p.receiptNo,
    });
  });

  const handlePrint = () => {
    window.print();
  };

  const handleExportCSV = () => {
    const headers = 'Date,Description,Debit,Credit,Running Balance,Reference No\n';
    const rows = entries
      .map(e => `"${e.date}","${e.description}",${e.debit},${e.credit},${e.balance},"${e.refNo || ''}"`)
      .join('\n');
    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Statement_${loan.loanAccountNo}.csv`;
    a.click();
  };

  return (
    <div
      id="statement-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 p-4 backdrop-blur-sm animate-in fade-in duration-200"
    >
      <div
        id="statement-modal-content"
        className="relative flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-slate-900"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50 px-6 py-4 dark:border-slate-800 dark:bg-slate-950 no-print">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-950 text-amber-400">
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Loan Account Statement
              </h2>
              <p className="font-mono text-xs text-slate-500">{loan.loanAccountNo}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleExportCSV}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <Download className="h-3.5 w-3.5" /> CSV
            </button>
            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-900 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-950 dark:bg-blue-800"
            >
              <Printer className="h-3.5 w-3.5" /> Print Statement
            </button>
            <button
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Statement Body */}
        <div className="flex-1 overflow-y-auto p-6 text-slate-800 dark:text-slate-200" id="printable-statement-area">
          {/* Company Branding */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-200 pb-4 dark:border-slate-800">
            <div>
              <h1 className="font-cinzel text-lg font-bold text-blue-950 dark:text-amber-400">
                {settings.companyName}
              </h1>
              <p className="text-xs text-slate-500">{settings.regAddress}</p>
              <p className="text-xs text-slate-500">
                Support: {settings.supportPhone} | CIN: {settings.cinNumber}
              </p>
            </div>
            <div className="mt-3 text-left sm:text-right sm:mt-0">
              <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold uppercase tracking-wider ${
                loan.status === 'active'
                  ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                  : loan.status === 'completed' || loan.status === 'closed'
                  ? 'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300'
                  : 'bg-rose-100 text-rose-800'
              }`}>
                {loan.status}
              </span>
              <p className="mt-1 text-xs text-slate-500">Statement Generated: {new Date().toLocaleDateString('en-IN')}</p>
            </div>
          </div>

          {/* Account Summary Cards */}
          <div className="my-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950/40">
              <span className="text-[11px] font-medium text-slate-500">Borrower Name</span>
              <p className="font-semibold text-slate-900 dark:text-slate-100">{loan.customerName}</p>
              <p className="text-[11px] text-slate-400">{loan.customerPhone}</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950/40">
              <span className="text-[11px] font-medium text-slate-500">Sanctioned Principal</span>
              <p className="text-base font-bold text-blue-900 dark:text-amber-400">{formatINR(loan.principal)}</p>
              <p className="text-[11px] text-slate-400">Total Payable: {formatINR(loan.totalPayable)}</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950/40">
              <span className="text-[11px] font-medium text-slate-500">Total Repaid to Date</span>
              <p className="text-base font-bold text-emerald-600 dark:text-emerald-400">{formatINR(loan.totalPaid)}</p>
              <p className="text-[11px] text-slate-400">{loan.paidInstallmentsCount} of {loan.totalInstallmentsCount} Days</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950/40">
              <span className="text-[11px] font-medium text-slate-500">Current Outstanding</span>
              <p className="text-base font-bold text-amber-600 dark:text-amber-400">{formatINR(loan.totalRemaining)}</p>
              <p className="text-[11px] text-slate-400">Installment: {formatINR(loan.installmentAmount || loan.dailyInstallment || 0)}</p>
            </div>
          </div>

          {/* Ledger Table */}
          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                <tr>
                  <th className="py-2.5 px-3">Date</th>
                  <th className="py-2.5 px-3">Transaction Description</th>
                  <th className="py-2.5 px-3">Ref / Receipt</th>
                  <th className="py-2.5 px-3 text-right">Debit (Dr)</th>
                  <th className="py-2.5 px-3 text-right">Credit (Cr)</th>
                  <th className="py-2.5 px-3 text-right">Balance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono">
                {entries.map((entry, idx) => (
                  <tr
                    key={idx}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-2.5 px-3 whitespace-nowrap text-slate-600 dark:text-slate-400 font-sans">
                      {entry.date}
                    </td>
                    <td className="py-2.5 px-3 font-sans text-slate-800 dark:text-slate-200">
                      {entry.description}
                    </td>
                    <td className="py-2.5 px-3 text-slate-500 dark:text-slate-400 text-[11px]">
                      {entry.refNo || '-'}
                    </td>
                    <td className="py-2.5 px-3 text-right font-medium text-rose-600 dark:text-rose-400">
                      {entry.debit > 0 ? formatINR(entry.debit) : '-'}
                    </td>
                    <td className="py-2.5 px-3 text-right font-medium text-emerald-600 dark:text-emerald-400">
                      {entry.credit > 0 ? formatINR(entry.credit) : '-'}
                    </td>
                    <td className="py-2.5 px-3 text-right font-bold text-slate-900 dark:text-slate-100">
                      {formatINR(entry.balance)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-6 flex items-center justify-between text-xs text-slate-400 border-t border-slate-200 pt-3 dark:border-slate-800">
            <span>Disbursement Branch: {loan.branchName}</span>
            <span>Assigned Officer: {loan.assignedEmployeeName}</span>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-slate-100 bg-slate-50 px-6 py-3 text-right dark:border-slate-800 dark:bg-slate-950 no-print">
          <button
            onClick={onClose}
            className="rounded-xl bg-slate-800 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-slate-900 dark:bg-slate-700"
          >
            Close Statement
          </button>
        </div>
      </div>
    </div>
  );
};
