import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Expense, CashTransaction } from '../../types';
import { formatINR } from '../../utils/finance';
import {
  Wallet,
  Coins,
  Banknote,
  TrendingDown,
  TrendingUp,
  PlusCircle,
  CheckCircle2,
  Calendar,
  Building2,
  FileSpreadsheet,
  ArrowUpRight,
  ArrowDownRight,
  Receipt,
  Search,
} from 'lucide-react';

export const FinanceView: React.FC = () => {
  const {
    cashTransactions,
    expenses,
    branches,
    recordExpense,
    activeTab,
    setActiveTab,
    currentUser,
  } = useApp();

  const [isAddExpenseOpen, setIsAddExpenseOpen] = useState(false);
  const [expenseCategory, setExpenseCategory] = useState<Expense['category']>('Fuel & Travel');
  const [expenseAmount, setExpenseAmount] = useState(350);
  const [expenseDescription, setExpenseDescription] = useState('Daily field route motorcycle fuel allowance');
  const [expenseBranchId, setExpenseBranchId] = useState(branches[0]?.id || 'BR-01');
  const [receiptRef, setReceiptRef] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  const currentSubTab = activeTab.includes('-')
    ? activeTab.split('-')[1]
    : 'drawer';

  const handleAddExpense = (e: React.FormEvent) => {
    e.preventDefault();
    if (expenseAmount <= 0) return;

    const b = branches.find(br => br.id === expenseBranchId) || branches[0];

    recordExpense({
      branchId: b.id,
      branchName: b.name,
      category: expenseCategory,
      amount: Number(expenseAmount),
      description: expenseDescription,
      date: new Date().toISOString().split('T')[0],
      receiptRef: receiptRef.trim() || undefined,
    });

    setIsAddExpenseOpen(false);
    setExpenseDescription('');
    setReceiptRef('');
  };

  const totalVaultCash = branches.reduce((sum, b) => sum + b.currentCash, 0);

  const totalInflow = cashTransactions
    .filter(c => c.type === 'collection_inflow' || c.type === 'transfer_in' || c.type === 'opening')
    .reduce((sum, c) => sum + c.amount, 0);

  const totalOutflow = cashTransactions
    .filter(c => c.type === 'disbursement_outflow' || c.type === 'expense_outflow' || c.type === 'transfer_out')
    .reduce((sum, c) => sum + c.amount, 0);

  const totalExpenseAmount = expenses
    .filter(e => e.status === 'approved')
    .reduce((sum, e) => sum + e.amount, 0);

  return (
    <div id="bdfl-finance-view" className="space-y-6 animate-in fade-in duration-150">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-cinzel text-xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <Wallet className="h-6 w-6 text-teal-600 dark:text-teal-400" />
            <span>Treasury & Branch Cash Drawer</span>
          </h1>
          <p className="text-xs text-slate-500">
            Real-time cash-in-hand reconciliation, field collection inflow, disbursement payouts, and branch operating expenses.
          </p>
        </div>

        <button
          onClick={() => setIsAddExpenseOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white shadow-md hover:bg-slate-800 dark:bg-slate-800"
        >
          <PlusCircle className="h-4 w-4 text-amber-400" /> Record Branch Expense
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 bg-white px-2 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
        <button
          onClick={() => setActiveTab('finance-drawer')}
          className={`flex items-center gap-2 border-b-2 py-3 px-4 transition-all ${
            currentSubTab === 'drawer'
              ? 'border-amber-500 font-bold text-blue-900 dark:text-amber-400'
              : 'border-transparent hover:text-slate-900 dark:hover:text-slate-100'
          }`}
        >
          <Wallet className="h-4 w-4" /> Vault & Branch Drawers
        </button>
        <button
          onClick={() => setActiveTab('finance-ledger')}
          className={`flex items-center gap-2 border-b-2 py-3 px-4 transition-all ${
            currentSubTab === 'ledger'
              ? 'border-amber-500 font-bold text-blue-900 dark:text-amber-400'
              : 'border-transparent hover:text-slate-900 dark:hover:text-slate-100'
          }`}
        >
          <Coins className="h-4 w-4" /> Cash Transaction Ledger
        </button>
        <button
          onClick={() => setActiveTab('finance-expenses')}
          className={`flex items-center gap-2 border-b-2 py-3 px-4 transition-all ${
            currentSubTab === 'expenses'
              ? 'border-amber-500 font-bold text-blue-900 dark:text-amber-400'
              : 'border-transparent hover:text-slate-900 dark:hover:text-slate-100'
          }`}
        >
          <Receipt className="h-4 w-4" /> Operating Expenses ({expenses.length})
        </button>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 shadow-xs">
          <span className="text-[10px] font-bold uppercase text-slate-400">Total System Cash</span>
          <p className="mt-1 text-xl font-black font-mono text-teal-700 dark:text-teal-400">
            {formatINR(totalVaultCash)}
          </p>
          <span className="text-[10px] text-slate-500">Across {branches.length} Malda Hubs</span>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 shadow-xs">
          <span className="text-[10px] font-bold uppercase text-slate-400">Cash Inflows</span>
          <p className="mt-1 text-xl font-black font-mono text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
            <ArrowUpRight className="h-4 w-4" /> {formatINR(totalInflow)}
          </p>
          <span className="text-[10px] text-slate-500">Collections & Drawer Open</span>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 shadow-xs">
          <span className="text-[10px] font-bold uppercase text-slate-400">Cash Outflows</span>
          <p className="mt-1 text-xl font-black font-mono text-rose-600 dark:text-rose-400 flex items-center gap-1">
            <ArrowDownRight className="h-4 w-4" /> {formatINR(totalOutflow)}
          </p>
          <span className="text-[10px] text-slate-500">Disbursements & Expenses</span>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 shadow-xs">
          <span className="text-[10px] font-bold uppercase text-slate-400">Approved Expenses</span>
          <p className="mt-1 text-xl font-black font-mono text-amber-600 dark:text-amber-400">
            {formatINR(totalExpenseAmount)}
          </p>
          <span className="text-[10px] text-slate-500">{expenses.length} Vouchers Recorded</span>
        </div>
      </div>

      {/* SUB-VIEW 1: BRANCH CASH DRAWERS */}
      {currentSubTab === 'drawer' && (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {branches.map(b => (
            <div
              key={b.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 space-y-4"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm">{b.name}</h3>
                  <p className="text-xs text-slate-500">{b.address}</p>
                </div>
                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800 uppercase">
                  {b.status}
                </span>
              </div>

              <div className="rounded-xl border border-teal-200 bg-teal-50/60 p-4 dark:border-teal-900/40 dark:bg-teal-950/20 flex items-center justify-between">
                <div>
                  <span className="text-[10px] uppercase font-bold text-teal-800 dark:text-teal-300">
                    Physical Vault Cash Balance
                  </span>
                  <p className="font-mono text-2xl font-black text-teal-950 dark:text-teal-200">
                    {formatINR(b.currentCash)}
                  </p>
                </div>
                <Wallet className="h-8 w-8 text-teal-600/40" />
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl bg-slate-50 p-2.5 dark:bg-slate-950">
                  <span className="text-[10px] text-slate-400 block">Branch Manager</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">{b.managerName}</span>
                </div>
                <div className="rounded-xl bg-slate-50 p-2.5 dark:bg-slate-950">
                  <span className="text-[10px] text-slate-400 block">Phone</span>
                  <span className="font-mono font-medium text-slate-800 dark:text-slate-200">{b.phone}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* SUB-VIEW 2: CASH TRANSACTION LEDGER */}
      {currentSubTab === 'ledger' && (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-950 font-semibold">
              <tr>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Branch</th>
                <th className="py-3 px-4">Type</th>
                <th className="py-3 px-4">Description</th>
                <th className="py-3 px-4">Performed By</th>
                <th className="py-3 px-4 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono">
              {cashTransactions.map((entry: CashTransaction) => {
                const isInflow = entry.type === 'collection_inflow' || entry.type === 'transfer_in' || entry.type === 'opening';
                return (
                  <tr key={entry.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                    <td className="py-3 px-4 text-slate-500 font-sans">{entry.date}</td>
                    <td className="py-3 px-4 font-sans font-medium text-slate-900 dark:text-slate-100">
                      {entry.branchName}
                    </td>
                    <td className="py-3 px-4 font-sans">
                      <span
                        className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase ${
                          isInflow
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                            : 'bg-rose-100 text-rose-800 dark:bg-rose-950/40 dark:text-rose-300'
                        }`}
                      >
                        {entry.type.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-sans text-slate-600 dark:text-slate-400">
                      {entry.description}
                    </td>
                    <td className="py-3 px-4 font-sans text-slate-500 text-[11px]">
                      {entry.performedByName}
                    </td>
                    <td
                      className={`py-3 px-4 text-right font-bold ${
                        isInflow ? 'text-emerald-600' : 'text-rose-600'
                      }`}
                    >
                      {isInflow ? '+' : '-'}{formatINR(entry.amount)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* SUB-VIEW 3: EXPENSES */}
      {currentSubTab === 'expenses' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                placeholder="Search expense vouchers by description, category, or branch..."
                className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-4 text-xs text-slate-900 outline-none focus:border-amber-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-950 font-semibold">
                <tr>
                  <th className="py-3 px-4">Voucher No</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Branch</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Description</th>
                  <th className="py-3 px-4">Paid By</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {expenses
                  .filter(e =>
                    e.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    e.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    e.branchName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    e.expenseNo.toLowerCase().includes(searchTerm.toLowerCase())
                  )
                  .map((exp: Expense) => (
                    <tr key={exp.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                      <td className="py-3 px-4 font-mono font-bold text-blue-900 dark:text-amber-400">
                        {exp.expenseNo}
                      </td>
                      <td className="py-3 px-4 text-slate-500 font-sans">{exp.date}</td>
                      <td className="py-3 px-4 font-medium text-slate-800 dark:text-slate-200">
                        {exp.branchName}
                      </td>
                      <td className="py-3 px-4">
                        <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-semibold dark:bg-slate-800">
                          {exp.category}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-600 dark:text-slate-400">
                        {exp.description}
                      </td>
                      <td className="py-3 px-4 text-slate-500 text-[11px]">
                        {exp.paidByName}
                      </td>
                      <td className="py-3 px-4">
                        <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800 uppercase dark:bg-emerald-950/40 dark:text-emerald-300">
                          {exp.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-bold text-rose-600 dark:text-rose-400">
                        {formatINR(exp.amount)}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* RECORD EXPENSE MODAL */}
      {isAddExpenseOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl dark:bg-slate-900 space-y-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <Receipt className="h-5 w-5 text-amber-500" />
              <span>Record Branch Expense Voucher</span>
            </h2>

            <form onSubmit={handleAddExpense} className="space-y-3.5 text-xs">
              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300">Operating Branch</label>
                <select
                  value={expenseBranchId}
                  onChange={e => setExpenseBranchId(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white p-2.5 text-xs text-slate-900 outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                >
                  {branches.map(b => (
                    <option key={b.id} value={b.id}>
                      {b.name} (Drawer: {formatINR(b.currentCash)})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300">Expense Category</label>
                <select
                  value={expenseCategory}
                  onChange={e => setExpenseCategory(e.target.value as any)}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white p-2.5 text-xs text-slate-900 outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                >
                  <option value="Fuel & Travel">Fuel & Travel (Field Collection)</option>
                  <option value="Tea & Refreshment">Tea & Refreshment</option>
                  <option value="Stationery & Printing">Stationery & Printing</option>
                  <option value="Branch Rent">Branch Rent</option>
                  <option value="Utilities & Internet">Utilities & Internet</option>
                  <option value="Software & Tech">Software & Tech</option>
                  <option value="Miscellaneous">Miscellaneous</option>
                </select>
              </div>

              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300">Amount (₹)</label>
                <input
                  type="number"
                  min="10"
                  step="10"
                  value={expenseAmount}
                  onChange={e => setExpenseAmount(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white p-2.5 font-mono font-bold text-xs text-slate-900 outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300">Purpose / Description</label>
                <input
                  type="text"
                  value={expenseDescription}
                  onChange={e => setExpenseDescription(e.target.value)}
                  placeholder="e.g. 5 Liters Petrol for field collections"
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white p-2.5 text-xs text-slate-900 outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  required
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300">Receipt / Bill Ref (Optional)</label>
                <input
                  type="text"
                  value={receiptRef}
                  onChange={e => setReceiptRef(e.target.value)}
                  placeholder="e.g. IndianOil Bill #83921"
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white p-2.5 text-xs text-slate-900 outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setIsAddExpenseOpen(false)}
                  className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white shadow-md hover:bg-slate-800 dark:bg-slate-800"
                >
                  Record & Disburse Voucher
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
