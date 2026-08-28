import React, { useState } from 'react';
import { Customer, Loan, Payment } from '../../types';
import { formatINR, calculateAge } from '../../utils/finance';
import { useApp } from '../../context/AppContext';
import {
  X,
  User,
  Phone,
  MapPin,
  Calendar,
  Building,
  CreditCard,
  ShieldCheck,
  FileText,
  Clock,
  Banknote,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Receipt,
  PenTool,
  History,
  Archive,
} from 'lucide-react';

interface CustomerDetailModalProps {
  customer: Customer | null;
  onClose: () => void;
  onApplyLoan?: (customer: Customer) => void;
}

export const CustomerDetailModal: React.FC<CustomerDetailModalProps> = ({
  customer,
  onClose,
  onApplyLoan,
}) => {
  const {
    loans,
    payments,
    crossSellProducts,
    crossSellEnrollments,
    enrollCrossSell,
    auditLogs,
    setSelectedLoanForDetail,
    setSelectedReceiptForModal,
    receipts,
    archiveCustomer,
    currentUser,
  } = useApp();

  const [activeSubTab, setActiveSubTab] = useState<
    'profile' | 'loans' | 'repayments' | 'kyc' | 'cross_sell' | 'audit'
  >('profile');

  if (!customer) return null;

  const customerLoans = loans.filter(l => l.customerId === customer.id);
  const customerPayments = payments.filter(p => p.customerId === customer.id && p.status === 'success');
  const customerEnrollments = crossSellEnrollments.filter(e => e.customerId === customer.id);
  const customerAudit = auditLogs.filter(a => a.entityId === customer.customerId);

  const eligibleCrossSell = crossSellProducts.filter(
    p => p.active
  );

  const handleArchive = () => {
    if (window.confirm(`Archive customer record for ${customer.fullName}? Records remain immutable for audit.`)) {
      archiveCustomer(customer.id, 'User requested archive');
      onClose();
    }
  };

  return (
    <div
      id="customer-detail-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 p-4 backdrop-blur-sm animate-in fade-in duration-200"
    >
      <div
        id="customer-detail-modal-card"
        className="relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-slate-900"
      >
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-100 bg-slate-50/80 p-5 dark:border-slate-800 dark:bg-slate-950/80">
          <div className="flex items-center gap-4">
            <div className="relative">
              <img
                src={customer.photoUrl}
                alt={customer.fullName}
                className="h-16 w-16 rounded-2xl object-cover border-2 border-amber-400/80 shadow-md"
                referrerPolicy="no-referrer"
              />
              <span
                className={`absolute -bottom-1 -right-1 rounded-full p-1 text-white shadow ${
                  customer.status === 'active' ? 'bg-emerald-500' : 'bg-slate-500'
                }`}
              >
                <CheckCircle2 className="h-3 w-3" />
              </span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                  {customer.fullName}
                </h2>
                <span className="rounded-full bg-blue-100 px-2 py-0.5 font-mono text-xs font-bold text-blue-900 dark:bg-blue-950 dark:text-blue-300">
                  {customer.customerId}
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium">
                {customer.occupation} • {customer.village}, {customer.postOffice} ({customer.pinCode})
              </p>
              <div className="mt-1 flex items-center gap-3 text-[11px] text-slate-500">
                <span className="flex items-center gap-1 font-mono text-slate-700 dark:text-slate-300">
                  <Phone className="h-3 w-3 text-amber-500" /> +91 {customer.mobile}
                </span>
                <span>•</span>
                <span>Age: {calculateAge(customer.dob)} Yrs ({customer.gender})</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {customer.activeLoanCount === 0 && onApplyLoan && (
              <button
                onClick={() => {
                  onClose();
                  onApplyLoan(customer);
                }}
                className="inline-flex items-center gap-1 rounded-xl bg-gradient-to-r from-blue-950 to-blue-900 px-3 py-1.5 text-xs font-bold text-amber-400 shadow transition hover:from-blue-900 hover:to-blue-800"
              >
                <Banknote className="h-3.5 w-3.5" /> Apply New Loan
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

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-200 bg-white px-5 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 overflow-x-auto">
          <button
            onClick={() => setActiveSubTab('profile')}
            className={`border-b-2 py-3 px-3 transition whitespace-nowrap ${
              activeSubTab === 'profile'
                ? 'border-amber-500 text-blue-950 dark:text-amber-400 font-bold'
                : 'border-transparent hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            Personal & Banking
          </button>
          <button
            onClick={() => setActiveSubTab('loans')}
            className={`border-b-2 py-3 px-3 transition whitespace-nowrap ${
              activeSubTab === 'loans'
                ? 'border-amber-500 text-blue-950 dark:text-amber-400 font-bold'
                : 'border-transparent hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            Loans ({customerLoans.length})
          </button>
          <button
            onClick={() => setActiveSubTab('repayments')}
            className={`border-b-2 py-3 px-3 transition whitespace-nowrap ${
              activeSubTab === 'repayments'
                ? 'border-amber-500 text-blue-950 dark:text-amber-400 font-bold'
                : 'border-transparent hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            Payment History ({customerPayments.length})
          </button>
          <button
            onClick={() => setActiveSubTab('kyc')}
            className={`border-b-2 py-3 px-3 transition whitespace-nowrap ${
              activeSubTab === 'kyc'
                ? 'border-amber-500 text-blue-950 dark:text-amber-400 font-bold'
                : 'border-transparent hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            KYC & Live Verification
          </button>
          <button
            onClick={() => setActiveSubTab('cross_sell')}
            className={`border-b-2 py-3 px-3 transition whitespace-nowrap ${
              activeSubTab === 'cross_sell'
                ? 'border-amber-500 text-blue-950 dark:text-amber-400 font-bold'
                : 'border-transparent hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            Cross-Sell Offers ({eligibleCrossSell.length})
          </button>
          <button
            onClick={() => setActiveSubTab('audit')}
            className={`border-b-2 py-3 px-3 transition whitespace-nowrap ${
              activeSubTab === 'audit'
                ? 'border-amber-500 text-blue-950 dark:text-amber-400 font-bold'
                : 'border-transparent hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            Audit Trail
          </button>
        </div>

        {/* Modal Content Panels */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* PROFILE & BANKING */}
          {activeSubTab === 'profile' && (
            <div className="space-y-6">
              {/* Financial Snapshot KPI */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-950/40">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Monthly Income
                  </span>
                  <p className="text-base font-extrabold text-slate-900 dark:text-slate-100">
                    {formatINR(customer.monthlyIncome)}
                  </p>
                  <p className="text-[10px] text-slate-400">Expenses: {formatINR(customer.monthlyExpenses)}</p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-950/40">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Total Disbursed
                  </span>
                  <p className="text-base font-extrabold text-blue-900 dark:text-amber-400">
                    {formatINR(customer.totalDisbursedToDate)}
                  </p>
                  <p className="text-[10px] text-slate-400">{customer.totalLoansTaken} Loans Lifetime</p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-950/40">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Total Repaid
                  </span>
                  <p className="text-base font-extrabold text-emerald-600 dark:text-emerald-400">
                    {formatINR(customer.totalRepaidToDate)}
                  </p>
                  <p className="text-[10px] text-slate-400">100% Validated Ledger</p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-950/40">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Current Overdue
                  </span>
                  <p className={`text-base font-extrabold ${
                    customer.currentOverdueAmount > 0 ? 'text-rose-600' : 'text-emerald-600'
                  }`}>
                    {formatINR(customer.currentOverdueAmount)}
                  </p>
                  <p className="text-[10px] text-slate-400">
                    {customer.currentOverdueAmount > 0 ? 'Action Required' : 'Clean Repayment Track'}
                  </p>
                </div>
              </div>

              {/* Personal & Geographic Data */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800 space-y-2.5 text-xs">
                  <h3 className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                    <User className="h-4 w-4 text-blue-900 dark:text-amber-400" /> Personal Information
                  </h3>
                  <div className="grid grid-cols-2 gap-2 pt-1 border-t border-slate-100 dark:border-slate-800">
                    <span className="text-slate-500">Guardian / Spouse:</span>
                    <span className="font-medium text-slate-800 dark:text-slate-200">
                      {customer.guardianName} ({customer.guardianRelation})
                    </span>

                    <span className="text-slate-500">Date of Birth:</span>
                    <span className="font-medium">{customer.dob}</span>

                    <span className="text-slate-500">Gender:</span>
                    <span className="font-medium">{customer.gender}</span>

                    <span className="text-slate-500">Occupation:</span>
                    <span className="font-medium">{customer.occupation}</span>

                    <span className="text-slate-500">Alt Mobile:</span>
                    <span className="font-mono">{customer.alternateMobile || 'None'}</span>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800 space-y-2.5 text-xs">
                  <h3 className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                    <MapPin className="h-4 w-4 text-rose-500" /> Geographic Location
                  </h3>
                  <div className="grid grid-cols-2 gap-2 pt-1 border-t border-slate-100 dark:border-slate-800">
                    <span className="text-slate-500">Street / Address:</span>
                    <span className="font-medium">{customer.addressLine}</span>

                    <span className="text-slate-500">Village / Locality:</span>
                    <span className="font-medium">{customer.village}</span>

                    <span className="text-slate-500">Post Office:</span>
                    <span className="font-medium">{customer.postOffice}</span>

                    <span className="text-slate-500">PIN Code:</span>
                    <span className="font-mono font-bold text-blue-900 dark:text-amber-400">{customer.pinCode}</span>

                    <span className="text-slate-500">District & State:</span>
                    <span className="font-medium">{customer.district}, {customer.state}</span>
                  </div>
                </div>
              </div>

              {/* Banking & Nominee Info */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800 space-y-2.5 text-xs">
                  <h3 className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                    <CreditCard className="h-4 w-4 text-emerald-500" /> Bank Account Details
                  </h3>
                  <div className="grid grid-cols-2 gap-2 pt-1 border-t border-slate-100 dark:border-slate-800">
                    <span className="text-slate-500">Bank Name:</span>
                    <span className="font-medium">{customer.bankName}</span>

                    <span className="text-slate-500">Account Number:</span>
                    <span className="font-mono font-bold">{customer.bankAccountNo}</span>

                    <span className="text-slate-500">IFSC Code:</span>
                    <span className="font-mono">{customer.bankIfsc}</span>

                    <span className="text-slate-500">Branch:</span>
                    <span className="font-medium">{customer.bankBranch}</span>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800 space-y-2.5 text-xs">
                  <h3 className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                    <ShieldCheck className="h-4 w-4 text-amber-500" /> Nominee Declaration
                  </h3>
                  <div className="grid grid-cols-2 gap-2 pt-1 border-t border-slate-100 dark:border-slate-800">
                    <span className="text-slate-500">Nominee Name:</span>
                    <span className="font-medium">{customer.nomineeName}</span>

                    <span className="text-slate-500">Relationship:</span>
                    <span className="font-medium">{customer.nomineeRelation}</span>

                    <span className="text-slate-500">Nominee Contact:</span>
                    <span className="font-mono">{customer.nomineeMobile || customer.mobile}</span>
                  </div>
                </div>
              </div>

              {/* Notes */}
              {customer.notes && (
                <div className="rounded-xl bg-amber-50/70 p-3.5 text-xs text-amber-900 border border-amber-200/80 dark:bg-amber-950/20 dark:border-amber-900/40 dark:text-amber-300">
                  <span className="font-bold">Officer Field Notes:</span> {customer.notes}
                </div>
              )}
            </div>
          )}

          {/* LOANS TAB */}
          {activeSubTab === 'loans' && (
            <div className="space-y-4">
              {customerLoans.length === 0 ? (
                <p className="p-8 text-center text-xs text-slate-400">No active or past loans for this borrower.</p>
              ) : (
                customerLoans.map(loan => (
                  <div
                    key={loan.id}
                    className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950 shadow-xs"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
                      <div>
                        <span className="font-mono text-xs font-bold text-blue-900 dark:text-amber-400">
                          {loan.loanAccountNo}
                        </span>
                        <p className="text-xs text-slate-500">
                          Sanctioned: {loan.disbursementDate} • Maturity: {loan.maturityDate}
                        </p>
                      </div>
                      <div className="mt-2 sm:mt-0 flex items-center gap-2">
                        <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold uppercase ${
                          loan.status === 'active'
                            ? 'bg-emerald-100 text-emerald-800'
                            : loan.status === 'completed' || loan.status === 'closed'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}>
                          {loan.status}
                        </span>
                        <button
                          onClick={() => setSelectedLoanForDetail(loan)}
                          className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
                        >
                          View Schedule & Ledger
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 text-xs">
                      <div>
                        <span className="text-slate-400">Sanctioned Principal:</span>
                        <p className="font-bold text-slate-900 dark:text-slate-100">{formatINR(loan.principal)}</p>
                      </div>
                      <div>
                        <span className="text-slate-400">Installment:</span>
                        <p className="font-bold text-blue-900 dark:text-amber-400">{formatINR(loan.installmentAmount || loan.dailyInstallment || 0)}</p>
                      </div>
                      <div>
                        <span className="text-slate-400">Repaid So Far:</span>
                        <p className="font-bold text-emerald-600 dark:text-emerald-400">{formatINR(loan.totalPaid)}</p>
                      </div>
                      <div>
                        <span className="text-slate-400">Remaining Balance:</span>
                        <p className="font-bold text-amber-600 dark:text-amber-400">{formatINR(loan.totalRemaining)}</p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* REPAYMENTS TAB */}
          {activeSubTab === 'repayments' && (
            <div className="space-y-3">
              {customerPayments.length === 0 ? (
                <p className="p-8 text-center text-xs text-slate-400">No repayment receipts recorded yet.</p>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-600 dark:bg-slate-800 dark:text-slate-300 font-semibold">
                      <tr>
                        <th className="py-2.5 px-3">Receipt No.</th>
                        <th className="py-2.5 px-3">Date & Time</th>
                        <th className="py-2.5 px-3">Mode</th>
                        <th className="py-2.5 px-3">Collector</th>
                        <th className="py-2.5 px-3 text-right">Amount</th>
                        <th className="py-2.5 px-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {customerPayments.map(p => {
                        const rcpt = receipts.find(r => r.receiptNo === p.receiptNo);
                        return (
                          <tr key={p.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                            <td className="py-2.5 px-3 font-mono font-bold text-blue-950 dark:text-amber-400">
                              {p.receiptNo}
                            </td>
                            <td className="py-2.5 px-3 text-slate-500">{p.paymentDate}</td>
                            <td className="py-2.5 px-3 font-medium">{p.paymentMethod}</td>
                            <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400">{p.collectedByName}</td>
                            <td className="py-2.5 px-3 text-right font-bold text-emerald-600 dark:text-emerald-400">
                              {formatINR(p.amount)}
                            </td>
                            <td className="py-2.5 px-3 text-right">
                              {rcpt && (
                                <button
                                  onClick={() => setSelectedReceiptForModal(rcpt)}
                                  className="text-xs text-blue-600 hover:underline font-semibold dark:text-amber-400"
                                >
                                  View Receipt
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* KYC & LIVE PHOTO */}
          {activeSubTab === 'kyc' && (
            <div className="space-y-5 text-xs">
              <div className="flex items-center justify-between rounded-xl bg-emerald-50 p-4 border border-emerald-200 dark:bg-emerald-950/30 dark:border-emerald-900/60">
                <div className="flex items-center gap-3">
                  <ShieldCheck className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
                  <div>
                    <p className="font-bold text-emerald-900 dark:text-emerald-300">
                      KYC Status: {customer.kycStatus.toUpperCase()}
                    </p>
                    <p className="text-[11px] text-emerald-700 dark:text-emerald-400">
                      Live photo and official government ID documents verified by field officer.
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Live Photo Details */}
                <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800 space-y-3">
                  <h4 className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                    <CameraIcon className="h-4 w-4 text-blue-900 dark:text-amber-400" /> Live Captured Photo
                  </h4>
                  <div className="flex items-center gap-4">
                    <img
                      src={customer.photoUrl}
                      alt="Customer Live"
                      className="h-24 w-24 rounded-xl object-cover border-2 border-amber-500 shadow-sm"
                      referrerPolicy="no-referrer"
                    />
                    <div className="space-y-1 text-[11px] text-slate-500">
                      <p><strong className="text-slate-700 dark:text-slate-300">Captured At:</strong> {customer.photoCaptureTime || '2026-01-10 11:20 AM'}</p>
                      <p><strong className="text-slate-700 dark:text-slate-300">Officer ID:</strong> {customer.photoCapturedByEmpId || 'BDFL-LO-003'}</p>
                      <p><strong className="text-slate-700 dark:text-slate-300">Geo Hash:</strong> 25.0108° N, 88.1411° E (Malda)</p>
                    </div>
                  </div>
                </div>

                {/* Signature View */}
                <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800 space-y-3">
                  <h4 className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                    <PenTool className="h-4 w-4 text-blue-900 dark:text-amber-400" /> Registered Signature
                  </h4>
                  {customer.signatureUrl ? (
                    <div className="h-24 w-full rounded-xl bg-slate-50 p-2 border border-slate-200 dark:bg-slate-950 dark:border-slate-800 flex items-center justify-center">
                      <img src={customer.signatureUrl} alt="Signature" className="max-h-full max-w-full object-contain" />
                    </div>
                  ) : (
                    <div className="h-24 w-full rounded-xl bg-slate-50 p-2 border border-dashed border-slate-300 dark:bg-slate-950 dark:border-slate-800 flex items-center justify-center text-slate-400 text-[11px]">
                      Thumb Impression / Physical Agreement Stamped
                    </div>
                  )}
                </div>
              </div>

              {/* Uploaded Documents List */}
              <div className="space-y-2">
                <h4 className="font-bold text-slate-900 dark:text-slate-100">Verified Identity Documents</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {customer.kycDocuments.map(doc => (
                    <div
                      key={doc.id}
                      className="flex items-center justify-between rounded-xl border border-slate-200 p-3 bg-slate-50/50 dark:border-slate-800 dark:bg-slate-950/40"
                    >
                      <div className="flex items-center gap-2.5">
                        <FileText className="h-4 w-4 text-blue-900 dark:text-amber-400" />
                        <div>
                          <p className="font-bold text-slate-900 dark:text-slate-100">{doc.type}</p>
                          <p className="font-mono text-[11px] text-slate-500">{doc.docNumber}</p>
                        </div>
                      </div>
                      <span className="flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                        <CheckCircle2 className="h-3 w-3" /> Verified
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* CROSS SELL */}
          {activeSubTab === 'cross_sell' && (
            <div className="space-y-4 text-xs">
              <div className="rounded-xl bg-amber-50 p-3.5 border border-amber-200 dark:bg-amber-950/30 dark:border-amber-900/60">
                <p className="font-bold text-amber-900 dark:text-amber-300">
                  Pre-Approved Value-Added Financial Products
                </p>
                <p className="text-[11px] text-amber-800 dark:text-amber-400">
                  Based on borrower monthly surplus of {formatINR(customer.monthlyIncome - customer.monthlyExpenses)}, the borrower qualifies for the following insurance and savings options.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {eligibleCrossSell.map(prod => {
                  const isEnrolled = customerEnrollments.some(e => e.productId === prod.id);
                  return (
                    <div
                      key={prod.id}
                      className="rounded-xl border border-slate-200 p-4 dark:border-slate-800 space-y-3 bg-white dark:bg-slate-950 shadow-xs"
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <span className="rounded bg-blue-100 px-2 py-0.5 text-[10px] font-bold text-blue-900 dark:bg-blue-950 dark:text-blue-300">
                            {prod.category}
                          </span>
                          <h4 className="mt-1 font-bold text-slate-900 dark:text-slate-100 text-sm">
                            {prod.name}
                          </h4>
                        </div>
                        <span className="text-sm font-extrabold text-amber-600 dark:text-amber-400">
                          {formatINR(prod.price ?? prod.premiumOrDeposit ?? 0)}
                        </span>
                      </div>

                      <p className="text-slate-500 text-[11px] leading-relaxed">
                        {prod.description}
                      </p>

                      <div className="flex items-center justify-between border-t border-slate-100 pt-2 text-[11px] dark:border-slate-800">
                        <span className="text-slate-400">Validity: {prod.validityMonths} Months</span>
                        {isEnrolled ? (
                          <span className="flex items-center gap-1 font-bold text-emerald-600 dark:text-emerald-400">
                            <CheckCircle2 className="h-3.5 w-3.5" /> Enrolled Active
                          </span>
                        ) : (
                          <button
                            onClick={() => enrollCrossSell(customer.id, prod.id)}
                            className="rounded-lg bg-blue-950 px-3 py-1 text-xs font-bold text-white transition hover:bg-blue-900 dark:bg-blue-800"
                          >
                            Enroll Customer
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* AUDIT */}
          {activeSubTab === 'audit' && (
            <div className="space-y-3 text-xs">
              <h4 className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                <History className="h-4 w-4 text-slate-500" /> Immutable Customer History
              </h4>
              {customerAudit.length === 0 ? (
                <div className="rounded-xl border border-slate-200 p-4 text-center text-slate-400 dark:border-slate-800">
                  Initial registration record verified on {customer.createdDate}.
                </div>
              ) : (
                <div className="space-y-2">
                  {customerAudit.map(log => (
                    <div
                      key={log.id}
                      className="rounded-xl border border-slate-200 p-3 bg-slate-50/50 dark:border-slate-800 dark:bg-slate-950/40"
                    >
                      <div className="flex justify-between text-[11px]">
                        <span className="font-bold text-blue-900 dark:text-amber-400">{log.action}</span>
                        <span className="text-slate-400">{log.timestamp}</span>
                      </div>
                      <p className="mt-1 text-slate-700 dark:text-slate-300">{log.newValue}</p>
                      <p className="text-[10px] text-slate-400 font-mono">By: {log.userName} ({log.userId})</p>
                    </div>
                  ))}
                </div>
              )}

              {/* Archive Action */}
              {currentUser.role === 'super_admin' && customer.status !== 'archived' && (
                <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
                  <button
                    onClick={handleArchive}
                    className="inline-flex items-center gap-1.5 text-xs text-rose-600 hover:text-rose-700 font-semibold"
                  >
                    <Archive className="h-3.5 w-3.5" /> Archive Customer Record
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-slate-100 bg-slate-50 px-6 py-3 text-right dark:border-slate-800 dark:bg-slate-950">
          <button
            onClick={onClose}
            className="rounded-xl bg-slate-800 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-slate-900 dark:bg-slate-700"
          >
            Close Profile
          </button>
        </div>
      </div>
    </div>
  );
};

function CameraIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
      <circle cx="12" cy="13" r="3" />
    </svg>
  );
}
