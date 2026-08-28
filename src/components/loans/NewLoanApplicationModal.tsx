import React, { useState, useMemo, useEffect } from 'react';
import { Customer, LoanProduct, ConsumerProductAsset, DealerVendor, LoanCategory } from '../../types';
import { useApp } from '../../context/AppContext';
import {
  calculateDailyMicroLoan,
  calculateConsumerLoan,
  calculateLoanDeductions,
  evaluateAffordability,
  evaluateComprehensiveLoanApproval,
  formatINR,
} from '../../utils/finance';
import {
  X,
  Banknote,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  ShieldCheck,
  Calendar,
  IndianRupee,
  ShoppingBag,
  Store,
  FileSpreadsheet,
  Layers,
  ArrowRight,
} from 'lucide-react';

interface NewLoanApplicationModalProps {
  isOpen: boolean;
  onClose: () => void;
  preselectedCustomer?: Customer | null;
}

export const NewLoanApplicationModal: React.FC<NewLoanApplicationModalProps> = ({
  isOpen,
  onClose,
  preselectedCustomer,
}) => {
  const {
    customers,
    loanProducts,
    dealers,
    consumerProducts,
    createLoanApplication,
    settings,
    pinCodes,
    postOffices,
    currentUser,
  } = useApp();

  const [selectedCustomerId, setSelectedCustomerId] = useState<string>(
    preselectedCustomer?.id || customers[0]?.id || ''
  );
  const [selectedCategory, setSelectedCategory] = useState<LoanCategory>('daily_micro');
  const [selectedProductId, setSelectedProductId] = useState<string>('');

  // Daily Micro Loan state
  const [microAmount, setMicroAmount] = useState<number>(20000);
  const [microTenureDays, setMicroTenureDays] = useState<number>(120);

  // Consumer Loan state
  const [selectedAssetId, setSelectedAssetId] = useState<string>('');
  const [customAssetName, setCustomAssetName] = useState<string>('');
  const [customBrand, setCustomBrand] = useState<string>('');
  const [customModel, setCustomModel] = useState<string>('');
  const [assetPrice, setAssetPrice] = useState<number>(25000);
  const [downPaymentPercent, setDownPaymentPercent] = useState<number>(20); // 20% default
  const [selectedTenureMonths, setSelectedTenureMonths] = useState<number>(12);
  const [selectedDealerId, setSelectedDealerId] = useState<string>(dealers[0]?.id || '');
  const [invoiceNumber, setInvoiceNumber] = useState<string>('');
  const [downPaymentReceived, setDownPaymentReceived] = useState<boolean>(true);

  const [purpose, setPurpose] = useState<string>('Business working capital / asset purchase');

  // Sync default product when category changes
  useEffect(() => {
    const prods = loanProducts.filter(p => p.category === selectedCategory && p.active);
    if (prods.length > 0) {
      setSelectedProductId(prods[0].id);
    }
  }, [selectedCategory, loanProducts]);

  const selectedCustomer = useMemo(
    () => customers.find(c => c.id === selectedCustomerId || c.customerId === selectedCustomerId) || preselectedCustomer || customers[0],
    [customers, selectedCustomerId, preselectedCustomer]
  );

  const selectedProduct = useMemo(
    () => loanProducts.find(p => p.id === selectedProductId) || loanProducts[0],
    [loanProducts, selectedProductId]
  );

  const selectedDealer = useMemo(
    () => dealers.find(d => d.id === selectedDealerId) || dealers[0],
    [dealers, selectedDealerId]
  );

  // Asset picker handler
  const handleAssetSelect = (assetId: string) => {
    setSelectedAssetId(assetId);
    if (!assetId) return;
    const asset = consumerProducts.find(a => a.id === assetId);
    if (asset) {
      setCustomAssetName(asset.productName || asset.name || '');
      setCustomBrand(asset.brand || '');
      setCustomModel(asset.model || '');
      setAssetPrice(asset.price || asset.salePrice || asset.mrp || 0);
      if (asset.dealerId) {
        setSelectedDealerId(asset.dealerId);
      }
    }
  };

  // Calculations for Consumer vs Micro
  const consumerDownPaymentAmount = Math.round(((assetPrice * downPaymentPercent) / 100) * 100) / 100;
  const consumerFinancedAmount = Math.max(1000, assetPrice - consumerDownPaymentAmount);

  const sanctionedPrincipal = selectedCategory === 'daily_micro' ? microAmount : consumerFinancedAmount;

  // Real-time Deductions (5% PF, 1% CF, 18% GST)
  const feeBreakdown = useMemo(() => {
    return calculateLoanDeductions(
      sanctionedPrincipal,
      selectedProduct?.processingFeePercent ?? settings.defaultProcessingFeePercent ?? 5,
      selectedProduct?.collectionFeePercent ?? settings.defaultCollectionFeePercent ?? 1,
      selectedProduct?.gstPercent ?? settings.defaultGstPercent ?? 18
    );
  }, [sanctionedPrincipal, selectedProduct, settings]);

  // Micro Loan Engine
  const microCalc = useMemo(() => {
    if (selectedCategory !== 'daily_micro' || !selectedProduct) return null;
    return calculateDailyMicroLoan(microAmount, selectedProduct.interestRate, microTenureDays);
  }, [selectedCategory, microAmount, selectedProduct, microTenureDays]);

  // Consumer Loan Engine
  const consumerCalc = useMemo(() => {
    if (selectedCategory !== 'consumer_loan' || !selectedProduct) return null;
    return calculateConsumerLoan(
      assetPrice,
      downPaymentPercent,
      selectedProduct.interestRate,
      selectedTenureMonths,
      selectedProduct.interestType
    );
  }, [selectedCategory, assetPrice, downPaymentPercent, selectedProduct, selectedTenureMonths]);

  // Comprehensive 5-Pillar Eligibility Assessment
  const eligibility = useMemo(() => {
    if (!selectedCustomer || !selectedProduct) return null;
    return evaluateComprehensiveLoanApproval(
      selectedCustomer,
      sanctionedPrincipal,
      selectedCategory === 'consumer_loan' ? 'consumer_loan' : 'daily_micro',
      selectedProduct,
      settings,
      pinCodes,
      postOffices,
      currentUser,
      selectedCategory === 'consumer_loan' ? downPaymentReceived : true
    );
  }, [
    selectedCustomer,
    sanctionedPrincipal,
    selectedCategory,
    selectedProduct,
    settings,
    pinCodes,
    postOffices,
    currentUser,
    downPaymentReceived,
  ]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustomer) {
      alert('Please select or register a customer first.');
      return;
    }

    if (eligibility && eligibility.decision === 'REJECTED') {
      if (
        !window.confirm(
          `Automated eligibility engine rejected this application due to: ${(eligibility.rejectionReasons || []).join(
            ', '
          )}. Proceed with submission for senior review?`
        )
      ) {
        return;
      }
    }

    createLoanApplication({
      customerId: selectedCustomer.customerId || selectedCustomer.id,
      customerName: selectedCustomer.fullName,
      customerPhone: selectedCustomer.mobile,
      productId: selectedProduct.id,
      productName: selectedProduct.name,
      loanCategory: selectedCategory,
      requestedAmount: sanctionedPrincipal,
      sanctionedAmount: sanctionedPrincipal,
      interestRate: selectedProduct.interestRate,
      interestMethod: selectedProduct.interestType,
      tenureDays: selectedCategory === 'daily_micro' ? microTenureDays : undefined,
      tenureMonths: selectedCategory === 'consumer_loan' ? selectedTenureMonths : undefined,
      collectionFrequency: selectedCategory === 'daily_micro' ? 'Daily' : 'Monthly',
      purpose,

      // Consumer loan attributes
      consumerProductId: selectedAssetId || undefined,
      consumerProductName: selectedCategory === 'consumer_loan' ? customAssetName || 'Consumer Asset' : undefined,
      assetBrand: customBrand,
      assetModel: customModel,
      productPrice: selectedCategory === 'consumer_loan' ? assetPrice : undefined,
      downPaymentPercent: selectedCategory === 'consumer_loan' ? downPaymentPercent : undefined,
      downPaymentAmount: selectedCategory === 'consumer_loan' ? consumerDownPaymentAmount : undefined,
      financedAmount: selectedCategory === 'consumer_loan' ? consumerFinancedAmount : undefined,
      invoiceNumber: invoiceNumber || undefined,
      dealerId: selectedDealer?.id,
      dealerName: selectedDealer?.dealerName,
      downPaymentReceived: selectedCategory === 'consumer_loan' ? downPaymentReceived : undefined,
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 p-4 backdrop-blur-sm overflow-y-auto">
      <div className="relative flex max-h-[94vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-slate-900 border border-slate-200 dark:border-slate-800 my-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 px-6 py-4 bg-slate-50 dark:bg-slate-800/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold">
              <Banknote className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                BDFL Production Loan Originator
              </h2>
              <p className="text-xs text-slate-500">
                120-Day Daily Micro Loans & 3–15 Months Consumer Asset Financing
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Top Selection: Customer & Category */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Select Customer Applicant *
              </label>
              <select
                value={selectedCustomerId}
                onChange={e => setSelectedCustomerId(e.target.value)}
                className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-semibold focus:ring-2 focus:ring-emerald-500"
              >
                {customers.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.fullName} ({c.customerId}) — Inc: ₹{c.monthlyIncome.toLocaleString('en-IN')}/mo
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Loan Category Selection *
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedCategory('daily_micro')}
                  className={`p-2.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition ${
                    selectedCategory === 'daily_micro'
                      ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300'
                      : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <Banknote className="w-4 h-4" /> BDFL Daily Micro
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedCategory('consumer_loan')}
                  className={`p-2.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition ${
                    selectedCategory === 'consumer_loan'
                      ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300'
                      : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <ShoppingBag className="w-4 h-4" /> BDFL Consumer Loan
                </button>
              </div>
            </div>
          </div>

          {/* SECTION A: BDFL Daily Micro Loan Form */}
          {selectedCategory === 'daily_micro' && (
            <div className="p-5 rounded-2xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50/30 dark:bg-emerald-950/20 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-400 flex items-center gap-1.5">
                  <Banknote className="w-4 h-4" /> 120-Day Daily Micro Loan Configuration
                </span>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold">
                  20% Flat • 120 Days • Daily Doorstep
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Sanction Amount (₹) *
                  </label>
                  <input
                    type="number"
                    min={5000}
                    max={50000}
                    step={1000}
                    value={microAmount}
                    onChange={e => setMicroAmount(Number(e.target.value))}
                    className="w-full p-2.5 bg-white dark:bg-slate-800 border rounded-xl font-bold text-base focus:ring-2 focus:ring-emerald-500"
                  />
                  <span className="text-[10px] text-slate-400">Min: ₹5,000 | Max: ₹50,000</span>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Tenure (Days)
                  </label>
                  <input
                    type="number"
                    value={microTenureDays}
                    onChange={e => setMicroTenureDays(Number(e.target.value))}
                    className="w-full p-2.5 bg-white dark:bg-slate-800 border rounded-xl font-bold text-base focus:ring-2 focus:ring-emerald-500"
                  />
                  <span className="text-[10px] text-slate-400">Default: 120 Consecutive Days</span>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Flat Interest Rate (%)
                  </label>
                  <input
                    type="number"
                    disabled
                    value={selectedProduct?.interestRate || 20}
                    className="w-full p-2.5 bg-slate-100 dark:bg-slate-800/50 border rounded-xl font-bold text-base text-slate-500"
                  />
                  <span className="text-[10px] text-slate-400">Fixed at 20% Flat</span>
                </div>
              </div>

              {microCalc && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-emerald-200 dark:border-emerald-900 text-xs">
                  <div>
                    <span className="text-slate-500">Daily Installment:</span>
                    <p className="text-base font-extrabold text-emerald-700 dark:text-emerald-400">
                      {formatINR(microCalc.dailyInstallment)} / Day
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-500">Total Interest (20%):</span>
                    <p className="font-bold text-slate-800 dark:text-slate-200">
                      {formatINR(microCalc.interestAmount)}
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-500">Total Repayable:</span>
                    <p className="font-bold text-slate-800 dark:text-slate-200">
                      {formatINR(microCalc.totalPayable)}
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-500">Maturity Tenure:</span>
                    <p className="font-bold text-slate-800 dark:text-slate-200">{microTenureDays} Days</p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* SECTION B: BDFL Consumer Asset Loan Form */}
          {selectedCategory === 'consumer_loan' && (
            <div className="p-5 rounded-2xl border border-blue-200 dark:border-blue-900 bg-blue-50/30 dark:bg-blue-950/20 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-blue-800 dark:text-blue-400 flex items-center gap-1.5">
                  <ShoppingBag className="w-4 h-4" /> Consumer Asset Financing & Dealer Allocation
                </span>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 font-bold">
                  {selectedProduct?.interestRate}% ({selectedProduct?.interestType}) • 20% Down Payment
                </span>
              </div>

              {/* Asset Catalog Selector */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Pick Asset from Catalog (Optional)
                  </label>
                  <select
                    value={selectedAssetId}
                    onChange={e => handleAssetSelect(e.target.value)}
                    className="w-full p-2.5 bg-white dark:bg-slate-800 border rounded-xl text-xs font-semibold"
                  >
                    <option value="">-- Or enter custom device below --</option>
                    {consumerProducts.map(asset => (
                      <option key={asset.id} value={asset.id}>
                        {asset.productName || asset.name} ({asset.brand}) — ₹{(asset.price || asset.salePrice || asset.mrp || 0).toLocaleString('en-IN')}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Authorized Dealer / Vendor *
                  </label>
                  <select
                    value={selectedDealerId}
                    onChange={e => setSelectedDealerId(e.target.value)}
                    className="w-full p-2.5 bg-white dark:bg-slate-800 border rounded-xl text-xs font-semibold"
                  >
                    {dealers.map(d => (
                      <option key={d.id} value={d.id}>
                        {d.dealerName} ({d.shopName}) — {d.category}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Asset Price & 20% Down Payment Breakdown */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Asset MRP / Sale Price (₹) *
                  </label>
                  <input
                    type="number"
                    min={5000}
                    max={150000}
                    step={500}
                    value={assetPrice}
                    onChange={e => setAssetPrice(Number(e.target.value))}
                    className="w-full p-2.5 bg-white dark:bg-slate-800 border rounded-xl font-bold text-base"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Down Payment %
                  </label>
                  <input
                    type="number"
                    min={10}
                    max={80}
                    value={downPaymentPercent}
                    onChange={e => setDownPaymentPercent(Number(e.target.value))}
                    className="w-full p-2.5 bg-white dark:bg-slate-800 border rounded-xl font-bold text-base"
                  />
                  <span className="text-[10px] text-emerald-700 font-bold">
                    DP: {formatINR(consumerDownPaymentAmount)}
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Financed Amount (₹)
                  </label>
                  <input
                    type="text"
                    disabled
                    value={formatINR(consumerFinancedAmount)}
                    className="w-full p-2.5 bg-slate-100 dark:bg-slate-800/50 border rounded-xl font-extrabold text-base text-blue-700"
                  />
                  <span className="text-[10px] text-slate-400">Sanctioned Line</span>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Tenure (Months) *
                  </label>
                  <select
                    value={selectedTenureMonths}
                    onChange={e => setSelectedTenureMonths(Number(e.target.value))}
                    className="w-full p-2.5 bg-white dark:bg-slate-800 border rounded-xl font-bold text-base text-slate-800"
                  >
                    {[3, 6, 9, 12, 15].map(t => (
                      <option key={t} value={t}>
                        {t} Months
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Down Payment Confirmation */}
              <div className="flex items-center justify-between p-3 bg-white dark:bg-slate-800 rounded-xl border border-blue-100 dark:border-blue-900">
                <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={downPaymentReceived}
                    onChange={e => setDownPaymentReceived(e.target.checked)}
                    className="w-4 h-4 text-blue-600 rounded"
                  />
                  <span>Customer paid {formatINR(consumerDownPaymentAmount)} Down Payment to Dealer</span>
                </label>
                <input
                  type="text"
                  placeholder="Dealer Invoice No. (Optional)"
                  value={invoiceNumber}
                  onChange={e => setInvoiceNumber(e.target.value)}
                  className="p-1.5 text-xs bg-slate-50 dark:bg-slate-700 border rounded-lg"
                />
              </div>

              {consumerCalc && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-blue-200 dark:border-blue-900 text-xs">
                  <div>
                    <span className="text-slate-500">Monthly EMI:</span>
                    <p className="text-base font-extrabold text-blue-700 dark:text-blue-400">
                      {formatINR(consumerCalc.monthlyEmi)} / Month
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-500">Total Interest:</span>
                    <p className="font-bold text-slate-800 dark:text-slate-200">
                      {formatINR(consumerCalc.totalInterest)}
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-500">Total Repayable:</span>
                    <p className="font-bold text-slate-800 dark:text-slate-200">
                      {formatINR(consumerCalc.totalPayable)}
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-500">Interest Basis:</span>
                    <p className="font-bold text-slate-800 dark:text-slate-200">
                      {selectedProduct?.interestRate}% ({selectedProduct?.interestType})
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* SECTION C: Mandatory Transparent Fee & Net Disbursement Breakdown */}
          <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/40 space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center justify-between">
              <span>Statutory Fee Deductions & Net Disbursement (Transparent Breakdown)</span>
              <span className="text-[10px] text-emerald-600 font-bold">5% PF + 1% CF + 18% GST on Fees</span>
            </span>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
              <div className="p-2.5 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
                <span className="text-slate-400">Gross Sanction:</span>
                <p className="font-bold text-slate-800 dark:text-slate-200 text-sm mt-0.5">
                  {formatINR(sanctionedPrincipal)}
                </p>
              </div>

              <div className="p-2.5 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
                <span className="text-slate-400">Processing Fee (5%):</span>
                <p className="font-bold text-rose-600 text-sm mt-0.5">
                  - {formatINR(feeBreakdown.processingFee)}
                </p>
              </div>

              <div className="p-2.5 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
                <span className="text-slate-400">Collection Fee (1%):</span>
                <p className="font-bold text-rose-600 text-sm mt-0.5">
                  - {formatINR(feeBreakdown.collectionFee)}
                </p>
              </div>

              <div className="p-2.5 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
                <span className="text-slate-400">GST @ 18% on Fees:</span>
                <p className="font-bold text-rose-600 text-sm mt-0.5">
                  - {formatINR(feeBreakdown.gstAmount)}
                </p>
              </div>

              <div className="p-2.5 bg-emerald-100 dark:bg-emerald-950/60 rounded-xl border border-emerald-300 dark:border-emerald-800">
                <span className="text-emerald-900 dark:text-emerald-300 font-bold">Net Disbursed:</span>
                <p className="font-extrabold text-emerald-950 dark:text-emerald-200 text-base mt-0.5">
                  {formatINR(feeBreakdown.netDisbursement)}
                </p>
              </div>
            </div>
          </div>

          {/* SECTION D: 5-Pillar Real-Time Eligibility & Affordability Assessment */}
          {eligibility && (
            <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" /> 5-Pillar Comprehensive Eligibility Check
                </span>
                <span
                  className={`text-xs px-3 py-1 rounded-full font-bold uppercase tracking-wider ${
                    eligibility.decision === 'APPROVED'
                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                      : eligibility.decision === 'REVIEW_REQUIRED'
                      ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                      : 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                  }`}
                >
                  Decision: {eligibility.decision}
                </span>
              </div>

              {/* 5 Pillars Bar */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-[11px]">
                <div
                  className={`p-2 rounded-lg border ${
                    (eligibility.pillar1_kyc?.passed ?? eligibility.pillar1_kyc?.pass) ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-rose-50 border-rose-200 text-rose-900'
                  }`}
                >
                  <p className="font-bold">1. KYC & Identity</p>
                  <p className="text-[10px]">{eligibility.pillar1_kyc?.details || eligibility.pillar1_kyc?.message}</p>
                </div>
                <div
                  className={`p-2 rounded-lg border ${
                    (eligibility.pillar2_affordability?.passed ?? eligibility.pillar2_affordability?.pass)
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                      : 'bg-rose-50 border-rose-200 text-rose-900'
                  }`}
                >
                  <p className="font-bold">2. Affordability (20%)</p>
                  <p className="text-[10px]">{eligibility.pillar2_affordability?.details || eligibility.pillar2_affordability?.message}</p>
                </div>
                <div
                  className={`p-2 rounded-lg border ${
                    (eligibility.pillar3_territory?.passed ?? eligibility.pillar3_territory?.pass) ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-rose-50 border-rose-200 text-rose-900'
                  }`}
                >
                  <p className="font-bold">3. Geo Territory</p>
                  <p className="text-[10px]">{eligibility.pillar3_territory?.details || eligibility.pillar3_territory?.message}</p>
                </div>
                <div
                  className={`p-2 rounded-lg border ${
                    (eligibility.pillar4_activeLoans?.passed ?? eligibility.pillar4_activeLoans?.pass)
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                      : 'bg-rose-50 border-rose-200 text-rose-900'
                  }`}
                >
                  <p className="font-bold">4. Credit History</p>
                  <p className="text-[10px]">{eligibility.pillar4_activeLoans?.details || eligibility.pillar4_activeLoans?.message}</p>
                </div>
                <div
                  className={`p-2 rounded-lg border ${
                    (eligibility.pillar5_authority?.passed ?? eligibility.pillar5_authority?.pass) ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-amber-50 border-amber-200 text-amber-900'
                  }`}
                >
                  <p className="font-bold">5. Authority Limit</p>
                  <p className="text-[10px]">{eligibility.pillar5_authority?.details || eligibility.pillar5_authority?.message}</p>
                </div>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-lg transition flex items-center gap-2"
            >
              Submit Loan Application <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
