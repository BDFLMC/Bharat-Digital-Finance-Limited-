import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Customer } from '../../types';
import { formatINR } from '../../utils/finance';
import {
  Users,
  Search,
  UserPlus,
  Filter,
  Phone,
  MapPin,
  CheckCircle2,
  AlertCircle,
  FileText,
  Banknote,
  ShieldCheck,
  ChevronRight,
} from 'lucide-react';

export const CustomersView: React.FC = () => {
  const {
    customers,
    setIsAddCustomerOpen,
    setSelectedCustomerForDetail,
    setIsNewLoanAppOpen,
    setSelectedCustomerForLoan,
    pinCodes,
  } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [filterKyc, setFilterKyc] = useState<'all' | 'verified' | 'pending'>('all');
  const [filterPin, setFilterPin] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'archived'>('all');

  const filteredCustomers = customers.filter(c => {
    const matchesSearch =
      c.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.customerId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.mobile.includes(searchTerm) ||
      c.village.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesKyc =
      filterKyc === 'all' ||
      (filterKyc === 'verified' && c.kycStatus === 'verified') ||
      (filterKyc === 'pending' && c.kycStatus === 'pending');

    const matchesPin = filterPin === 'all' || c.pinCode === filterPin;
    const matchesStatus = filterStatus === 'all' || c.status === filterStatus;

    return matchesSearch && matchesKyc && matchesPin && matchesStatus;
  });

  return (
    <div id="bdfl-customers-view" className="space-y-6 animate-in fade-in duration-150">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-cinzel text-xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <Users className="h-6 w-6 text-blue-900 dark:text-amber-400" />
            <span>Customer Directory & KYC Ledger</span>
          </h1>
          <p className="text-xs text-slate-500">
            Comprehensive borrower profiles, verified government KYC documents, and repayment history.
          </p>
        </div>

        <button
          onClick={() => setIsAddCustomerOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-blue-900 px-4 py-2 text-xs font-bold text-white shadow-md transition hover:bg-blue-950 dark:bg-blue-800"
        >
          <UserPlus className="h-4 w-4 text-amber-400" /> Enroll New Customer
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col md:flex-row gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900 shadow-xs">
        {/* Search Input */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            placeholder="Search by customer name, ID, phone, village..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-4 text-xs text-slate-900 outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <select
            value={filterKyc}
            onChange={e => setFilterKyc(e.target.value as any)}
            className="rounded-xl border border-slate-200 bg-slate-50 py-2 px-3 text-xs font-semibold text-slate-700 outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
          >
            <option value="all">All KYC Status</option>
            <option value="verified">Verified Only</option>
            <option value="pending">Pending Verification</option>
          </select>

          <select
            value={filterPin}
            onChange={e => setFilterPin(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 py-2 px-3 text-xs font-semibold text-slate-700 outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
          >
            <option value="all">All Malda PINs</option>
            {pinCodes.map(p => (
              <option key={p.id} value={p.pinCode}>
                {p.pinCode} ({p.block})
              </option>
            ))}
          </select>

          <select
            value={filterStatus}
            onChange={e => setFilterStatus(e.target.value as any)}
            className="rounded-xl border border-slate-200 bg-slate-50 py-2 px-3 text-xs font-semibold text-slate-700 outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="archived">Archived</option>
          </select>
        </div>
      </div>

      {/* Customers Table / Grid */}
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-950 font-semibold">
            <tr>
              <th className="py-3 px-4">Borrower Details</th>
              <th className="py-3 px-4">Address & Location</th>
              <th className="py-3 px-4">KYC Status</th>
              <th className="py-3 px-4">Income & Surplus</th>
              <th className="py-3 px-4">Active Loans</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {filteredCustomers.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-12 text-center text-xs text-slate-400">
                  No customers found matching the search criteria.
                </td>
              </tr>
            ) : (
              filteredCustomers.map(customer => (
                <tr
                  key={customer.id}
                  className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                >
                  {/* Customer Info */}
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={customer.photoUrl}
                        alt={customer.fullName}
                        className="h-11 w-11 rounded-xl object-cover border border-amber-400/60 shadow-2xs"
                        referrerPolicy="no-referrer"
                      />
                      <div>
                        <p className="font-bold text-slate-900 dark:text-slate-100 text-xs">
                          {customer.fullName}
                        </p>
                        <p className="font-mono text-[11px] text-blue-900 dark:text-amber-400">
                          {customer.customerId}
                        </p>
                        <p className="text-[11px] text-slate-500 font-mono flex items-center gap-1 mt-0.5">
                          <Phone className="h-3 w-3 text-slate-400" /> {customer.mobile}
                        </p>
                      </div>
                    </div>
                  </td>

                  {/* Address */}
                  <td className="py-3.5 px-4">
                    <p className="text-slate-800 dark:text-slate-200 font-medium">
                      {customer.village}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {customer.postOffice} ({customer.pinCode})
                    </p>
                    <p className="text-[10px] text-slate-400">{customer.district} District</p>
                  </td>

                  {/* KYC Status */}
                  <td className="py-3.5 px-4">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                        customer.kycStatus === 'verified'
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                          : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                      }`}
                    >
                      <ShieldCheck className="h-3 w-3" />
                      {customer.kycStatus}
                    </span>
                    <p className="text-[10px] text-slate-400 mt-1">
                      {customer.kycDocuments.length} Verified Docs
                    </p>
                  </td>

                  {/* Income */}
                  <td className="py-3.5 px-4">
                    <p className="font-bold text-slate-900 dark:text-slate-100 font-mono">
                      {formatINR(customer.monthlyIncome)}/mo
                    </p>
                    <p className="text-[10px] text-slate-500">
                      Surplus: {formatINR(customer.monthlyIncome - customer.monthlyExpenses)}
                    </p>
                  </td>

                  {/* Active Loans */}
                  <td className="py-3.5 px-4">
                    {customer.activeLoanCount > 0 ? (
                      <span className="inline-flex rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-bold text-blue-900 dark:bg-blue-950 dark:text-blue-300">
                        {customer.activeLoanCount} Active Loan
                      </span>
                    ) : (
                      <span className="text-[11px] text-slate-400">No Active Loans</span>
                    )}
                    <p className="text-[10px] text-slate-400 mt-0.5">
                      {customer.totalLoansTaken} Taken Lifetime
                    </p>
                  </td>

                  {/* Actions */}
                  <td className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => setSelectedCustomerForDetail(customer)}
                        className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                      >
                        Profile
                      </button>

                      {customer.activeLoanCount === 0 && (
                        <button
                          onClick={() => {
                            setSelectedCustomerForLoan(customer);
                            setIsNewLoanAppOpen(true);
                          }}
                          className="rounded-lg bg-blue-900 px-2.5 py-1.5 text-xs font-semibold text-amber-400 hover:bg-blue-950 dark:bg-blue-800"
                        >
                          Apply Loan
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
