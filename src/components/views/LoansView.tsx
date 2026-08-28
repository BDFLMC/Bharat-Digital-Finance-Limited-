import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Loan, LoanApplication, LoanCategory } from '../../types';
import {
  formatINR,
  calculateDailyMicroLoan,
  calculateConsumerLoan,
  calculateLoanDeductions,
  evaluateAffordability,
} from '../../utils/finance';
import {
  Banknote,
  PlusCircle,
  Search,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  FileText,
  Coins,
  Clock,
  ChevronRight,
  ShieldCheck,
  Building,
  User,
  Calculator,
  ShoppingBag,
  Stamp,
  FileCheck,
  FolderArchive,
  ArrowRight,
  Printer,
  CreditCard,
} from 'lucide-react';

export const LoansView: React.FC = () => {
  const {
    loans,
    applications,
    loanProducts,
    customers,
    settings,
    activeTab,
    setActiveTab,
    setIsNewLoanAppOpen,
    setSelectedLoanForDetail,
    setSelectedAppForDisburse,
    setLoanForPayment,
    setSelectedLoanForStatement,
    setSelectedSanctionApp,
    setSelectedAgreementApp,
    setSelectedDocPackageLoan,
    approveApplication,
    rejectApplication,
    currentUser,
  } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSubTab, setSelectedSubTab] = useState<string>('applications');
  const [rejectModalApp, setRejectModalApp] = useState<LoanApplication | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  // Sandbox State
  const [sandboxCategory, setSandboxCategory] = useState<LoanCategory>('daily_micro');
  const [sandboxIncome, setSandboxIncome] = useState(25000);
  const [sandboxExistingEmi, setSandboxExistingEmi] = useState(0);
  const [sandboxPrincipal, setSandboxPrincipal] = useState(20000);
  const [sandboxTenureMonths, setSandboxTenureMonths] = useState(12);
  const [sandboxDownPaymentPercent, setSandboxDownPaymentPercent] = useState(20);

  const handleApprove = (app: LoanApplication) => {
    approveApplication(app.id);
  };

  const handleRejectSubmit = () => {
    if (!rejectModalApp) return;
    rejectApplication(rejectModalApp.id, rejectReason || 'Did not meet compliance criteria');
    setRejectModalApp(null);
    setRejectReason('');
  };

  // Filtered lists
  const pendingApps = applications.filter(a => a.status === 'submitted' || a.status === 'under_review');
  const sanctionedApps = applications.filter(
    a => a.status === 'approved' || a.status === 'agreement_pending' || a.status === 'agreement_signed'
  );
  const dailyMicroLoans = loans.filter(l => l.loanCategory === 'daily_micro' && l.status === 'active');
  const consumerLoans = loans.filter(l => l.loanCategory === 'consumer_loan' && l.status === 'active');
  const activeLoans = loans.filter(l => l.status === 'active');
  const overdueLoans = loans.filter(l => l.status === 'active' && l.overdueAmount > 0);
  const closedLoans = loans.filter(l => l.status === 'completed' || l.status === 'closed');

  // Sandbox calculations
  const sandboxAffordability = evaluateAffordability(
    sandboxIncome,
    sandboxCategory === 'daily_micro' ? (sandboxPrincipal * 1.2) / 4 : (sandboxPrincipal * 1.14) / sandboxTenureMonths,
    sandboxExistingEmi,
    settings.maxEmiAffordabilityPercent || 20
  );

  const sandboxDeductions = calculateLoanDeductions(
    sandboxPrincipal,
    settings.defaultProcessingFeePercent || 5,
    settings.defaultCollectionFeePercent || 1,
    settings.defaultGstPercent || 18
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <Banknote className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
            <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
              Loan Origination & Portfolio Management
            </h1>
          </div>
          <p className="text-sm text-slate-500 mt-1">
            BDFL 120-Day Daily Micro Loans, Consumer Asset Loans, Sanction Letters & Legal Agreements
          </p>
        </div>

        <button
          onClick={() => setIsNewLoanAppOpen(true)}
          className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-sm transition flex items-center gap-2"
        >
          <PlusCircle className="w-4 h-4" /> Originate New Loan
        </button>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 rounded-2xl text-xs font-bold text-slate-600 dark:text-slate-300 overflow-x-auto shadow-sm">
        {[
          { id: 'applications', label: `Pending Applications (${pendingApps.length})`, icon: Clock },
          { id: 'sanctioned', label: `Sanctioned & Agreements (${sanctionedApps.length})`, icon: Stamp },
          { id: 'daily_micro', label: `Daily Micro Loans (${dailyMicroLoans.length})`, icon: Banknote },
          { id: 'consumer_loans', label: `Consumer Asset Loans (${consumerLoans.length})`, icon: ShoppingBag },
          { id: 'active', label: `All Active Portfolio (${activeLoans.length})`, icon: Coins },
          { id: 'overdue', label: `Overdue & Delinquent (${overdueLoans.length})`, icon: AlertTriangle },
          { id: 'closed', label: `Closed Accounts (${closedLoans.length})`, icon: CheckCircle2 },
          { id: 'sandbox', label: 'Credit Sandbox & Policy Calculator', icon: Calculator },
        ].map(tab => {
          const Icon = tab.icon;
          const isActive = selectedSubTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setSelectedSubTab(tab.id)}
              className={`py-4 px-3 whitespace-nowrap border-b-2 font-bold transition flex items-center gap-2 ${
                isActive
                  ? 'border-emerald-600 text-emerald-600 dark:text-emerald-400'
                  : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <Icon className="w-4 h-4" /> {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: PENDING APPLICATIONS */}
      {selectedSubTab === 'applications' && (
        <div className="space-y-4">
          {pendingApps.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-12 text-center border border-slate-200 dark:border-slate-800 space-y-3">
              <Clock className="w-10 h-10 text-slate-400 mx-auto" />
              <h3 className="font-bold text-slate-900 dark:text-slate-100">No Pending Applications</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                All submitted applications have been processed or sanctioned. Click "Originate New Loan" to create one.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {pendingApps.map(app => (
                <div
                  key={app.id}
                  className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-mono text-xs font-bold text-slate-500">{app.applicationNo}</span>
                      <h3 className="font-bold text-base text-slate-900 dark:text-slate-100">{app.customerName}</h3>
                      <p className="text-xs text-slate-500">{app.productName}</p>
                    </div>
                    <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                      {app.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs bg-slate-50 dark:bg-slate-800/50 p-3 rounded-xl">
                    <div>
                      <span className="text-slate-400">Sanction:</span>
                      <p className="font-bold text-slate-800 dark:text-slate-200">{formatINR(app.sanctionedAmount || app.requestedAmount)}</p>
                    </div>
                    <div>
                      <span className="text-slate-400">Installment:</span>
                      <p className="font-bold text-emerald-600">
                        {formatINR(app.proposedInstallment)} {app.loanCategory === 'daily_micro' ? '/day' : '/mo'}
                      </p>
                    </div>
                    <div>
                      <span className="text-slate-400">Net Payout:</span>
                      <p className="font-bold text-blue-600">{formatINR(app.feeBreakdown?.netDisbursement || ((app.sanctionedAmount || app.requestedAmount) * 0.9292))}</p>
                    </div>
                    <div>
                      <span className="text-slate-400">Tenure:</span>
                      <p className="font-bold text-slate-800 dark:text-slate-200">
                        {app.loanCategory === 'daily_micro' ? `${app.tenureDays || 120} Days` : `${app.tenureMonths || 12} Mos`}
                      </p>
                    </div>
                  </div>

                  {/* 5 Pillar Decision */}
                  {app.eligibilityResult && (
                    <div className="flex items-center justify-between p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900 text-xs">
                      <span className="font-semibold text-emerald-900 dark:text-emerald-300">5-Pillar Scorecard:</span>
                      <span className="font-bold uppercase text-emerald-700 dark:text-emerald-400">
                        {app.eligibilityResult.decision}
                      </span>
                    </div>
                  )}

                  <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <button
                      onClick={() => setRejectModalApp(app)}
                      className="px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-lg"
                    >
                      Reject
                    </button>
                    <button
                      onClick={() => handleApprove(app)}
                      className="px-4 py-1.5 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg shadow"
                    >
                      Sanction Loan
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: SANCTIONED & AGREEMENTS */}
      {selectedSubTab === 'sanctioned' && (
        <div className="space-y-4">
          {sanctionedApps.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-12 text-center border border-slate-200 dark:border-slate-800 space-y-3">
              <Stamp className="w-10 h-10 text-slate-400 mx-auto" />
              <h3 className="font-bold text-slate-900 dark:text-slate-100">No Sanctioned Loans Awaiting Execution</h3>
              <p className="text-xs text-slate-500">Approve pending applications to generate Sanction Letters and Digital Master Agreements.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {sanctionedApps.map(app => (
                <div
                  key={app.id}
                  className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-mono text-xs font-bold text-emerald-600">
                        {app.sanctionLetterNo || 'Sanction Ready'}
                      </span>
                      <h3 className="font-bold text-base text-slate-900 dark:text-slate-100">{app.customerName}</h3>
                      <p className="text-xs text-slate-500">{app.productName} • Net: {formatINR(app.feeBreakdown?.netDisbursement || ((app.sanctionedAmount || app.requestedAmount) * 0.9292))}</p>
                    </div>
                    <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                      Sanctioned
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2 text-xs">
                    <button
                      onClick={() => setSelectedSanctionApp(app)}
                      className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-lg font-semibold flex items-center gap-1.5"
                    >
                      <FileText className="w-3.5 h-3.5 text-emerald-600" /> Sanction Letter
                    </button>
                    <button
                      onClick={() => setSelectedAgreementApp(app)}
                      className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-lg font-semibold flex items-center gap-1.5"
                    >
                      <FileCheck className="w-3.5 h-3.5 text-blue-600" /> Master Agreement
                    </button>
                  </div>

                  <div className="flex justify-end pt-3 border-t border-slate-100 dark:border-slate-800">
                    <button
                      onClick={() => setSelectedAppForDisburse(app)}
                      className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow flex items-center gap-1.5"
                    >
                      Disburse Payout <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3 & 4 & 5: ACTIVE PORTFOLIO (DAILY MICRO, CONSUMER, ALL) */}
      {(selectedSubTab === 'daily_micro' || selectedSubTab === 'consumer_loans' || selectedSubTab === 'active' || selectedSubTab === 'overdue' || selectedSubTab === 'closed') && (
        <div className="space-y-4">
          {(() => {
            let displayList = activeLoans;
            if (selectedSubTab === 'daily_micro') displayList = dailyMicroLoans;
            if (selectedSubTab === 'consumer_loans') displayList = consumerLoans;
            if (selectedSubTab === 'overdue') displayList = overdueLoans;
            if (selectedSubTab === 'closed') displayList = closedLoans;

            if (displayList.length === 0) {
              return (
                <div className="bg-white dark:bg-slate-900 rounded-2xl p-12 text-center border border-slate-200 dark:border-slate-800 space-y-3">
                  <Coins className="w-10 h-10 text-slate-400 mx-auto" />
                  <h3 className="font-bold text-slate-900 dark:text-slate-100">No Loan Accounts Found in this View</h3>
                  <p className="text-xs text-slate-500">Originate and disburse loans to populate active accounts.</p>
                </div>
              );
            }

            return (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {displayList.map(loan => (
                  <div
                    key={loan.id}
                    className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="font-mono text-xs font-bold text-slate-500">{loan.loanAccountNo}</span>
                        <h3 className="font-bold text-base text-slate-900 dark:text-slate-100">{loan.customerName}</h3>
                        <p className="text-xs text-slate-500">{loan.productName}</p>
                      </div>
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase ${
                          loan.status === 'active'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                            : 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300'
                        }`}
                      >
                        {loan.status}
                      </span>
                    </div>

                    {/* Progress Bar */}
                    <div className="space-y-1 text-xs">
                      <div className="flex justify-between">
                        <span className="text-slate-500">Repaid: {formatINR(loan.totalPaid)}</span>
                        <span className="font-bold text-slate-800 dark:text-slate-200">
                          Remaining: {formatINR(loan.totalRemaining)}
                        </span>
                      </div>
                      <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2">
                        <div
                          className="bg-emerald-600 h-2 rounded-full"
                          style={{
                            width: `${Math.min(100, (loan.totalPaid / (loan.totalPayable || 1)) * 100)}%`,
                          }}
                        ></div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs bg-slate-50 dark:bg-slate-800/50 p-3 rounded-xl">
                      <div>
                        <span className="text-slate-400">Installment:</span>
                        <p className="font-bold text-emerald-600">
                          {formatINR(loan.installmentAmount || loan.dailyInstallment || 0)} {loan.loanCategory === 'daily_micro' ? '/day' : '/mo'}
                        </p>
                      </div>
                      <div>
                        <span className="text-slate-400">Maturity:</span>
                        <p className="font-mono font-medium text-slate-700 dark:text-slate-300">{loan.maturityDate}</p>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
                      <button
                        onClick={() => setLoanForPayment(loan)}
                        className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold shadow"
                      >
                        Collect Payment
                      </button>
                      <button
                        onClick={() => setSelectedDocPackageLoan(loan)}
                        className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-lg font-semibold flex items-center gap-1"
                      >
                        <FolderArchive className="w-3.5 h-3.5 text-emerald-600" /> Dossier
                      </button>
                      <button
                        onClick={() => setSelectedLoanForStatement(loan)}
                        className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-lg font-semibold"
                      >
                        Statement
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            );
          })()}
        </div>
      )}

      {/* TAB 6: CREDIT SANDBOX & POLICY CALCULATOR */}
      {selectedSubTab === 'sandbox' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="lg:col-span-6 space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <Calculator className="w-5 h-5 text-emerald-600" /> Policy Simulation Sandbox
            </h3>
            <p className="text-xs text-slate-500">
              Simulate loan installments, statutory fee deductions, and test the mandatory 20% EMI affordability rule.
            </p>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">Loan Category</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setSandboxCategory('daily_micro')}
                    className={`p-2 rounded-xl border font-bold ${
                      sandboxCategory === 'daily_micro' ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    120-Day Daily Micro
                  </button>
                  <button
                    type="button"
                    onClick={() => setSandboxCategory('consumer_loan')}
                    className={`p-2 rounded-xl border font-bold ${
                      sandboxCategory === 'consumer_loan' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    Consumer Asset Loan
                  </button>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Customer Monthly Income: {formatINR(sandboxIncome)}
                </label>
                <input
                  type="range"
                  min={8000}
                  max={100000}
                  step={1000}
                  value={sandboxIncome}
                  onChange={e => setSandboxIncome(Number(e.target.value))}
                  className="w-full accent-emerald-600"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Requested Principal / Asset Financed: {formatINR(sandboxPrincipal)}
                </label>
                <input
                  type="range"
                  min={5000}
                  max={80000}
                  step={1000}
                  value={sandboxPrincipal}
                  onChange={e => setSandboxPrincipal(Number(e.target.value))}
                  className="w-full accent-emerald-600"
                />
              </div>

              {sandboxCategory === 'consumer_loan' && (
                <div>
                  <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Tenure: {sandboxTenureMonths} Months
                  </label>
                  <select
                    value={sandboxTenureMonths}
                    onChange={e => setSandboxTenureMonths(Number(e.target.value))}
                    className="w-full p-2 bg-slate-50 dark:bg-slate-800 border rounded-xl"
                  >
                    {[3, 6, 9, 12, 15].map(t => (
                      <option key={t} value={t}>
                        {t} Months
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-6 bg-slate-50 dark:bg-slate-800/60 p-5 rounded-xl border border-slate-200 dark:border-slate-700 space-y-4">
            <h4 className="text-xs font-bold uppercase text-slate-500 tracking-wider">
              Simulated Financial Outcome
            </h4>

            <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Max 20% Income EMI Limit:</span>
                <span className="font-bold text-slate-800 dark:text-slate-200">
                  {formatINR((sandboxIncome * 20) / 100)} / month
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Proposed Installment:</span>
                <span className="font-extrabold text-emerald-600 text-sm">
                  {sandboxCategory === 'daily_micro'
                    ? `${formatINR((sandboxPrincipal * 1.2) / 120)} / day (${formatINR((sandboxPrincipal * 1.2) / 4)}/mo)`
                    : `${formatINR((sandboxPrincipal * 1.14) / sandboxTenureMonths)} / mo`}
                </span>
              </div>
              <div className="flex justify-between items-center pt-2 border-t">
                <span className="font-semibold text-slate-700 dark:text-slate-300">Affordability Status:</span>
                <span
                  className={`px-2.5 py-0.5 rounded-full font-bold uppercase text-xs ${
                    sandboxAffordability.isAffordable ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                  }`}
                >
                  {sandboxAffordability.isAffordable ? 'PASS (Compliant)' : 'FAIL (Over 20% Income)'}
                </span>
              </div>
            </div>

            {/* Deductions Breakdown */}
            <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1.5 text-xs">
              <span className="font-bold text-slate-800 dark:text-slate-200">Deductions Breakdown</span>
              <div className="flex justify-between text-slate-600 dark:text-slate-400">
                <span>Processing Fee (5%):</span>
                <span>₹{sandboxDeductions.processingFee}</span>
              </div>
              <div className="flex justify-between text-slate-600 dark:text-slate-400">
                <span>Collection Fee (1%):</span>
                <span>₹{sandboxDeductions.collectionFee}</span>
              </div>
              <div className="flex justify-between text-slate-600 dark:text-slate-400">
                <span>GST @ 18% on Fees:</span>
                <span>₹{sandboxDeductions.gstAmount}</span>
              </div>
              <div className="flex justify-between font-bold text-emerald-600 pt-2 border-t text-sm">
                <span>Net Disbursement Payout:</span>
                <span>{formatINR(sandboxDeductions.netDisbursement)}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Rejection Modal */}
      {rejectModalApp && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 max-w-md w-full p-6 rounded-2xl border space-y-4">
            <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base">Reject Application</h3>
            <p className="text-xs text-slate-500">Provide official reason for rejection audit records.</p>
            <textarea
              value={rejectReason}
              onChange={e => setRejectReason(e.target.value)}
              placeholder="e.g. Insufficient verified cashflow, failed KYC address check..."
              className="w-full p-3 text-xs bg-slate-50 dark:bg-slate-800 border rounded-xl h-24"
            />
            <div className="flex justify-end gap-3">
              <button onClick={() => setRejectModalApp(null)} className="px-4 py-2 text-xs rounded-lg">
                Cancel
              </button>
              <button
                onClick={handleRejectSubmit}
                className="px-5 py-2 text-xs font-bold bg-rose-600 text-white rounded-lg"
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
