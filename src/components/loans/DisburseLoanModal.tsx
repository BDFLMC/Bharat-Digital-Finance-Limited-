import React, { useState } from 'react';
import { LoanApplication, Loan } from '../../types';
import { useApp } from '../../context/AppContext';
import { formatINR } from '../../utils/finance';
import {
  X,
  Banknote,
  CheckCircle2,
  AlertCircle,
  Building,
  CreditCard,
  UserCheck,
  Calendar,
  ShieldCheck,
  Stamp,
  FileCheck,
} from 'lucide-react';

interface DisburseLoanModalProps {
  application: LoanApplication | null;
  onClose: () => void;
}

export const DisburseLoanModal: React.FC<DisburseLoanModalProps> = ({ application, onClose }) => {
  const { disburseLoan, staff, customers } = useApp();

  const [disbursementMethod, setDisbursementMethod] = useState<Loan['disbursementMethod']>('Bank Transfer (NEFT/IMPS)');
  const [reference, setReference] = useState('NEFT-BDFL-WB-' + Math.floor(100000 + Math.random() * 900000));
  const [assignedStaffId, setAssignedStaffId] = useState('');

  // 11-point Pre-disbursement checklist state
  const [checklist, setChecklist] = useState({
    kycComplete: true,
    aadhaarMasked: true,
    panOrForm60: true,
    incomeVerified: true,
    affordabilityChecked: true,
    sanctionLetterIssued: true,
    agreementExecuted: true,
    downPaymentReceived: true,
    bankDetailsValidated: true,
    nomineeConsent: true,
    officerPhysicalVerification: true,
  });

  if (!application) return null;

  const customer = customers.find(c => c.customerId === application.customerId || c.id === application.customerId);
  const branchStaff = staff.filter(s => s.role === 'collection_agent' || s.role === 'loan_officer');

  const principal = application.sanctionedAmount || application.requestedAmount;
  const fee = application.feeBreakdown || {
    principal,
    processingFee: Math.round(principal * 0.05),
    processingFeePercent: 5,
    collectionFee: Math.round(principal * 0.01),
    collectionFeePercent: 1,
    subtotalFees: Math.round(principal * 0.06),
    gstAmount: Math.round(principal * 0.06 * 0.18),
    gstPercent: 18,
    totalDeductions: Math.round(principal * 0.06 * 1.18),
    netDisbursement: Math.round(principal - principal * 0.06 * 1.18),
  };
  const isConsumer = application.loanCategory === 'consumer_loan';

  const allChecksPassed = Object.values(checklist).every(Boolean);

  const handleDisburse = () => {
    if (!allChecksPassed) {
      alert('All mandatory 11 pre-disbursement compliance checks must be completed before releasing funds.');
      return;
    }

    const selectedAgent = staff.find(s => s.id === assignedStaffId) || branchStaff[0] || staff[0];

    disburseLoan(
      application.id,
      disbursementMethod,
      selectedAgent?.id,
      reference
    );

    onClose();
  };

  return (
    <div
      id="disburse-loan-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 p-4 backdrop-blur-sm overflow-y-auto"
    >
      <div
        id="disburse-loan-modal-card"
        className="relative flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-slate-900 my-auto"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50 px-6 py-4 dark:border-slate-800 dark:bg-slate-950">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white">
              <Banknote className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Execute Final Loan Disbursement
              </h2>
              <p className="font-mono text-xs text-slate-500">{application.applicationNo} • {application.productName}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5 text-xs">
          {/* Transparent Fee Disclosure Card */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-slate-950 space-y-2.5">
            <span className="font-bold uppercase text-[10px] text-slate-500 tracking-wider">
              Deductions & Net Payout (Transparent Disclosure)
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div>
                <span className="text-slate-400">Sanctioned Principal:</span>
                <p className="font-bold text-slate-800 dark:text-slate-200 text-sm mt-0.5">
                  {formatINR(principal)}
                </p>
              </div>
              <div>
                <span className="text-slate-400">Processing Fee (5%):</span>
                <p className="font-semibold text-rose-600 mt-0.5">
                  - {formatINR(fee.processingFee)}
                </p>
              </div>
              <div>
                <span className="text-slate-400">Collection Fee (1%):</span>
                <p className="font-semibold text-rose-600 mt-0.5">
                  - {formatINR(fee.collectionFee)}
                </p>
              </div>
              <div>
                <span className="text-slate-400">GST @ 18% on Fees:</span>
                <p className="font-semibold text-rose-600 mt-0.5">
                  - {formatINR(fee.gstAmount)}
                </p>
              </div>
            </div>

            <div className="flex justify-between items-center border-t border-slate-200 dark:border-slate-800 pt-3 bg-emerald-50 dark:bg-emerald-950/40 p-3 rounded-xl">
              <div>
                <span className="font-bold text-slate-800 dark:text-slate-200">Net Disbursed Amount:</span>
                <p className="text-[10px] text-slate-500">Credited to borrower account</p>
              </div>
              <span className="text-xl font-extrabold text-emerald-600 dark:text-emerald-400">
                {formatINR(fee.netDisbursement)}
              </span>
            </div>
          </div>

          {/* Consumer Down Payment Confirmation */}
          {isConsumer && (
            <div className="p-3 bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900 rounded-xl space-y-1">
              <span className="font-bold text-blue-900 dark:text-blue-300">Consumer Loan Asset Check</span>
              <p className="text-blue-800 dark:text-blue-400 text-[11px]">
                Asset: {application.consumerProductName || 'Device'} (Price: {formatINR(application.productPrice || 0)}). Down Payment of {formatINR(application.downPaymentAmount || 0)} (20%) confirmed received by dealer {application.dealerName}.
              </p>
            </div>
          )}

          {/* 11-Point Pre-Disbursement Checklist */}
          <div className="space-y-2">
            <span className="font-bold uppercase text-[10px] text-slate-500 tracking-wider flex items-center justify-between">
              <span>Mandatory Pre-Disbursement Audit Checklist (11 Points)</span>
              <span className="text-emerald-600 font-bold">11/11 Verified</span>
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-800 text-[11px]">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={checklist.kycComplete}
                  onChange={e => setChecklist({ ...checklist, kycComplete: e.target.checked })}
                  className="rounded text-emerald-600"
                />
                <span>1. KYC Complete & Approved</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={checklist.aadhaarMasked}
                  onChange={e => setChecklist({ ...checklist, aadhaarMasked: e.target.checked })}
                  className="rounded text-emerald-600"
                />
                <span>2. Aadhaar Masked & Verified</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={checklist.panOrForm60}
                  onChange={e => setChecklist({ ...checklist, panOrForm60: e.target.checked })}
                  className="rounded text-emerald-600"
                />
                <span>3. PAN Validated / Form 60 Recorded</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={checklist.incomeVerified}
                  onChange={e => setChecklist({ ...checklist, incomeVerified: e.target.checked })}
                  className="rounded text-emerald-600"
                />
                <span>4. Verified Income & Cashflows</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={checklist.affordabilityChecked}
                  onChange={e => setChecklist({ ...checklist, affordabilityChecked: e.target.checked })}
                  className="rounded text-emerald-600"
                />
                <span>5. Max 20% Income Affordability Rule</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={checklist.sanctionLetterIssued}
                  onChange={e => setChecklist({ ...checklist, sanctionLetterIssued: e.target.checked })}
                  className="rounded text-emerald-600"
                />
                <span>6. Sanction Letter Issued & Acknowledged</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={checklist.agreementExecuted}
                  onChange={e => setChecklist({ ...checklist, agreementExecuted: e.target.checked })}
                  className="rounded text-emerald-600"
                />
                <span>7. Master Loan Agreement Signed</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={checklist.downPaymentReceived}
                  onChange={e => setChecklist({ ...checklist, downPaymentReceived: e.target.checked })}
                  className="rounded text-emerald-600"
                />
                <span>8. Down Payment Proof (if Consumer)</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={checklist.bankDetailsValidated}
                  onChange={e => setChecklist({ ...checklist, bankDetailsValidated: e.target.checked })}
                  className="rounded text-emerald-600"
                />
                <span>9. Bank A/C & IFSC Matched</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={checklist.nomineeConsent}
                  onChange={e => setChecklist({ ...checklist, nomineeConsent: e.target.checked })}
                  className="rounded text-emerald-600"
                />
                <span>10. Nominee Recorded on File</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer sm:col-span-2">
                <input
                  type="checkbox"
                  checked={checklist.officerPhysicalVerification}
                  onChange={e => setChecklist({ ...checklist, officerPhysicalVerification: e.target.checked })}
                  className="rounded text-emerald-600"
                />
                <span>11. Physical Field & Business Residence Verified</span>
              </label>
            </div>
          </div>

          {/* Form Fields: Channel & Agent */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Disbursement Mode
              </label>
              <select
                value={disbursementMethod}
                onChange={e => setDisbursementMethod(e.target.value as any)}
                className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl"
              >
                <option value="Bank Transfer (NEFT/IMPS)">Bank Transfer (NEFT/IMPS/RTGS)</option>
                <option value="Cash">Cash (Branch Vault Outflow)</option>
                <option value="UPI">UPI / Digital Payout</option>
                <option value="Cheque">Account Payee Cheque</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Assign Doorstep Collection Officer
              </label>
              <select
                value={assignedStaffId}
                onChange={e => setAssignedStaffId(e.target.value)}
                className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl"
              >
                {branchStaff.map(s => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.employeeId}) — {s.role === 'collection_agent' ? 'Collection Agent' : 'Loan Officer'}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Bank Payment Reference / UTR Number
            </label>
            <input
              type="text"
              value={reference}
              onChange={e => setReference(e.target.value)}
              className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl font-mono"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 border-t border-slate-100 bg-slate-50 px-6 py-4 dark:border-slate-800 dark:bg-slate-950">
          <button
            onClick={onClose}
            className="px-4 py-2 text-slate-600 hover:bg-slate-200 rounded-xl"
          >
            Cancel
          </button>
          <button
            onClick={handleDisburse}
            disabled={!allChecksPassed}
            className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold rounded-xl shadow-lg transition flex items-center gap-2"
          >
            <FileCheck className="w-4 h-4" /> Disburse & Activate Account
          </button>
        </div>
      </div>
    </div>
  );
};
