import React, { useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { formatINR } from '../../utils/finance';
import { Printer, Download, X, CheckCircle2, ShieldCheck, Building, FileText, Stamp } from 'lucide-react';

export const SanctionLetterModal: React.FC = () => {
  const { selectedSanctionApp, setSelectedSanctionApp, settings, currentUser } = useApp();
  const printRef = useRef<HTMLDivElement>(null);

  if (!selectedSanctionApp) return null;

  const app = selectedSanctionApp;
  const sanctionNo = app.sanctionLetterNo || `BDFL-SANC-${new Date().getFullYear()}-${app.id.slice(-4)}`;
  const sanctionDate = app.sanctionDate || new Date().toISOString().split('T')[0];

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto print:p-0 print:bg-white">
      <div className="bg-white dark:bg-slate-900 w-full max-w-4xl rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden print:border-none print:shadow-none">
        {/* Modal Controls (Hidden in Print) */}
        <div className="bg-slate-100 dark:bg-slate-800 px-6 py-3.5 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between print:hidden">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <span className="font-bold text-slate-800 dark:text-slate-200 text-sm">
              Official Loan Sanction Letter — {sanctionNo}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow transition"
            >
              <Printer className="w-4 h-4" /> Print / Save PDF
            </button>
            <button
              onClick={() => setSelectedSanctionApp(null)}
              className="p-2 text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Sanction Document */}
        <div ref={printRef} className="p-8 sm:p-12 text-slate-900 bg-white space-y-6 text-xs leading-relaxed font-sans">
          {/* Header Banner */}
          <div className="border-b-2 border-emerald-800 pb-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 bg-emerald-800 text-white rounded-lg flex items-center justify-center font-bold text-lg">
                  BDFL
                </div>
                <div>
                  <h1 className="text-xl font-extrabold tracking-tight text-emerald-950 uppercase">
                    Bharat Digital Finance Limited
                  </h1>
                  <p className="text-[11px] text-slate-600 font-medium">
                    RBI Regn No: {settings.rbiRegistrationNo} • CIN: {settings.cinNumber}
                  </p>
                </div>
              </div>
              <p className="text-[10px] text-slate-500 mt-1 max-w-lg">
                Corporate Office: {settings.regAddress}
              </p>
            </div>
            <div className="text-right sm:border-l sm:pl-4 border-slate-200">
              <span className="px-3 py-1 bg-emerald-100 text-emerald-900 rounded font-bold text-xs uppercase tracking-wider">
                Sanction Letter
              </span>
              <p className="font-mono font-bold text-xs mt-2 text-slate-800">Ref: {sanctionNo}</p>
              <p className="text-[11px] text-slate-500">Date: {sanctionDate}</p>
            </div>
          </div>

          {/* Borrower Profile */}
          <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
            <div>
              <span className="text-[10px] font-bold uppercase text-slate-400">Borrower Particulars:</span>
              <p className="font-bold text-sm text-slate-900 mt-0.5">{app.customerName}</p>
              <p className="text-slate-600">Customer ID: <span className="font-mono font-semibold">{app.customerId}</span></p>
              <p className="text-slate-600">Phone: {app.customerPhone}</p>
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase text-slate-400">Application Reference:</span>
              <p className="font-semibold text-slate-800 mt-0.5">App No: <span className="font-mono">{app.applicationNo}</span></p>
              <p className="text-slate-600">Product: <span className="font-semibold">{app.productName}</span></p>
              <p className="text-slate-600">Loan Facility: <span className="font-semibold capitalize">{app.loanCategory === 'daily_micro' ? 'BDFL Daily Micro Loan (Doorstep)' : 'BDFL Consumer Asset Loan'}</span></p>
            </div>
          </div>

          {/* Consumer Asset Particulars (if applicable) */}
          {app.loanCategory === 'consumer_loan' && (
            <div className="border border-blue-200 bg-blue-50/50 p-3.5 rounded-xl space-y-2">
              <span className="font-bold text-xs text-blue-900 uppercase">Financed Consumer Asset & Dealer Details</span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                <div>
                  <span className="text-slate-500">Asset / Model:</span>
                  <p className="font-semibold text-slate-800">{app.consumerProductName || app.assetModel || 'Asset Financed'}</p>
                </div>
                <div>
                  <span className="text-slate-500">Asset Invoice Price:</span>
                  <p className="font-bold text-slate-900">{formatINR(app.productPrice || app.assetPrice || app.sanctionedAmount || app.requestedAmount)}</p>
                </div>
                <div>
                  <span className="text-slate-500">Down Payment (20%):</span>
                  <p className="font-bold text-emerald-700">{formatINR(app.downPaymentAmount || 0)} (Paid)</p>
                </div>
                <div>
                  <span className="text-slate-500">Authorized Vendor:</span>
                  <p className="font-semibold text-slate-800">{app.dealerName || 'Authorized BDFL Dealer'}</p>
                </div>
              </div>
            </div>
          )}

          {/* Sanction Financial Terms Table */}
          <div>
            <h3 className="font-bold text-xs uppercase tracking-wider text-slate-800 mb-2">
              Approved Credit Terms & Schedule
            </h3>
            <table className="w-full text-left border border-slate-300 rounded-lg overflow-hidden">
              <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-300">
                <tr>
                  <th className="p-2.5">Parameter</th>
                  <th className="p-2.5">Sanctioned Value</th>
                  <th className="p-2.5">Compliance Terms</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                <tr>
                  <td className="p-2.5 font-semibold text-slate-700">Principal / Financed Amount</td>
                  <td className="p-2.5 font-bold text-emerald-800 text-sm">{formatINR(app.sanctionedAmount || app.requestedAmount)}</td>
                  <td className="p-2.5 text-slate-500">Net sanctioned credit line</td>
                </tr>
                <tr>
                  <td className="p-2.5 font-semibold text-slate-700">Interest Rate & Basis</td>
                  <td className="p-2.5 font-bold text-slate-800">{app.interestRate}% p.a. ({app.interestMethod || 'Flat'})</td>
                  <td className="p-2.5 text-slate-500">Fixed rate across tenure</td>
                </tr>
                <tr>
                  <td className="p-2.5 font-semibold text-slate-700">Tenure & Frequency</td>
                  <td className="p-2.5 font-bold text-slate-800">
                    {app.loanCategory === 'daily_micro' ? `${app.tenureDays || 120} Days (Daily)` : `${app.tenureMonths || 12} Months (Monthly)`}
                  </td>
                  <td className="p-2.5 text-slate-500">Doorstep / Digital Collection</td>
                </tr>
                <tr>
                  <td className="p-2.5 font-semibold text-slate-700">Installment Amount</td>
                  <td className="p-2.5 font-bold text-blue-900 text-sm">
                    {formatINR(app.proposedInstallment)} {app.loanCategory === 'daily_micro' ? '/ Day' : '/ Month'}
                  </td>
                  <td className="p-2.5 text-slate-500">{app.totalInstallmentsCount || (app.loanCategory === 'daily_micro' ? app.tenureDays || 120 : app.tenureMonths || 12)} Total Installments</td>
                </tr>
                <tr>
                  <td className="p-2.5 font-semibold text-slate-700">Total Repayable Amount</td>
                  <td className="p-2.5 font-bold text-slate-900">{formatINR(app.totalPayableAmount || (app.proposedInstallment * (app.loanCategory === 'daily_micro' ? (app.tenureDays || 120) : (app.tenureMonths || 12))))}</td>
                  <td className="p-2.5 text-slate-500">Principal + Total Interest ({formatINR(app.totalInterestAmount || ((app.sanctionedAmount || app.requestedAmount) * (app.interestRate / 100)))})</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Statutory Fee Deductions & Net Disbursement */}
          <div className="bg-slate-50 border border-slate-300 rounded-xl p-4 space-y-2">
            <span className="font-bold text-xs uppercase tracking-wider text-slate-800">
              Statutory Fee Disclosures & Net Disbursement (Transparent Breakdown)
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-2 text-[11px]">
              <div>
                <span className="text-slate-500">Gross Sanction:</span>
                <p className="font-bold text-slate-800">{formatINR(app.sanctionedAmount || app.requestedAmount)}</p>
              </div>
              <div>
                <span className="text-slate-500">Processing Fee (5%):</span>
                <p className="font-semibold text-rose-700">- {formatINR(app.feeBreakdown?.processingFee || (app.sanctionedAmount || app.requestedAmount) * 0.05)}</p>
              </div>
              <div>
                <span className="text-slate-500">Collection Fee (1%):</span>
                <p className="font-semibold text-rose-700">- {formatINR(app.feeBreakdown?.collectionFee || (app.sanctionedAmount || app.requestedAmount) * 0.01)}</p>
              </div>
              <div>
                <span className="text-slate-500">GST @ 18% on Fees:</span>
                <p className="font-semibold text-rose-700">- {formatINR(app.feeBreakdown?.gstAmount || ((app.sanctionedAmount || app.requestedAmount) * 0.06 * 0.18))}</p>
              </div>
              <div className="bg-emerald-100 p-2 rounded-lg border border-emerald-300">
                <span className="text-emerald-900 font-bold">Net Disbursement:</span>
                <p className="text-sm font-extrabold text-emerald-950">{formatINR(app.feeBreakdown?.netDisbursement || ((app.sanctionedAmount || app.requestedAmount) - ((app.sanctionedAmount || app.requestedAmount) * 0.0708)))}</p>
              </div>
            </div>
          </div>

          {/* Mandatory Key Terms */}
          <div className="space-y-1 text-[10px] text-slate-600">
            <p className="font-bold text-slate-800 uppercase">Key Sanction Conditions:</p>
            <ol className="list-decimal pl-4 space-y-0.5">
              <li>Disbursement is subject to execution of digital loan agreement and satisfaction of 11-point pre-disbursement checklist.</li>
              <li>Installments must be paid strictly on or before due date to maintain high credit score and eligibility for enhanced loan cycles.</li>
              <li>Prepayment / Foreclosure is permitted with zero foreclosure penalty on micro-loans.</li>
            </ol>
          </div>

          {/* Signatures & Execution */}
          <div className="pt-6 border-t border-slate-300 grid grid-cols-2 gap-8">
            <div className="space-y-8">
              <div className="space-y-1">
                <span className="text-[10px] uppercase font-bold text-slate-400">Sanctioned By BDFL Authority:</span>
                <p className="font-bold text-slate-900">{app.approvedByName || currentUser.name}</p>
                <p className="text-[10px] text-slate-500">Designation: Branch Manager / Sanctioning Officer</p>
              </div>
              <div className="w-36 border-t-2 border-dashed border-slate-400 pt-1 text-[10px] text-slate-500 font-medium">
                Authorized Signatory & Seal
              </div>
            </div>

            <div className="space-y-8 text-right">
              <div className="space-y-1">
                <span className="text-[10px] uppercase font-bold text-slate-400">Borrower Acceptance:</span>
                <p className="font-bold text-slate-900">{app.customerName}</p>
                <p className="text-[10px] text-slate-500">"I accept the sanction terms and fee deductions."</p>
              </div>
              <div className="w-36 ml-auto border-t-2 border-dashed border-slate-400 pt-1 text-[10px] text-slate-500 font-medium">
                Borrower Signature / Thumb
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
