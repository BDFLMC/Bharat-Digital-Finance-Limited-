import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  LayoutDashboard,
  Users,
  Banknote,
  Coins,
  Building2,
  MapPin,
  Sparkles,
  Wallet,
  BarChart3,
  Bell,
  History,
  Settings,
  ChevronDown,
  ChevronRight,
  PlusCircle,
  Clock,
  ShieldCheck,
  CheckCircle,
  AlertCircle,
  Receipt,
  FileSpreadsheet,
} from 'lucide-react';

interface NavItem {
  id: string;
  label: string;
  icon: React.ElementType;
  badge?: number | string;
  badgeColor?: string;
  children?: { id: string; label: string; badge?: number | string }[];
}

export const Sidebar: React.FC = () => {
  const { activeTab, setActiveTab, applications, loans, customers, installments } = useApp();

  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    customers: true,
    loans: true,
    collections: true,
    branches: false,
    geography: false,
    finance: false,
    reports: false,
  });

  const toggleSection = (id: string) => {
    setExpandedSections(prev => ({ ...prev, [id]: !prev[id] }));
  };

  // Badges
  const pendingApps = applications.filter(a => a.status === 'submitted' || a.status === 'under_review').length;
  const overdueLoans = loans.filter(l => l.overdueAmount > 0).length;
  const pendingKyc = customers.filter(c => c.kycStatus === 'pending' || c.kycStatus === 'incomplete' || c.kycStatus === 'manual_review').length;

  const navItems: NavItem[] = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: LayoutDashboard,
    },
    {
      id: 'customers',
      label: 'Customers',
      icon: Users,
      badge: pendingKyc > 0 ? `${pendingKyc} KYC` : undefined,
      badgeColor: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300',
      children: [
        { id: 'customers-all', label: 'All Customers' },
        { id: 'customers-add', label: 'Add Customer' },
        { id: 'customers-verify', label: 'Customer Verification' },
      ],
    },
    {
      id: 'loans',
      label: 'Loans',
      icon: Banknote,
      badge: pendingApps > 0 ? `${pendingApps} New` : undefined,
      badgeColor: 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300',
      children: [
        { id: 'loans-applications', label: 'Applications', badge: pendingApps || undefined },
        { id: 'loans-eligibility', label: 'Eligibility Check' },
        { id: 'loans-approved', label: 'Approved Loans' },
        { id: 'loans-active', label: 'Active Loans' },
        { id: 'loans-overdue', label: 'Overdue Loans', badge: overdueLoans || undefined },
        { id: 'loans-closed', label: 'Closed Loans' },
      ],
    },
    {
      id: 'collections',
      label: 'Collections',
      icon: Coins,
      badge: 'Today Route',
      badgeColor: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300',
      children: [
        { id: 'collections-today', label: "Today's Route (Field)" },
        { id: 'collections-schedule', label: '120-Day Schedule' },
        { id: 'collections-history', label: 'Payment History' },
        { id: 'collections-receipts', label: 'Digital Receipts' },
      ],
    },
    {
      id: 'branches',
      label: 'Branches',
      icon: Building2,
      children: [
        { id: 'branches-list', label: 'Branches' },
        { id: 'branches-employees', label: 'Employees & Roles' },
      ],
    },
    {
      id: 'geography',
      label: 'Geography',
      icon: MapPin,
      children: [
        { id: 'geography-pincodes', label: 'PIN Codes (Malda)' },
        { id: 'geography-postoffices', label: 'Post Offices' },
      ],
    },
    {
      id: 'cross_sell',
      label: 'Cross Sell',
      icon: Sparkles,
      children: [
        { id: 'cross_sell-products', label: 'Insurance & Products' },
        { id: 'cross_sell-offers', label: 'Customer Offers' },
      ],
    },
    {
      id: 'finance',
      label: 'Finance',
      icon: Wallet,
      children: [
        { id: 'finance-cash', label: 'Branch Cash Ledger' },
        { id: 'finance-expenses', label: 'Expenses' },
        { id: 'finance-transactions', label: 'Cash Inflow/Outflow' },
      ],
    },
    {
      id: 'reports',
      label: 'Reports',
      icon: BarChart3,
      children: [
        { id: 'reports-loans', label: 'Loan Reports' },
        { id: 'reports-collections', label: 'Collection Reports' },
        { id: 'reports-financial', label: 'Financial Statements' },
        { id: 'reports-employee', label: 'Employee Efficiency' },
        { id: 'reports-branch', label: 'Branch Performance' },
      ],
    },
    {
      id: 'notifications',
      label: 'Notifications',
      icon: Bell,
    },
    {
      id: 'audit_logs',
      label: 'Audit Logs',
      icon: History,
    },
    {
      id: 'settings',
      label: 'Settings',
      icon: Settings,
    },
  ];

  const handleParentClick = (item: NavItem) => {
    if (item.children) {
      toggleSection(item.id);
      // Also switch to default subtab if not active
      if (!activeTab.startsWith(item.id)) {
        setActiveTab(item.children[0].id);
      }
    } else {
      setActiveTab(item.id);
    }
  };

  const handleChildClick = (childId: string) => {
    setActiveTab(childId);
  };

  const isCurrentActive = (item: NavItem) => {
    if (activeTab === item.id) return true;
    if (item.children && item.children.some(c => c.id === activeTab)) return true;
    return false;
  };

  return (
    <aside
      id="bdfl-sidebar-navigation"
      className="hidden md:flex flex-col w-64 shrink-0 border-r border-slate-200 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-950/80 min-h-[calc(100vh-4rem)]"
    >
      <div className="flex-1 overflow-y-auto p-3 space-y-1">
        {navItems.map(item => {
          const Icon = item.icon;
          const isActive = isCurrentActive(item);
          const isExpanded = expandedSections[item.id];
          const hasChildren = Boolean(item.children && item.children.length > 0);

          return (
            <div key={item.id} className="space-y-0.5">
              <button
                onClick={() => handleParentClick(item)}
                className={`group flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold transition ${
                  isActive
                    ? 'bg-blue-950 text-white shadow-xs dark:bg-blue-900'
                    : 'text-slate-700 hover:bg-slate-200/60 dark:text-slate-300 dark:hover:bg-slate-800/60'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon
                    className={`h-4 w-4 transition ${
                      isActive ? 'text-amber-400' : 'text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-200'
                    }`}
                  />
                  <span>{item.label}</span>
                </div>

                <div className="flex items-center gap-1.5">
                  {item.badge && (
                    <span
                      className={`rounded-full px-2 py-0.2 text-[10px] font-bold ${
                        isActive
                          ? 'bg-amber-400 text-blue-950'
                          : item.badgeColor || 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                  {hasChildren && (
                    <span className="text-slate-400">
                      {isExpanded ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
                    </span>
                  )}
                </div>
              </button>

              {/* Sub items */}
              {hasChildren && isExpanded && (
                <div className="ml-5 pl-2 border-l border-slate-200 dark:border-slate-800 space-y-0.5 pt-0.5">
                  {item.children!.map(child => {
                    const isChildActive = activeTab === child.id;
                    return (
                      <button
                        key={child.id}
                        onClick={() => handleChildClick(child.id)}
                        className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-[11px] font-medium transition ${
                          isChildActive
                            ? 'bg-amber-100 font-bold text-blue-950 dark:bg-amber-950/60 dark:text-amber-300'
                            : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/40 dark:hover:text-slate-200'
                        }`}
                      >
                        <span>{child.label}</span>
                        {child.badge && (
                          <span className="rounded-full bg-rose-500 px-1.5 py-0.2 text-[9px] font-bold text-white">
                            {child.badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* System Status Tag at Bottom */}
      <div className="p-3 border-t border-slate-200 bg-white/60 dark:border-slate-800 dark:bg-slate-900/60">
        <div className="flex items-center justify-between rounded-xl bg-blue-950/5 p-2.5 dark:bg-blue-900/20">
          <div className="flex items-center gap-2">
            <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <div>
              <p className="text-[11px] font-bold text-slate-800 dark:text-slate-200">
                120-Day Daily Engine
              </p>
              <p className="text-[9px] text-slate-500 font-mono">Malda Hub Online</p>
            </div>
          </div>
          <span className="text-[10px] font-mono font-semibold text-amber-600 dark:text-amber-400">
            v2.4
          </span>
        </div>
      </div>
    </aside>
  );
};
