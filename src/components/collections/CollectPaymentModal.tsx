import React, { useState } from 'react';
import { Loan, LoanInstallment, PaymentMethod } from '../../types';
import { useApp } from '../../context/AppContext';
import { formatINR } from '../../utils/finance';
import {
  X,
  Coins,
  CheckCircle2,
  AlertTriangle,
  QrCode,
  IndianRupee,
  Receipt,
  User,
  Sparkles,
} from 'lucide-react';

interface CollectPaymentModalProps {
  loan: Loan | null;
  installment?: LoanInstallment | null;
  onClose: () => void;
}

export const CollectPaymentModal: React.FC<CollectPaymentModalProps> = ({
  loan,
  installment,
  onClose,
}) => {
  const { recordPayment, currentUser } = useApp();

  const standardInstallment = loan ? (loan.installmentAmount || loan.dailyInstallment || 0) : 0;

  const [amount, setAmount] = useState<number>(() => {
    if (installment) return installment.expectedAmount - installment.paidAmount;
    if (loan) return standardInstallment + (loan.overdueAmount || 0);
    return 100;
  });

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Cash');
  const [note, setNote] = useState<string>('Doorstep collection');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  if (!loan) return null;

  const defaultDue = installment
    ? installment.expectedAmount - installment.paidAmount
    : standardInstallment;

  const totalOverdueAndDue = (loan.overdueAmount || 0) + standardInstallment;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (amount <= 0) {
      alert('Please enter a valid collection amount.');
      return;
    }
    if (amount > loan.totalRemaining) {
      if (!window.confirm(`Amount ${formatINR(amount)} exceeds current outstanding ${formatINR(loan.totalRemaining)}. Proceed?`)) {
        return;
      }
    }

    setIsProcessing(true);
    recordPayment({
      loanId: loan.id,
      amount: Number(amount),
      paymentMethod,
      installmentId: installment?.id,
      notes: note.trim() || undefined,
    });

    setIsProcessing(false);
    onClose();
  };

  return (
    <div
      id="modal-collect-payment"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 animate-in fade-in"
    >
      <div className="relative w-full max-w-lg rounded-2xl bg-white shadow-2xl dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 bg-linear-to-r from-blue-900 to-indigo-900 px-6 py-4 text-white">
          <div className="flex items-center gap-2">
            <Coins className="h-5 w-5 text-amber-400" />
            <div>
              <h2 className="font-cinzel text-base font-bold">Collect Daily Repayment</h2>
              <p className="text-[11px] text-blue-200">
                Loan #{loan.loanAccountNo} • 120-Day Daily Microfinance
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-slate-300 hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content Form */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-4 text-xs">
          {/* Customer & Loan Overview */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-slate-950 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-900 dark:text-slate-100 text-sm">
                {loan.customerName}
              </span>
              <span className="font-mono text-slate-500">{loan.customerPhone}</span>
            </div>
            <div className="flex justify-between text-[11px] text-slate-500">
              <span>Total Remaining Outstanding:</span>
              <span className="font-bold text-amber-600 dark:text-amber-400">{formatINR(loan.totalRemaining)}</span>
            </div>
            <div className="flex justify-between text-[11px] text-slate-500">
              <span>Standard Daily / Monthly Due:</span>
              <span className="font-bold text-blue-900 dark:text-amber-400">{formatINR(standardInstallment)}</span>
            </div>
            {loan.overdueAmount > 0 && (
              <div className="flex justify-between text-[11px] text-rose-600 font-bold">
                <span>Overdue Arrears:</span>
                <span>+{formatINR(loan.overdueAmount)} ({loan.daysOverdue} Days)</span>
              </div>
            )}
          </div>

          {/* Quick Presets */}
          <div>
            <label className="font-semibold text-slate-700 dark:text-slate-300">
              Quick Collection Presets
            </label>
            <div className="mt-1.5 grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setAmount(defaultDue)}
                className={`rounded-xl border p-2 text-center transition ${
                  amount === defaultDue
                    ? 'border-emerald-500 bg-emerald-50 font-bold text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                }`}
              >
                <span className="block text-[10px] text-slate-500">1 Day Due</span>
                <span className="font-bold">{formatINR(defaultDue)}</span>
              </button>

              <button
                type="button"
                onClick={() => setAmount(totalOverdueAndDue)}
                className={`rounded-xl border p-2 text-center transition ${
                  amount === totalOverdueAndDue
                    ? 'border-emerald-500 bg-emerald-50 font-bold text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                }`}
              >
                <span className="block text-[10px] text-slate-500">Full Due + Arrears</span>
                <span className="font-bold">{formatINR(totalOverdueAndDue)}</span>
              </button>

              <button
                type="button"
                onClick={() => setAmount(loan.totalRemaining)}
                className={`rounded-xl border p-2 text-center transition ${
                  amount === loan.totalRemaining
                    ? 'border-emerald-500 bg-emerald-50 font-bold text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                }`}
              >
                <span className="block text-[10px] text-slate-500">Full Foreclose</span>
                <span className="font-bold">{formatINR(loan.totalRemaining)}</span>
              </button>
            </div>
          </div>

          {/* Amount Input */}
          <div>
            <label className="font-semibold text-slate-700 dark:text-slate-300">
              Collected Cash / Online Amount (₹) *
            </label>
            <div className="relative mt-1">
              <span className="absolute left-3.5 top-2.5 font-bold text-slate-400">₹</span>
              <input
                type="number"
                min={1}
                step={1}
                required
                value={amount || ''}
                onChange={e => setAmount(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-8 pr-4 text-base font-black text-slate-900 outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>
          </div>

          {/* Payment Method */}
          <div>
            <label className="font-semibold text-slate-700 dark:text-slate-300">
              Payment Method *
            </label>
            <div className="mt-1.5 grid grid-cols-3 gap-2">
              {(['Cash', 'UPI Direct', 'Bank Transfer (NEFT/IMPS)'] as PaymentMethod[]).map(method => (
                <button
                  key={method}
                  type="button"
                  onClick={() => setPaymentMethod(method)}
                  className={`rounded-xl border py-2 px-3 text-center font-bold transition text-xs ${
                    paymentMethod === method
                      ? 'border-blue-900 bg-blue-50 text-blue-900 dark:border-amber-400 dark:bg-amber-950/40 dark:text-amber-300'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {method === 'Bank Transfer (NEFT/IMPS)' ? 'Bank Transfer' : method}
                </button>
              ))}
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="font-semibold text-slate-700 dark:text-slate-300">
              Collection Remarks / Transaction Ref
            </label>
            <input
              type="text"
              value={note}
              onChange={e => setNote(e.target.value)}
              placeholder="e.g. Field visit cash collection, UPI Ref 402910..."
              className="mt-1 w-full rounded-xl border border-slate-300 bg-white p-2.5 outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>
        </form>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4 dark:border-slate-800 dark:bg-slate-950">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={isProcessing || amount <= 0}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2 text-xs font-bold text-white shadow-md hover:bg-emerald-700 disabled:opacity-50"
          >
            <CheckCircle2 className="h-4 w-4" />
            <span>{isProcessing ? 'Generating Receipt...' : `Collect ${formatINR(amount)} & Issue SMS`}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
