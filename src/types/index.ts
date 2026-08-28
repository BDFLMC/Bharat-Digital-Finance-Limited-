export type UserRole = 'super_admin' | 'branch_manager' | 'loan_officer' | 'collection_agent' | 'accountant';

export type LoanCategory = 'daily_micro' | 'consumer_loan' | 'business' | 'all' | string;
export type CrossSellTier = '₹250–₹399' | '₹400–₹699' | '₹700–₹999' | '₹1,000–₹1,699' | string;
export type KycOverallStatus = 'not_started' | 'verified' | 'pending' | 'rejected' | 'incomplete' | 'manual_review';

export interface Form60Declaration {
  declarantName?: string;
  declarantAddress?: string;
  dob?: string;
  fatherName?: string;
  mobile?: string;
  amountOfTransaction?: number;
  natureOfTransaction?: string;
  agriculturalIncome?: number;
  otherIncome?: number;
  hasAppliedForPan?: boolean;
  panApplied?: boolean;
  ackNumber?: string;
  panApplicationAckNo?: string;
  declarationDate: string;
  declarationPlace?: string;
  verified: boolean;
  reason?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  employeeId: string;
  branchId: string;
  branchName: string;
  avatar?: string;
  status: 'active' | 'inactive';
}

export interface Branch {
  id: string;
  code: string;
  name: string;
  district: string;
  state: string;
  address: string;
  pinCode: string;
  managerId: string;
  managerName: string;
  phone: string;
  status: 'active' | 'inactive';
  openingCash: number;
  currentCash: number;
  createdAt: string;
}

export interface Employee {
  id: string;
  employeeId: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  branchId: string;
  branchName: string;
  joiningDate: string;
  status: 'active' | 'inactive';
  assignedCustomerCount?: number;
  assignedLoanCount?: number;
  todayTarget?: number;
  todayCollected?: number;
  collectionEfficiency?: number;
}

export interface PinCodeRecord {
  id: string;
  pinCode: string;
  district: string;
  state: string;
  active: boolean;
  block: string;
}

export interface PostOfficeRecord {
  id: string;
  pinCode: string;
  postOfficeName: string;
  postOfficeType: 'Head Office (H.O)' | 'Sub Office (S.O)' | 'Branch Office (B.O)';
  district: string;
  state: string;
  active: boolean;
}

export type CustomerStatus = 'active' | 'inactive' | 'blocked' | 'archived';

export interface CustomerDocument {
  id: string;
  type: 'Aadhaar Card' | 'PAN Card' | 'Voter ID' | 'Ration Card' | 'Bank Passbook' | 'Electricity Bill';
  docNumber: string;
  fileUrl: string;
  verified: boolean;
  uploadedAt: string;
}

export interface Customer {
  id: string;
  customerId: string; // e.g. BDFL-CUST-1001
  fullName: string;
  guardianName: string; // Father's or Mother's or Spouse name
  guardianRelation: 'Father' | 'Mother' | 'Spouse' | 'Guardian';
  dob: string;
  gender: 'Male' | 'Female' | 'Other';
  mobile: string;
  alternateMobile?: string;
  addressLine: string;
  village: string;
  postOffice: string;
  pinCode: string;
  district: string;
  state: string;
  occupation: string;
  incomeSource?: string;
  monthlyIncome: number;
  monthlyExpenses: number;
  existingEmi: number;
  existingLiabilities?: number;
  otherMonthlyObligations?: number;
  existingLoanCount?: number;
  nomineeName: string;
  nomineeRelation: string;
  nomineeMobile?: string;
  bankName: string;
  bankAccountNo: string;
  bankIfsc: string;
  bankBranch: string;
  photoUrl: string;
  photoCaptureTime?: string;
  photoCapturedByEmpId?: string;
  signatureUrl?: string;
  aadhaarNo?: string;
  aadhaarVerified?: boolean;
  aadhaarMasked?: string;
  aadhaarNameAsPerDoc?: string;
  aadhaarRefToken?: string;
  hasPan?: boolean;
  panNo?: string;
  panVerified?: boolean;
  panMasked?: string;
  panNameAsPerDoc?: string;
  form60?: Form60Declaration;
  kycDocuments: CustomerDocument[];
  kycChecklist?: {
    aadhaarChecked: boolean;
    panOrForm60Checked: boolean;
    photoChecked: boolean;
    addressChecked: boolean;
    signatureChecked: boolean;
    bankChecked: boolean;
    documentsChecked: boolean;
  };
  kycScore?: number;
  kycStatus: KycOverallStatus;
  status: CustomerStatus;
  branchId: string;
  createdByEmpId: string;
  createdDate: string;
  notes?: string;
  totalLoansTaken: number;
  activeLoanCount: number;
  totalDisbursedToDate: number;
  totalRepaidToDate: number;
  currentOverdueAmount: number;
}

export interface LoanProduct {
  id: string;
  code: string;
  name: string;
  category?: 'daily_micro' | 'consumer_loan' | 'business' | string;
  interestType: 'Flat' | 'Reducing';
  interestRate?: number;
  flatInterestRate?: number; // e.g. 20%
  tenureDays?: number; // default 120
  tenureMonthsOptions?: number[];
  defaultTenureMonths?: number;
  collectionFrequency: 'Daily' | 'Weekly' | 'Monthly';
  minAmount: number;
  maxAmount: number;
  defaultDownPaymentPercent?: number;
  processingFeePercent: number;
  collectionFeePercent?: number;
  gstPercent?: number;
  description: string;
  active: boolean;
}

export type LoanApplicationStatus =
  | 'draft'
  | 'submitted'
  | 'under_review'
  | 'verification_pending'
  | 'approved'
  | 'sanctioned'
  | 'agreement_pending'
  | 'agreement_signed'
  | 'rejected'
  | 'disbursed'
  | 'completed'
  | 'closed'
  | 'cancelled';

export interface EligibilityCheckItem {
  ruleName: string;
  category?: string;
  passed: boolean;
  scoreOrValue: string;
  threshold: string;
  reason?: string;
}

export interface LoanFeeBreakdown {
  sanctionedAmount: number;
  processingFee: number;
  processingFeePercent: number;
  collectionFee: number;
  collectionFeePercent: number;
  feeSubtotal: number;
  gstAmount: number;
  gstPercent: number;
  otherDeductions: number;
  totalDeductions: number;
  netDisbursement: number;
}

export interface AffordabilityEvaluation {
  monthlyIncome: number;
  maxAffordableEmi: number;
  proposedMonthlyEmi: number;
  existingEmi: number;
  existingLiabilities: number;
  householdExpenses: number;
  totalMonthlyObligations: number;
  netDisposableIncome: number;
  dtiPercent: number;
  status: 'pass' | 'manual_review' | 'fail';
  isAffordable?: boolean;
  verdictMessage: string;
}

export interface EligibilityPillarResult {
  passed: boolean;
  pass?: boolean;
  message?: string;
  status?: boolean | string;
  details?: string;
}

export interface EligibilityResult {
  status: 'eligible' | 'manual_review' | 'not_eligible';
  decision?: 'APPROVE' | 'MANUAL_REVIEW' | 'REJECT' | 'APPROVED' | 'REVIEW_REQUIRED' | 'REJECTED';
  score: number;
  maxScore: number;
  affordability?: AffordabilityEvaluation;
  checks: EligibilityCheckItem[];
  rejectionReasons?: string[];
  pillar1_kyc?: EligibilityPillarResult;
  pillar2_affordability?: EligibilityPillarResult;
  pillar3_territory?: EligibilityPillarResult;
  pillar4_activeLoans?: EligibilityPillarResult;
  pillar5_authority?: EligibilityPillarResult;
  evaluatedAt: string;
}

export interface LoanApplication {
  id: string;
  applicationNo: string; // e.g. BDFL-APP-2026-001
  customerId: string;
  customerName: string;
  customerPhone: string;
  customerPhotoUrl?: string;
  branchId?: string;
  productId: string;
  productName: string;
  loanCategory?: 'daily_micro' | 'consumer_loan' | string;
  requestedAmount: number;
  sanctionedAmount?: number;
  tenureDays?: number;
  tenureMonths?: number;
  interestRate: number; // e.g. 20%
  interestMethod?: 'Flat' | 'Reducing' | string;
  collectionFrequency?: string;
  purpose: string;
  monthlyIncome?: number;
  monthlyExpenses?: number;
  existingLiabilities?: number;
  proposedInstallment: number;
  sanctionLetterNo?: string;
  sanctionDate?: string;
  agreementId?: string;
  agreementVersion?: string;
  dealerId?: string;
  dealerName?: string;
  assetName?: string;
  consumerProductId?: string;
  consumerProductName?: string;
  assetBrand?: string;
  assetModel?: string;
  assetPrice?: number;
  productPrice?: number;
  downPaymentPercent?: number;
  downPaymentAmount?: number;
  financedAmount?: number;
  invoiceNumber?: string;
  downPaymentReceived?: boolean;
  feeBreakdown?: LoanFeeBreakdown;
  totalInstallmentsCount?: number;
  totalPayableAmount?: number;
  totalInterestAmount?: number;
  status: LoanApplicationStatus;
  eligibilityResult?: EligibilityResult;
  fieldVerificationNotes?: string;
  fieldVerifiedBy?: string;
  fieldVerifiedAt?: string;
  approvalNotes?: string;
  approvedByEmpId?: string;
  approvedByName?: string;
  approvedAt?: string;
  rejectionReason?: string;
  submittedByEmpId: string;
  submittedByName: string;
  createdAt: string;
  updatedAt: string;
}

export type LoanStatus = 'active' | 'completed' | 'closed' | 'defaulted' | 'waived';

export interface Loan {
  id: string;
  loanAccountNo: string; // e.g. BDFL-LOAN-2026-8801
  applicationId: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  customerVillage: string;
  customerPhotoUrl?: string;
  branchId: string;
  branchName: string;
  assignedEmployeeId: string;
  assignedEmployeeName: string;
  productId?: string;
  productName?: string;
  loanCategory?: 'daily_micro' | 'consumer_loan' | string;
  principal: number;
  interestRate: number;
  interestAmount: number;
  totalPayable: number;
  tenureDays: number;
  tenureMonths?: number;
  dailyInstallment: number;
  installmentAmount?: number;
  finalInstallment: number;
  disbursementDate: string;
  maturityDate: string;
  collectionFrequency: 'Daily' | 'Weekly' | 'Monthly';
  disbursementMethod: 'Cash' | 'Bank Transfer (NEFT/IMPS)' | 'UPI Direct';
  disbursementReference?: string;
  disbursedByEmpId: string;
  disbursedByName: string;
  dealerId?: string;
  dealerName?: string;
  sanctionLetterNo?: string;
  interestMethod?: string;
  productPrice?: number;
  downPaymentAmount?: number;
  consumerProductName?: string;
  feeBreakdown?: LoanFeeBreakdown;
  status: LoanStatus;
  totalPaid: number;
  totalRemaining: number;
  paidInstallmentsCount: number;
  totalInstallmentsCount: number;
  overdueInstallmentsCount: number;
  overdueAmount: number;
  daysOverdue: number;
  lastPaymentDate?: string;
  closedDate?: string;
  closureNotes?: string;
  createdAt: string;
}

export type InstallmentStatus = 'pending' | 'partially_paid' | 'paid' | 'missed' | 'overdue' | 'waived' | 'adjusted';

export interface LoanInstallment {
  id: string;
  loanId: string;
  loanAccountNo: string;
  customerId: string;
  installmentNo: number; // 1 to 120
  dueDate: string; // YYYY-MM-DD
  expectedAmount: number;
  paidAmount: number;
  remainingAmount: number;
  status: InstallmentStatus;
  paymentDate?: string;
  receiptNo?: string;
  collectedByEmpId?: string;
  collectedByName?: string;
  notes?: string;
}

export type PaymentMethod = 'Cash' | 'Bank Transfer (NEFT/IMPS)' | 'UPI' | 'QR Collection';

export interface Payment {
  id: string;
  receiptNo: string; // e.g. BDFL-RCPT-2026-00452
  loanId: string;
  loanAccountNo: string;
  customerId: string;
  customerName: string;
  amount: number;
  paymentMethod: PaymentMethod;
  paymentDate: string;
  collectedByEmpId: string;
  collectedByName: string;
  branchId: string;
  branchName: string;
  previousOutstanding: number;
  newOutstanding: number;
  notes?: string;
  installmentId?: string;
  status: 'success' | 'reversed';
  reversalReason?: string;
  reversedByEmpId?: string;
  createdAt: string;
}

export interface PaymentReceipt {
  id: string;
  receiptNo: string;
  paymentId: string;
  loanId: string;
  loanAccountNo: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  paymentDate: string;
  amount: number;
  paymentMethod: PaymentMethod;
  collectorName: string;
  collectorEmpId: string;
  branchName: string;
  branchCode: string;
  previousOutstanding: number;
  paymentReceived: number;
  remainingOutstanding: number;
  installmentNo?: number;
  notes?: string;
  companyName: string;
  companyShortName: string;
}

export interface StatementEntry {
  id: string;
  date: string;
  description: string;
  type: 'disbursement' | 'repayment' | 'adjustment' | 'waiver' | 'penalty';
  debit: number; // Increases outstanding (disbursement)
  credit: number; // Decreases outstanding (payments)
  balance: number; // Running balance
  receiptNo?: string;
  reference?: string;
}

export interface CashTransaction {
  id: string;
  branchId: string;
  branchName: string;
  date: string;
  type: 'opening' | 'collection_inflow' | 'disbursement_outflow' | 'expense_outflow' | 'transfer_in' | 'transfer_out';
  amount: number;
  description: string;
  performedByEmpId: string;
  performedByName: string;
  referenceId?: string;
  createdAt: string;
}

export interface Expense {
  id: string;
  expenseNo: string;
  branchId: string;
  branchName: string;
  date: string;
  category: 'Branch Rent' | 'Stationery & Printing' | 'Fuel & Travel' | 'Tea & Refreshment' | 'Utilities & Internet' | 'Software & Tech' | 'Miscellaneous';
  amount: number;
  description: string;
  paidByEmpId: string;
  paidByName: string;
  approvedByEmpId?: string;
  approvedByName?: string;
  receiptRef?: string;
  status: 'approved' | 'pending' | 'rejected';
  createdAt: string;
}

export interface DealerVendor {
  id: string;
  dealerCode: string;
  dealerName: string;
  shopName: string;
  category: string;
  gstin: string;
  mobile: string;
  email: string;
  address: string;
  district: string;
  bankName: string;
  accountNo: string;
  ifsc: string;
  status: 'active' | 'inactive';
}

export interface ConsumerProductAsset {
  id: string;
  productCode?: string;
  name?: string;
  productName?: string;
  category: string;
  brand: string;
  model: string;
  mrp: number;
  price?: number;
  salePrice?: number;
  dealerPrice?: number;
  dealerId: string;
  dealerName: string;
  imageUrl: string;
  specifications: string;
  inStock: boolean;
}

export interface CrossSellProduct {
  id: string;
  code: string;
  name: string;
  tier?: string;
  category: string;
  description: string;
  price?: number;
  premiumOrDeposit?: number;
  coverageOrLimit?: number;
  validityMonths?: number;
  features?: string[];
  recommendedLoanCategory?: 'daily_micro' | 'consumer_loan' | 'all';
  recommendedMinLoan?: number;
  commission?: number;
  eligibilityMinIncome?: number;
  providerName?: string;
  terms?: string;
  product?: CrossSellProduct;
  recommendedReason?: string;
  active: boolean;
}

export interface CrossSellEnrollment {
  id: string;
  customerId: string;
  customerName: string;
  productId: string;
  productName: string;
  category: string;
  price?: number;
  premiumAmount?: number;
  coverageAmount?: number;
  enrolledDate: string;
  status: 'active' | 'lapsed' | 'claimed';
  enrolledByEmpId: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  action: string;
  entityType: 'customer' | 'loan' | 'application' | 'payment' | 'expense' | 'setting' | 'branch' | 'employee';
  entityId: string;
  previousValue?: string;
  newValue?: string;
  ipAddress: string;
  userAgent: string;
}

export interface AppNotification {
  id: string;
  timestamp: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'alert';
  targetRole?: UserRole | 'all';
  targetBranchId?: string;
  read: boolean;
  linkTab?: string;
}

export interface SystemSettings {
  companyName: string;
  companyShortName: string;
  tagline: string;
  regAddress: string;
  supportPhone: string;
  supportEmail: string;
  cinNumber: string;
  rbiRegistrationNo: string;
  defaultProcessingFeePercent?: number;
  defaultCollectionFeePercent?: number;
  defaultGstPercent?: number;
  maxEmiAffordabilityPercent?: number;
  maxDtiRatioPercent?: number;
  defaultConsumerDownPaymentPercent?: number;
  consumerTenuresEnabled?: Record<number, boolean>;
  approvalLimits?: {
    loan_officer?: number;
    branch_manager?: number;
    regional_manager?: number;
    super_admin?: number;
    accountant?: number;
    collection_agent?: number;
    [key: string]: number | undefined;
  };
  defaultFlatInterestRate: number; // 20
  defaultTenureDays: number; // 120
  collectionFrequency: 'Daily' | 'Weekly';
  minLoanAmount: number; // 5000
  maxLoanAmount: number; // 50000
  maxActiveLoansPerCustomer: number; // 1
  minCustomerAge: number; // 18
  maxCustomerAge: number; // 65
  penaltyGraceDays: number; // 3
  penaltyRatePercent: number; // 0 (default 0 as per instructions unless configured)
  workingDays: 'All 7 Days' | 'Mon - Sat (6 Days)' | 'Mon - Fri (5 Days)';
  receiptPrefix: string;
  loanAccountPrefix: string;
  customerPrefix: string;
}
