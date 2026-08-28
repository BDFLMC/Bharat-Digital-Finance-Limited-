import {
  User,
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
  AuditLog,
  AppNotification,
  SystemSettings,
  DealerVendor,
  ConsumerProductAsset,
} from '../types';

export const INITIAL_SETTINGS: SystemSettings = {
  companyName: 'Bharat Digital Finance Limited',
  companyShortName: 'BDFL',
  tagline: 'Empowering Micro-Enterprises & Rural Aspirations Across India',
  regAddress: 'BDFL Corporate Plaza, 2nd Floor, Netaji Subhas Road, English Bazar, Malda, West Bengal - 732101',
  supportPhone: '+91 3512 254890 / Toll Free: 1800-890-BDFL',
  supportEmail: 'contact@bdflfinance.in',
  cinNumber: 'U65929WB2021PLC398712',
  rbiRegistrationNo: 'N-05.03412/2021',
  
  // Fee Structure
  defaultProcessingFeePercent: 5, // 5% default
  defaultCollectionFeePercent: 1, // 1% default
  defaultGstPercent: 18, // 18% GST
  
  // Affordability Policy
  maxEmiAffordabilityPercent: 20, // 20% of monthly income maximum monthly EMI
  maxDtiRatioPercent: 50,
  
  // Consumer Loans
  defaultConsumerDownPaymentPercent: 20, // 20% down payment
  consumerTenuresEnabled: {
    3: true,
    6: true,
    9: true,
    12: true,
    15: true,
  },

  // Role Sanction Limits (INR)
  approvalLimits: {
    loan_officer: 0, // Submit only
    branch_manager: 50000, // Up to 50k
    regional_manager: 100000, // Up to 1 Lakh
    super_admin: 10000000, // Unlimited
  },

  defaultFlatInterestRate: 20,
  defaultTenureDays: 120,
  collectionFrequency: 'Daily',
  minLoanAmount: 5000,
  maxLoanAmount: 100000,
  maxActiveLoansPerCustomer: 1,
  minCustomerAge: 18,
  maxCustomerAge: 65,
  penaltyGraceDays: 3,
  penaltyRatePercent: 0,
  workingDays: 'All 7 Days',
  receiptPrefix: 'BDFL-RCPT',
  loanAccountPrefix: 'BDFL-LN',
  customerPrefix: 'BDFL-CUST',
};

export const INITIAL_BRANCHES: Branch[] = [
  {
    id: 'BR-01',
    code: 'MLD-EB-01',
    name: 'Malda Main Branch (English Bazar)',
    district: 'Malda',
    state: 'West Bengal',
    address: 'Holding No. 45, N.S. Road, Mokdumpur, English Bazar',
    pinCode: '732101',
    managerId: 'EMP-02',
    managerName: 'Arindam Ghosh',
    phone: '+91 94340 12891',
    status: 'active',
    openingCash: 100000,
    currentCash: 100000,
    createdAt: '2023-01-15',
  },
  {
    id: 'BR-02',
    code: 'MLD-CH-02',
    name: 'Chanchal Rural Branch',
    district: 'Malda',
    state: 'West Bengal',
    address: 'Near Chanchal Super Market, College Road, Chanchal',
    pinCode: '732123',
    managerId: 'EMP-03',
    managerName: 'Subir Karmakar',
    phone: '+91 94342 99014',
    status: 'active',
    openingCash: 75000,
    currentCash: 75000,
    createdAt: '2023-04-10',
  },
  {
    id: 'BR-03',
    code: 'MLD-KL-03',
    name: 'Kaliachak Commercial Branch',
    district: 'Malda',
    state: 'West Bengal',
    address: 'NH-34 Crossing, Silampur More, Kaliachak',
    pinCode: '732201',
    managerId: 'EMP-04',
    managerName: 'Tanmoy Sengupta',
    phone: '+91 98321 44512',
    status: 'active',
    openingCash: 150000,
    currentCash: 150000,
    createdAt: '2023-06-20',
  },
  {
    id: 'BR-04',
    code: 'MLD-OM-04',
    name: 'Old Malda Agro Hub',
    district: 'Malda',
    state: 'West Bengal',
    address: 'Station Road, Mangalbari, Old Malda',
    pinCode: '732128',
    managerId: 'EMP-05',
    managerName: 'Priya Majumder',
    phone: '+91 97330 88123',
    status: 'active',
    openingCash: 80000,
    currentCash: 80000,
    createdAt: '2023-09-01',
  },
  {
    id: 'BR-05',
    code: 'MLD-SM-05',
    name: 'Samsi Agri-Finance Branch',
    district: 'Malda',
    state: 'West Bengal',
    address: 'Main Market Road, Samsi Railway Gate, Samsi',
    pinCode: '732124',
    managerId: 'EMP-06',
    managerName: 'Debabrata Das',
    phone: '+91 94741 66320',
    status: 'active',
    openingCash: 60000,
    currentCash: 60000,
    createdAt: '2024-02-15',
  },
];

export const INITIAL_STAFF: Employee[] = [
  {
    id: 'EMP-01',
    employeeId: 'BDFL-ADM-001',
    name: 'Biswajit Roy (Super Admin)',
    email: 'admin@bdflfinance.in',
    phone: '+91 98000 11223',
    role: 'super_admin',
    branchId: 'BR-01',
    branchName: 'Malda Main Branch (English Bazar)',
    joiningDate: '2022-01-01',
    status: 'active',
  },
  {
    id: 'EMP-02',
    employeeId: 'BDFL-MGR-002',
    name: 'Arindam Ghosh',
    email: 'arindam.ghosh@bdflfinance.in',
    phone: '+91 94340 12891',
    role: 'branch_manager',
    branchId: 'BR-01',
    branchName: 'Malda Main Branch (English Bazar)',
    joiningDate: '2022-03-15',
    status: 'active',
  },
  {
    id: 'EMP-03',
    employeeId: 'BDFL-LO-003',
    name: 'Sneha Mukherjee',
    email: 'sneha.lo@bdflfinance.in',
    phone: '+91 97332 54109',
    role: 'loan_officer',
    branchId: 'BR-01',
    branchName: 'Malda Main Branch (English Bazar)',
    joiningDate: '2023-02-01',
    status: 'active',
  },
  {
    id: 'EMP-04',
    employeeId: 'BDFL-CA-004',
    name: 'Rajesh Pramanik',
    email: 'rajesh.ca@bdflfinance.in',
    phone: '+91 98328 11902',
    role: 'collection_agent',
    branchId: 'BR-01',
    branchName: 'Malda Main Branch (English Bazar)',
    joiningDate: '2023-05-10',
    status: 'active',
    assignedCustomerCount: 0,
    assignedLoanCount: 0,
    todayTarget: 0,
    todayCollected: 0,
    collectionEfficiency: 100,
  },
  {
    id: 'EMP-05',
    employeeId: 'BDFL-ACC-005',
    name: 'Manas Chowdhury',
    email: 'manas.acc@bdflfinance.in',
    phone: '+91 94348 88720',
    role: 'accountant',
    branchId: 'BR-01',
    branchName: 'Malda Main Branch (English Bazar)',
    joiningDate: '2023-01-20',
    status: 'active',
  },
];

export const INITIAL_PIN_CODES: PinCodeRecord[] = [
  { id: 'PIN-01', pinCode: '732101', district: 'Malda', state: 'West Bengal', block: 'English Bazar Urban & Rural', active: true },
  { id: 'PIN-02', pinCode: '732102', district: 'Malda', state: 'West Bengal', block: 'English Bazar Court Area', active: true },
  { id: 'PIN-03', pinCode: '732123', district: 'Malda', state: 'West Bengal', block: 'Chanchal-I & II', active: true },
  { id: 'PIN-04', pinCode: '732124', district: 'Malda', state: 'West Bengal', block: 'Ratua-I & Samsi', active: true },
  { id: 'PIN-05', pinCode: '732128', district: 'Malda', state: 'West Bengal', block: 'Old Malda Block', active: true },
  { id: 'PIN-06', pinCode: '732201', district: 'Malda', state: 'West Bengal', block: 'Kaliachak-I', active: true },
  { id: 'PIN-07', pinCode: '732202', district: 'Malda', state: 'West Bengal', block: 'Kaliachak-II (Sujapur)', active: true },
  { id: 'PIN-08', pinCode: '732203', district: 'Malda', state: 'West Bengal', block: 'Kaliachak-III (Baisnabnagar)', active: true },
  { id: 'PIN-09', pinCode: '732812', district: 'Malda', state: 'West Bengal', block: 'Gazole Block', active: true },
  { id: 'PIN-10', pinCode: '732208', district: 'Malda', state: 'West Bengal', block: 'Manikchak Block', active: true },
  { id: 'PIN-11', pinCode: '732122', district: 'Malda', state: 'West Bengal', block: 'Habibpur Block', active: true },
  { id: 'PIN-12', pinCode: '732125', district: 'Malda', state: 'West Bengal', block: 'Harishchandrapur-I & II', active: true },
];

export const INITIAL_POST_OFFICES: PostOfficeRecord[] = [
  // 732101
  { id: 'PO-01', pinCode: '732101', postOfficeName: 'Malda Head Office', postOfficeType: 'Head Office (H.O)', district: 'Malda', state: 'West Bengal', active: true },
  { id: 'PO-02', pinCode: '732101', postOfficeName: 'Mokdumpur S.O', postOfficeType: 'Sub Office (S.O)', district: 'Malda', state: 'West Bengal', active: true },
  { id: 'PO-03', pinCode: '732101', postOfficeName: 'Rathbari B.O', postOfficeType: 'Branch Office (B.O)', district: 'Malda', state: 'West Bengal', active: true },
  { id: 'PO-04', pinCode: '732101', postOfficeName: 'Fulbari B.O', postOfficeType: 'Branch Office (B.O)', district: 'Malda', state: 'West Bengal', active: true },
  { id: 'PO-05', pinCode: '732101', postOfficeName: 'English Bazar Bazar B.O', postOfficeType: 'Branch Office (B.O)', district: 'Malda', state: 'West Bengal', active: true },
  
  // 732102
  { id: 'PO-06', pinCode: '732102', postOfficeName: 'Malda Court S.O', postOfficeType: 'Sub Office (S.O)', district: 'Malda', state: 'West Bengal', active: true },
  { id: 'PO-07', pinCode: '732102', postOfficeName: 'Sukanta More B.O', postOfficeType: 'Branch Office (B.O)', district: 'Malda', state: 'West Bengal', active: true },

  // 732123
  { id: 'PO-08', pinCode: '732123', postOfficeName: 'Chanchal Sub Office', postOfficeType: 'Sub Office (S.O)', district: 'Malda', state: 'West Bengal', active: true },
  { id: 'PO-09', pinCode: '732123', postOfficeName: 'Singia B.O', postOfficeType: 'Branch Office (B.O)', district: 'Malda', state: 'West Bengal', active: true },
  { id: 'PO-10', pinCode: '732123', postOfficeName: 'Ashapur B.O', postOfficeType: 'Branch Office (B.O)', district: 'Malda', state: 'West Bengal', active: true },

  // 732124
  { id: 'PO-12', pinCode: '732124', postOfficeName: 'Samsi Sub Office', postOfficeType: 'Sub Office (S.O)', district: 'Malda', state: 'West Bengal', active: true },
  { id: 'PO-13', pinCode: '732124', postOfficeName: 'Ratua B.O', postOfficeType: 'Branch Office (B.O)', district: 'Malda', state: 'West Bengal', active: true },

  // 732128
  { id: 'PO-16', pinCode: '732128', postOfficeName: 'Old Malda S.O', postOfficeType: 'Sub Office (S.O)', district: 'Malda', state: 'West Bengal', active: true },
  { id: 'PO-17', pinCode: '732128', postOfficeName: 'Mangalbari B.O', postOfficeType: 'Branch Office (B.O)', district: 'Malda', state: 'West Bengal', active: true },

  // 732201
  { id: 'PO-20', pinCode: '732201', postOfficeName: 'Kaliachak Sub Office', postOfficeType: 'Sub Office (S.O)', district: 'Malda', state: 'West Bengal', active: true },
  { id: 'PO-21', pinCode: '732201', postOfficeName: 'Silampur B.O', postOfficeType: 'Branch Office (B.O)', district: 'Malda', state: 'West Bengal', active: true },

  // 732202
  { id: 'PO-24', pinCode: '732202', postOfficeName: 'Sujapur Sub Office', postOfficeType: 'Sub Office (S.O)', district: 'Malda', state: 'West Bengal', active: true },

  // 732812
  { id: 'PO-30', pinCode: '732812', postOfficeName: 'Gazole Sub Office', postOfficeType: 'Sub Office (S.O)', district: 'Malda', state: 'West Bengal', active: true },
];

export const INITIAL_LOAN_PRODUCTS: LoanProduct[] = [
  {
    id: 'PROD-01',
    code: 'BDFL-MICRO-120',
    name: 'BDFL Daily Micro Loan',
    category: 'daily_micro',
    interestType: 'Flat',
    interestRate: 20, // 20% Flat
    tenureDays: 120, // 120 Days
    collectionFrequency: 'Daily',
    minAmount: 5000,
    maxAmount: 30000,
    defaultDownPaymentPercent: 0,
    processingFeePercent: 5.0, // 5% PF
    collectionFeePercent: 1.0, // 1% CF
    gstPercent: 18.0, // 18% GST
    description: 'Flagship 120-day daily microfinance loan. Default 20% flat interest, collected daily at doorstep for rural shopkeepers, artisans, and vendors.',
    active: true,
  },
  {
    id: 'PROD-02',
    code: 'BDFL-CONS-DIGI',
    name: 'BDFL Consumer Loan - Electronics & Mobiles',
    category: 'consumer_loan',
    interestType: 'Flat',
    interestRate: 14.0, // Configurable consumer interest rate
    tenureMonthsOptions: [3, 6, 9, 12, 15],
    defaultTenureMonths: 12,
    collectionFrequency: 'Monthly',
    minAmount: 10000,
    maxAmount: 80000,
    defaultDownPaymentPercent: 20, // 20% down payment
    processingFeePercent: 5.0,
    collectionFeePercent: 1.0,
    gstPercent: 18.0,
    description: 'Consumer asset financing for smartphones, laptops, and digital devices with 20% down payment and flexible 3 to 15 months monthly EMI.',
    active: true,
  },
  {
    id: 'PROD-03',
    code: 'BDFL-CONS-APPL',
    name: 'BDFL Consumer Loan - Home Appliances & Solar',
    category: 'consumer_loan',
    interestType: 'Reducing',
    interestRate: 13.5,
    tenureMonthsOptions: [6, 9, 12, 15],
    defaultTenureMonths: 12,
    collectionFrequency: 'Monthly',
    minAmount: 15000,
    maxAmount: 100000,
    defaultDownPaymentPercent: 20,
    processingFeePercent: 5.0,
    collectionFeePercent: 1.0,
    gstPercent: 18.0,
    description: 'Asset loan for refrigerators, LED TVs, solar pump inverters, and commercial sewing machinery with reducing balance monthly EMI.',
    active: true,
  },
  {
    id: 'PROD-04',
    code: 'BDFL-CONS-MOTO',
    name: 'BDFL Consumer Loan - Two-Wheeler & Mobility',
    category: 'consumer_loan',
    interestType: 'Flat',
    interestRate: 15.0,
    tenureMonthsOptions: [6, 9, 12, 15],
    defaultTenureMonths: 12,
    collectionFrequency: 'Monthly',
    minAmount: 25000,
    maxAmount: 95000,
    defaultDownPaymentPercent: 20,
    processingFeePercent: 5.0,
    collectionFeePercent: 1.0,
    gstPercent: 18.0,
    description: 'E-rickshaws, cargo bikes, and electric scooters financing for rural delivery and transport professionals.',
    active: true,
  },
];

export const INITIAL_DEALERS: DealerVendor[] = [
  {
    id: 'DLR-01',
    dealerCode: 'DLR-MLD-001',
    dealerName: 'Malda Digital World',
    shopName: 'Digital World Mobiles & Tech',
    category: 'Electronics & Mobiles',
    gstin: '19AAECB4891Q1Z4',
    mobile: '9832104921',
    email: 'sales@maldadigitalworld.in',
    address: 'Shop 12, Rathbari Super Market, Malda',
    district: 'Malda',
    bankName: 'HDFC Bank',
    accountNo: '50200049182910',
    ifsc: 'HDFC0000512',
    status: 'active',
  },
  {
    id: 'DLR-02',
    dealerCode: 'DLR-MLD-002',
    dealerName: 'Bengal Electro & Solar Hub',
    shopName: 'Bengal Solar & Home Appliances',
    category: 'Solar & Agri Tools',
    gstin: '19AAGFB1029P1Z8',
    mobile: '9434156720',
    email: 'info@bengalsolar.com',
    address: 'Station Road, English Bazar, Malda',
    district: 'Malda',
    bankName: 'State Bank of India',
    accountNo: '30491829401',
    ifsc: 'SBIN0000129',
    status: 'active',
  },
  {
    id: 'DLR-03',
    dealerCode: 'DLR-MLD-003',
    dealerName: 'Gour Mobility & E-Vehicles',
    shopName: 'Gour E-Bikes & Scooters',
    category: 'Two-Wheelers',
    gstin: '19BBCDA7721N1ZM',
    mobile: '9733099182',
    email: 'contact@gourmobility.in',
    address: 'NH-34 More, Mokdumpur, Malda',
    district: 'Malda',
    bankName: 'Punjab National Bank',
    accountNo: '049200210049182',
    ifsc: 'PUNB0049200',
    status: 'active',
  },
];

export const INITIAL_CONSUMER_PRODUCTS: ConsumerProductAsset[] = [
  {
    id: 'ASSET-01',
    productCode: 'PROD-MOB-01',
    category: 'Smartphones',
    productName: 'Samsung Galaxy A15 5G (128GB)',
    brand: 'Samsung',
    model: 'Galaxy A15 5G',
    mrp: 17999,
    salePrice: 15499,
    dealerPrice: 14200,
    dealerId: 'DLR-01',
    dealerName: 'Malda Digital World',
    imageUrl: 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=500&auto=format&fit=crop&q=80',
    specifications: '6.5" Super AMOLED 90Hz, 50MP Triple Camera, 5000mAh Battery, 5G Dual SIM',
    inStock: true,
  },
  {
    id: 'ASSET-02',
    productCode: 'PROD-TV-02',
    category: 'Home Appliances',
    productName: 'LG 43" 4K Smart LED Ultra HD TV',
    brand: 'LG',
    model: '43UQ7550PSF',
    mrp: 35990,
    salePrice: 28990,
    dealerPrice: 26500,
    dealerId: 'DLR-01',
    dealerName: 'Malda Digital World',
    imageUrl: 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=500&auto=format&fit=crop&q=80',
    specifications: '43 Inch 4K UHD, WebOS Smart TV, Dolby Audio, Quad Core Processor 4K',
    inStock: true,
  },
  {
    id: 'ASSET-03',
    productCode: 'PROD-REF-03',
    category: 'Home Appliances',
    productName: 'Whirlpool 205L Direct-Cool Refrigerator (5 Star)',
    brand: 'Whirlpool',
    model: '205 WDE CLS 5S',
    mrp: 23500,
    salePrice: 18900,
    dealerPrice: 17200,
    dealerId: 'DLR-02',
    dealerName: 'Bengal Electro & Solar Hub',
    imageUrl: 'https://images.unsplash.com/photo-1571175443880-49e1d25b2bc5?w=500&auto=format&fit=crop&q=80',
    specifications: '205 Liters, 5-Star Energy Rating, Stabilizer Free Operation, 9 Hours Cooling Retention',
    inStock: true,
  },
  {
    id: 'ASSET-04',
    productCode: 'PROD-SOL-04',
    category: 'Solar & Agri Equipments',
    productName: 'Luminous Solar Inverter & Heavy Battery Kit (2kVA)',
    brand: 'Luminous',
    model: 'Solarverter PRO 2kVA + 150Ah',
    mrp: 52000,
    salePrice: 44500,
    dealerPrice: 41000,
    dealerId: 'DLR-02',
    dealerName: 'Bengal Electro & Solar Hub',
    imageUrl: 'https://images.unsplash.com/photo-1509391365360-2e959784a276?w=500&auto=format&fit=crop&q=80',
    specifications: 'Pure Sine Wave Solar Inverter, 2000VA / 24V, 2x 150Ah Tall Tubular Solar Batteries',
    inStock: true,
  },
  {
    id: 'ASSET-05',
    productCode: 'PROD-SEW-05',
    category: 'Commercial Machinery',
    productName: 'Usha Heavy Duty Industrial Sewing Machine',
    brand: 'Usha',
    model: 'Industrial CraftMaster Pro',
    mrp: 26000,
    salePrice: 21500,
    dealerPrice: 19800,
    dealerId: 'DLR-02',
    dealerName: 'Bengal Electro & Solar Hub',
    imageUrl: 'https://images.unsplash.com/photo-1528458909336-e7a0adfed0a5?w=500&auto=format&fit=crop&q=80',
    specifications: 'Direct Drive Servo Motor, 5000 SPM, Auto Lubrication, Ideal for Garment Boutiques',
    inStock: true,
  },
  {
    id: 'ASSET-06',
    productCode: 'PROD-EV-06',
    category: 'Two-Wheelers',
    productName: 'Hero Electric Atria LX E-Scooter',
    brand: 'Hero Electric',
    model: 'Atria LX (Reg. Free)',
    mrp: 82000,
    salePrice: 74900,
    dealerPrice: 69500,
    dealerId: 'DLR-03',
    dealerName: 'Gour Mobility & E-Vehicles',
    imageUrl: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?w=500&auto=format&fit=crop&q=80',
    specifications: '85 Km Range per Charge, Portable Lithium-ion Battery, Digital Instrument Cluster, Telescopic Suspension',
    inStock: true,
  },
];

/**
 * 16 BDFL Sample Cross-Sell Product Catalog
 * Tiers: ₹250–₹399, ₹400–₹699, ₹700–₹999, ₹1,000–₹1,699
 */
export const INITIAL_CROSS_SELL_CATALOG: CrossSellProduct[] = [
  // Tier 1: ₹250–₹399
  {
    id: 'XS-01',
    code: 'BDFL-XS-249',
    name: 'BDFL Digital Assist',
    tier: '₹250–₹399',
    category: 'Digital Services',
    price: 249,
    validityMonths: 12,
    commission: 50,
    recommendedMinLoan: 5000,
    recommendedLoanCategory: 'all',
    active: true,
    description: 'Instant SMS updates, digital passbook access, WhatsApp receipt delivery, and dedicated customer support desk.',
    terms: 'Optional value-added digital utility package for 12 months. Subject to terms & conditions.',
  },
  {
    id: 'XS-02',
    code: 'BDFL-XS-299',
    name: 'BDFL Document Assist',
    tier: '₹250–₹399',
    category: 'Documentation Support',
    price: 299,
    validityMonths: 12,
    commission: 60,
    recommendedMinLoan: 8000,
    recommendedLoanCategory: 'all',
    active: true,
    description: 'Laminated physical passbook, printed repayment schedules, annual interest certificate, and prompt NOC issuance.',
    terms: 'Non-mandatory documentation and doorstep dispatch assistance service.',
  },
  {
    id: 'XS-03',
    code: 'BDFL-XS-349',
    name: 'BDFL Protection Basic',
    tier: '₹250–₹399',
    category: 'Customer Care',
    price: 349,
    validityMonths: 12,
    commission: 70,
    recommendedMinLoan: 10000,
    recommendedLoanCategory: 'all',
    active: true,
    description: 'Basic loan repayment reminder service, emergency grievance escalation line, and priority KYC renewal.',
    terms: 'Support assistance program provided by authorized BDFL customer care division.',
  },
  {
    id: 'XS-04',
    code: 'BDFL-XS-399',
    name: 'BDFL Service Plus',
    tier: '₹250–₹399',
    category: 'Customer Care',
    price: 399,
    validityMonths: 12,
    commission: 80,
    recommendedMinLoan: 12000,
    recommendedLoanCategory: 'all',
    active: true,
    description: 'Quarterly financial health check-in, priority branch appointment, and zero-fee statement re-issue.',
    terms: 'Customer service enhancement add-on valid for the tenure of the loan.',
  },

  // Tier 2: ₹400–₹699
  {
    id: 'XS-05',
    code: 'BDFL-XS-449',
    name: 'BDFL Family Assist',
    tier: '₹400–₹699',
    category: 'Customer Care',
    price: 449,
    validityMonths: 12,
    commission: 90,
    recommendedMinLoan: 15000,
    recommendedLoanCategory: 'all',
    active: true,
    description: 'Family financial literacy guide, nominee record management, and localized emergency doorstep helpline.',
    terms: 'Optional customer welfare and guidance subscription.',
  },
  {
    id: 'XS-06',
    code: 'BDFL-XS-499',
    name: 'BDFL Payment Protect',
    tier: '₹400–₹699',
    category: 'Customer Care',
    price: 499,
    validityMonths: 12,
    commission: 100,
    recommendedMinLoan: 15000,
    recommendedLoanCategory: 'all',
    active: true,
    description: 'Payment safety tracking, instant digital receipt tokenization, and grace-period delay mediation assistance.',
    terms: 'Service add-on for payment monitoring. Not an insurance or credit guarantee product.',
  },
  {
    id: 'XS-07',
    code: 'BDFL-XS-599',
    name: 'BDFL Customer Care Plus',
    tier: '₹400–₹699',
    category: 'Customer Care',
    price: 599,
    validityMonths: 12,
    commission: 120,
    recommendedMinLoan: 20000,
    recommendedLoanCategory: 'all',
    active: true,
    description: 'Dedicated relationship officer contact, fast-track loan renewals, and complimentary business credit rating report.',
    terms: 'Premium support offering for high-compliance micro-enterprises.',
  },
  {
    id: 'XS-08',
    code: 'BDFL-XS-699',
    name: 'BDFL Secure Assist',
    tier: '₹400–₹699',
    category: 'Documentation Support',
    price: 699,
    validityMonths: 12,
    commission: 140,
    recommendedMinLoan: 20000,
    recommendedLoanCategory: 'all',
    active: true,
    description: 'Secure digital document vault, encrypted Aadhaar & PAN verification records storage, and fraud alerts.',
    terms: 'Cloud storage and document security convenience subscription.',
  },

  // Tier 3: ₹700–₹999
  {
    id: 'XS-09',
    code: 'BDFL-XS-749',
    name: 'BDFL Smart Protect',
    tier: '₹700–₹999',
    category: 'Asset Assistance',
    price: 749,
    validityMonths: 12,
    commission: 150,
    recommendedMinLoan: 25000,
    recommendedLoanCategory: 'consumer_loan',
    active: true,
    description: 'Consumer device warranty tracking, authorized dealer service liaison, and repair consultation assistance.',
    terms: 'Dealer coordination and warranty administration assistance.',
  },
  {
    id: 'XS-10',
    code: 'BDFL-XS-849',
    name: 'BDFL Family Secure',
    tier: '₹700–₹999',
    category: 'Customer Care',
    price: 849,
    validityMonths: 12,
    commission: 170,
    recommendedMinLoan: 30000,
    recommendedLoanCategory: 'all',
    active: true,
    description: 'Comprehensive family record registry, health clinic discount network directory, and senior citizen home visits.',
    terms: 'Welfare coordination add-on for rural household units.',
  },
  {
    id: 'XS-11',
    code: 'BDFL-XS-899',
    name: 'BDFL Premium Assist',
    tier: '₹700–₹999',
    category: 'Customer Care',
    price: 899,
    validityMonths: 12,
    commission: 180,
    recommendedMinLoan: 35000,
    recommendedLoanCategory: 'all',
    active: true,
    description: 'Priority loan sanction queue, waived processing charges on subsequent cycle, and business promotion in BDFL network.',
    terms: 'Loyalty and business empowerment package.',
  },
  {
    id: 'XS-12',
    code: 'BDFL-XS-999',
    name: 'BDFL Financial Care Plus',
    tier: '₹700–₹999',
    category: 'Customer Care',
    price: 999,
    validityMonths: 12,
    commission: 200,
    recommendedMinLoan: 40000,
    recommendedLoanCategory: 'all',
    active: true,
    description: 'Annual comprehensive business balance sheet assistance, GST filing facilitation, and doorstep banker services.',
    terms: 'Advisory and tax-assistance facilitation bundle.',
  },

  // Tier 4: ₹1,000–₹1,699
  {
    id: 'XS-13',
    code: 'BDFL-XS-1099',
    name: 'BDFL Protection Plus',
    tier: '₹1,000–₹1,699',
    category: 'Asset Assistance',
    price: 1099,
    validityMonths: 12,
    commission: 220,
    recommendedMinLoan: 45000,
    recommendedLoanCategory: 'consumer_loan',
    active: true,
    description: 'Heavy appliance maintenance advisory, technician dispatch coordination, and electrical surge protection guidance.',
    terms: 'Consumer asset assistance package for electronics and machinery.',
  },
  {
    id: 'XS-14',
    code: 'BDFL-XS-1299',
    name: 'BDFL Family Protection',
    tier: '₹1,000–₹1,699',
    category: 'Customer Care',
    price: 1299,
    validityMonths: 12,
    commission: 260,
    recommendedMinLoan: 50000,
    recommendedLoanCategory: 'all',
    active: true,
    description: 'Comprehensive family financial continuity advisory, estate documentation filing, and child education planning.',
    terms: 'Long-term family advisory package.',
  },
  {
    id: 'XS-15',
    code: 'BDFL-XS-1499',
    name: 'BDFL Premium Secure',
    tier: '₹1,000–₹1,699',
    category: 'Asset Assistance',
    price: 1499,
    validityMonths: 15,
    commission: 300,
    recommendedMinLoan: 60000,
    recommendedLoanCategory: 'consumer_loan',
    active: true,
    description: 'Two-wheeler road assistance helpline, annual solar panel efficiency check coordination, and battery maintenance reminders.',
    terms: 'Extended mobility and solar equipment concierge support.',
  },
  {
    id: 'XS-16',
    code: 'BDFL-XS-1699',
    name: 'BDFL Total Care',
    tier: '₹1,000–₹1,699',
    category: 'Customer Care',
    price: 1699,
    validityMonths: 15,
    commission: 350,
    recommendedMinLoan: 70000,
    recommendedLoanCategory: 'all',
    active: true,
    description: 'All-inclusive VIP enterprise package: personal relationship manager, 24/7 emergency dispatch, and free top-up appraisal.',
    terms: 'Top-tier enterprise membership for high-volume commercial borrowers.',
  },
];

export const INITIAL_CROSS_SELL_PRODUCTS = INITIAL_CROSS_SELL_CATALOG;

// Clean Production State - Customers & Loans start fresh
export const INITIAL_CUSTOMERS: Customer[] = [];
export const INITIAL_APPLICATIONS: LoanApplication[] = [];
export const INITIAL_LOANS: Loan[] = [];
export const INITIAL_INSTALLMENTS: LoanInstallment[] = [];
export const INITIAL_PAYMENTS: Payment[] = [];
export const INITIAL_RECEIPTS: PaymentReceipt[] = [];
export const INITIAL_CASH_TRANSACTIONS: CashTransaction[] = [];
export const INITIAL_CROSS_SELL_ENROLLMENTS: CrossSellEnrollment[] = [];
export const INITIAL_EXPENSES: Expense[] = [];

export function generateScheduleForLoan(
  loanId: string,
  loanAccountNo: string,
  customerId: string,
  principal: number,
  interestAmount: number,
  tenureDays: number = 120,
  startDateStr: string = new Date().toISOString().split('T')[0],
  paidInstallmentsCount: number = 0,
  overdueCount: number = 0,
  isClosed: boolean = false
): LoanInstallment[] {
  const total = principal + interestAmount;
  const rawDaily = total / tenureDays;
  const dailyEmi = Math.floor(rawDaily * 100) / 100;
  const sumFirst = Math.round(dailyEmi * (tenureDays - 1) * 100) / 100;
  const finalEmi = Math.round((total - sumFirst) * 100) / 100;

  const startDate = new Date(startDateStr);
  const installments: LoanInstallment[] = [];

  for (let i = 1; i <= tenureDays; i++) {
    const dueDate = new Date(startDate);
    dueDate.setDate(startDate.getDate() + i);
    const dueDateStr = dueDate.toISOString().split('T')[0];
    const amount = i === tenureDays ? finalEmi : dailyEmi;

    let status: LoanInstallment['status'] = isClosed ? 'paid' : 'pending';
    let paidAmount = 0;
    let paymentDate: string | undefined;

    if (i <= paidInstallmentsCount) {
      status = 'paid';
      paidAmount = amount;
      paymentDate = dueDateStr;
    } else if (i <= paidInstallmentsCount + overdueCount && !isClosed) {
      status = 'overdue';
    }

    installments.push({
      id: `INST-${loanId}-${i}`,
      loanId,
      loanAccountNo,
      customerId,
      installmentNo: i,
      dueDate: dueDateStr,
      expectedAmount: amount,
      paidAmount,
      remainingAmount: isClosed ? 0 : amount - paidAmount,
      status,
      paymentDate,
    });
  }

  return installments;
}

export const INITIAL_AUDIT_LOGS: AuditLog[] = [
  {
    id: 'LOG-001',
    timestamp: new Date().toISOString(),
    userId: 'EMP-01',
    userName: 'Biswajit Roy (Super Admin)',
    userRole: 'super_admin',
    action: 'SYSTEM_INITIALIZATION',
    entityType: 'setting',
    entityId: 'SYS-INIT',
    newValue: 'BDFL Finance Management System initialized with 5% PF, 1% CF, 18% GST, and 20% Affordability Engine',
    ipAddress: '10.0.4.12',
    userAgent: 'BDFL Internal Secure Terminal v3.2',
  },
];

export const INITIAL_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'NOTIF-001',
    timestamp: new Date().toISOString(),
    title: 'BDFL Production Engine Active',
    message: 'System loaded with 120-Day Daily Micro Loans and Consumer Loans (3-15 mos with 20% Down Payment). Ready for customer enrollment.',
    type: 'info',
    targetRole: 'all',
    read: false,
    linkTab: 'customers',
  },
];
