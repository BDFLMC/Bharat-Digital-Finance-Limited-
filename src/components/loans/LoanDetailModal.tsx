import React, { useState } from 'react';
import { Loan, LoanInstallment } from '../../types';
import { useApp } from '../../context/AppContext';
import { formatINR } from '../../utils/finance';
import {
  X,
  FileText,
  Calendar,
  User,
  Coins,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Printer,
  ChevronRight,
  ShieldCheck,
  Check,
} from 'lucide-react';

interface LoanDetailModalProps {
  loan: Loan | null;
  onClose: () => void;
  onCollectPayment?: (loan: Loan, installment?: LoanInstallment) => void;
  onOpenStatement?: (loan: Loan) => void;
}

export const LoanDetailModal: React.FC<LoanDetailModalProps> = ({
  loan,
  onClose,
  onCollectPayment,
  onOpenStatement,
}) => {
  const { installments, payments, closeLoan, currentUser } = useApp();
  const [filterSchedule, setFilterSchedule] = useState<'all' | 'pending' | 'paid' | 'overdue'>('all');

  if (!loan) return null;

  const loanInstallments = installments.filter(i => i.loanId === loan.id);
  const loanPayments = payments.filter(p => p.loanId === loan.id && p.status === 'success');
  const nextDueDate = loanInstallments.find(i => i.status === 'pending' || i.status === 'overdue')?.dueDate || loan.maturityDate;

  const filteredInstallments = loanInstallments.filter(i => {
    if (filterSchedule === 'pending') return i.status === 'pending';
    if (filterSchedule === 'paid') return i.status === 'paid';
    if (filterSchedule === 'overdue') return i.status === 'overdue';
    return true;
  });

  const handleCloseAccount = () => {
    if (loan.totalRemaining > 0) {
      if (!window.confirm(`Outstanding balance of ${formatINR(loan.totalRemaining)} exists. Confirm loan account settlement & closure?`)) {
        return;
      }
    } else {
      if (!window.confirm(`Confirm closure of loan account ${loan.loanAccountNo}? A No-Objection Certificate (NOC) will be issued.`)) {
        return;
      }
    }
    closeLoan(loan.id, 'Account closed with final settlement');
  };

  const getStatusBadge = (status: LoanInstallment['status']) => {
    switch (status) {
      case 'paid':
        return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300';
      case 'partially_paid':
        return 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300';
      case 'overdue':
        return 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300 font-bold';
      default:
        return 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400';
    }
  };

  return (
    <div
      id="loan-detail-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 p-4 backdrop-blur-sm animate-in fade-in duration-200"
    >
      <div
        id="loan-detail-modal-card"
        className="relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-slate-900"
      >
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-100 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-950">
          <div>
            <div className="flex items-center gap-2.5">
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Loan Account Details
              </h2>
              <span className="font-mono text-xs font-bold text-blue-900 dark:text-amber-400 bg-blue-50 px-2 py-0.5 rounded-md dark:bg-blue-950">
                {loan.loanAccountNo}
              </span>
              <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                loan.status === 'active'
                  ? 'bg-emerald-100 text-emerald-800'
                  : loan.status === 'completed' || loan.status === 'closed'
                  ? 'bg-blue-100 text-blue-800'
                  : 'bg-rose-100 text-rose-800'
              }`}>
                {loan.status}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Bharat Digital Finance Limited • Daily Repayment Microfinance Account
            </p>
          </div>
          <div className="flex items-center gap-2">
            {onOpenStatement && (
              <button
                onClick={() => onOpenStatement(loan)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <Printer className="h-3.5 w-3.5 text-blue-900 dark:text-amber-400" />
                <span>Passbook Statement</span>
              </button>
            )}
            <button
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 text-xs">
          {/* Top Borrower & Quick Financial Summary */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-950/40">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Borrower
              </span>
              <p className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
                {loan.customerName}
              </p>
              <p className="font-mono text-[10px] text-slate-500">{loan.customerPhone}</p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-950/40">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Sanctioned Principal
              </span>
              <p className="text-base font-extrabold text-blue-900 dark:text-amber-400">
                {formatINR(loan.principal)}
              </p>
              <p className="text-[10px] text-slate-400">Payable: {formatINR(loan.totalPayable)}</p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-950/40">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Total Remaining
              </span>
              <p className="text-base font-extrabold text-amber-600 dark:text-amber-400">
                {formatINR(loan.totalRemaining)}
              </p>
              <p className="text-[10px] text-slate-400">Installment: {formatINR(loan.installmentAmount || loan.dailyInstallment || 0)}</p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-950/40">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Current Overdue
              </span>
              <p className={`text-base font-extrabold ${loan.overdueAmount > 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                {formatINR(loan.overdueAmount)}
              </p>
              <p className="text-[10px] text-slate-400">{loan.daysOverdue} Days In Arrears</p>
            </div>
          </div>

          {/* Loan Details Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800 space-y-2">
              <h3 className="font-bold text-slate-900 dark:text-slate-100">Disbursement & Terms</h3>
              <div className="grid grid-cols-2 gap-2 text-[11px] pt-1">
                <span className="text-slate-500">Disbursement Date:</span>
                <span className="font-medium">{loan.disbursementDate}</span>

                <span className="text-slate-500">Maturity Date:</span>
                <span className="font-medium">{loan.maturityDate}</span>

                <span className="text-slate-500">Interest Rate:</span>
                <span className="font-medium">{loan.interestRate}% Flat</span>

                <span className="text-slate-500">Disbursement Mode:</span>
                <span className="font-medium">{loan.disbursementMethod}</span>

                <span className="text-slate-500">Payment Reference:</span>
                <span className="font-mono">{loan.disbursementReference}</span>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800 space-y-2">
              <h3 className="font-bold text-slate-900 dark:text-slate-100">Field Administration</h3>
              <div className="grid grid-cols-2 gap-2 text-[11px] pt-1">
                <span className="text-slate-500">Assigned Officer:</span>
                <span className="font-medium">{loan.assignedEmployeeName}</span>

                <span className="text-slate-500">Officer Employee ID:</span>
                <span className="font-mono">{loan.assignedEmployeeId}</span>

                <span className="text-slate-500">Collection Cycle:</span>
                <span className="font-medium">Daily Doorstep Route</span>

                <span className="text-slate-500">Next Due Date:</span>
                <span className="font-medium font-bold text-amber-600 dark:text-amber-400">{nextDueDate}</span>
              </div>
            </div>
          </div>

          {/* 120-Day Daily Installment Schedule Section */}
          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h3 className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <span>120-Day Daily Repayment Schedule</span>
                <span className="font-normal text-xs text-slate-500">
                  (Showing {filteredInstallments.length} installments)
                </span>
              </h3>

              <div className="flex items-center gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
                {(['all', 'pending', 'paid', 'overdue'] as const).map(f => (
                  <button
                    key={f}
                    onClick={() => setFilterSchedule(f)}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold capitalize transition ${
                      filterSchedule === f
                        ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-slate-100'
                        : 'text-slate-500 hover:text-slate-800 dark:text-slate-400'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            {/* Installments Table */}
            <div className="max-h-72 overflow-y-auto rounded-xl border border-slate-200 dark:border-slate-800">
              <table className="w-full text-left text-xs">
                <thead className="sticky top-0 bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300 font-semibold">
                  <tr>
                    <th className="py-2 px-3">Day #</th>
                    <th className="py-2 px-3">Due Date</th>
                    <th className="py-2 px-3 text-right">Due (₹)</th>
                    <th className="py-2 px-3 text-right">Paid (₹)</th>
                    <th className="py-2 px-3">Status</th>
                    <th className="py-2 px-3">Payment Date</th>
                    <th className="py-2 px-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono">
                  {filteredInstallments.map(inst => (
                    <tr
                      key={inst.id}
                      className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="py-2 px-3 font-sans font-bold text-slate-700 dark:text-slate-300">
                        Day {inst.installmentNo}
                      </td>
                      <td className="py-2 px-3 font-sans text-slate-600 dark:text-slate-400">
                        {inst.dueDate}
                      </td>
                      <td className="py-2 px-3 text-right font-medium">
                        {formatINR(inst.expectedAmount)}
                      </td>
                      <td className="py-2 px-3 text-right font-medium text-emerald-600 dark:text-emerald-400">
                        {inst.paidAmount > 0 ? formatINR(inst.paidAmount) : '-'}
                      </td>
                      <td className="py-2 px-3 font-sans">
                        <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${getStatusBadge(inst.status)}`}>
                          {inst.status}
                        </span>
                      </td>
                      <td className="py-2 px-3 font-sans text-slate-500 text-[11px]">
                        {inst.paymentDate || '-'}
                      </td>
                      <td className="py-2 px-3 text-right font-sans">
                        {inst.status !== 'paid' && onCollectPayment && loan.status === 'active' && (
                          <button
                            onClick={() => {
                              onClose();
                              onCollectPayment(loan, inst);
                            }}
                            className="text-xs font-semibold text-emerald-600 hover:underline dark:text-emerald-400"
                          >
                            Collect
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Account Closure / Settlement Action for Admins/Managers */}
          {loan.status === 'active' && (currentUser.role === 'super_admin' || currentUser.role === 'branch_manager') && (
            <div className="flex items-center justify-between rounded-xl border border-slate-200 p-4 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
              <div>
                <p className="font-bold text-slate-900 dark:text-slate-100">Loan Account Settlement / NOC</p>
                <p className="text-[11px] text-slate-500">
                  Close account once all dues are cleared or early settlement is recorded.
                </p>
              </div>
              <button
                onClick={handleCloseAccount}
                className="rounded-xl border border-rose-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-rose-600 shadow-xs hover:bg-rose-50 dark:border-rose-900 dark:bg-slate-900"
              >
                Close & Settle Account
              </button>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50 px-6 py-4 dark:border-slate-800 dark:bg-slate-950">
          <button
            onClick={onClose}
            className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            Close
          </button>
          {loan.status === 'active' && onCollectPayment && (
            <button
              onClick={() => {
                onClose();
                onCollectPayment(loan);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white shadow-md hover:bg-emerald-700"
            >
              <Coins className="h-4 w-4" /> Collect Daily Repayment
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
