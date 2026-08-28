import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/layout/Navbar';
import { Sidebar } from './components/layout/Sidebar';
import { MobileNav } from './components/layout/MobileNav';

// Views
import { DashboardView } from './components/views/DashboardView';
import { CustomersView } from './components/views/CustomersView';
import { KYCView } from './components/views/KYCView';
import { LoansView } from './components/views/LoansView';
import { CollectionsView } from './components/views/CollectionsView';
import { BranchesView } from './components/views/BranchesView';
import { GeographyView } from './components/views/GeographyView';
import { FinanceView } from './components/views/FinanceView';
import { CrossSellView } from './components/views/CrossSellView';
import { ReportsView } from './components/views/ReportsView';
import { AuditLogsView } from './components/views/AuditLogsView';
import { SettingsView } from './components/views/SettingsView';

// Modals
import { AddCustomerModal } from './components/customers/AddCustomerModal';
import { CustomerDetailModal } from './components/customers/CustomerDetailModal';
import { NewLoanApplicationModal } from './components/loans/NewLoanApplicationModal';
import { DisburseLoanModal } from './components/loans/DisburseLoanModal';
import { LoanDetailModal } from './components/loans/LoanDetailModal';
import { SanctionLetterModal } from './components/loans/SanctionLetterModal';
import { LoanAgreementModal } from './components/loans/LoanAgreementModal';
import { DocumentPackageModal } from './components/loans/DocumentPackageModal';
import { CollectPaymentModal } from './components/collections/CollectPaymentModal';
import { ReceiptModal } from './components/common/ReceiptModal';
import { LoanStatementModal } from './components/common/LoanStatementModal';
import { GlobalSearchModal } from './components/common/GlobalSearchModal';

const AppContent: React.FC = () => {
  const {
    activeTab,
    isAddCustomerOpen,
    setIsAddCustomerOpen,
    selectedCustomerForDetail,
    setSelectedCustomerForDetail,
    isNewLoanAppOpen,
    setIsNewLoanAppOpen,
    selectedCustomerForLoan,
    setSelectedCustomerForLoan,
    selectedAppForDisburse,
    setSelectedAppForDisburse,
    selectedLoanForDetail,
    setSelectedLoanForDetail,
    loanForPayment,
    setLoanForPayment,
    installmentForPayment,
    setInstallmentForPayment,
    selectedReceiptForModal,
    setSelectedReceiptForModal,
    selectedLoanForStatement,
    setSelectedLoanForStatement,
    selectedSanctionApp,
    setSelectedSanctionApp,
    selectedAgreementApp,
    setSelectedAgreementApp,
    selectedDocPackageLoan,
    setSelectedDocPackageLoan,
  } = useApp();

  const renderActiveView = () => {
    if (activeTab.startsWith('dashboard')) {
      return <DashboardView />;
    }
    if (activeTab.startsWith('customers')) {
      return <CustomersView />;
    }
    if (activeTab.startsWith('kyc')) {
      return <KYCView />;
    }
    if (activeTab.startsWith('loans')) {
      return <LoansView />;
    }
    if (activeTab.startsWith('collections')) {
      return <CollectionsView />;
    }
    if (activeTab.startsWith('branches')) {
      return <BranchesView />;
    }
    if (activeTab.startsWith('geography')) {
      return <GeographyView />;
    }
    if (activeTab.startsWith('finance')) {
      return <FinanceView />;
    }
    if (activeTab.startsWith('crosssell')) {
      return <CrossSellView />;
    }
    if (activeTab.startsWith('reports')) {
      return <ReportsView />;
    }
    if (activeTab.startsWith('audit')) {
      return <AuditLogsView />;
    }
    if (activeTab.startsWith('settings')) {
      return <SettingsView />;
    }
    return <DashboardView />;
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 font-sans">
      {/* Top Navbar */}
      <Navbar />

      {/* Main Body */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left Sidebar on Desktop */}
        <Sidebar />

        {/* Dynamic Content Area */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 pb-20 md:pb-8">
          <div className="mx-auto max-w-7xl">
            {renderActiveView()}
          </div>
        </main>
      </div>

      {/* Mobile Navigation Drawer & Bottom Bar */}
      <MobileNav />

      {/* Global Modals Mounted at Root */}
      <AddCustomerModal
        isOpen={isAddCustomerOpen}
        onClose={() => setIsAddCustomerOpen(false)}
      />

      <CustomerDetailModal
        customer={selectedCustomerForDetail}
        onClose={() => setSelectedCustomerForDetail(null)}
      />

      <NewLoanApplicationModal
        isOpen={isNewLoanAppOpen}
        preselectedCustomer={selectedCustomerForLoan}
        onClose={() => {
          setIsNewLoanAppOpen(false);
          setSelectedCustomerForLoan(null);
        }}
      />

      <DisburseLoanModal
        application={selectedAppForDisburse}
        onClose={() => setSelectedAppForDisburse(null)}
      />

      <LoanDetailModal
        loan={selectedLoanForDetail}
        onClose={() => setSelectedLoanForDetail(null)}
        onCollectPayment={(loan, inst) => {
          setLoanForPayment(loan);
          setInstallmentForPayment(inst || null);
        }}
        onOpenStatement={(loan) => setSelectedLoanForStatement(loan)}
      />

      {/* BDFL Compliance & Document Modals */}
      <SanctionLetterModal />
      <LoanAgreementModal />
      <DocumentPackageModal />

      <CollectPaymentModal
        loan={loanForPayment}
        installment={installmentForPayment}
        onClose={() => {
          setLoanForPayment(null);
          setInstallmentForPayment(null);
        }}
      />

      <ReceiptModal
        receipt={selectedReceiptForModal}
        onClose={() => setSelectedReceiptForModal(null)}
      />

      <LoanStatementModal
        loan={selectedLoanForStatement}
        onClose={() => setSelectedLoanForStatement(null)}
      />

      <GlobalSearchModal />
    </div>
  );
};

export function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

export default App;
