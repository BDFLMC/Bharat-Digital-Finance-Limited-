import React, { useEffect } from 'react';
import { PaymentReceipt } from '../../types';
import { formatINR } from '../../utils/finance';
import { X, Printer, Share2, CheckCircle2, ShieldCheck, Download } from 'lucide-react';
import confetti from 'canvas-confetti';

interface ReceiptModalProps {
  receipt: PaymentReceipt | null;
  onClose: () => void;
  isNewPayment?: boolean;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({
  receipt,
  onClose,
  isNewPayment = false,
}) => {
  useEffect(() => {
    if (receipt && isNewPayment) {
      try {
        confetti({
          particleCount: 75,
          spread: 60,
          origin: { y: 0.6 },
          colors: ['#0A2540', '#D97706', '#10B981', '#F59E0B'],
        });
      } catch {
        // ignore
      }
    }
  }, [receipt, isNewPayment]);

  if (!receipt) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleShare = () => {
    const text = `BDFL Official Digital Receipt: ${receipt.receiptNo} for ${receipt.customerName}. Received: ${formatINR(receipt.amount)} via ${receipt.paymentMethod}. Remaining Outstanding: ${formatINR(receipt.remainingOutstanding)}.`;
    if (navigator.share) {
      navigator.share({
        title: `BDFL Receipt - ${receipt.receiptNo}`,
        text,
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(text);
      alert('Receipt details copied to clipboard!');
    }
  };

  return (
    <div
      id="receipt-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 p-4 backdrop-blur-sm animate-in fade-in duration-200"
    >
      <div
        id="receipt-modal-content"
        className="relative w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-slate-900"
      >
        {/* Modal Top Actions */}
        <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-950 no-print">
          <div className="flex items-center gap-2">
            <span className="flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              Official Digital Receipt
            </h3>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              id="btn-print-receipt"
              onClick={handlePrint}
              className="inline-flex items-center gap-1 rounded-lg bg-blue-900 px-2.5 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-950 dark:bg-blue-800"
            >
              <Printer className="h-3.5 w-3.5" /> Print
            </button>
            <button
              id="btn-share-receipt"
              onClick={handleShare}
              className="rounded-lg border border-slate-200 p-1.5 text-slate-600 transition hover:bg-slate-100 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800"
              title="Share Receipt"
            >
              <Share2 className="h-4 w-4" />
            </button>
            <button
              id="btn-close-receipt"
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Printable Receipt Paper */}
        <div id="printable-receipt-card" className="p-6 text-slate-800 dark:text-slate-100">
          {/* Header & Watermark */}
          <div className="text-center">
            <div className="mx-auto mb-1 flex h-10 w-10 items-center justify-center rounded-xl bg-blue-950 text-amber-400 shadow-md">
              <span className="font-cinzel text-base font-extrabold tracking-wider">BDFL</span>
            </div>
            <h2 className="font-cinzel text-sm font-black tracking-wide text-blue-950 uppercase dark:text-amber-400">
              Bharat Digital Finance Limited
            </h2>
            <p className="text-[10px] text-slate-500 dark:text-slate-400">
              CIN: U65929WB2021PLC398712 | RBI Reg: N-05.03412
            </p>
            <p className="text-[10px] text-slate-500 dark:text-slate-400">
              {receipt.branchName} ({receipt.branchCode})
            </p>
          </div>

          <div className="my-3 flex items-center justify-between rounded-lg bg-amber-50 px-3 py-2 border border-amber-200/80 dark:bg-amber-950/30 dark:border-amber-900/60">
            <div>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                Receipt No.
              </span>
              <p className="font-mono text-xs font-bold text-slate-900 dark:text-slate-100">
                {receipt.receiptNo}
              </p>
            </div>
            <div className="text-right">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                Date & Time
              </span>
              <p className="text-[11px] font-medium text-slate-700 dark:text-slate-300">
                {receipt.paymentDate}
              </p>
            </div>
          </div>

          {/* Customer & Loan Details */}
          <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-xs dark:border-slate-800 dark:bg-slate-950/50">
            <div className="flex justify-between border-b border-slate-200 pb-1.5 dark:border-slate-800">
              <span className="text-slate-500 dark:text-slate-400">Customer Name:</span>
              <span className="font-bold text-slate-900 dark:text-slate-100">{receipt.customerName}</span>
            </div>
            <div className="flex justify-between border-b border-slate-200 pb-1.5 dark:border-slate-800">
              <span className="text-slate-500 dark:text-slate-400">Customer ID:</span>
              <span className="font-mono font-medium">{receipt.customerId}</span>
            </div>
            <div className="flex justify-between border-b border-slate-200 pb-1.5 dark:border-slate-800">
              <span className="text-slate-500 dark:text-slate-400">Loan Account No:</span>
              <span className="font-mono font-bold text-blue-900 dark:text-amber-400">{receipt.loanAccountNo}</span>
            </div>
            {receipt.installmentNo && (
              <div className="flex justify-between border-b border-slate-200 pb-1.5 dark:border-slate-800">
                <span className="text-slate-500 dark:text-slate-400">Installment Cycle:</span>
                <span className="font-medium">Day {receipt.installmentNo} of 120</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-slate-500 dark:text-slate-400">Payment Mode:</span>
              <span className="inline-flex items-center gap-1 font-semibold text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="h-3 w-3" /> {receipt.paymentMethod}
              </span>
            </div>
          </div>

          {/* Financial Breakdown Table */}
          <div className="my-3 space-y-1.5 rounded-xl bg-blue-950 p-4 text-white shadow-inner">
            <div className="flex justify-between text-xs text-blue-200">
              <span>Previous Outstanding:</span>
              <span>{formatINR(receipt.previousOutstanding)}</span>
            </div>
            <div className="flex items-baseline justify-between border-y border-blue-800/80 py-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-amber-400">
                Amount Received:
              </span>
              <span className="text-xl font-extrabold text-amber-400">
                {formatINR(receipt.paymentReceived)}
              </span>
            </div>
            <div className="flex justify-between text-xs font-medium text-blue-100 pt-0.5">
              <span>Remaining Outstanding:</span>
              <span className="font-bold text-white">{formatINR(receipt.remainingOutstanding)}</span>
            </div>
          </div>

          {/* Collector & Security Footer */}
          <div className="mt-4 flex items-center justify-between border-t border-dashed border-slate-300 pt-3 text-[11px] text-slate-500 dark:border-slate-700 dark:text-slate-400">
            <div>
              <p className="font-semibold text-slate-700 dark:text-slate-300">Collected By:</p>
              <p>{receipt.collectorName}</p>
              <p className="font-mono text-[10px] text-slate-400">({receipt.collectorEmpId})</p>
            </div>
            <div className="text-right flex flex-col items-end">
              <div className="flex items-center gap-1 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                <ShieldCheck className="h-3.5 w-3.5" /> BDFL System Verified
              </div>
              <p className="font-mono text-[9px] text-slate-400">TXN-DIGITAL-SIGN-OK</p>
            </div>
          </div>

          <p className="mt-3 text-center text-[10px] text-slate-400 italic">
            This is a computer-generated official receipt from BDFL microfinance core ledger.
          </p>
        </div>

        {/* Modal Bottom Done */}
        <div className="border-t border-slate-100 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950 no-print">
          <button
            id="btn-done-receipt"
            onClick={onClose}
            className="w-full rounded-xl bg-blue-900 py-2.5 text-xs font-bold text-white shadow transition hover:bg-blue-950 dark:bg-blue-800"
          >
            Close Receipt
          </button>
        </div>
      </div>
    </div>
  );
};
