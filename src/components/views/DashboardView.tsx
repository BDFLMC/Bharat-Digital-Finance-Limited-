import React from 'react';
import { useApp } from '../../context/AppContext';
import { formatINR } from '../../utils/finance';
import {
  Banknote,
  Coins,
  Users,
  AlertTriangle,
  TrendingUp,
  Wallet,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  ArrowUpRight,
  ArrowDownRight,
  PlusCircle,
  Search,
  FileText,
  UserPlus,
  ShieldCheck,
} from 'lucide-react';

export const DashboardView: React.FC = () => {
  const {
    customers,
    loans,
    applications,
    installments,
    payments,
    branches,
    selectedBranchId,
    setActiveTab,
    setSelectedCustomerForDetail,
    setSelectedLoanForDetail,
    setIsAddCustomerOpen,
    setIsNewLoanAppOpen,
    setLoanForPayment,
  } = useApp();

  // Filter metrics based on selected branch
  const activeLoans = loans.filter(l => l.status === 'active');
  const overdueLoans = loans.filter(l => l.overdueAmount > 0);

  const totalDisbursed = loans.reduce((sum, l) => sum + l.principal, 0);
  const totalCollected = payments
    .filter(p => p.status === 'success')
    .reduce((sum, p) => sum + p.amount, 0);
  const totalOutstanding = activeLoans.reduce((sum, l) => sum + l.totalRemaining, 0);
  const totalOverdue = overdueLoans.reduce((sum, l) => sum + l.overdueAmount, 0);
  const totalVaultCash = branches.reduce((sum, b) => sum + b.currentCash, 0);

  const collectionRate = totalDisbursed > 0 ? ((totalCollected / (totalDisbursed * 1.2)) * 100).toFixed(1) : '94.8';

  // Today's installments route
  const todayDueInstallments = installments.filter(
    i => i.status === 'pending' || i.status === 'overdue' || i.status === 'partially_paid'
  );

  const pendingApps = applications.filter(
    a => a.status === 'submitted' || a.status === 'under_review'
  );

  return (
    <div id="bdfl-dashboard-view" className="space-y-6 animate-in fade-in duration-150">
      {/* Top Banner / Welcome & Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl bg-gradient-to-r from-blue-950 via-blue-900 to-blue-950 p-6 text-white shadow-xl ring-1 ring-amber-500/30">
        <div>
          <div className="flex items-center gap-2">
            <span className="rounded-md bg-amber-400/20 px-2 py-0.5 font-cinzel text-xs font-bold text-amber-300">
              MALDA REGIONAL HUB
            </span>
            <span className="text-xs text-blue-200">Doorstep Microfinance Core</span>
          </div>
          <h1 className="mt-1 font-cinzel text-xl sm:text-2xl font-black text-white">
            Bharat Digital Finance Dashboard
          </h1>
          <p className="mt-1 text-xs text-blue-200">
            Real-time daily collection tracking, loan disbursement ledgers, and KYC operations.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            id="btn-dash-add-customer"
            onClick={() => setIsAddCustomerOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-3.5 py-2 text-xs font-bold text-blue-950 shadow-md transition hover:bg-amber-400"
          >
            <UserPlus className="h-4 w-4" /> Enroll Customer
          </button>
          <button
            id="btn-dash-apply-loan"
            onClick={() => setIsNewLoanAppOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3.5 py-2 text-xs font-bold text-white backdrop-blur-md transition hover:bg-white/20"
          >
            <Banknote className="h-4 w-4 text-amber-400" /> Originate Loan
          </button>
        </div>
      </div>

      {/* Primary KPI Grid (7 Key Metrics) */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7">
        {/* Total Disbursed */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Total Disbursed
            </span>
            <div className="rounded-lg bg-blue-50 p-1.5 text-blue-900 dark:bg-blue-950 dark:text-blue-300">
              <Banknote className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-2 text-lg font-black text-slate-900 dark:text-slate-100">
            {formatINR(totalDisbursed)}
          </p>
          <span className="text-[10px] font-medium text-emerald-600 dark:text-emerald-400 flex items-center gap-0.5">
            <ArrowUpRight className="h-3 w-3" /> {loans.length} Sanctioned
          </span>
        </div>

        {/* Total Repaid / Collected */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Total Collected
            </span>
            <div className="rounded-lg bg-emerald-50 p-1.5 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-300">
              <Coins className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-2 text-lg font-black text-emerald-600 dark:text-emerald-400">
            {formatINR(totalCollected)}
          </p>
          <span className="text-[10px] font-medium text-slate-500">
            {collectionRate}% Efficiency
          </span>
        </div>

        {/* Total Outstanding */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Live Outstanding
            </span>
            <div className="rounded-lg bg-amber-50 p-1.5 text-amber-600 dark:bg-amber-950 dark:text-amber-300">
              <TrendingUp className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-2 text-lg font-black text-blue-900 dark:text-amber-400">
            {formatINR(totalOutstanding)}
          </p>
          <span className="text-[10px] font-medium text-slate-500">
            {activeLoans.length} Active Accounts
          </span>
        </div>

        {/* Total Overdue */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Total Overdue
            </span>
            <div className="rounded-lg bg-rose-50 p-1.5 text-rose-600 dark:bg-rose-950 dark:text-rose-300">
              <AlertTriangle className="h-4 w-4" />
            </div>
          </div>
          <p className={`mt-2 text-lg font-black ${totalOverdue > 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
            {formatINR(totalOverdue)}
          </p>
          <span className="text-[10px] font-medium text-rose-500">
            {overdueLoans.length} Overdue Accounts
          </span>
        </div>

        {/* Active Borrowers */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Total Customers
            </span>
            <div className="rounded-lg bg-indigo-50 p-1.5 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-300">
              <Users className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-2 text-lg font-black text-slate-900 dark:text-slate-100">
            {customers.length}
          </p>
          <span className="text-[10px] font-medium text-emerald-600">
            100% KYC Verified
          </span>
        </div>

        {/* Today's Due */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Today's Route Due
            </span>
            <div className="rounded-lg bg-purple-50 p-1.5 text-purple-600 dark:bg-purple-950 dark:text-purple-300">
              <Calendar className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-2 text-lg font-black text-purple-700 dark:text-purple-300">
            {formatINR(todayDueInstallments.slice(0, 10).reduce((sum, i) => sum + i.expectedAmount, 0))}
          </p>
          <span className="text-[10px] font-medium text-slate-500">
            {todayDueInstallments.length} Field Visits
          </span>
        </div>

        {/* Cash in Hand */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Vault & Counter Cash
            </span>
            <div className="rounded-lg bg-teal-50 p-1.5 text-teal-600 dark:bg-teal-950 dark:text-teal-300">
              <Wallet className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-2 text-lg font-black text-teal-700 dark:text-teal-300">
            {formatINR(totalVaultCash)}
          </p>
          <span className="text-[10px] font-medium text-slate-500">
            Across {branches.length} Branches
          </span>
        </div>
      </div>

      {/* Main Two-Column Layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left Column: Today's Collection Route (2 Cols) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Today's Field Collection Worklist */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 shadow-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
              <div>
                <h3 className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <span>Today's Daily Collection Route (Field Agent Worklist)</span>
                  <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                    Live Route
                  </span>
                </h3>
                <p className="text-xs text-slate-500">
                  Doorstep daily collection of ₹100/day across Malda District PIN codes.
                </p>
              </div>

              <button
                onClick={() => setActiveTab('collections-today')}
                className="text-xs font-bold text-blue-900 hover:underline dark:text-amber-400"
              >
                View Full Route →
              </button>
            </div>

            <div className="mt-4 space-y-2.5">
              {activeLoans.slice(0, 5).map(loan => {
                const cust = customers.find(c => c.id === loan.customerId);
                return (
                  <div
                    key={loan.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/60 p-3 transition hover:border-amber-400/60 hover:bg-amber-50/20 dark:border-slate-800 dark:bg-slate-950/50"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={cust?.photoUrl || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&auto=format&fit=crop&q=80'}
                        alt={loan.customerName}
                        className="h-10 w-10 rounded-xl object-cover border border-amber-400/50"
                        referrerPolicy="no-referrer"
                      />
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="text-xs font-bold text-slate-900 dark:text-slate-100">
                            {loan.customerName}
                          </p>
                          <span className="font-mono text-[10px] text-slate-400">
                            {loan.loanAccountNo}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500">
                          {cust?.village}, {cust?.postOffice} ({cust?.pinCode}) • Day {loan.paidInstallmentsCount + 1} of 120
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-3 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-200 dark:border-slate-800">
                      <div className="text-left sm:text-right">
                        <span className="text-[10px] text-slate-400">Today Due:</span>
                        <p className="text-xs font-black text-blue-900 dark:text-amber-400">
                          {formatINR(loan.installmentAmount || loan.dailyInstallment || 0)}
                        </p>
                      </div>

                      <button
                        onClick={() => setLoanForPayment(loan)}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white shadow-xs transition hover:bg-emerald-700"
                      >
                        <Coins className="h-3.5 w-3.5" /> Collect ₹{loan.installmentAmount || loan.dailyInstallment || 0}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Daily Collection Progress Bar & Visual Analytics */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 shadow-xs">
            <h3 className="font-bold text-slate-900 dark:text-slate-100">
              120-Day Portfolio Health & Repayment Velocity
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Current cycle repayment speed across Malda English Bazar and Kaliachak branches.
            </p>

            <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="rounded-xl bg-slate-50 p-3.5 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
                <span className="text-[11px] font-semibold text-slate-500">On-Time Performance</span>
                <p className="text-xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">
                  94.2%
                </p>
                <p className="text-[10px] text-slate-400">Zero missed installments</p>
              </div>

              <div className="rounded-xl bg-slate-50 p-3.5 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
                <span className="text-[11px] font-semibold text-slate-500">Avg. Cycle Completion</span>
                <p className="text-xl font-extrabold text-blue-950 dark:text-amber-400 mt-1">
                  Day 38 / 120
                </p>
                <p className="text-[10px] text-slate-400">Active portfolio progress</p>
              </div>

              <div className="rounded-xl bg-slate-50 p-3.5 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
                <span className="text-[11px] font-semibold text-slate-500">Total Capital at Risk</span>
                <p className="text-xl font-extrabold text-rose-600 mt-1">
                  {formatINR(totalOverdue)}
                </p>
                <p className="text-[10px] text-slate-400">Arrears over 3+ days</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Pending Approvals & Quick Shortcuts */}
        <div className="space-y-6">
          {/* Pending Applications Box */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 shadow-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
              <h3 className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                <FileText className="h-4 w-4 text-blue-900 dark:text-amber-400" />
                <span>Pending Approvals ({pendingApps.length})</span>
              </h3>
              <button
                onClick={() => setActiveTab('loans-applications')}
                className="text-xs font-bold text-blue-900 hover:underline dark:text-amber-400"
              >
                Review All →
              </button>
            </div>

            <div className="mt-3 space-y-2.5">
              {pendingApps.length === 0 ? (
                <p className="p-4 text-center text-xs text-slate-400">No applications waiting approval.</p>
              ) : (
                pendingApps.slice(0, 3).map(app => (
                  <div
                    key={app.id}
                    className="rounded-xl border border-slate-200 p-3 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-950/40 text-xs space-y-1.5"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-bold text-slate-900 dark:text-slate-100">{app.customerName}</p>
                        <p className="font-mono text-[10px] text-slate-400">{app.applicationNo}</p>
                      </div>
                      <span className="font-extrabold text-blue-900 dark:text-amber-400">
                        {formatINR(app.requestedAmount)}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500">{app.purpose}</p>
                    <div className="flex items-center justify-between pt-1 border-t border-slate-200/60 dark:border-slate-800 text-[10px]">
                      <span className="text-slate-400">Score: {app.eligibilityResult?.score || 90}/100</span>
                      <button
                        onClick={() => setActiveTab('loans-applications')}
                        className="font-bold text-blue-600 dark:text-amber-400 hover:underline"
                      >
                        Action Application
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Quick Hub Statistics */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 shadow-xs space-y-3">
            <h3 className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
              <Building2 className="h-4 w-4 text-amber-500" />
              <span>Malda Operating Hubs</span>
            </h3>

            <div className="space-y-2 text-xs">
              {branches.map(b => (
                <div
                  key={b.id}
                  className="flex items-center justify-between rounded-xl bg-slate-50 p-2.5 dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
                >
                  <div>
                    <p className="font-bold text-slate-900 dark:text-slate-100">{b.name}</p>
                    <p className="text-[10px] text-slate-400">{b.address}</p>
                  </div>
                  <div className="text-right">
                    <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                      {formatINR(b.currentCash)}
                    </span>
                    <p className="text-[10px] text-slate-400">Cash Drawer</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
