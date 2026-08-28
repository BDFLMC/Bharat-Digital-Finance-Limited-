import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  User,
  UserRole,
  Branch,
  Employee,
  PinCodeRecord,
  PostOfficeRecord,
  Customer,
  LoanProduct,
  LoanApplication,
  Loan,
  LoanInstallment,
  Payment,
  PaymentReceipt,
  CashTransaction,
  Expense,
  CrossSellProduct,
  CrossSellEnrollment,
  DealerVendor,
  ConsumerProductAsset,
  AuditLog,
  AppNotification,
  SystemSettings,
  PaymentMethod,
} from '../types';
import {
  INITIAL_SETTINGS,
  INITIAL_BRANCHES,
  INITIAL_STAFF,
  INITIAL_PIN_CODES,
  INITIAL_POST_OFFICES,
  INITIAL_LOAN_PRODUCTS,
  INITIAL_CUSTOMERS,
  INITIAL_APPLICATIONS,
  INITIAL_LOANS,
  INITIAL_INSTALLMENTS,
  INITIAL_PAYMENTS,
  INITIAL_RECEIPTS,
  INITIAL_CASH_TRANSACTIONS,
  INITIAL_EXPENSES,
  INITIAL_DEALERS,
  INITIAL_CONSUMER_PRODUCTS,
  INITIAL_CROSS_SELL_PRODUCTS,
  INITIAL_CROSS_SELL_ENROLLMENTS,
  INITIAL_AUDIT_LOGS,
  INITIAL_NOTIFICATIONS,
  generateScheduleForLoan,
} from '../data/initialData';
import { calculateFlatLoan, evaluateLoanEligibility } from '../utils/finance';

interface AppContextType {
  currentUser: User;
  setCurrentUser: (user: User) => void;
  switchRole: (role: UserRole) => void;
  login: (emailOrPhone: string, pin: string, role?: UserRole) => boolean;
  logout: () => void;

  branches: Branch[];
  staff: Employee[];
  pinCodes: PinCodeRecord[];
  postOffices: PostOfficeRecord[];
  customers: Customer[];
  loanProducts: LoanProduct[];
  applications: LoanApplication[];
  loans: Loan[];
  installments: LoanInstallment[];
  payments: Payment[];
  receipts: PaymentReceipt[];
  cashTransactions: CashTransaction[];
  expenses: Expense[];
  dealers: DealerVendor[];
  consumerProducts: ConsumerProductAsset[];
  crossSellProducts: CrossSellProduct[];
  crossSellEnrollments: CrossSellEnrollment[];
  auditLogs: AuditLog[];
  notifications: AppNotification[];
  settings: SystemSettings;

  // Navigation & UI state
  activeTab: string;
  setActiveTab: (tab: string) => void;
  selectedBranchId: string;
  setSelectedBranchId: (branchId: string) => void;
  isDarkMode: boolean;
  toggleDarkMode: () => void;

  // Modal UI State
  isAddCustomerOpen: boolean;
  setIsAddCustomerOpen: (open: boolean) => void;
  selectedCustomerForDetail: Customer | null;
  setSelectedCustomerForDetail: (customer: Customer | null) => void;
  isNewLoanAppOpen: boolean;
  setIsNewLoanAppOpen: (open: boolean) => void;
  selectedCustomerForLoan: Customer | null;
  setSelectedCustomerForLoan: (cust: Customer | null) => void;
  selectedAppForDisburse: LoanApplication | null;
  setSelectedAppForDisburse: (app: LoanApplication | null) => void;
  selectedLoanForDetail: Loan | null;
  setSelectedLoanForDetail: (loan: Loan | null) => void;
  loanForPayment: Loan | null;
  setLoanForPayment: (loan: Loan | null) => void;
  installmentForPayment: LoanInstallment | null;
  setInstallmentForPayment: (inst: LoanInstallment | null) => void;
  selectedReceiptForModal: PaymentReceipt | null;
  setSelectedReceiptForModal: (receipt: PaymentReceipt | null) => void;
  selectedLoanForStatement: Loan | null;
  setSelectedLoanForStatement: (loan: Loan | null) => void;
  selectedSanctionApp: LoanApplication | null;
  setSelectedSanctionApp: (app: LoanApplication | null) => void;
  selectedAgreementApp: LoanApplication | null;
  setSelectedAgreementApp: (app: LoanApplication | null) => void;
  selectedDocPackageLoan: Loan | null;
  setSelectedDocPackageLoan: (loan: Loan | null) => void;
  isGlobalSearchOpen: boolean;
  setIsGlobalSearchOpen: (open: boolean) => void;

  // Business Actions
  registerCustomer: (customerData: Partial<Customer>) => Customer;
  updateCustomer: (id: string, customerData: Partial<Customer>) => void;
  archiveCustomer: (id: string, reason?: string) => void;
  verifyAadhaar: (customerId: string, aadhaarNo: string, refToken?: string) => void;
  verifyPan: (customerId: string, panNo: string) => void;
  submitForm60: (customerId: string, declaration: any) => void;

  createLoanApplication: (appData: Partial<LoanApplication>) => LoanApplication;
  updateApplicationStatus: (
    appId: string,
    status: LoanApplication['status'],
    notes?: string,
    fieldNotes?: string
  ) => void;
  reviewApplication: (appId: string, status: LoanApplication['status'], notes?: string) => void;
  approveApplication: (appId: string, notes?: string) => void;
  rejectApplication: (appId: string, reason: string) => void;
  disburseLoan: (
    applicationId: string,
    disbursementMethod: Loan['disbursementMethod'],
    assignedAgentId?: string,
    notes?: string
  ) => Loan;

  recordPayment: (paymentParams: {
    loanId: string;
    amount: number;
    paymentMethod: PaymentMethod;
    notes?: string;
    installmentId?: string;
  }) => PaymentReceipt;
  reversePayment: (paymentId: string, reason: string) => void;
  closeLoan: (loanId: string, reason: string) => void;

  recordExpense: (expenseData: Partial<Expense>) => Expense;
  approveExpense: (expenseId: string) => void;

  recordCashTransaction: (data: Partial<CashTransaction>) => void;
  reconcileBranchCash: (branchId: string, countedCash: number, notes?: string) => void;

  addPinCode: (pinData: Partial<PinCodeRecord>) => void;
  togglePinCode: (id: string) => void;
  addPostOffice: (poData: Partial<PostOfficeRecord>) => void;
  togglePostOffice: (id: string) => void;

  addLoanProduct: (productData: Partial<LoanProduct>) => void;
  updateLoanProduct: (id: string, productData: Partial<LoanProduct>) => void;

  enrollCrossSell: (customerId: string, productId: string) => void;
  updateSettings: (newSettings: Partial<SystemSettings>) => void;

  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  resetToDemoData: () => void;
  resetToFreshState: () => void;
  loadSampleProductionSet: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Theme state
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('bdfl_dark_mode');
    return saved ? JSON.parse(saved) : false;
  });

  useEffect(() => {
    localStorage.setItem('bdfl_dark_mode', JSON.stringify(isDarkMode));
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const toggleDarkMode = () => setIsDarkMode(prev => !prev);

  // Authentication State
  const [currentUser, setCurrentUser] = useState<User>(() => {
    const saved = localStorage.getItem('bdfl_user');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        // fallback
      }
    }
    return {
      id: 'EMP-01',
      name: 'Biswajit Roy (Super Admin)',
      email: 'admin@bdflmicrofinance.in',
      phone: '+91 98000 11223',
      role: 'super_admin',
      employeeId: 'BDFL-ADM-001',
      branchId: 'BR-01',
      branchName: 'Malda Main Branch (English Bazar)',
      status: 'active',
    };
  });

  useEffect(() => {
    localStorage.setItem('bdfl_user', JSON.stringify(currentUser));
  }, [currentUser]);

  // Core Data States with localStorage caching
  const [branches, setBranches] = useState<Branch[]>(() => {
    const saved = localStorage.getItem('bdfl_branches');
    return saved ? JSON.parse(saved) : INITIAL_BRANCHES;
  });

  const [staff, setStaff] = useState<Employee[]>(() => {
    const saved = localStorage.getItem('bdfl_staff');
    return saved ? JSON.parse(saved) : INITIAL_STAFF;
  });

  const [pinCodes, setPinCodes] = useState<PinCodeRecord[]>(() => {
    const saved = localStorage.getItem('bdfl_pincodes');
    return saved ? JSON.parse(saved) : INITIAL_PIN_CODES;
  });

  const [postOffices, setPostOffices] = useState<PostOfficeRecord[]>(() => {
    const saved = localStorage.getItem('bdfl_postoffices');
    return saved ? JSON.parse(saved) : INITIAL_POST_OFFICES;
  });

  const [customers, setCustomers] = useState<Customer[]>(() => {
    const saved = localStorage.getItem('bdfl_customers');
    return saved ? JSON.parse(saved) : INITIAL_CUSTOMERS;
  });

  const [loanProducts, setLoanProducts] = useState<LoanProduct[]>(() => {
    const saved = localStorage.getItem('bdfl_loanproducts');
    return saved ? JSON.parse(saved) : INITIAL_LOAN_PRODUCTS;
  });

  const [applications, setApplications] = useState<LoanApplication[]>(() => {
    const saved = localStorage.getItem('bdfl_applications');
    return saved ? JSON.parse(saved) : INITIAL_APPLICATIONS;
  });

  const [loans, setLoans] = useState<Loan[]>(() => {
    const saved = localStorage.getItem('bdfl_loans');
    return saved ? JSON.parse(saved) : INITIAL_LOANS;
  });

  const [installments, setInstallments] = useState<LoanInstallment[]>(() => {
    const saved = localStorage.getItem('bdfl_installments');
    return saved ? JSON.parse(saved) : INITIAL_INSTALLMENTS;
  });

  const [payments, setPayments] = useState<Payment[]>(() => {
    const saved = localStorage.getItem('bdfl_payments');
    return saved ? JSON.parse(saved) : INITIAL_PAYMENTS;
  });

  const [receipts, setReceipts] = useState<PaymentReceipt[]>(() => {
    const saved = localStorage.getItem('bdfl_receipts');
    return saved ? JSON.parse(saved) : INITIAL_RECEIPTS;
  });

  const [cashTransactions, setCashTransactions] = useState<CashTransaction[]>(() => {
    const saved = localStorage.getItem('bdfl_cashtransactions');
    return saved ? JSON.parse(saved) : INITIAL_CASH_TRANSACTIONS;
  });

  const [expenses, setExpenses] = useState<Expense[]>(() => {
    const saved = localStorage.getItem('bdfl_expenses');
    return saved ? JSON.parse(saved) : INITIAL_EXPENSES;
  });

  const [dealers, setDealers] = useState<DealerVendor[]>(() => {
    const saved = localStorage.getItem('bdfl_dealers');
    return saved ? JSON.parse(saved) : INITIAL_DEALERS;
  });

  const [consumerProducts, setConsumerProducts] = useState<ConsumerProductAsset[]>(() => {
    const saved = localStorage.getItem('bdfl_consumer_products');
    return saved ? JSON.parse(saved) : INITIAL_CONSUMER_PRODUCTS;
  });

  const [crossSellProducts, setCrossSellProducts] = useState<CrossSellProduct[]>(() => {
    const saved = localStorage.getItem('bdfl_crosssell_prods');
    return saved ? JSON.parse(saved) : INITIAL_CROSS_SELL_PRODUCTS;
  });

  const [crossSellEnrollments, setCrossSellEnrollments] = useState<CrossSellEnrollment[]>(() => {
    const saved = localStorage.getItem('bdfl_crosssell_enroll');
    return saved ? JSON.parse(saved) : INITIAL_CROSS_SELL_ENROLLMENTS;
  });

  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(() => {
    const saved = localStorage.getItem('bdfl_auditlogs');
    return saved ? JSON.parse(saved) : INITIAL_AUDIT_LOGS;
  });

  const [notifications, setNotifications] = useState<AppNotification[]>(() => {
    const saved = localStorage.getItem('bdfl_notifications');
    return saved ? JSON.parse(saved) : INITIAL_NOTIFICATIONS;
  });

  const [settings, setSettings] = useState<SystemSettings>(() => {
    const saved = localStorage.getItem('bdfl_settings');
    return saved ? JSON.parse(saved) : INITIAL_SETTINGS;
  });

  // UI & Modal States
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [selectedBranchId, setSelectedBranchId] = useState<string>('all');
  const [isAddCustomerOpen, setIsAddCustomerOpen] = useState<boolean>(false);
  const [selectedCustomerForDetail, setSelectedCustomerForDetail] = useState<Customer | null>(null);
  const [isNewLoanAppOpen, setIsNewLoanAppOpen] = useState<boolean>(false);
  const [selectedCustomerForLoan, setSelectedCustomerForLoan] = useState<Customer | null>(null);
  const [selectedAppForDisburse, setSelectedAppForDisburse] = useState<LoanApplication | null>(null);
  const [selectedLoanForDetail, setSelectedLoanForDetail] = useState<Loan | null>(null);
  const [loanForPayment, setLoanForPayment] = useState<Loan | null>(null);
  const [installmentForPayment, setInstallmentForPayment] = useState<LoanInstallment | null>(null);
  const [selectedReceiptForModal, setSelectedReceiptForModal] = useState<PaymentReceipt | null>(null);
  const [selectedLoanForStatement, setSelectedLoanForStatement] = useState<Loan | null>(null);
  const [selectedSanctionApp, setSelectedSanctionApp] = useState<LoanApplication | null>(null);
  const [selectedAgreementApp, setSelectedAgreementApp] = useState<LoanApplication | null>(null);
  const [selectedDocPackageLoan, setSelectedDocPackageLoan] = useState<Loan | null>(null);
  const [isGlobalSearchOpen, setIsGlobalSearchOpen] = useState<boolean>(false);

  // Sync back to local storage
  useEffect(() => { localStorage.setItem('bdfl_branches', JSON.stringify(branches)); }, [branches]);
  useEffect(() => { localStorage.setItem('bdfl_staff', JSON.stringify(staff)); }, [staff]);
  useEffect(() => { localStorage.setItem('bdfl_pincodes', JSON.stringify(pinCodes)); }, [pinCodes]);
  useEffect(() => { localStorage.setItem('bdfl_postoffices', JSON.stringify(postOffices)); }, [postOffices]);
  useEffect(() => { localStorage.setItem('bdfl_customers', JSON.stringify(customers)); }, [customers]);
  useEffect(() => { localStorage.setItem('bdfl_loanproducts', JSON.stringify(loanProducts)); }, [loanProducts]);
  useEffect(() => { localStorage.setItem('bdfl_applications', JSON.stringify(applications)); }, [applications]);
  useEffect(() => { localStorage.setItem('bdfl_loans', JSON.stringify(loans)); }, [loans]);
  useEffect(() => { localStorage.setItem('bdfl_installments', JSON.stringify(installments)); }, [installments]);
  useEffect(() => { localStorage.setItem('bdfl_payments', JSON.stringify(payments)); }, [payments]);
  useEffect(() => { localStorage.setItem('bdfl_receipts', JSON.stringify(receipts)); }, [receipts]);
  useEffect(() => { localStorage.setItem('bdfl_cashtransactions', JSON.stringify(cashTransactions)); }, [cashTransactions]);
  useEffect(() => { localStorage.setItem('bdfl_expenses', JSON.stringify(expenses)); }, [expenses]);
  useEffect(() => { localStorage.setItem('bdfl_crosssell_prods', JSON.stringify(crossSellProducts)); }, [crossSellProducts]);
  useEffect(() => { localStorage.setItem('bdfl_crosssell_enroll', JSON.stringify(crossSellEnrollments)); }, [crossSellEnrollments]);
  useEffect(() => { localStorage.setItem('bdfl_auditlogs', JSON.stringify(auditLogs)); }, [auditLogs]);
  useEffect(() => { localStorage.setItem('bdfl_notifications', JSON.stringify(notifications)); }, [notifications]);
  useEffect(() => { localStorage.setItem('bdfl_settings', JSON.stringify(settings)); }, [settings]);

  // Helper for audit logs
  const logAudit = (
    action: string,
    entityType: AuditLog['entityType'],
    entityId: string,
    prev?: string,
    next?: string
  ) => {
    const newLog: AuditLog = {
      id: `LOG-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'medium' }),
      userId: currentUser.employeeId,
      userName: currentUser.name,
      userRole: currentUser.role,
      action,
      entityType,
      entityId,
      previousValue: prev,
      newValue: next,
      ipAddress: '103.220.14.88',
      userAgent: navigator.userAgent.substring(0, 80),
    };
    setAuditLogs((prevLogs: AuditLog[]) => [newLog, ...prevLogs]);
  };

  // Helper for notifications
  const pushNotification = (
    title: string,
    message: string,
    type: AppNotification['type'] = 'info',
    targetRole: UserRole | 'all' = 'all',
    linkTab?: string
  ) => {
    const newNotif: AppNotification = {
      id: `NOTIF-${Date.now()}`,
      timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
      title,
      message,
      type,
      targetRole,
      read: false,
      linkTab,
    };
    setNotifications((prev: AppNotification[]) => [newNotif, ...prev]);
  };

  // Quick switch role
  const switchRole = (role: UserRole) => {
    const matchingStaff = staff.find(s => s.role === role) || staff[0];
    const updatedUser: User = {
      id: matchingStaff.id,
      name: matchingStaff.name,
      email: matchingStaff.email,
      phone: matchingStaff.phone,
      role: matchingStaff.role,
      employeeId: matchingStaff.employeeId,
      branchId: matchingStaff.branchId,
      branchName: matchingStaff.branchName,
      status: matchingStaff.status,
    };
    setCurrentUser(updatedUser);
    logAudit('USER_SWITCH_ROLE', 'employee', updatedUser.employeeId, currentUser.role, role);
  };

  const login = (emailOrPhone: string, pin: string, role?: UserRole): boolean => {
    const targetStaff = staff.find(
      s => (s.email.toLowerCase() === emailOrPhone.toLowerCase() || s.phone.includes(emailOrPhone))
    ) || (role ? staff.find(s => s.role === role) : staff[0]);

    if (targetStaff) {
      setCurrentUser({
        id: targetStaff.id,
        name: targetStaff.name,
        email: targetStaff.email,
        phone: targetStaff.phone,
        role: targetStaff.role,
        employeeId: targetStaff.employeeId,
        branchId: targetStaff.branchId,
        branchName: targetStaff.branchName,
        status: targetStaff.status,
      });
      logAudit('LOGIN_SUCCESS', 'employee', targetStaff.employeeId, undefined, 'Session started');
      return true;
    }
    return false;
  };

  const logout = () => {
    logAudit('LOGOUT', 'employee', currentUser.employeeId, undefined, 'Session terminated');
  };

  // Register Customer
  const registerCustomer = (customerData: Partial<Customer>): Customer => {
    const newCustNumber = 1000 + customers.length + 1;
    const customerId = `${settings.customerPrefix}-${newCustNumber}`;
    const newCust: Customer = {
      id: `CUST-${Date.now()}`,
      customerId,
      fullName: customerData.fullName || 'Unnamed Customer',
      guardianName: customerData.guardianName || '',
      guardianRelation: customerData.guardianRelation || 'Father',
      dob: customerData.dob || '1990-01-01',
      gender: customerData.gender || 'Male',
      mobile: customerData.mobile || '',
      alternateMobile: customerData.alternateMobile || '',
      addressLine: customerData.addressLine || '',
      village: customerData.village || '',
      postOffice: customerData.postOffice || '',
      pinCode: customerData.pinCode || '732101',
      district: customerData.district || 'Malda',
      state: customerData.state || 'West Bengal',
      occupation: customerData.occupation || 'Self Employed Micro-Enterprise',
      monthlyIncome: customerData.monthlyIncome || 15000,
      monthlyExpenses: customerData.monthlyExpenses || 7000,
      existingEmi: customerData.existingEmi || 0,
      nomineeName: customerData.nomineeName || '',
      nomineeRelation: customerData.nomineeRelation || '',
      nomineeMobile: customerData.nomineeMobile || '',
      bankName: customerData.bankName || 'State Bank of India',
      bankAccountNo: customerData.bankAccountNo || '',
      bankIfsc: customerData.bankIfsc || '',
      bankBranch: customerData.bankBranch || '',
      photoUrl: customerData.photoUrl || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&auto=format&fit=crop&q=80',
      photoCaptureTime: new Date().toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' }),
      photoCapturedByEmpId: currentUser.employeeId,
      signatureUrl: customerData.signatureUrl,
      kycDocuments: customerData.kycDocuments || [],
      kycStatus: customerData.kycStatus || 'verified',
      status: 'active',
      branchId: customerData.branchId || currentUser.branchId,
      createdByEmpId: currentUser.employeeId,
      createdDate: new Date().toISOString().split('T')[0],
      notes: customerData.notes || '',
      totalLoansTaken: 0,
      activeLoanCount: 0,
      totalDisbursedToDate: 0,
      totalRepaidToDate: 0,
      currentOverdueAmount: 0,
    };

    setCustomers((prev: Customer[]) => [newCust, ...prev]);
    logAudit('CREATE_CUSTOMER', 'customer', newCust.customerId, undefined, `Created ${newCust.fullName}`);
    pushNotification(
      'New Customer Registered',
      `${newCust.fullName} (${newCust.customerId}) has been registered by ${currentUser.name}.`,
      'info',
      'all',
      'customers'
    );
    return newCust;
  };

  const updateCustomer = (id: string, customerData: Partial<Customer>) => {
    setCustomers((prev: Customer[]) =>
      prev.map((c: Customer) => {
        if (c.id === id) {
          const updated = { ...c, ...customerData };
          logAudit('UPDATE_CUSTOMER', 'customer', c.customerId, JSON.stringify(c), JSON.stringify(updated));
          return updated;
        }
        return c;
      })
    );
  };

  const archiveCustomer = (id: string, reason?: string) => {
    setCustomers((prev: Customer[]) =>
      prev.map((c: Customer) => {
        if (c.id === id) {
          logAudit('ARCHIVE_CUSTOMER', 'customer', c.customerId, c.status, `archived: ${reason || 'Audit archive'}`);
          return { ...c, status: 'archived' as const };
        }
        return c;
      })
    );
  };

  const verifyAadhaar = (customerId: string, aadhaarNo: string, refToken?: string) => {
    setCustomers((prev: Customer[]) =>
      prev.map(c => {
        if (c.id === customerId || c.customerId === customerId) {
          const updated = {
            ...c,
            aadhaarNo,
            aadhaarVerified: true,
            aadhaarMasked: `XXXX-XXXX-${aadhaarNo.slice(-4)}`,
            aadhaarRefToken: refToken || `UIDAI-OK-${Date.now()}`,
          };
          logAudit('VERIFY_AADHAAR', 'customer', c.customerId, 'Unverified', 'Aadhaar Verified Online');
          return updated;
        }
        return c;
      })
    );
  };

  const verifyPan = (customerId: string, panNo: string) => {
    setCustomers((prev: Customer[]) =>
      prev.map(c => {
        if (c.id === customerId || c.customerId === customerId) {
          const updated = {
            ...c,
            panNo: panNo.toUpperCase(),
            hasPan: true,
            panVerified: true,
            panMasked: `XXXXXX${panNo.slice(-4).toUpperCase()}`,
          };
          logAudit('VERIFY_PAN', 'customer', c.customerId, 'Unverified', `PAN ${panNo.toUpperCase()} Verified`);
          return updated;
        }
        return c;
      })
    );
  };

  const submitForm60 = (customerId: string, declaration: any) => {
    setCustomers((prev: Customer[]) =>
      prev.map(c => {
        if (c.id === customerId || c.customerId === customerId) {
          const updated = {
            ...c,
            hasPan: false,
            form60: {
              ...declaration,
              declarationDate: declaration.declarationDate || new Date().toISOString().split('T')[0],
              verified: true,
            },
          };
          logAudit('SUBMIT_FORM60', 'customer', c.customerId, 'No PAN', 'Form 60 Submitted');
          return updated;
        }
        return c;
      })
    );
  };

  // Create Loan Application
  const createLoanApplication = (appData: Partial<LoanApplication>): LoanApplication => {
    const customer = customers.find((c: Customer) => c.id === appData.customerId);
    const product = loanProducts.find((p: LoanProduct) => p.id === appData.productId) || loanProducts[0];
    const reqAmount = appData.requestedAmount || 10000;
    const tenure = appData.tenureDays ?? product.tenureDays ?? 120;
    const interestRate = appData.interestRate ?? product.flatInterestRate ?? product.interestRate ?? 20;

    const { dailyInstallment } = calculateFlatLoan(reqAmount, interestRate, tenure);

    const eligibilityResult = customer
      ? evaluateLoanEligibility(customer, reqAmount, tenure, product, settings, pinCodes, postOffices, currentUser)
      : undefined;

    const appNo = `BDFL-APP-2026-${String(applications.length + 1).padStart(3, '0')}`;

    const newApp: LoanApplication = {
      id: `APP-${Date.now()}`,
      applicationNo: appNo,
      customerId: appData.customerId || '',
      customerName: customer?.fullName || 'Customer',
      customerPhone: customer?.mobile || '',
      customerPhotoUrl: customer?.photoUrl,
      branchId: customer?.branchId || currentUser.branchId,
      productId: product.id,
      productName: product.name,
      loanCategory: appData.loanCategory || (product.category === 'consumer_loan' ? 'consumer_loan' : 'daily_micro'),
      requestedAmount: reqAmount,
      sanctionedAmount: appData.sanctionedAmount || reqAmount,
      tenureDays: tenure,
      tenureMonths: appData.tenureMonths || product.defaultTenureMonths || 12,
      interestRate,
      purpose: appData.purpose || 'Micro enterprise inventory replenishment',
      monthlyIncome: customer?.monthlyIncome || 20000,
      monthlyExpenses: customer?.monthlyExpenses || 10000,
      existingLiabilities: customer?.existingEmi || 0,
      proposedInstallment: dailyInstallment,
      status: 'submitted',
      eligibilityResult,
      dealerId: appData.dealerId,
      dealerName: appData.dealerName,
      assetName: appData.assetName,
      assetPrice: appData.assetPrice,
      downPaymentAmount: appData.downPaymentAmount,
      financedAmount: appData.financedAmount,
      feeBreakdown: appData.feeBreakdown,
      submittedByEmpId: currentUser.employeeId,
      submittedByName: currentUser.name,
      createdAt: new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }),
      updatedAt: new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }),
    };

    setApplications((prev: LoanApplication[]) => [newApp, ...prev]);
    logAudit('SUBMIT_APPLICATION', 'application', newApp.applicationNo, undefined, `Submitted application for ₹${reqAmount}`);
    pushNotification(
      'New Loan Application',
      `${newApp.customerName} submitted loan application for ₹${reqAmount.toLocaleString('en-IN')}.`,
      'info',
      'branch_manager',
      'loans'
    );
    return newApp;
  };

  const updateApplicationStatus = (
    appId: string,
    status: LoanApplication['status'],
    notes?: string,
    fieldNotes?: string
  ) => {
    setApplications((prev: LoanApplication[]) =>
      prev.map((app: LoanApplication) => {
        if (app.id === appId) {
          const updated: LoanApplication = {
            ...app,
            status,
            updatedAt: new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }),
          };

          if (fieldNotes) {
            updated.fieldVerificationNotes = fieldNotes;
            updated.fieldVerifiedBy = `${currentUser.name} (${currentUser.employeeId})`;
            updated.fieldVerifiedAt = new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
          }

          if (notes) {
            if (status === 'approved' || status === 'sanctioned') {
              updated.approvalNotes = notes;
              updated.approvedByEmpId = currentUser.employeeId;
              updated.approvedByName = currentUser.name;
              updated.approvedAt = new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
            } else if (status === 'rejected') {
              updated.rejectionReason = notes;
            }
          }

          logAudit(
            `APP_${status.toUpperCase()}`,
            'application',
            app.applicationNo,
            app.status,
            `New status: ${status}. Notes: ${notes || ''}`
          );

          pushNotification(
            `Application ${status.toUpperCase()}`,
            `Loan application ${app.applicationNo} (${app.customerName}) is now marked as ${status}.`,
            status === 'approved' || status === 'sanctioned' ? 'success' : status === 'rejected' ? 'alert' : 'info',
            'all',
            'loans'
          );

          return updated;
        }
        return app;
      })
    );
  };

  const reviewApplication = (appId: string, status: LoanApplication['status'], notes?: string) => {
    updateApplicationStatus(appId, status, notes);
  };

  const approveApplication = (appId: string, notes?: string) => {
    updateApplicationStatus(appId, 'approved', notes);
  };

  const rejectApplication = (appId: string, reason: string) => {
    updateApplicationStatus(appId, 'rejected', reason);
  };

  // Disburse Loan
  const disburseLoan = (
    applicationId: string,
    disbursementMethod: Loan['disbursementMethod'],
    assignedAgentId?: string,
    notes?: string
  ): Loan => {
    const app = applications.find((a: LoanApplication) => a.id === applicationId);
    if (!app) throw new Error('Application not found');

    const customer = customers.find((c: Customer) => c.id === app.customerId);
    const branch = branches.find((b: Branch) => b.id === app.branchId) || branches[0];
    const agent = staff.find((s: Employee) => s.id === assignedAgentId) || staff.find((s: Employee) => s.role === 'collection_agent') || staff[0];

    const tenure = app.tenureDays || (app.tenureMonths ? app.tenureMonths * 30 : 120);
    const principalAmount = app.sanctionedAmount || app.requestedAmount;
    const calculation = calculateFlatLoan(principalAmount, app.interestRate, tenure);
    const loanNo = `${settings.loanAccountPrefix}-2026-${String(8800 + loans.length + 1)}`;

    const startDate = new Date();
    const maturityDate = new Date();
    maturityDate.setDate(startDate.getDate() + tenure);

    const newLoan: Loan = {
      id: `LOAN-${Date.now()}`,
      loanAccountNo: loanNo,
      applicationId: app.id,
      customerId: app.customerId,
      customerName: app.customerName,
      customerPhone: app.customerPhone,
      customerAddress: customer?.addressLine || 'Malda, WB',
      customerVillage: customer?.village || 'English Bazar',
      customerPhotoUrl: customer?.photoUrl,
      branchId: branch.id,
      branchName: branch.name,
      assignedEmployeeId: agent.employeeId,
      assignedEmployeeName: agent.name,
      principal: calculation.principal,
      interestRate: calculation.interestRate,
      interestAmount: calculation.interestAmount,
      totalPayable: calculation.totalPayable,
      tenureDays: calculation.tenureDays,
      dailyInstallment: calculation.dailyInstallment,
      finalInstallment: calculation.finalInstallment,
      disbursementDate: startDate.toISOString().split('T')[0],
      maturityDate: maturityDate.toISOString().split('T')[0],
      collectionFrequency: 'Daily',
      disbursementMethod,
      disbursementReference: notes || `DISB-${Date.now().toString().slice(-6)}`,
      disbursedByEmpId: currentUser.employeeId,
      disbursedByName: currentUser.name,
      status: 'active',
      totalPaid: 0,
      totalRemaining: calculation.totalPayable,
      paidInstallmentsCount: 0,
      totalInstallmentsCount: calculation.tenureDays,
      overdueInstallmentsCount: 0,
      overdueAmount: 0,
      daysOverdue: 0,
      createdAt: new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }),
    };

    const newInstallments = generateScheduleForLoan(
      newLoan.id,
      newLoan.loanAccountNo,
      newLoan.customerId,
      newLoan.principal,
      newLoan.interestAmount,
      newLoan.tenureDays,
      newLoan.disbursementDate,
      0,
      0,
      false
    );

    setLoans((prev: Loan[]) => [newLoan, ...prev]);
    setInstallments((prev: LoanInstallment[]) => [...newInstallments, ...prev]);

    setApplications((prev: LoanApplication[]) =>
      prev.map((a: LoanApplication) => (a.id === app.id ? { ...a, status: 'disbursed' as const } : a))
    );

    setCustomers((prev: Customer[]) =>
      prev.map((c: Customer) => {
        if (c.id === app.customerId) {
          return {
            ...c,
            activeLoanCount: (c.activeLoanCount || 0) + 1,
            totalLoansTaken: (c.totalLoansTaken || 0) + 1,
            totalDisbursedToDate: (c.totalDisbursedToDate || 0) + newLoan.principal,
          };
        }
        return c;
      })
    );

    if (disbursementMethod === 'Cash') {
      const cashTx: CashTransaction = {
        id: `CTX-${Date.now()}`,
        branchId: branch.id,
        branchName: branch.name,
        date: new Date().toISOString().split('T')[0],
        type: 'disbursement_outflow',
        amount: newLoan.principal,
        description: `Cash disbursement for loan ${newLoan.loanAccountNo} (${newLoan.customerName})`,
        performedByEmpId: currentUser.employeeId,
        performedByName: currentUser.name,
        referenceId: newLoan.loanAccountNo,
        createdAt: new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }),
      };
      setCashTransactions((prev: CashTransaction[]) => [cashTx, ...prev]);

      setBranches((prev: Branch[]) =>
        prev.map((b: Branch) => (b.id === branch.id ? { ...b, currentCash: Math.max(0, b.currentCash - newLoan.principal) } : b))
      );
    }

    logAudit('DISBURSE_LOAN', 'loan', newLoan.loanAccountNo, undefined, `Disbursed ₹${newLoan.principal} via ${disbursementMethod}`);
    pushNotification(
      'Loan Disbursed',
      `₹${newLoan.principal.toLocaleString('en-IN')} disbursed to ${newLoan.customerName} (${newLoan.loanAccountNo}).`,
      'success',
      'all',
      'loans'
    );

    return newLoan;
  };

  // Record Payment
  const recordPayment = (paymentParams: {
    loanId: string;
    amount: number;
    paymentMethod: PaymentMethod;
    notes?: string;
    installmentId?: string;
  }): PaymentReceipt => {
    const { loanId, amount, paymentMethod, notes, installmentId } = paymentParams;
    const loan = loans.find((l: Loan) => l.id === loanId);
    if (!loan) throw new Error('Loan not found');

    const customer = customers.find((c: Customer) => c.id === loan.customerId);
    const branch = branches.find((b: Branch) => b.id === loan.branchId) || branches[0];
    const collector = currentUser;

    const receiptNo = `${settings.receiptPrefix}-2026-${String(payments.length + 450 + 1).padStart(5, '0')}`;
    const prevOutstanding = loan.totalRemaining;
    const newOutstanding = Math.max(0, prevOutstanding - amount);

    const payment: Payment = {
      id: `PMT-${Date.now()}`,
      receiptNo,
      loanId: loan.id,
      loanAccountNo: loan.loanAccountNo,
      customerId: loan.customerId,
      customerName: loan.customerName,
      amount,
      paymentMethod,
      paymentDate: new Date().toISOString().split('T')[0],
      collectedByEmpId: collector.employeeId,
      collectedByName: collector.name,
      branchId: branch.id,
      branchName: branch.name,
      previousOutstanding: prevOutstanding,
      newOutstanding,
      notes,
      installmentId,
      status: 'success',
      createdAt: new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }),
    };

    setInstallments((prev: LoanInstallment[]) => {
      let remainingPaymentToAllocate = amount;
      return prev.map((inst: LoanInstallment) => {
        if (inst.loanId === loan.id && inst.status !== 'paid' && remainingPaymentToAllocate > 0) {
          const unpaid = inst.remainingAmount;
          if (remainingPaymentToAllocate >= unpaid) {
            remainingPaymentToAllocate -= unpaid;
            return {
              ...inst,
              paidAmount: inst.expectedAmount,
              remainingAmount: 0,
              status: 'paid' as const,
              paymentDate: payment.paymentDate,
              receiptNo: payment.receiptNo,
              collectedByEmpId: collector.employeeId,
              collectedByName: collector.name,
            };
          } else {
            const newPaid = inst.paidAmount + remainingPaymentToAllocate;
            const newRem = inst.expectedAmount - newPaid;
            remainingPaymentToAllocate = 0;
            return {
              ...inst,
              paidAmount: newPaid,
              remainingAmount: newRem,
              status: 'partially_paid' as const,
              paymentDate: payment.paymentDate,
              receiptNo: payment.receiptNo,
              collectedByEmpId: collector.employeeId,
              collectedByName: collector.name,
            };
          }
        }
        return inst;
      });
    });

    const isFullyRepaid = newOutstanding <= 0;

    setLoans((prev: Loan[]) =>
      prev.map((l: Loan) => {
        if (l.id === loan.id) {
          return {
            ...l,
            totalPaid: l.totalPaid + amount,
            totalRemaining: newOutstanding,
            paidInstallmentsCount: Math.min(l.totalInstallmentsCount, l.paidInstallmentsCount + Math.floor(amount / l.dailyInstallment)),
            overdueAmount: Math.max(0, l.overdueAmount - amount),
            lastPaymentDate: payment.paymentDate,
            status: isFullyRepaid ? 'completed' : l.status,
            closedDate: isFullyRepaid ? new Date().toISOString().split('T')[0] : l.closedDate,
          };
        }
        return l;
      })
    );

    setCustomers((prev: Customer[]) =>
      prev.map((c: Customer) => {
        if (c.id === loan.customerId) {
          return {
            ...c,
            totalRepaidToDate: (c.totalRepaidToDate || 0) + amount,
            currentOverdueAmount: Math.max(0, (c.currentOverdueAmount || 0) - amount),
            activeLoanCount: isFullyRepaid ? Math.max(0, (c.activeLoanCount || 1) - 1) : c.activeLoanCount,
          };
        }
        return c;
      })
    );

    if (paymentMethod === 'Cash') {
      const cashTx: CashTransaction = {
        id: `CTX-${Date.now()}`,
        branchId: branch.id,
        branchName: branch.name,
        date: payment.paymentDate,
        type: 'collection_inflow',
        amount,
        description: `Daily collection for ${loan.loanAccountNo} (${loan.customerName})`,
        performedByEmpId: collector.employeeId,
        performedByName: collector.name,
        referenceId: receiptNo,
        createdAt: new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }),
      };
      setCashTransactions((prev: CashTransaction[]) => [cashTx, ...prev]);

      setBranches((prev: Branch[]) =>
        prev.map((b: Branch) => (b.id === branch.id ? { ...b, currentCash: b.currentCash + amount } : b))
      );
    }

    const receipt: PaymentReceipt = {
      id: `RCPT-${Date.now()}`,
      receiptNo,
      paymentId: payment.id,
      loanId: loan.id,
      loanAccountNo: loan.loanAccountNo,
      customerId: loan.customerId,
      customerName: loan.customerName,
      customerPhone: loan.customerPhone,
      customerAddress: loan.customerAddress,
      paymentDate: payment.paymentDate,
      amount,
      paymentMethod,
      collectorName: collector.name,
      collectorEmpId: collector.employeeId,
      branchName: branch.name,
      branchCode: branch.code,
      previousOutstanding: prevOutstanding,
      paymentReceived: amount,
      remainingOutstanding: newOutstanding,
      notes,
      companyName: settings.companyName,
      companyShortName: settings.companyShortName,
    };

    setPayments((prev: Payment[]) => [payment, ...prev]);
    setReceipts((prev: PaymentReceipt[]) => [receipt, ...prev]);
    setSelectedReceiptForModal(receipt);

    logAudit('RECORD_PAYMENT', 'payment', receiptNo, undefined, `Collected ₹${amount} for ${loan.loanAccountNo}`);
    pushNotification(
      'Payment Received',
      `₹${amount.toLocaleString('en-IN')} received for loan ${loan.loanAccountNo} (Receipt: ${receiptNo}).`,
      'success',
      'all',
      'collections'
    );

    return receipt;
  };

  const reversePayment = (paymentId: string, reason: string) => {
    const payment = payments.find((p: Payment) => p.id === paymentId);
    if (!payment) return;

    setPayments((prev: Payment[]) =>
      prev.map((p: Payment) =>
        p.id === paymentId
          ? {
              ...p,
              status: 'reversed' as const,
              reversalReason: reason,
              reversedByEmpId: currentUser.employeeId,
            }
          : p
      )
    );

    setLoans((prev: Loan[]) =>
      prev.map((l: Loan) => {
        if (l.id === payment.loanId) {
          return {
            ...l,
            totalPaid: Math.max(0, l.totalPaid - payment.amount),
            totalRemaining: l.totalRemaining + payment.amount,
          };
        }
        return l;
      })
    );

    logAudit('REVERSE_PAYMENT', 'payment', payment.receiptNo, 'success', `Reversed: ${reason}`);
    pushNotification(
      'Payment Reversed',
      `Receipt ${payment.receiptNo} of ₹${payment.amount} has been reversed. Reason: ${reason}`,
      'alert',
      'all',
      'collections'
    );
  };

  const closeLoan = (loanId: string, reason: string) => {
    setLoans((prev: Loan[]) =>
      prev.map((l: Loan) => {
        if (l.id === loanId) {
          return {
            ...l,
            status: 'closed' as const,
            closedDate: new Date().toISOString().split('T')[0],
            closureNotes: reason,
          };
        }
        return l;
      })
    );
    logAudit('CLOSE_LOAN', 'loan', loanId, undefined, `Loan manually closed. Reason: ${reason}`);
  };

  // Expenses
  const recordExpense = (expenseData: Partial<Expense>): Expense => {
    const branch = branches.find((b: Branch) => b.id === expenseData.branchId) || branches[0];
    const expNo = `BDFL-EXP-2026-${String(expenses.length + 1).padStart(3, '0')}`;
    const newExp: Expense = {
      id: `EXP-${Date.now()}`,
      expenseNo: expNo,
      branchId: branch.id,
      branchName: branch.name,
      date: expenseData.date || new Date().toISOString().split('T')[0],
      category: expenseData.category || 'Tea & Refreshment',
      amount: expenseData.amount || 0,
      description: expenseData.description || '',
      paidByEmpId: currentUser.employeeId,
      paidByName: currentUser.name,
      status: currentUser.role === 'super_admin' || currentUser.role === 'branch_manager' ? 'approved' : 'pending',
      approvedByEmpId: currentUser.role === 'super_admin' ? currentUser.employeeId : undefined,
      approvedByName: currentUser.role === 'super_admin' ? currentUser.name : undefined,
      createdAt: new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }),
    };

    setExpenses((prev: Expense[]) => [newExp, ...prev]);

    if (newExp.status === 'approved') {
      const cashTx: CashTransaction = {
        id: `CTX-${Date.now()}`,
        branchId: branch.id,
        branchName: branch.name,
        date: newExp.date,
        type: 'expense_outflow',
        amount: newExp.amount,
        description: `Expense: ${newExp.category} - ${newExp.description}`,
        performedByEmpId: currentUser.employeeId,
        performedByName: currentUser.name,
        referenceId: newExp.expenseNo,
        createdAt: new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }),
      };
      setCashTransactions((prev: CashTransaction[]) => [cashTx, ...prev]);
      setBranches((prev: Branch[]) =>
        prev.map((b: Branch) => (b.id === branch.id ? { ...b, currentCash: Math.max(0, b.currentCash - newExp.amount) } : b))
      );
    }

    logAudit('RECORD_EXPENSE', 'expense', newExp.expenseNo, undefined, `₹${newExp.amount} for ${newExp.category}`);
    return newExp;
  };

  const approveExpense = (expenseId: string) => {
    setExpenses((prev: Expense[]) =>
      prev.map((exp: Expense) => {
        if (exp.id === expenseId) {
          const updated = {
            ...exp,
            status: 'approved' as const,
            approvedByEmpId: currentUser.employeeId,
            approvedByName: currentUser.name,
          };
          const cashTx: CashTransaction = {
            id: `CTX-${Date.now()}`,
            branchId: exp.branchId,
            branchName: exp.branchName,
            date: exp.date,
            type: 'expense_outflow',
            amount: exp.amount,
            description: `Approved Expense: ${exp.category} - ${exp.description}`,
            performedByEmpId: currentUser.employeeId,
            performedByName: currentUser.name,
            referenceId: exp.expenseNo,
            createdAt: new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }),
          };
          setCashTransactions((prevCtx: CashTransaction[]) => [cashTx, ...prevCtx]);
          setBranches((prevB: Branch[]) =>
            prevB.map((b: Branch) => (b.id === exp.branchId ? { ...b, currentCash: Math.max(0, b.currentCash - exp.amount) } : b))
          );
          return updated;
        }
        return exp;
      })
    );
    logAudit('APPROVE_EXPENSE', 'expense', expenseId, 'pending', 'approved');
  };

  const recordCashTransaction = (data: Partial<CashTransaction>) => {
    const branch = branches.find((b: Branch) => b.id === data.branchId) || branches[0];
    const newTx: CashTransaction = {
      id: `CTX-${Date.now()}`,
      branchId: branch.id,
      branchName: branch.name,
      date: data.date || new Date().toISOString().split('T')[0],
      type: data.type || 'opening',
      amount: data.amount || 0,
      description: data.description || 'Manual Cash Adjustment',
      performedByEmpId: currentUser.employeeId,
      performedByName: currentUser.name,
      createdAt: new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }),
    };

    setCashTransactions((prev: CashTransaction[]) => [newTx, ...prev]);
    logAudit('CASH_TRANSACTION', 'branch', branch.id, undefined, `${newTx.type}: ₹${newTx.amount}`);
  };

  const reconcileBranchCash = (branchId: string, countedCash: number, notes?: string) => {
    const branch = branches.find((b: Branch) => b.id === branchId);
    if (!branch) return;

    const diff = countedCash - branch.currentCash;
    setBranches((prev: Branch[]) =>
      prev.map((b: Branch) => (b.id === branchId ? { ...b, currentCash: countedCash } : b))
    );

    recordCashTransaction({
      branchId,
      amount: Math.abs(diff),
      type: diff >= 0 ? 'transfer_in' : 'transfer_out',
      description: `Daily Drawer Reconciliation: counted ₹${countedCash} vs system ₹${branch.currentCash}. Notes: ${notes || ''}`,
    });

    logAudit('RECONCILE_CASH', 'branch', branchId, `System: ${branch.currentCash}`, `Counted: ${countedCash}`);
    pushNotification(
      'Cash Reconciliation Complete',
      `Branch ${branch.name} cash drawer verified. Closing physical cash: ₹${countedCash.toLocaleString('en-IN')}`,
      'success',
      'accountant',
      'finance'
    );
  };

  // Geography
  const addPinCode = (pinData: Partial<PinCodeRecord>) => {
    const newRecord: PinCodeRecord = {
      id: `PIN-${Date.now()}`,
      pinCode: pinData.pinCode || '732101',
      district: pinData.district || 'Malda',
      state: pinData.state || 'West Bengal',
      block: pinData.block || 'English Bazar',
      active: pinData.active !== undefined ? pinData.active : true,
    };
    setPinCodes((prev: PinCodeRecord[]) => [newRecord, ...prev]);
    logAudit('ADD_PINCODE', 'setting', newRecord.pinCode, undefined, `Added ${newRecord.pinCode}`);
  };

  const togglePinCode = (id: string) => {
    setPinCodes((prev: PinCodeRecord[]) =>
      prev.map((p: PinCodeRecord) => (p.id === id ? { ...p, active: !p.active } : p))
    );
  };

  const addPostOffice = (poData: Partial<PostOfficeRecord>) => {
    const newPO: PostOfficeRecord = {
      id: `PO-${Date.now()}`,
      pinCode: poData.pinCode || '732101',
      postOfficeName: poData.postOfficeName || 'Malda H.O',
      postOfficeType: poData.postOfficeType || 'Head Office (H.O)',
      district: poData.district || 'Malda',
      state: poData.state || 'West Bengal',
      active: poData.active !== undefined ? poData.active : true,
    };
    setPostOffices((prev: PostOfficeRecord[]) => [newPO, ...prev]);
    logAudit('ADD_POST_OFFICE', 'setting', newPO.postOfficeName, undefined, `Added ${newPO.postOfficeName}`);
  };

  const togglePostOffice = (id: string) => {
    setPostOffices((prev: PostOfficeRecord[]) =>
      prev.map((po: PostOfficeRecord) => (po.id === id ? { ...po, active: !po.active } : po))
    );
  };

  // Products
  const addLoanProduct = (productData: Partial<LoanProduct>) => {
    const newProd: LoanProduct = {
      id: `PROD-${Date.now()}`,
      code: productData.code || `PROD-${loanProducts.length + 1}`,
      name: productData.name || 'New Micro Loan',
      interestType: 'Flat',
      flatInterestRate: productData.flatInterestRate || 20,
      tenureDays: productData.tenureDays || 120,
      collectionFrequency: 'Daily',
      minAmount: productData.minAmount || 5000,
      maxAmount: productData.maxAmount || 20000,
      processingFeePercent: productData.processingFeePercent || 2,
      description: productData.description || '120-Day Daily Microfinance Product',
      active: true,
    };
    setLoanProducts((prev: LoanProduct[]) => [newProd, ...prev]);
    logAudit('ADD_PRODUCT', 'setting', newProd.code, undefined, `Added ${newProd.name}`);
  };

  const updateLoanProduct = (id: string, productData: Partial<LoanProduct>) => {
    setLoanProducts((prev: LoanProduct[]) =>
      prev.map((p: LoanProduct) => (p.id === id ? { ...p, ...productData } : p))
    );
    logAudit('UPDATE_PRODUCT', 'setting', id, undefined, JSON.stringify(productData));
  };

  // Cross Sell
  const enrollCrossSell = (customerId: string, productId: string) => {
    const customer = customers.find((c: Customer) => c.id === customerId);
    const prod = crossSellProducts.find((p: CrossSellProduct) => p.id === productId);
    if (!customer || !prod) return;

    const newEnroll: CrossSellEnrollment = {
      id: `CSE-${Date.now()}`,
      customerId: customer.id,
      customerName: customer.fullName,
      productId: prod.id,
      productName: prod.name,
      category: prod.category,
      premiumAmount: prod.premiumOrDeposit ?? prod.price ?? 0,
      coverageAmount: prod.coverageOrLimit ?? 0,
      enrolledDate: new Date().toISOString().split('T')[0],
      status: 'active',
      enrolledByEmpId: currentUser.employeeId,
    };

    setCrossSellEnrollments((prev: CrossSellEnrollment[]) => [newEnroll, ...prev]);
    logAudit('ENROLL_CROSS_SELL', 'customer', customer.customerId, undefined, `Enrolled in ${prod.name}`);
    pushNotification(
      'Cross-Sell Enrolled',
      `${customer.fullName} successfully enrolled in ${prod.name}.`,
      'success',
      'all',
      'crosssell'
    );
  };

  const updateSettings = (newSettings: Partial<SystemSettings>) => {
    setSettings((prev: SystemSettings) => ({ ...prev, ...newSettings }));
    logAudit('UPDATE_SETTINGS', 'setting', 'SYSTEM', undefined, JSON.stringify(newSettings));
  };

  const markNotificationRead = (id: string) => {
    setNotifications((prev: AppNotification[]) =>
      prev.map((n: AppNotification) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev: AppNotification[]) => prev.map((n: AppNotification) => ({ ...n, read: true })));
  };

  const resetToFreshState = () => {
    setCustomers([]);
    setApplications([]);
    setLoans([]);
    setInstallments([]);
    setPayments([]);
    setReceipts([]);
    setCashTransactions([]);
    setExpenses([]);
    setCrossSellEnrollments([]);
    setAuditLogs(INITIAL_AUDIT_LOGS);
    setNotifications(INITIAL_NOTIFICATIONS);
    localStorage.removeItem('bdfl_customers');
    localStorage.removeItem('bdfl_applications');
    localStorage.removeItem('bdfl_loans');
    localStorage.removeItem('bdfl_installments');
    localStorage.removeItem('bdfl_payments');
    localStorage.removeItem('bdfl_receipts');
    localStorage.removeItem('bdfl_cashtransactions');
    localStorage.removeItem('bdfl_expenses');
    localStorage.removeItem('bdfl_crosssell_enroll');
    pushNotification('Clean State Initialized', 'Database reset to clean production state.', 'info', 'all');
  };

  const loadSampleProductionSet = () => {
    resetToDemoData();
    pushNotification('Standard Set Active', 'Production reference records active.', 'success', 'all');
  };

  const resetToDemoData = () => {
    setBranches(INITIAL_BRANCHES);
    setStaff(INITIAL_STAFF);
    setPinCodes(INITIAL_PIN_CODES);
    setPostOffices(INITIAL_POST_OFFICES);
    setCustomers(INITIAL_CUSTOMERS);
    setLoanProducts(INITIAL_LOAN_PRODUCTS);
    setApplications(INITIAL_APPLICATIONS);
    setLoans(INITIAL_LOANS);
    setInstallments(INITIAL_INSTALLMENTS);
    setPayments(INITIAL_PAYMENTS);
    setReceipts(INITIAL_RECEIPTS);
    setCashTransactions(INITIAL_CASH_TRANSACTIONS);
    setExpenses(INITIAL_EXPENSES);
    setCrossSellProducts(INITIAL_CROSS_SELL_PRODUCTS);
    setCrossSellEnrollments(INITIAL_CROSS_SELL_ENROLLMENTS);
    setAuditLogs(INITIAL_AUDIT_LOGS);
    setNotifications(INITIAL_NOTIFICATIONS);
    setSettings(INITIAL_SETTINGS);
    localStorage.clear();
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        setCurrentUser,
        switchRole,
        login,
        logout,

        branches,
        staff,
        pinCodes,
        postOffices,
        customers,
        loanProducts,
        applications,
        loans,
        installments,
        payments,
        receipts,
        cashTransactions,
        expenses,
        dealers,
        consumerProducts,
        crossSellProducts,
        crossSellEnrollments,
        auditLogs,
        notifications,
        settings,

        activeTab,
        setActiveTab,
        selectedBranchId,
        setSelectedBranchId,
        isDarkMode,
        toggleDarkMode,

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
        isGlobalSearchOpen,
        setIsGlobalSearchOpen,

        registerCustomer,
        updateCustomer,
        archiveCustomer,
        verifyAadhaar,
        verifyPan,
        submitForm60,

        createLoanApplication,
        updateApplicationStatus,
        reviewApplication,
        approveApplication,
        rejectApplication,
        disburseLoan,

        recordPayment,
        reversePayment,
        closeLoan,

        recordExpense,
        approveExpense,

        recordCashTransaction,
        reconcileBranchCash,

        addPinCode,
        togglePinCode,
        addPostOffice,
        togglePostOffice,

        addLoanProduct,
        updateLoanProduct,

        enrollCrossSell,
        updateSettings,

        markNotificationRead,
        markAllNotificationsRead,
        resetToDemoData,
        resetToFreshState,
        loadSampleProductionSet,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
