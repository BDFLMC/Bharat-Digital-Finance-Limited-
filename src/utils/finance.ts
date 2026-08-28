import {
  Customer,
  LoanProduct,
  SystemSettings,
  EligibilityResult,
  EligibilityCheckItem,
  PinCodeRecord,
  PostOfficeRecord,
  LoanFeeBreakdown,
  AffordabilityEvaluation,
  LoanApplication,
  User,
  CrossSellProduct,
} from '../types';

/**
 * Format currency in Indian Rupees format (e.g., ₹1,20,000 or ₹100.00)
 */
export function formatINR(amount: number, showDecimals: boolean = false): string {
  if (isNaN(amount) || amount === null || amount === undefined) return '₹0';
  const rounded = showDecimals ? amount.toFixed(2) : Math.round(amount).toString();
  const parts = rounded.split('.');
  let integerPart = parts[0];
  const decimalPart = parts.length > 1 ? '.' + parts[1] : '';

  const isNegative = integerPart.startsWith('-');
  if (isNegative) integerPart = integerPart.substring(1);

  const lastThree = integerPart.substring(integerPart.length - 3);
  const otherNumbers = integerPart.substring(0, integerPart.length - 3);
  let formatted = '';
  if (otherNumbers !== '') {
    formatted = otherNumbers.replace(/\B(?=(\d{2})+(?!\d))/g, ',') + ',' + lastThree;
  } else {
    formatted = lastThree;
  }

  return (isNegative ? '-₹' : '₹') + formatted + decimalPart;
}

/**
 * Mask Aadhaar Number (e.g., 849210485920 -> XXXX XXXX 5920)
 */
export function maskAadhaar(aadhaar: string): string {
  if (!aadhaar) return 'XXXX XXXX XXXX';
  const clean = aadhaar.replace(/\s+/g, '');
  if (clean.length < 4) return 'XXXX XXXX ' + clean;
  const lastFour = clean.slice(-4);
  return `XXXX XXXX ${lastFour}`;
}

/**
 * Mask PAN Number (e.g., ABCDE1234F -> ABCDE****F)
 */
export function maskPan(pan: string): string {
  if (!pan) return 'ABCDE****F';
  const clean = pan.trim().toUpperCase();
  if (clean.length < 6) return clean;
  const prefix = clean.substring(0, 5);
  const suffix = clean.slice(-1);
  return `${prefix}****${suffix}`;
}

/**
 * Calculate Customer Age from DOB string (YYYY-MM-DD)
 */
export function calculateAge(dobString: string): number {
  if (!dobString) return 0;
  const birthDate = new Date(dobString);
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const m = today.getMonth() - birthDate.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  return isNaN(age) ? 0 : age;
}

/**
 * Production Loan Fee & 18% GST Deduction Breakdown
 * Formula:
 * - Processing Fee = Sanctioned Amount * 5% (default)
 * - Collection Fee = Sanctioned Amount * 1% (default)
 * - Subtotal = Processing Fee + Collection Fee
 * - GST = 18% * Subtotal
 * - Total Deductions = Processing Fee + Collection Fee + GST + Other
 * - Net Disbursement = Sanctioned Amount - Total Deductions
 */
export function calculateLoanDeductions(
  sanctionedAmount: number,
  processingFeePercent: number = 5,
  collectionFeePercent: number = 1,
  gstPercent: number = 18,
  otherDeductions: number = 0
): LoanFeeBreakdown {
  const p = Math.round(sanctionedAmount * 100) / 100;
  
  const processingFee = Math.round(((p * processingFeePercent) / 100) * 100) / 100;
  const collectionFee = Math.round(((p * collectionFeePercent) / 100) * 100) / 100;
  const feeSubtotal = Math.round((processingFee + collectionFee) * 100) / 100;
  
  const gstAmount = Math.round(((feeSubtotal * gstPercent) / 100) * 100) / 100;
  const totalDeductions = Math.round((processingFee + collectionFee + gstAmount + otherDeductions) * 100) / 100;
  const netDisbursement = Math.round((p - totalDeductions) * 100) / 100;

  return {
    sanctionedAmount: p,
    processingFee,
    processingFeePercent,
    collectionFee,
    collectionFeePercent,
    feeSubtotal,
    gstAmount,
    gstPercent,
    otherDeductions,
    totalDeductions,
    netDisbursement,
  };
}

/**
 * BDFL Daily Micro Loan Calculation Engine
 * 120 Days tenure, 20% Flat Interest, Daily Collection
 * Example: Loan = ₹10,000 -> Interest = ₹2,000 -> Total = ₹12,000 -> ₹100/day for 120 days.
 */
export interface DailyMicroLoanResult {
  principal: number;
  interestRate: number;
  interestAmount: number;
  totalPayable: number;
  tenureDays: number;
  dailyInstallment: number;
  finalInstallment: number;
  feeBreakdown: LoanFeeBreakdown;
  schedule: {
    day: number;
    amount: number;
  }[];
}

export function calculateDailyMicroLoan(
  principal: number,
  interestRatePercent: number = 20,
  tenureDays: number = 120,
  processingFeePercent: number = 5,
  collectionFeePercent: number = 1,
  gstPercent: number = 18
): DailyMicroLoanResult {
  const p = Math.round(principal * 100) / 100;
  const r = interestRatePercent;
  const tenure = Math.max(1, Math.round(tenureDays));

  const interestAmount = Math.round(((p * r) / 100) * 100) / 100;
  const totalPayable = Math.round((p + interestAmount) * 100) / 100;

  const rawDaily = totalPayable / tenure;
  const dailyInstallment = Math.floor(rawDaily * 100) / 100;
  const sumFirst = Math.round((dailyInstallment * (tenure - 1)) * 100) / 100;
  const finalInstallment = Math.round((totalPayable - sumFirst) * 100) / 100;

  const feeBreakdown = calculateLoanDeductions(
    p,
    processingFeePercent,
    collectionFeePercent,
    gstPercent
  );

  const schedule = [];
  for (let i = 1; i <= tenure; i++) {
    schedule.push({
      day: i,
      amount: i === tenure ? finalInstallment : dailyInstallment,
    });
  }

  return {
    principal: p,
    interestRate: r,
    interestAmount,
    totalPayable,
    tenureDays: tenure,
    dailyInstallment,
    finalInstallment,
    feeBreakdown,
    schedule,
  };
}

/**
 * BDFL Consumer Loan Calculation Engine
 * Supports:
 * - Product price & 20% down payment (configurable)
 * - Financed amount = Price - Down payment
 * - Flat or Reducing interest calculation
 * - Tenures: 3, 6, 9, 12, 15 Months
 * - Transparent cost of credit breakdown
 */
export interface ConsumerLoanResult {
  productPrice: number;
  downPaymentPercent: number;
  downPaymentAmount: number;
  financedPrincipal: number;
  tenureMonths: number;
  interestRatePercent: number;
  interestMethod: 'Flat' | 'Reducing';
  monthlyEmi: number;
  finalEmi: number;
  totalInterest: number;
  totalPayable: number;
  totalCostOfCredit: number; // Down payment + Total Payable + Total Deductions
  feeBreakdown: LoanFeeBreakdown;
  schedule: {
    monthNo: number;
    emiAmount: number;
    principalPart: number;
    interestPart: number;
    remainingPrincipal: number;
  }[];
}

export function calculateConsumerLoan(
  productPrice: number,
  downPaymentPercent: number = 20,
  interestRatePercent: number = 14,
  tenureMonths: number = 12,
  interestMethod: 'Flat' | 'Reducing' = 'Flat',
  processingFeePercent: number = 5,
  collectionFeePercent: number = 1,
  gstPercent: number = 18
): ConsumerLoanResult {
  const price = Math.round(productPrice * 100) / 100;
  const dpAmount = Math.round(((price * downPaymentPercent) / 100) * 100) / 100;
  const financedPrincipal = Math.round((price - dpAmount) * 100) / 100;
  const tenure = Math.max(1, Math.round(tenureMonths));

  let monthlyEmi = 0;
  let totalInterest = 0;
  let totalPayable = 0;
  const schedule: ConsumerLoanResult['schedule'] = [];

  if (interestMethod === 'Flat') {
    // Annual flat rate apportioned to months
    totalInterest = Math.round((((financedPrincipal * interestRatePercent) / 100) * (tenure / 12)) * 100) / 100;
    totalPayable = Math.round((financedPrincipal + totalInterest) * 100) / 100;
    const rawEmi = totalPayable / tenure;
    monthlyEmi = Math.floor(rawEmi * 100) / 100;
    const sumFirst = Math.round((monthlyEmi * (tenure - 1)) * 100) / 100;
    const finalEmi = Math.round((totalPayable - sumFirst) * 100) / 100;

    let balance = financedPrincipal;
    const principalMonthly = Math.round((financedPrincipal / tenure) * 100) / 100;
    const interestMonthly = Math.round((totalInterest / tenure) * 100) / 100;

    for (let m = 1; m <= tenure; m++) {
      balance = Math.max(0, Math.round((balance - principalMonthly) * 100) / 100);
      schedule.push({
        monthNo: m,
        emiAmount: m === tenure ? finalEmi : monthlyEmi,
        principalPart: principalMonthly,
        interestPart: interestMonthly,
        remainingPrincipal: m === tenure ? 0 : balance,
      });
    }
  } else {
    // Reducing balance formula
    const monthlyRate = (interestRatePercent / 100) / 12;
    if (monthlyRate === 0) {
      monthlyEmi = Math.round((financedPrincipal / tenure) * 100) / 100;
      totalPayable = financedPrincipal;
      totalInterest = 0;
    } else {
      const pow = Math.pow(1 + monthlyRate, tenure);
      const rawEmi = financedPrincipal * monthlyRate * (pow / (pow - 1));
      monthlyEmi = Math.round(rawEmi * 100) / 100;
      totalPayable = Math.round((monthlyEmi * tenure) * 100) / 100;
      totalInterest = Math.round((totalPayable - financedPrincipal) * 100) / 100;
    }

    let balance = financedPrincipal;
    for (let m = 1; m <= tenure; m++) {
      const interestPart = Math.round((balance * monthlyRate) * 100) / 100;
      const principalPart = Math.round((monthlyEmi - interestPart) * 100) / 100;
      balance = Math.max(0, Math.round((balance - principalPart) * 100) / 100);
      schedule.push({
        monthNo: m,
        emiAmount: monthlyEmi,
        principalPart,
        interestPart,
        remainingPrincipal: m === tenure ? 0 : balance,
      });
    }
  }

  const finalEmi = schedule[schedule.length - 1]?.emiAmount || monthlyEmi;

  const feeBreakdown = calculateLoanDeductions(
    financedPrincipal,
    processingFeePercent,
    collectionFeePercent,
    gstPercent
  );

  const totalCostOfCredit = Math.round((dpAmount + totalPayable + feeBreakdown.totalDeductions) * 100) / 100;

  return {
    productPrice: price,
    downPaymentPercent,
    downPaymentAmount: dpAmount,
    financedPrincipal,
    tenureMonths: tenure,
    interestRatePercent,
    interestMethod,
    monthlyEmi,
    finalEmi,
    totalInterest,
    totalPayable,
    totalCostOfCredit,
    feeBreakdown,
    schedule,
  };
}

/**
 * EMI Affordability & Eligibility Engine
 * Default Rule: Proposed Monthly EMI <= 20% of Verified Monthly Income
 * Total Monthly Obligations = Existing EMI + Proposed EMI + Other Obligations
 */
export function evaluateAffordability(
  monthlyIncome: number,
  proposedMonthlyEmi: number,
  existingEmi: number = 0,
  householdExpenses: number = 0,
  existingLiabilities: number = 0,
  otherObligations: number = 0,
  maxEmiAffordabilityPercent: number = 20,
  maxDtiRatioPercent: number = 50
): AffordabilityEvaluation {
  const income = Math.max(1, monthlyIncome || 0);
  const maxAffordableEmi = Math.round(((income * maxEmiAffordabilityPercent) / 100) * 100) / 100;
  const totalMonthlyObligations = Math.round((existingEmi + proposedMonthlyEmi + otherObligations) * 100) / 100;
  const totalOutflows = householdExpenses + totalMonthlyObligations;
  const netDisposableIncome = Math.round((income - totalOutflows) * 100) / 100;
  const dtiPercent = Math.round((totalMonthlyObligations / income) * 100);

  let status: AffordabilityEvaluation['status'] = 'pass';
  let verdictMessage = `Affordability check passed. Proposed EMI (${formatINR(proposedMonthlyEmi)}/mo) is within the maximum limit of 20% of verified income (${formatINR(maxAffordableEmi)}/mo).`;

  if (proposedMonthlyEmi > maxAffordableEmi) {
    if (proposedMonthlyEmi <= maxAffordableEmi * 1.25) {
      status = 'manual_review';
      verdictMessage = `Proposed monthly EMI of ${formatINR(proposedMonthlyEmi)} exceeds 20% affordability threshold (${formatINR(maxAffordableEmi)}). Borderline capacity requires Branch Manager review.`;
    } else {
      status = 'fail';
      verdictMessage = `Proposed monthly EMI of ${formatINR(proposedMonthlyEmi)} significantly exceeds the 20% maximum capacity (${formatINR(maxAffordableEmi)}). Affordability policy failed.`;
    }
  } else if (netDisposableIncome < 1500) {
    status = 'manual_review';
    verdictMessage = `Net disposable monthly surplus after obligations is critically low (${formatINR(netDisposableIncome)}). Requires manual underwriting verification.`;
  } else if (dtiPercent > maxDtiRatioPercent) {
    status = 'manual_review';
    verdictMessage = `Total Debt-to-Income obligations ratio (${dtiPercent}%) exceeds policy limit of ${maxDtiRatioPercent}%. Referred to manual review.`;
  }

  return {
    monthlyIncome: income,
    maxAffordableEmi,
    proposedMonthlyEmi,
    existingEmi,
    existingLiabilities,
    householdExpenses,
    totalMonthlyObligations,
    netDisposableIncome,
    dtiPercent,
    status,
    verdictMessage,
  };
}

/**
 * KYC Score & Checklist Engine
 * Calculates score (0-100) and verifies Aadhaar, PAN/Form 60, Address, Photo, Signature, Bank
 */
export function calculateKycScoreAndChecklist(customer: Customer): {
  score: number;
  checklist: Customer['kycChecklist'];
  overallStatus: Customer['kycStatus'];
} {
  const checklist = {
    aadhaarChecked: Boolean(customer.aadhaarVerified || (customer.aadhaarNo && customer.aadhaarNo.length >= 12)),
    panOrForm60Checked: Boolean(customer.hasPan ? (customer.panVerified || customer.panNo) : customer.form60?.verified),
    photoChecked: Boolean(customer.photoUrl && customer.photoUrl.length > 5),
    addressChecked: Boolean(customer.addressLine && customer.pinCode && customer.postOffice),
    signatureChecked: Boolean(customer.signatureUrl && customer.signatureUrl.length > 5),
    bankChecked: Boolean(customer.bankAccountNo && customer.bankIfsc && customer.bankName),
    documentsChecked: Boolean(customer.kycDocuments && customer.kycDocuments.length > 0),
  };

  let score = 0;
  if (checklist.aadhaarChecked) score += 20;
  if (checklist.panOrForm60Checked) score += 20;
  if (checklist.photoChecked) score += 15;
  if (checklist.addressChecked) score += 15;
  if (checklist.signatureChecked) score += 10;
  if (checklist.bankChecked) score += 10;
  if (checklist.documentsChecked) score += 10;

  let overallStatus: Customer['kycStatus'] = 'incomplete';
  if (score >= 90 && checklist.aadhaarChecked && checklist.panOrForm60Checked && checklist.photoChecked && checklist.signatureChecked) {
    overallStatus = 'verified';
  } else if (score >= 60) {
    overallStatus = 'pending';
  } else if (score < 40 && score > 0) {
    overallStatus = 'incomplete';
  } else if (score === 0) {
    overallStatus = 'not_started';
  }

  return {
    score,
    checklist,
    overallStatus,
  };
}

/**
 * 5-Pillar Comprehensive Loan Approval Engine
 * Output: AUTO APPROVE, MANUAL REVIEW, or REJECT with detailed reasons
 */
export function evaluateComprehensiveLoanApproval(
  customer: Customer,
  requestedAmount: number,
  loanCategory: 'daily_micro' | 'consumer_loan',
  product: LoanProduct,
  settings: SystemSettings,
  pinCodes: PinCodeRecord[],
  postOffices: PostOfficeRecord[],
  currentUser?: User,
  consumerDownPaymentReceived: boolean = true
): EligibilityResult {
  const checks: EligibilityCheckItem[] = [];
  let score = 0;
  const maxScore = 100;
  let hasHardFailure = false;
  let hasManualReviewTrigger = false;

  // 1. Customer Account Status & Age
  const isCustomerActive = customer.status === 'active';
  if (!isCustomerActive) hasHardFailure = true;
  checks.push({
    ruleName: 'Customer Account Status',
    category: 'Customer',
    passed: isCustomerActive,
    scoreOrValue: customer.status.toUpperCase(),
    threshold: 'ACTIVE',
    reason: isCustomerActive ? undefined : `Customer account status is '${customer.status}'. Only active accounts are eligible.`,
  });
  if (isCustomerActive) score += 10;

  const age = calculateAge(customer.dob);
  const isAgeValid = age >= settings.minCustomerAge && age <= settings.maxCustomerAge;
  if (!isAgeValid) hasHardFailure = true;
  checks.push({
    ruleName: `Borrower Age Bracket (${settings.minCustomerAge} - ${settings.maxCustomerAge} Years)`,
    category: 'Customer',
    passed: isAgeValid,
    scoreOrValue: `${age} Years (DOB: ${customer.dob})`,
    threshold: `${settings.minCustomerAge} - ${settings.maxCustomerAge} Yrs`,
    reason: isAgeValid ? undefined : `Borrower age (${age}) is outside approved ${settings.minCustomerAge}-${settings.maxCustomerAge} bracket.`,
  });
  if (isAgeValid) score += 10;

  // 2. Geographic Coverage Check
  const validPin = pinCodes.find(p => p.pinCode === customer.pinCode && p.active);
  const validPO = postOffices.find(
    po => po.pinCode === customer.pinCode && po.postOfficeName === customer.postOffice && po.active
  );
  const isGeoEligible = Boolean(validPin && validPO);
  if (!isGeoEligible) hasHardFailure = true;
  checks.push({
    ruleName: 'Geographic Malda PIN & Post Office Coverage',
    category: 'Customer',
    passed: isGeoEligible,
    scoreOrValue: `${customer.pinCode} - ${customer.postOffice}`,
    threshold: 'Active BDFL Service Network',
    reason: isGeoEligible ? undefined : `PIN ${customer.pinCode} / PO '${customer.postOffice}' is outside BDFL active collection zone.`,
  });
  if (isGeoEligible) score += 10;

  // 3. KYC Verification (Aadhaar & PAN / Form 60)
  const isAadhaarSatisfied = Boolean(customer.aadhaarVerified || (customer.aadhaarNo && customer.aadhaarNo.length >= 12));
  const isPanOrForm60Satisfied = customer.hasPan
    ? Boolean(customer.panVerified || (customer.panNo && customer.panNo.length === 10))
    : Boolean(customer.form60 && customer.form60.declarationDate);

  const isKycComplete = Boolean(isAadhaarSatisfied && isPanOrForm60Satisfied && customer.photoUrl && customer.signatureUrl);
  if (!isKycComplete) {
    if (!isAadhaarSatisfied || (!customer.hasPan && !customer.form60)) {
      hasHardFailure = true;
    } else {
      hasManualReviewTrigger = true;
    }
  }

  checks.push({
    ruleName: 'Aadhaar KYC Identification',
    category: 'KYC',
    passed: Boolean(isAadhaarSatisfied),
    scoreOrValue: customer.aadhaarMasked || (customer.aadhaarNo ? maskAadhaar(customer.aadhaarNo) : 'Not Provided'),
    threshold: 'Verified Official Aadhaar',
    reason: isAadhaarSatisfied ? undefined : 'Aadhaar details are missing or pending authentication.',
  });
  if (isAadhaarSatisfied) score += 10;

  checks.push({
    ruleName: customer.hasPan ? 'PAN Card Verification' : 'Form 60 Statutory Declaration',
    category: 'KYC',
    passed: Boolean(isPanOrForm60Satisfied),
    scoreOrValue: customer.hasPan
      ? (customer.panMasked || (customer.panNo ? maskPan(customer.panNo) : 'Missing PAN'))
      : (customer.form60 ? 'Form 60 Declared' : 'Missing Form 60'),
    threshold: 'PAN Verified or Form 60 Submitted',
    reason: isPanOrForm60Satisfied ? undefined : 'Statutory tax identification requirement (PAN or Form 60) is not fulfilled.',
  });
  if (isPanOrForm60Satisfied) score += 10;

  // 4. Financial & Affordability Evaluation (20% Max EMI Rule)
  let proposedMonthlyEmi = 0;
  if (loanCategory === 'daily_micro') {
    const rate = product.interestRate ?? product.flatInterestRate ?? 20;
    const microCalc = calculateDailyMicroLoan(requestedAmount, rate, product.tenureDays || 120);
    proposedMonthlyEmi = microCalc.dailyInstallment * 30; // 30 days monthly equivalent
  } else {
    const dp = product.defaultDownPaymentPercent ?? 20;
    const rate = product.interestRate ?? 14;
    const months = product.defaultTenureMonths ?? 12;
    const consumerCalc = calculateConsumerLoan(requestedAmount, dp, rate, months, product.interestType);
    proposedMonthlyEmi = consumerCalc.monthlyEmi;
  }

  const affordability = evaluateAffordability(
    customer.monthlyIncome,
    proposedMonthlyEmi,
    customer.existingEmi || 0,
    customer.monthlyExpenses || 0,
    customer.existingLiabilities || 0,
    customer.otherMonthlyObligations || 0,
    settings.maxEmiAffordabilityPercent || 20,
    settings.maxDtiRatioPercent || 50
  );

  if (affordability.status === 'fail') {
    hasHardFailure = true;
  } else if (affordability.status === 'manual_review') {
    hasManualReviewTrigger = true;
  }

  checks.push({
    ruleName: `Max Monthly EMI Capacity (<= ${settings.maxEmiAffordabilityPercent || 20}% of Verified Income)`,
    category: 'Financial & Affordability',
    passed: affordability.status === 'pass',
    scoreOrValue: `Proposed EMI: ${formatINR(proposedMonthlyEmi)}/mo vs Max Allowed: ${formatINR(affordability.maxAffordableEmi)}/mo (Income: ${formatINR(customer.monthlyIncome)})`,
    threshold: `Max ${settings.maxEmiAffordabilityPercent || 20}% of Monthly Income`,
    reason: affordability.status === 'pass' ? undefined : affordability.verdictMessage,
  });
  if (affordability.status === 'pass') score += 20;
  else if (affordability.status === 'manual_review') score += 10;

  checks.push({
    ruleName: 'Net Disposable Surplus & DTI Obligations',
    category: 'Financial & Affordability',
    passed: affordability.netDisposableIncome > 0 && affordability.dtiPercent <= (settings.maxDtiRatioPercent || 50),
    scoreOrValue: `Net Surplus: ${formatINR(affordability.netDisposableIncome)}/mo | DTI: ${affordability.dtiPercent}%`,
    threshold: `Surplus > ₹0 and DTI <= ${settings.maxDtiRatioPercent || 50}%`,
    reason: affordability.netDisposableIncome > 0 ? undefined : 'Negative or zero net disposable income after all obligations.',
  });
  if (affordability.netDisposableIncome > 0) score += 10;

  // 5. Credit & Overdue Delinquency Check
  const overdueAmount = customer.currentOverdueAmount || 0;
  const isOverdueClean = overdueAmount === 0;
  if (!isOverdueClean) hasHardFailure = true;
  checks.push({
    ruleName: 'Existing BDFL Delinquency & Overdue Status',
    category: 'Credit & History',
    passed: isOverdueClean,
    scoreOrValue: overdueAmount === 0 ? 'Zero Overdue (Clean Record)' : `${formatINR(overdueAmount)} Overdue`,
    threshold: '₹0 Overdue Arrears',
    reason: isOverdueClean ? undefined : `Customer has an outstanding delinquent balance of ${formatINR(overdueAmount)}.`,
  });
  if (isOverdueClean) score += 10;

  // 6. Active Loans Limit
  const activeLoans = customer.activeLoanCount || 0;
  const isLoanCountEligible = activeLoans < (settings.maxActiveLoansPerCustomer || 1);
  if (!isLoanCountEligible) hasHardFailure = true;
  checks.push({
    ruleName: 'Active Loans Exposure Limit',
    category: 'Credit & History',
    passed: isLoanCountEligible,
    scoreOrValue: `${activeLoans} Active Loan(s)`,
    threshold: `Max ${settings.maxActiveLoansPerCustomer || 1} Concurrent Loan`,
    reason: isLoanCountEligible ? undefined : `Customer already has ${activeLoans} active loan account. Maximum limit is ${settings.maxActiveLoansPerCustomer}.`,
  });
  if (isLoanCountEligible) score += 5;

  // 7. Product Bounds & Consumer Down Payment
  const isAmountValid = requestedAmount >= product.minAmount && requestedAmount <= product.maxAmount;
  if (!isAmountValid) hasHardFailure = true;
  checks.push({
    ruleName: 'Sanction Amount Product Limits',
    category: 'Product & Limits',
    passed: isAmountValid,
    scoreOrValue: formatINR(requestedAmount),
    threshold: `${formatINR(product.minAmount)} - ${formatINR(product.maxAmount)}`,
    reason: isAmountValid ? undefined : `Requested amount ${formatINR(requestedAmount)} is outside product boundary (${formatINR(product.minAmount)} - ${formatINR(product.maxAmount)}).`,
  });
  if (isAmountValid) score += 5;

  if (loanCategory === 'consumer_loan' && !consumerDownPaymentReceived) {
    hasManualReviewTrigger = true;
    checks.push({
      ruleName: 'Consumer Asset Down Payment (20%)',
      category: 'Product & Limits',
      passed: false,
      scoreOrValue: 'Pending Down Payment Collection',
      threshold: '20% Down Payment Receipted',
      reason: 'Mandatory 20% down payment has not yet been receipted from the borrower.',
    });
  }

  // 8. Approval Authority Limit Check (if user provided)
  if (currentUser && settings.approvalLimits) {
    const roleLimit = settings.approvalLimits[currentUser.role] ?? (currentUser.role === 'super_admin' ? 10000000 : 50000);
    if (requestedAmount > roleLimit && currentUser.role !== 'super_admin') {
      hasManualReviewTrigger = true;
      checks.push({
        ruleName: `Approval Authority Limit (${currentUser.name} - ${currentUser.role})`,
        category: 'Product & Limits',
        passed: false,
        scoreOrValue: `Sanction: ${formatINR(requestedAmount)} > Limit: ${formatINR(roleLimit)}`,
        threshold: `Max ${formatINR(roleLimit)} for ${currentUser.role.replace('_', ' ').toUpperCase()}`,
        reason: `Requested amount exceeds ${currentUser.role} sanction limit (${formatINR(roleLimit)}). Forwarded to Senior Authority.`,
      });
    }
  }

  // Determine Final Verdict
  let status: EligibilityResult['status'] = 'eligible';
  let decision: EligibilityResult['decision'] = 'APPROVED';
  if (hasHardFailure) {
    status = 'not_eligible';
    decision = 'REJECTED';
  } else if (hasManualReviewTrigger || score < 80) {
    status = 'manual_review';
    decision = 'REVIEW_REQUIRED';
  }

  const rejectionReasons = checks
    .filter(c => !c.passed && c.reason)
    .map(c => c.reason as string);

  const pillar1_kyc = {
    passed: isKycComplete,
    pass: isKycComplete,
    details: isKycComplete ? 'Aadhaar & PAN/Form 60 Verified' : 'Incomplete KYC or Missing Documents',
  };

  const pillar2_affordability = {
    passed: affordability.status === 'pass',
    pass: affordability.status === 'pass',
    details: affordability.verdictMessage || `EMI ${formatINR(proposedMonthlyEmi)} vs Max ${formatINR(affordability.maxAffordableEmi)}`,
  };

  const pillar3_territory = {
    passed: isGeoEligible,
    pass: isGeoEligible,
    details: isGeoEligible ? `${customer.pinCode} - Serviceable` : 'Outside Zone',
  };

  const pillar4_activeLoans = {
    passed: Boolean(isOverdueClean && isLoanCountEligible),
    pass: Boolean(isOverdueClean && isLoanCountEligible),
    details: isOverdueClean && isLoanCountEligible ? 'Clean repayment history' : 'Overdue or active loan limit reached',
  };

  const roleLimit = currentUser && settings.approvalLimits ? (settings.approvalLimits[currentUser.role] ?? 50000) : 50000;
  const isAuthorityValid = Boolean(!currentUser || currentUser.role === 'super_admin' || requestedAmount <= roleLimit);
  const pillar5_authority = {
    passed: isAuthorityValid,
    pass: isAuthorityValid,
    details: isAuthorityValid ? 'Within Sanction Authority' : 'Exceeds role limit - Senior Review Required',
  };

  return {
    status,
    decision,
    score,
    maxScore,
    affordability,
    checks,
    rejectionReasons,
    pillar1_kyc,
    pillar2_affordability,
    pillar3_territory,
    pillar4_activeLoans,
    pillar5_authority,
    evaluatedAt: new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }),
  };
}

/**
 * Legacy/Simple Flat Loan Calculation Adapter
 */
export function calculateFlatLoan(
  principal: number,
  flatRatePercent: number = 20,
  tenureDays: number = 120
) {
  const p = Math.round(principal * 100) / 100;
  const r = flatRatePercent;
  const tenure = Math.max(1, Math.round(tenureDays));
  const interestAmount = Math.round(((p * r) / 100) * 100) / 100;
  const totalPayable = Math.round((p + interestAmount) * 100) / 100;
  const rawDaily = totalPayable / tenure;
  const dailyInstallment = Math.floor(rawDaily * 100) / 100;
  const sumFirst = Math.round(dailyInstallment * (tenure - 1) * 100) / 100;
  const finalInstallment = Math.round((totalPayable - sumFirst) * 100) / 100;

  return {
    principal: p,
    interestRate: r,
    interestAmount,
    totalPayable,
    tenureDays: tenure,
    dailyInstallment,
    finalInstallment,
  };
}

/**
 * Single-entry Loan Eligibility Adapter
 */
export function evaluateLoanEligibility(
  customer: Customer,
  requestedAmount: number,
  tenureDays: number,
  product: LoanProduct,
  settings: SystemSettings,
  pinCodes: PinCodeRecord[],
  postOffices: PostOfficeRecord[],
  currentUser?: User
): EligibilityResult {
  return evaluateComprehensiveLoanApproval(
    customer,
    requestedAmount,
    (product.category === 'consumer_loan' ? 'consumer_loan' : 'daily_micro'),
    product,
    settings,
    pinCodes,
    postOffices,
    currentUser
  );
}

/**
 * Cross-Sell Recommendation Rule Engine
 * Product price tiers ₹249 to ₹1,699
 */
export function getCrossSellRecommendations(
  customer: Customer,
  loanAmount: number,
  loanCategory: 'daily_micro' | 'consumer_loan',
  catalog: CrossSellProduct[]
): CrossSellProduct[] {
  // If customer has delinquent overdue, do not recommend premium addons
  if ((customer.currentOverdueAmount || 0) > 0) {
    return [];
  }

  return catalog.filter(prod => {
    if (!prod.active) return false;

    // Filter by loan category if applicable
    if (prod.recommendedLoanCategory && prod.recommendedLoanCategory !== 'all' && prod.recommendedLoanCategory !== loanCategory) {
      return false;
    }

    // Filter by loan size
    if (loanAmount < (prod.recommendedMinLoan || 0)) {
      return false;
    }

    return true;
  });
}
