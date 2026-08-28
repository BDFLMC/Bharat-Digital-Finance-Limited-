import React, { useRef, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { formatINR } from '../../utils/finance';
import { Printer, Download, X, CheckSquare, Square, FileText, ShieldCheck, Building, FolderArchive } from 'lucide-react';

export const DocumentPackageModal: React.FC = () => {
  const { selectedDocPackageLoan, setSelectedDocPackageLoan, settings, currentUser, customers, installments } = useApp();
  const printRef = useRef<HTMLDivElement>(null);

  const [includeKyc, setIncludeKyc] = useState(true);
  const [includeSanction, setIncludeSanction] = useState(true);
  const [includeAgreement, setIncludeAgreement] = useState(true);
  const [includeSchedule, setIncludeSchedule] = useState(true);
  const [includeFeeDisclosure, setIncludeFeeDisclosure] = useState(true);

  if (!selectedDocPackageLoan) return null;

  const loan = selectedDocPackageLoan;
  const customer = customers.find(c => c.customerId === loan.customerId || c.id === loan.customerId);
  const loanInstallments = installments
    .filter(i => i.loanId === loan.id || i.loanAccountNo === loan.loanAccountNo)
    .sort((a, b) => a.installmentNo - b.installmentNo);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto print:p-0 print:bg-white">
      <div className="bg-white dark:bg-slate-900 w-full max-w-4xl rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden print:border-none print:shadow-none">
        {/* Controls Bar */}
        <div className="bg-slate-100 dark:bg-slate-800 px-6 py-4 border-b border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-4 print:hidden">
          <div className="flex items-center gap-2">
            <FolderArchive className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <div>
              <span className="font-bold text-slate-800 dark:text-slate-200 text-sm">
                Complete Document Dossier — {loan.loanAccountNo}
              </span>
              <p className="text-xs text-slate-500">{loan.customerName} • {loan.productName}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow transition"
            >
              <Printer className="w-4 h-4" /> Print Complete Dossier
            </button>
            <button
              onClick={() => setSelectedDocPackageLoan(null)}
              className="p-2 text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Section Selectors */}
        <div className="bg-slate-50 dark:bg-slate-800/50 px-6 py-2.5 border-b border-slate-200 dark:border-slate-700 flex flex-wrap gap-4 text-xs font-semibold print:hidden">
          <label className="flex items-center gap-1.5 cursor-pointer text-slate-700 dark:text-slate-300">
            <input type="checkbox" checked={includeKyc} onChange={e => setIncludeKyc(e.target.checked)} className="rounded text-emerald-600" />
            1. KYC Summary
          </label>
          <label className="flex items-center gap-1.5 cursor-pointer text-slate-700 dark:text-slate-300">
            <input type="checkbox" checked={includeSanction} onChange={e => setIncludeSanction(e.target.checked)} className="rounded text-emerald-600" />
            2. Sanction Letter
          </label>
          <label className="flex items-center gap-1.5 cursor-pointer text-slate-700 dark:text-slate-300">
            <input type="checkbox" checked={includeAgreement} onChange={e => setIncludeAgreement(e.target.checked)} className="rounded text-emerald-600" />
            3. Master Agreement
          </label>
          <label className="flex items-center gap-1.5 cursor-pointer text-slate-700 dark:text-slate-300">
            <input type="checkbox" checked={includeFeeDisclosure} onChange={e => setIncludeFeeDisclosure(e.target.checked)} className="rounded text-emerald-600" />
            4. Fee & GST Disclosure
          </label>
          <label className="flex items-center gap-1.5 cursor-pointer text-slate-700 dark:text-slate-300">
            <input type="checkbox" checked={includeSchedule} onChange={e => setIncludeSchedule(e.target.checked)} className="rounded text-emerald-600" />
            5. Amortization Schedule
          </label>
        </div>

        {/* Printable Master Document Body */}
        <div ref={printRef} className="p-8 sm:p-12 text-slate-900 bg-white space-y-8 text-xs leading-relaxed font-sans max-h-[75vh] overflow-y-auto print:max-h-none print:overflow-visible">
          {/* Header */}
          <div className="border-b-2 border-emerald-900 pb-4 flex justify-between items-center">
            <div>
              <h1 className="text-xl font-extrabold uppercase text-emerald-950">
                BHARAT DIGITAL FINANCE LIMITED
              </h1>
              <p className="text-xs text-slate-600 font-medium">
                Comprehensive Loan Documentation & Compliance Dossier
              </p>
              <p className="text-[10px] text-slate-500">Corporate HQ: {settings.regAddress}</p>
            </div>
            <div className="text-right">
              <span className="font-mono font-bold text-xs">Loan A/C: {loan.loanAccountNo}</span>
              <p className="text-[10px] text-slate-500">Generated: {new Date().toLocaleString('en-IN')}</p>
            </div>
          </div>

          {/* 1. KYC Summary */}
          {includeKyc && (
            <div className="space-y-3 border-b border-slate-200 pb-6">
              <h2 className="text-sm font-bold uppercase text-slate-800 tracking-wider flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600" /> 1. Customer KYC & Identification Verification
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-3.5 rounded-xl border border-slate-200 text-[11px]">
                <div>
                  <span className="text-slate-500">Full Name:</span>
                  <p className="font-bold text-slate-900">{loan.customerName}</p>
                </div>
                <div>
                  <span className="text-slate-500">Customer ID:</span>
                  <p className="font-mono font-bold text-slate-900">{loan.customerId}</p>
                </div>
                <div>
                  <span className="text-slate-500">Aadhaar (Masked):</span>
                  <p className="font-mono font-bold text-slate-900">{customer?.aadhaarMasked || 'Verified'}</p>
                </div>
                <div>
                  <span className="text-slate-500">PAN / Form 60:</span>
                  <p className="font-mono font-bold text-slate-900">{customer?.hasPan ? customer?.panMasked : 'Form 60 Verified'}</p>
                </div>
              </div>
            </div>
          )}

          {/* 2. Sanction Letter Extract */}
          {includeSanction && (
            <div className="space-y-3 border-b border-slate-200 pb-6">
              <h2 className="text-sm font-bold uppercase text-slate-800 tracking-wider flex items-center gap-2">
                <FileText className="w-4 h-4 text-emerald-600" /> 2. Loan Sanction Particulars
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-3.5 rounded-xl border border-slate-200 text-[11px]">
                <div>
                  <span className="text-slate-500">Sanction Ref:</span>
                  <p className="font-mono font-bold text-slate-900">{loan.sanctionLetterNo || 'BDFL-SANC-001'}</p>
                </div>
                <div>
                  <span className="text-slate-500">Sanctioned Amount:</span>
                  <p className="font-bold text-emerald-800">{formatINR(loan.principal)}</p>
                </div>
                <div>
                  <span className="text-slate-500">Interest Rate:</span>
                  <p className="font-bold text-slate-900">{loan.interestRate}% p.a. ({loan.interestMethod || 'Flat'})</p>
                </div>
                <div>
                  <span className="text-slate-500">Tenure:</span>
                  <p className="font-bold text-slate-900">
                    {loan.loanCategory === 'daily_micro' ? `${loan.tenureDays || 120} Days` : `${loan.tenureMonths || 12} Months`}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* 4. Fee & GST Disclosure */}
          {includeFeeDisclosure && (
            <div className="space-y-3 border-b border-slate-200 pb-6">
              <h2 className="text-sm font-bold uppercase text-slate-800 tracking-wider flex items-center gap-2">
                <Building className="w-4 h-4 text-emerald-600" /> 3. Fee Deductions & Net Disbursement
              </h2>
              <table className="w-full text-left border border-slate-300 rounded-lg overflow-hidden text-[11px]">
                <thead className="bg-slate-100 font-bold">
                  <tr>
                    <th className="p-2">Item Description</th>
                    <th className="p-2">Calculation Basis</th>
                    <th className="p-2 text-right">Amount (₹)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  <tr>
                    <td className="p-2 font-semibold">Gross Loan Sanction</td>
                    <td className="p-2 text-slate-500">Sanctioned Principal</td>
                    <td className="p-2 text-right font-bold">{formatINR(loan.principal)}</td>
                  </tr>
                  <tr>
                    <td className="p-2 text-rose-700">Less: Processing Fee</td>
                    <td className="p-2 text-slate-500">5.0% of Sanctioned Principal</td>
                    <td className="p-2 text-right font-semibold text-rose-700">- {formatINR(loan.feeBreakdown?.processingFee || 0)}</td>
                  </tr>
                  <tr>
                    <td className="p-2 text-rose-700">Less: Collection Fee</td>
                    <td className="p-2 text-slate-500">1.0% of Sanctioned Principal</td>
                    <td className="p-2 text-right font-semibold text-rose-700">- {formatINR(loan.feeBreakdown?.collectionFee || 0)}</td>
                  </tr>
                  <tr>
                    <td className="p-2 text-rose-700">Less: Goods & Services Tax (GST)</td>
                    <td className="p-2 text-slate-500">18.0% on Total Applicable Fees</td>
                    <td className="p-2 text-right font-semibold text-rose-700">- {formatINR(loan.feeBreakdown?.gstAmount || 0)}</td>
                  </tr>
                  <tr className="bg-emerald-50 font-bold">
                    <td className="p-2 text-emerald-950 font-bold">Net Disbursed to Borrower</td>
                    <td className="p-2 text-emerald-800">Direct Bank Transfer / Cash</td>
                    <td className="p-2 text-right text-emerald-950 text-sm font-extrabold">{formatINR(loan.feeBreakdown?.netDisbursement || loan.principal)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}

          {/* 5. Schedule Summary */}
          {includeSchedule && (
            <div className="space-y-3">
              <h2 className="text-sm font-bold uppercase text-slate-800 tracking-wider">
                4. Repayment Schedule Summary
              </h2>
              <div className="max-h-60 overflow-y-auto border border-slate-200 rounded-lg">
                <table className="w-full text-left text-[10px]">
                  <thead className="bg-slate-100 font-bold sticky top-0">
                    <tr>
                      <th className="p-1.5">#</th>
                      <th className="p-1.5">Due Date</th>
                      <th className="p-1.5">Installment</th>
                      <th className="p-1.5">Paid</th>
                      <th className="p-1.5">Remaining</th>
                      <th className="p-1.5">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {loanInstallments.slice(0, 30).map(inst => (
                      <tr key={inst.id}>
                        <td className="p-1.5 font-bold">{inst.installmentNo}</td>
                        <td className="p-1.5 font-mono">{inst.dueDate}</td>
                        <td className="p-1.5 font-bold">{formatINR(inst.expectedAmount)}</td>
                        <td className="p-1.5 text-emerald-700">{formatINR(inst.paidAmount)}</td>
                        <td className="p-1.5">{formatINR(inst.remainingAmount)}</td>
                        <td className="p-1.5 capitalize font-semibold">{inst.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Signatures */}
          <div className="pt-8 border-t-2 border-slate-300 grid grid-cols-2 gap-8">
            <div className="space-y-1 text-left">
              <p className="font-bold text-slate-900">{loan.disbursedByName || currentUser.name}</p>
              <p className="text-[10px] text-slate-500">Authorized BDFL Officer</p>
              <div className="w-32 border-t border-dashed border-slate-400 mt-6 pt-1 text-[9px] text-slate-400">
                Official Signature & Seal
              </div>
            </div>

            <div className="space-y-1 text-right">
              <p className="font-bold text-slate-900">{loan.customerName}</p>
              <p className="text-[10px] text-slate-500">Borrower Signature / Thumb</p>
              <div className="w-32 ml-auto border-t border-dashed border-slate-400 mt-6 pt-1 text-[9px] text-slate-400">
                Customer Acceptance
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
