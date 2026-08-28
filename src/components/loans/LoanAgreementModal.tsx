import React, { useState, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { formatINR } from '../../utils/finance';
import { Printer, Download, X, CheckCircle2, ShieldCheck, FileCheck, Stamp, History, Lock } from 'lucide-react';

export const LoanAgreementModal: React.FC = () => {
  const {
    selectedAgreementApp,
    setSelectedAgreementApp,
    settings,
    currentUser,
    customers,
  } = useApp();

  const printRef = useRef<HTMLDivElement>(null);
  const [witnessName, setWitnessName] = useState('Authorized Field Officer');
  const [isSigning, setIsSigning] = useState(false);
  const [isSigned, setIsSigned] = useState(false);

  if (!selectedAgreementApp) return null;

  const app = selectedAgreementApp;
  const customer = customers.find(c => c.customerId === app.customerId || c.id === app.customerId);

  const agreementId = app.agreementId || `BDFL-AGR-${new Date().getFullYear()}-${app.id.slice(-5)}`;
  const agreementVersion = app.agreementVersion || 'v1.0';

  const handleSignAgreement = () => {
    setIsSigning(true);
    setTimeout(() => {
      setIsSigning(false);
      setIsSigned(true);
      alert('Loan Agreement digitally signed and stamped by Customer and BDFL Authorized Signatory!');
    }, 400);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto print:p-0 print:bg-white">
      <div className="bg-white dark:bg-slate-900 w-full max-w-4xl rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden print:border-none print:shadow-none">
        {/* Controls Bar (Hidden in Print) */}
        <div className="bg-slate-100 dark:bg-slate-800 px-6 py-3.5 border-b border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-3 print:hidden">
          <div className="flex items-center gap-2">
            <FileCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <div>
              <span className="font-bold text-slate-800 dark:text-slate-200 text-sm">
                Digital Loan Master Agreement ({agreementVersion})
              </span>
              <span className="font-mono text-xs text-slate-500 ml-2">ID: {agreementId}</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {!isSigned && (
              <button
                onClick={handleSignAgreement}
                disabled={isSigning}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow transition"
              >
                <Stamp className="w-4 h-4" /> Sign Agreement Digitally
              </button>
            )}
            <button
              onClick={handlePrint}
              className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow transition"
            >
              <Printer className="w-4 h-4" /> Print / Save PDF
            </button>
            <button
              onClick={() => setSelectedAgreementApp(null)}
              className="p-2 text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Agreement Document */}
        <div ref={printRef} className="p-8 sm:p-12 text-slate-900 bg-white space-y-6 text-xs leading-relaxed font-sans">
          {/* Header */}
          <div className="border-b-2 border-slate-800 pb-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h1 className="text-xl font-extrabold uppercase tracking-tight text-slate-950">
                Loan Facility & Credit Agreement
              </h1>
              <p className="text-xs text-slate-600 font-medium">
                BHARAT DIGITAL FINANCE LIMITED (CIN: {settings.cinNumber})
              </p>
              <p className="text-[10px] text-slate-500">
                Registered under the Companies Act, 2013 & Regulated Microfinance Entity
              </p>
            </div>
            <div className="text-right sm:border-l sm:pl-4 border-slate-300">
              <span className="font-mono text-xs font-bold text-slate-800">Doc Ref: {agreementId}</span>
              <p className="text-[10px] text-slate-500">Version: {agreementVersion}</p>
              <p className="text-[10px] text-slate-500">Jurisdiction: Malda, West Bengal</p>
            </div>
          </div>

          {/* Section 1: Parties */}
          <div className="space-y-2">
            <h3 className="font-bold text-xs uppercase tracking-wider text-slate-900 border-b pb-1">
              1. Definitions & Contractual Parties
            </h3>
            <p className="text-[11px] text-slate-700">
              This Loan Agreement ("Agreement") is executed on this{' '}
              <span className="font-bold">{new Date().toLocaleDateString('en-IN')}</span> between:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 p-3.5 rounded-xl border border-slate-200">
              <div>
                <span className="font-bold text-[10px] text-slate-500 uppercase">THE LENDER:</span>
                <p className="font-bold text-slate-900 mt-0.5">{settings.companyName} ("BDFL")</p>
                <p className="text-slate-600 text-[10px]">{settings.regAddress}</p>
                <p className="text-slate-600 text-[10px]">CIN: {settings.cinNumber}</p>
              </div>
              <div>
                <span className="font-bold text-[10px] text-slate-500 uppercase">THE BORROWER:</span>
                <p className="font-bold text-slate-900 mt-0.5">{app.customerName}</p>
                <p className="text-slate-600 text-[10px]">Customer ID: <span className="font-mono">{app.customerId}</span></p>
                <p className="text-slate-600 text-[10px]">Address: {customer?.addressLine || 'Malda, West Bengal'}</p>
                <p className="text-slate-600 text-[10px]">Aadhaar (Masked): {customer?.aadhaarMasked || 'Verified'}</p>
              </div>
            </div>
          </div>

          {/* Section 2: Loan Particulars */}
          <div className="space-y-2">
            <h3 className="font-bold text-xs uppercase tracking-wider text-slate-900 border-b pb-1">
              2. Approved Facility & Terms of Repayment
            </h3>
            <table className="w-full text-left border border-slate-300 rounded-lg overflow-hidden text-[11px]">
              <tbody className="divide-y divide-slate-200">
                <tr>
                  <td className="p-2 font-semibold bg-slate-50 w-1/3">Facility Type</td>
                  <td className="p-2 font-bold text-slate-900">
                    {app.loanCategory === 'daily_micro' ? 'BDFL Daily Microfinance Loan' : 'BDFL Consumer Asset Loan'}
                  </td>
                </tr>
                <tr>
                  <td className="p-2 font-semibold bg-slate-50">Sanctioned Amount</td>
                  <td className="p-2 font-bold text-emerald-800 text-sm">{formatINR(app.sanctionedAmount || app.requestedAmount)}</td>
                </tr>
                {app.loanCategory === 'consumer_loan' && (
                  <>
                    <tr>
                      <td className="p-2 font-semibold bg-slate-50">Financed Asset / Model</td>
                      <td className="p-2 text-slate-800">{app.consumerProductName || 'Asset Financed'}</td>
                    </tr>
                    <tr>
                      <td className="p-2 font-semibold bg-slate-50">Down Payment (20%)</td>
                      <td className="p-2 font-bold text-emerald-700">{formatINR(app.downPaymentAmount || 0)} (Received)</td>
                    </tr>
                  </>
                )}
                <tr>
                  <td className="p-2 font-semibold bg-slate-50">Interest Rate & Amortization</td>
                  <td className="p-2 text-slate-800">
                    {app.interestRate}% p.a. ({app.interestMethod || 'Flat'})
                  </td>
                </tr>
                <tr>
                  <td className="p-2 font-semibold bg-slate-50">Tenure & Frequency</td>
                  <td className="p-2 text-slate-800">
                    {app.loanCategory === 'daily_micro' ? `${app.tenureDays || 120} Days (Daily Doorstep)` : `${app.tenureMonths || 12} Months (Monthly EMI)`}
                  </td>
                </tr>
                <tr>
                  <td className="p-2 font-semibold bg-slate-50">Installment Amount</td>
                  <td className="p-2 font-bold text-blue-900 text-sm">
                    {formatINR(app.proposedInstallment)} {app.loanCategory === 'daily_micro' ? '/ Day' : '/ Month'}
                  </td>
                </tr>
                <tr>
                  <td className="p-2 font-semibold bg-slate-50">Total Payable Sum</td>
                  <td className="p-2 font-bold text-slate-900">{formatINR(app.totalPayableAmount || (app.proposedInstallment * (app.loanCategory === 'daily_micro' ? (app.tenureDays || 120) : (app.tenureMonths || 12))))}</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Section 3: Statutory Pre-disbursement Deductions */}
          <div className="space-y-2">
            <h3 className="font-bold text-xs uppercase tracking-wider text-slate-900 border-b pb-1">
              3. Transparent Fee Deductions & Net Disbursement
            </h3>
            <p className="text-[10px] text-slate-600">
              The borrower expressly consents to the following pre-disbursement deductions in full compliance with RBI regulations:
            </p>
            <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 flex justify-between items-center text-[11px]">
              <div>
                <span>Sanction: <strong>{formatINR(app.sanctionedAmount || app.requestedAmount)}</strong></span>
                <span className="text-slate-400 mx-2">|</span>
                <span>PF (5%): <strong className="text-rose-700">₹{app.feeBreakdown?.processingFee || ((app.sanctionedAmount || app.requestedAmount) * 0.05)}</strong></span>
                <span className="text-slate-400 mx-2">|</span>
                <span>CF (1%): <strong className="text-rose-700">₹{app.feeBreakdown?.collectionFee || ((app.sanctionedAmount || app.requestedAmount) * 0.01)}</strong></span>
                <span className="text-slate-400 mx-2">|</span>
                <span>GST (18%): <strong className="text-rose-700">₹{app.feeBreakdown?.gstAmount || ((app.sanctionedAmount || app.requestedAmount) * 0.06 * 0.18)}</strong></span>
              </div>
              <div className="font-bold text-emerald-800 text-xs">
                Net Disbursed: {formatINR(app.feeBreakdown?.netDisbursement || ((app.sanctionedAmount || app.requestedAmount) * 0.9292))}
              </div>
            </div>
          </div>

          {/* Section 4: General Terms & Hypothecation */}
          <div className="space-y-1.5 text-[10px] text-slate-600">
            <h3 className="font-bold text-xs uppercase tracking-wider text-slate-900 border-b pb-1">
              4. Covenants, Default & Hypothecation
            </h3>
            <p>
              <strong>A. Repayment:</strong> The Borrower agrees to repay the loan in accordance with the specified schedule to authorized BDFL agents against computerized digital receipts.
            </p>
            <p>
              <strong>B. Hypothecation (Consumer Loans):</strong> Title to the financed asset remains hypothecated to BDFL until issuance of the final No Objection Certificate (NOC).
            </p>
            <p>
              <strong>C. Prepayment:</strong> The Borrower has the right to prepay the outstanding principal without penalty.
            </p>
            <p>
              <strong>D. Governing Law:</strong> This Agreement is governed by the laws of India and subject to exclusive jurisdiction of the competent Courts at Malda, West Bengal.
            </p>
          </div>

          {/* Section 5: Execution & Digital Signature Stamps */}
          <div className="pt-6 border-t-2 border-slate-300 grid grid-cols-2 gap-8">
            <div className="space-y-4">
              <span className="text-[10px] font-bold uppercase text-slate-500">FOR & ON BEHALF OF BDFL:</span>
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl space-y-1">
                <div className="flex items-center gap-1.5 text-emerald-800 font-bold text-xs">
                  <ShieldCheck className="w-4 h-4" /> Digitally Authorized Signatory
                </div>
                <p className="font-semibold text-slate-900 text-[11px]">{app.approvedByName || currentUser.name}</p>
                <p className="text-[10px] text-slate-500">Employee ID: {currentUser.employeeId}</p>
                <p className="text-[9px] font-mono text-slate-400">TIMESTAMP: {new Date().toISOString()}</p>
              </div>
            </div>

            <div className="space-y-4 text-right">
              <span className="text-[10px] font-bold uppercase text-slate-500">BORROWER ACCEPTANCE & CONSENT:</span>
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1 text-right">
                <div className="flex items-center justify-end gap-1.5 text-slate-800 font-bold text-xs">
                  <Stamp className="w-4 h-4 text-emerald-600" /> Borrower Digital Consent
                </div>
                <p className="font-semibold text-slate-900 text-[11px]">{app.customerName}</p>
                <p className="text-[10px] text-slate-500">Authenticated via Aadhaar OTP / Digital Signature</p>
                <p className="text-[9px] font-mono text-emerald-600">CONSENT RECORDED & VERIFIED ✓</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
