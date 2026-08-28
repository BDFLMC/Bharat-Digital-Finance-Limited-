import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { UserRole } from '../../types';
import {
  Bell,
  Search,
  Moon,
  Sun,
  RotateCcw,
  Building2,
  UserCheck,
  ChevronDown,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Info,
  LogOut,
  Sparkles,
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const {
    currentUser,
    switchRole,
    branches,
    selectedBranchId,
    setSelectedBranchId,
    isDarkMode,
    toggleDarkMode,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    setIsGlobalSearchOpen,
    resetToDemoData,
    setActiveTab,
  } = useApp();

  const [isRoleDropdownOpen, setIsRoleDropdownOpen] = useState(false);
  const [isNotifDropdownOpen, setIsNotifDropdownOpen] = useState(false);

  const unreadNotifs = notifications.filter(n => !n.read);

  const roleLabels: Record<UserRole, { title: string; color: string; badge: string }> = {
    super_admin: { title: 'Super Admin', color: 'bg-rose-900 text-rose-100', badge: 'Full System Access' },
    branch_manager: { title: 'Branch Manager', color: 'bg-purple-900 text-purple-100', badge: 'Approvals & Branch' },
    loan_officer: { title: 'Loan Officer', color: 'bg-blue-900 text-blue-100', badge: 'KYC & Sourcing' },
    collection_agent: { title: 'Collection Agent', color: 'bg-amber-800 text-amber-100', badge: 'Daily Route & Receipts' },
    accountant: { title: 'Accountant', color: 'bg-emerald-900 text-emerald-100', badge: 'Ledger & Cash' },
  };

  const handleRoleSelect = (role: UserRole) => {
    switchRole(role);
    setIsRoleDropdownOpen(false);
  };

  const handleResetConfirm = () => {
    if (window.confirm('Reset all records to standard demonstration state?')) {
      resetToDemoData();
    }
  };

  return (
    <header
      id="bdfl-header-navbar"
      className="sticky top-0 z-40 flex h-16 w-full items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95 sm:px-6"
    >
      {/* Brand Header */}
      <div className="flex items-center gap-3">
        <div
          onClick={() => setActiveTab('dashboard')}
          className="flex cursor-pointer items-center gap-2.5 transition hover:opacity-90"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-950 to-blue-900 shadow-md ring-1 ring-amber-500/40">
            <span className="font-cinzel text-lg font-black tracking-wider text-amber-400">B</span>
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-cinzel text-base font-extrabold tracking-tight text-blue-950 dark:text-white">
                BDFL
              </span>
              <span className="rounded bg-amber-100 px-1.5 py-0.2 text-[9px] font-extrabold text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                CORE
              </span>
            </div>
            <p className="hidden text-[10px] font-semibold text-slate-500 dark:text-slate-400 sm:block">
              Bharat Digital Finance Limited
            </p>
          </div>
        </div>

        {/* Branch Selector */}
        <div className="hidden lg:flex items-center ml-4 pl-4 border-l border-slate-200 dark:border-slate-800">
          <Building2 className="h-4 w-4 text-slate-400 mr-1.5" />
          <select
            id="navbar-branch-select"
            value={selectedBranchId}
            onChange={e => setSelectedBranchId(e.target.value)}
            className="rounded-lg border border-slate-200 bg-slate-50 py-1 px-2.5 text-xs font-semibold text-slate-700 outline-none hover:bg-slate-100 focus:border-amber-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <option value="all">All Branches (Consolidated View)</option>
            {branches.map(b => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Global Search Shortcut Button */}
      <div className="hidden md:flex items-center flex-1 max-w-xs mx-6">
        <button
          id="btn-navbar-search"
          onClick={() => setIsGlobalSearchOpen(true)}
          className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50/90 py-1.5 px-3 text-xs text-slate-400 transition hover:border-slate-300 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-950/60 dark:hover:border-slate-700"
        >
          <span className="flex items-center gap-2">
            <Search className="h-3.5 w-3.5 text-slate-400" />
            <span>Search customer, loan, receipt...</span>
          </span>
          <kbd className="rounded border border-slate-300 bg-white px-1.5 py-0.5 text-[10px] font-mono text-slate-500 shadow-2xs dark:border-slate-700 dark:bg-slate-800">
            ⌘K
          </kbd>
        </button>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-2">
        {/* Mobile Search Icon */}
        <button
          onClick={() => setIsGlobalSearchOpen(true)}
          className="md:hidden rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
          title="Search"
        >
          <Search className="h-4 w-4" />
        </button>

        {/* Dark Mode Toggle */}
        <button
          id="btn-toggle-dark-mode"
          onClick={toggleDarkMode}
          className="rounded-lg p-2 text-slate-600 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
          title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          {isDarkMode ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
        </button>

        {/* Reset Demo Button */}
        <button
          id="btn-reset-demo"
          onClick={handleResetConfirm}
          className="hidden sm:inline-flex items-center gap-1 rounded-lg border border-slate-200 p-2 text-xs text-slate-500 hover:bg-slate-100 dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-800"
          title="Reset Demo Data"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>

        {/* Notifications Dropdown */}
        <div className="relative">
          <button
            id="btn-notifications-bell"
            onClick={() => setIsNotifDropdownOpen(prev => !prev)}
            className="relative rounded-lg p-2 text-slate-600 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <Bell className="h-4 w-4" />
            {unreadNotifs.length > 0 && (
              <span className="absolute top-1 right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-bold text-white shadow">
                {unreadNotifs.length}
              </span>
            )}
          </button>

          {isNotifDropdownOpen && (
            <div
              id="notifications-dropdown-menu"
              className="absolute right-0 mt-2 w-80 overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800 animate-in fade-in slide-in-from-top-2 duration-150"
            >
              <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50 px-4 py-2.5 dark:border-slate-800 dark:bg-slate-950">
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  Live Notifications ({notifications.length})
                </span>
                {unreadNotifs.length > 0 && (
                  <button
                    onClick={markAllNotificationsRead}
                    className="text-[10px] font-semibold text-blue-600 hover:underline dark:text-amber-400"
                  >
                    Mark all read
                  </button>
                )}
              </div>
              <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                {notifications.length === 0 ? (
                  <p className="p-4 text-center text-xs text-slate-400">No notifications</p>
                ) : (
                  notifications.map(n => (
                    <div
                      key={n.id}
                      onClick={() => {
                        markNotificationRead(n.id);
                        if (n.linkTab) setActiveTab(n.linkTab);
                        setIsNotifDropdownOpen(false);
                      }}
                      className={`cursor-pointer p-3 text-xs transition hover:bg-slate-50 dark:hover:bg-slate-800/60 ${
                        !n.read ? 'bg-amber-50/40 dark:bg-amber-950/20' : ''
                      }`}
                    >
                      <div className="flex items-start justify-between gap-1">
                        <p className="font-bold text-slate-900 dark:text-slate-100">{n.title}</p>
                        <span className="text-[10px] text-slate-400 whitespace-nowrap">{n.timestamp}</span>
                      </div>
                      <p className="mt-0.5 text-slate-600 dark:text-slate-300 text-[11px]">{n.message}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Role Switcher & User Profile */}
        <div className="relative">
          <button
            id="btn-role-switcher-dropdown"
            onClick={() => setIsRoleDropdownOpen(prev => !prev)}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 py-1.5 px-2.5 text-left transition hover:border-amber-400/80 hover:bg-white dark:border-slate-800 dark:bg-slate-950 dark:hover:border-amber-500/50"
          >
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-950 font-bold text-amber-400 text-xs shadow-xs">
              {currentUser.name.charAt(0)}
            </div>
            <div className="hidden sm:block">
              <p className="text-xs font-bold text-slate-900 dark:text-slate-100 leading-tight">
                {currentUser.name.split(' ')[0]}
              </p>
              <p className="text-[10px] font-semibold text-amber-600 dark:text-amber-400">
                {roleLabels[currentUser.role]?.title}
              </p>
            </div>
            <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
          </button>

          {/* Quick Role Switcher Dropdown */}
          {isRoleDropdownOpen && (
            <div
              id="role-switcher-menu"
              className="absolute right-0 mt-2 w-64 overflow-hidden rounded-2xl bg-white p-1.5 shadow-2xl ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800 animate-in fade-in slide-in-from-top-2 duration-150"
            >
              <div className="border-b border-slate-100 px-3 py-2 dark:border-slate-800">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Switch Active Perspective
                </p>
                <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                  {currentUser.name}
                </p>
                <p className="font-mono text-[10px] text-slate-400">{currentUser.employeeId}</p>
              </div>

              <div className="mt-1 space-y-0.5">
                {(
                  [
                    'super_admin',
                    'branch_manager',
                    'loan_officer',
                    'collection_agent',
                    'accountant',
                  ] as UserRole[]
                ).map(role => (
                  <button
                    key={role}
                    onClick={() => handleRoleSelect(role)}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-medium transition ${
                      currentUser.role === role
                        ? 'bg-blue-900 text-white dark:bg-blue-800'
                        : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                    }`}
                  >
                    <div>
                      <p className="font-bold">{roleLabels[role].title}</p>
                      <p className={`text-[10px] ${currentUser.role === role ? 'text-blue-200' : 'text-slate-400'}`}>
                        {roleLabels[role].badge}
                      </p>
                    </div>
                    {currentUser.role === role && <CheckCircle2 className="h-4 w-4 text-amber-400" />}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
