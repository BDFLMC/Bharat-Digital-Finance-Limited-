import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { Search, User, FileText, Receipt, UserCheck, ArrowRight, X, Phone, MapPin } from 'lucide-react';
import { formatINR } from '../../utils/finance';

export const GlobalSearchModal: React.FC = () => {
  const {
    isGlobalSearchOpen,
    setIsGlobalSearchOpen,
    customers,
    loans,
    applications,
    receipts,
    staff,
    setSelectedCustomerForDetail,
    setSelectedLoanForDetail,
    setSelectedReceiptForModal,
    setActiveTab,
  } = useApp();

  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsGlobalSearchOpen(true);
      } else if (e.key === 'Escape' && isGlobalSearchOpen) {
        setIsGlobalSearchOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isGlobalSearchOpen, setIsGlobalSearchOpen]);

  useEffect(() => {
    if (isGlobalSearchOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
    } else {
      setQuery('');
    }
  }, [isGlobalSearchOpen]);

  if (!isGlobalSearchOpen) return null;

  const cleanQuery = query.toLowerCase().trim();

  // Search matches
  const matchedCustomers = cleanQuery
    ? customers.filter(
        c =>
          c.fullName.toLowerCase().includes(cleanQuery) ||
          c.customerId.toLowerCase().includes(cleanQuery) ||
          c.mobile.includes(cleanQuery) ||
          c.village.toLowerCase().includes(cleanQuery)
      )
    : [];

  const matchedLoans = cleanQuery
    ? loans.filter(
        l =>
          l.loanAccountNo.toLowerCase().includes(cleanQuery) ||
          l.customerName.toLowerCase().includes(cleanQuery) ||
          l.customerPhone.includes(cleanQuery)
      )
    : [];

  const matchedApps = cleanQuery
    ? applications.filter(
        a =>
          a.applicationNo.toLowerCase().includes(cleanQuery) ||
          a.customerName.toLowerCase().includes(cleanQuery)
      )
    : [];

  const matchedReceipts = cleanQuery
    ? receipts.filter(
        r =>
          r.receiptNo.toLowerCase().includes(cleanQuery) ||
          r.customerName.toLowerCase().includes(cleanQuery) ||
          r.loanAccountNo.toLowerCase().includes(cleanQuery)
      )
    : [];

  const matchedStaff = cleanQuery
    ? staff.filter(
        s =>
          s.name.toLowerCase().includes(cleanQuery) ||
          s.employeeId.toLowerCase().includes(cleanQuery) ||
          s.phone.includes(cleanQuery)
      )
    : [];

  const hasResults =
    matchedCustomers.length > 0 ||
    matchedLoans.length > 0 ||
    matchedApps.length > 0 ||
    matchedReceipts.length > 0 ||
    matchedStaff.length > 0;

  return (
    <div
      id="global-search-backdrop"
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-900/60 p-4 pt-16 backdrop-blur-sm animate-in fade-in duration-150"
      onClick={() => setIsGlobalSearchOpen(false)}
    >
      <div
        id="global-search-panel"
        className="w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800"
        onClick={e => e.stopPropagation()}
      >
        {/* Search Input Bar */}
        <div className="relative flex items-center border-b border-slate-200 px-4 dark:border-slate-800">
          <Search className="h-5 w-5 text-slate-400" />
          <input
            ref={inputRef}
            type="text"
            id="global-search-input"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search by Customer ID, Name, Mobile, Loan No, Receipt No, Employee..."
            className="w-full border-none bg-transparent py-4 pl-3 pr-10 text-sm text-slate-900 outline-none placeholder:text-slate-400 dark:text-slate-100"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="absolute right-4 rounded-md p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Results Container */}
        <div className="max-h-[60vh] overflow-y-auto p-4 space-y-4">
          {!cleanQuery && (
            <div className="py-8 text-center text-xs text-slate-400">
              <Search className="mx-auto mb-2 h-8 w-8 text-slate-300 dark:text-slate-600" />
              Type customer phone number, BDFL customer ID, Loan Account number, or receipt code...
            </div>
          )}

          {cleanQuery && !hasResults && (
            <div className="py-8 text-center text-xs text-slate-500">
              No financial records found matching <span className="font-semibold text-slate-700 dark:text-slate-300">"{query}"</span>
            </div>
          )}

          {/* Customers Section */}
          {matchedCustomers.length > 0 && (
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Customers ({matchedCustomers.length})
              </span>
              <div className="mt-1.5 space-y-1">
                {matchedCustomers.map(c => (
                  <div
                    key={c.id}
                    onClick={() => {
                      setSelectedCustomerForDetail(c);
                      setIsGlobalSearchOpen(false);
                    }}
                    className="flex cursor-pointer items-center justify-between rounded-xl p-2.5 transition hover:bg-blue-50 dark:hover:bg-slate-800"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={c.photoUrl}
                        alt={c.fullName}
                        className="h-9 w-9 rounded-full object-cover border border-amber-400/50"
                        referrerPolicy="no-referrer"
                      />
                      <div>
                        <p className="text-xs font-bold text-slate-900 dark:text-slate-100">{c.fullName}</p>
                        <p className="text-[11px] text-slate-500 font-mono">
                          {c.customerId} • {c.mobile} • {c.village}, {c.pinCode}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${
                        c.status === 'active' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-700'
                      }`}>
                        {c.status}
                      </span>
                      <ArrowRight className="h-4 w-4 text-slate-400" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Loans Section */}
          {matchedLoans.length > 0 && (
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Loan Accounts ({matchedLoans.length})
              </span>
              <div className="mt-1.5 space-y-1">
                {matchedLoans.map(l => (
                  <div
                    key={l.id}
                    onClick={() => {
                      setSelectedLoanForDetail(l);
                      setIsGlobalSearchOpen(false);
                    }}
                    className="flex cursor-pointer items-center justify-between rounded-xl p-2.5 transition hover:bg-amber-50/60 dark:hover:bg-slate-800"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-950 text-amber-400">
                        <FileText className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="font-mono text-xs font-bold text-blue-900 dark:text-amber-400">
                          {l.loanAccountNo}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {l.customerName} • Sanctioned: {formatINR(l.principal)} • Due: {formatINR(l.installmentAmount || l.dailyInstallment || 0)}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-bold text-amber-600 dark:text-amber-400">
                        {formatINR(l.totalRemaining)}
                      </p>
                      <span className="text-[10px] text-slate-400">Remaining</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Receipts Section */}
          {matchedReceipts.length > 0 && (
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Payment Receipts ({matchedReceipts.length})
              </span>
              <div className="mt-1.5 space-y-1">
                {matchedReceipts.map(r => (
                  <div
                    key={r.id}
                    onClick={() => {
                      setSelectedReceiptForModal(r);
                      setIsGlobalSearchOpen(false);
                    }}
                    className="flex cursor-pointer items-center justify-between rounded-xl p-2.5 transition hover:bg-emerald-50/60 dark:hover:bg-slate-800"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                        <Receipt className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="font-mono text-xs font-bold text-slate-900 dark:text-slate-100">
                          {r.receiptNo}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {r.customerName} • {r.paymentDate} • {r.paymentMethod}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                      +{formatINR(r.paymentReceived)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Staff Section */}
          {matchedStaff.length > 0 && (
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Staff Members ({matchedStaff.length})
              </span>
              <div className="mt-1.5 space-y-1">
                {matchedStaff.map(s => (
                  <div
                    key={s.id}
                    onClick={() => {
                      setActiveTab('branches');
                      setIsGlobalSearchOpen(false);
                    }}
                    className="flex cursor-pointer items-center justify-between rounded-xl p-2.5 transition hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-200 text-slate-800 dark:bg-slate-800 dark:text-slate-200">
                        <UserCheck className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-900 dark:text-slate-100">{s.name}</p>
                        <p className="text-[11px] text-slate-500 font-mono">
                          {s.employeeId} • {s.role.replace('_', ' ').toUpperCase()} • {s.branchName}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs text-slate-400">{s.phone}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-slate-100 bg-slate-50 px-4 py-2 text-[11px] text-slate-400 dark:border-slate-800 dark:bg-slate-950 flex justify-between items-center">
          <span>Press ESC or click outside to dismiss</span>
          <span className="font-mono">BDFL Instant Index</span>
        </div>
      </div>
    </div>
  );
};
