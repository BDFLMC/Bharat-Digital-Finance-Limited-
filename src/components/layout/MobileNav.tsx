import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  LayoutDashboard,
  Coins,
  UserPlus,
  Banknote,
  Menu,
  X,
  Users,
  Building2,
  MapPin,
  Sparkles,
  Wallet,
  BarChart3,
  Bell,
  History,
  Settings,
  ShieldCheck,
} from 'lucide-react';

export const MobileNav: React.FC = () => {
  const { activeTab, setActiveTab, notifications } = useApp();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleNavClick = (tabId: string) => {
    setActiveTab(tabId);
    setIsDrawerOpen(false);
  };

  return (
    <>
      {/* Bottom Floating Bar */}
      <nav
        id="bdfl-mobile-bottom-nav"
        className="fixed bottom-0 left-0 right-0 z-40 flex h-16 items-center justify-around border-t border-slate-200 bg-white/95 px-2 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95 md:hidden"
      >
        <button
          onClick={() => handleNavClick('dashboard')}
          className={`flex flex-col items-center gap-1 py-1 px-2 text-[10px] font-semibold transition ${
            activeTab === 'dashboard'
              ? 'text-blue-950 dark:text-amber-400 font-bold'
              : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          <LayoutDashboard className="h-5 w-5" />
          <span>Home</span>
        </button>

        <button
          onClick={() => handleNavClick('collections-today')}
          className={`flex flex-col items-center gap-1 py-1 px-2 text-[10px] font-semibold transition ${
            activeTab === 'collections-today' || activeTab.startsWith('collections')
              ? 'text-blue-950 dark:text-amber-400 font-bold'
              : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          <Coins className="h-5 w-5" />
          <span>Route</span>
        </button>

        {/* Center Quick Action */}
        <button
          onClick={() => handleNavClick('customers-add')}
          className="flex h-11 w-11 -translate-y-2 items-center justify-center rounded-full bg-gradient-to-tr from-blue-950 to-blue-900 text-amber-400 shadow-lg ring-4 ring-white dark:ring-slate-900"
          title="New Customer / Application"
        >
          <UserPlus className="h-5 w-5" />
        </button>

        <button
          onClick={() => handleNavClick('loans-active')}
          className={`flex flex-col items-center gap-1 py-1 px-2 text-[10px] font-semibold transition ${
            activeTab.startsWith('loans')
              ? 'text-blue-950 dark:text-amber-400 font-bold'
              : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          <Banknote className="h-5 w-5" />
          <span>Loans</span>
        </button>

        <button
          onClick={() => setIsDrawerOpen(true)}
          className="relative flex flex-col items-center gap-1 py-1 px-2 text-[10px] font-semibold text-slate-500 dark:text-slate-400"
        >
          <Menu className="h-5 w-5" />
          <span>Menu</span>
          {unreadCount > 0 && (
            <span className="absolute top-1 right-2 h-2 w-2 rounded-full bg-rose-500" />
          )}
        </button>
      </nav>

      {/* Mobile Drawer Menu */}
      {isDrawerOpen && (
        <div
          id="mobile-drawer-backdrop"
          className="fixed inset-0 z-50 flex justify-end bg-slate-900/60 backdrop-blur-xs md:hidden"
          onClick={() => setIsDrawerOpen(false)}
        >
          <div
            id="mobile-drawer-panel"
            className="h-full w-4/5 max-w-sm bg-white p-4 shadow-2xl dark:bg-slate-900 overflow-y-auto"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-950 font-cinzel font-bold text-amber-400">
                  B
                </div>
                <div>
                  <h3 className="font-cinzel text-xs font-bold text-blue-950 dark:text-white">BDFL MENU</h3>
                  <p className="text-[9px] text-slate-400">Bharat Digital Finance Ltd</p>
                </div>
              </div>
              <button
                onClick={() => setIsDrawerOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-1 text-xs">
              <p className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Core Operations
              </p>
              <button
                onClick={() => handleNavClick('dashboard')}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <LayoutDashboard className="h-4 w-4 text-amber-500" /> Dashboard
              </button>
              <button
                onClick={() => handleNavClick('customers-all')}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <Users className="h-4 w-4 text-blue-500" /> Customer Management
              </button>
              <button
                onClick={() => handleNavClick('loans-applications')}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <Banknote className="h-4 w-4 text-emerald-500" /> Loan Lifecycle & Approvals
              </button>
              <button
                onClick={() => handleNavClick('collections-today')}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <Coins className="h-4 w-4 text-amber-500" /> Today's Collection Route
              </button>

              <p className="mt-4 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Administration & Ledger
              </p>
              <button
                onClick={() => handleNavClick('branches-list')}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <Building2 className="h-4 w-4 text-slate-500" /> Branches & Staff
              </button>
              <button
                onClick={() => handleNavClick('geography-pincodes')}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <MapPin className="h-4 w-4 text-rose-500" /> Malda PIN & Post Offices
              </button>
              <button
                onClick={() => handleNavClick('finance-cash')}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <Wallet className="h-4 w-4 text-indigo-500" /> Cash Drawer & Expenses
              </button>
              <button
                onClick={() => handleNavClick('cross_sell-products')}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <Sparkles className="h-4 w-4 text-amber-500" /> Cross-Sell Insurance
              </button>
              <button
                onClick={() => handleNavClick('reports-loans')}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <BarChart3 className="h-4 w-4 text-teal-500" /> Financial Reports
              </button>
              <button
                onClick={() => handleNavClick('audit_logs')}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <History className="h-4 w-4 text-slate-400" /> Audit Trail
              </button>
              <button
                onClick={() => handleNavClick('settings')}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <Settings className="h-4 w-4 text-slate-400" /> System Settings
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
