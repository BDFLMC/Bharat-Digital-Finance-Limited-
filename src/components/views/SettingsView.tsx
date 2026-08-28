import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Settings as SettingsIcon,
  Shield,
  Building2,
  Percent,
  CheckCircle2,
  RotateCcw,
  Save,
  Clock,
  Sparkles,
  Sliders,
  DollarSign,
  AlertTriangle,
  Lock,
  Database,
} from 'lucide-react';

export const SettingsView: React.FC = () => {
  const { settings, updateSettings, resetToFreshState, loadSampleProductionSet, loanProducts } = useApp();

  const [companyName, setCompanyName] = useState(settings.companyName);
  const [cinNumber, setCinNumber] = useState(settings.cinNumber);
  const [rbiRegistration, setRbiRegistration] = useState(settings.rbiRegistrationNo);
  const [regAddress, setRegAddress] = useState(settings.regAddress);
  
  // Fee Policy State
  const [processingFeePercent, setProcessingFeePercent] = useState(settings.defaultProcessingFeePercent || 5);
  const [collectionFeePercent, setCollectionFeePercent] = useState(settings.defaultCollectionFeePercent || 1);
  const [gstPercent, setGstPercent] = useState(settings.defaultGstPercent || 18);

  // Affordability & Down Payment
  const [maxEmiAffordability, setMaxEmiAffordability] = useState(settings.maxEmiAffordabilityPercent || 20);
  const [defaultDownPaymentPercent, setDefaultDownPaymentPercent] = useState(settings.defaultConsumerDownPaymentPercent || 20);

  // Consumer Tenures
  const [tenures, setTenures] = useState(settings.consumerTenuresEnabled || { 3: true, 6: true, 9: true, 12: true, 15: true });

  // Sanction Authority Limits
  const [approvalLimits, setApprovalLimits] = useState(settings.approvalLimits || {
    loan_officer: 0,
    branch_manager: 50000,
    regional_manager: 100000,
    super_admin: 10000000,
  });

  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      companyName,
      cinNumber,
      rbiRegistrationNo: rbiRegistration,
      regAddress,
      defaultProcessingFeePercent: Number(processingFeePercent),
      defaultCollectionFeePercent: Number(collectionFeePercent),
      defaultGstPercent: Number(gstPercent),
      maxEmiAffordabilityPercent: Number(maxEmiAffordability),
      defaultConsumerDownPaymentPercent: Number(defaultDownPaymentPercent),
      consumerTenuresEnabled: tenures,
      approvalLimits,
    });

    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const handleResetFresh = () => {
    if (
      window.confirm(
        'Are you sure you want to reset all records to a clean fresh production state? (Zero demo customers and zero demo loans).'
      )
    ) {
      resetToFreshState();
    }
  };

  const handleLoadSample = () => {
    loadSampleProductionSet();
    alert('Sample KYC-verified production records loaded.');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <SettingsIcon className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
            <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
              Corporate Parameters & Compliance Rules
            </h1>
          </div>
          <p className="text-sm text-slate-500 mt-1">
            Configure transparent fees (5% PF, 1% CF, 18% GST), 20% affordability ceiling, and sanction matrices
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleLoadSample}
            className="px-3.5 py-2 border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold rounded-xl hover:bg-slate-100 transition"
          >
            Load Sample Record
          </button>
          <button
            onClick={handleResetFresh}
            className="px-3.5 py-2 border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950 text-rose-700 dark:text-rose-300 text-xs font-semibold rounded-xl hover:bg-rose-100 transition flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Purge to Fresh App
          </button>
        </div>
      </div>

      {savedSuccess && (
        <div className="flex items-center gap-2 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 p-4 text-xs font-bold text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 shadow-sm">
          <CheckCircle2 className="w-5 h-5 text-emerald-600" />
          Settings successfully persisted and deployed across all financial calculation engines!
        </div>
      )}

      <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-xs">
        {/* Left Column: Corporate & Fee Policy */}
        <div className="lg:col-span-6 space-y-6">
          {/* Corporate Profile */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 shadow-sm space-y-4">
            <h3 className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2 text-sm">
              <Building2 className="h-4 w-4 text-emerald-600" /> Corporate Entity Profile
            </h3>

            <div className="space-y-3">
              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300">Company Name</label>
                <input
                  type="text"
                  value={companyName}
                  onChange={e => setCompanyName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-2.5 font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-300">Corporate CIN Number</label>
                  <input
                    type="text"
                    value={cinNumber}
                    onChange={e => setCinNumber(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-2.5 font-mono"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-300">RBI Regn Certificate</label>
                  <input
                    type="text"
                    value={rbiRegistration}
                    onChange={e => setRbiRegistration(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-2.5 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300">Registered Office Address</label>
                <textarea
                  rows={2}
                  value={regAddress}
                  onChange={e => setRegAddress(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-2.5 font-medium"
                />
              </div>
            </div>
          </div>

          {/* Statutory Fee Deductions Matrix */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 shadow-sm space-y-4">
            <h3 className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2 text-sm">
              <Percent className="h-4 w-4 text-emerald-600" /> Transparent Statutory Fee Rates
            </h3>
            <p className="text-slate-500 text-[11px]">
              Deductions calculated pre-disbursement with 100% upfront disclosure to the borrower.
            </p>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300">Processing Fee %</label>
                <input
                  type="number"
                  step="0.1"
                  value={processingFeePercent}
                  onChange={e => setProcessingFeePercent(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-2.5 font-bold text-emerald-600"
                />
                <span className="text-[10px] text-slate-400">Default: 5%</span>
              </div>

              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300">Collection Fee %</label>
                <input
                  type="number"
                  step="0.1"
                  value={collectionFeePercent}
                  onChange={e => setCollectionFeePercent(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-2.5 font-bold text-emerald-600"
                />
                <span className="text-[10px] text-slate-400">Default: 1%</span>
              </div>

              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300">GST on Fees %</label>
                <input
                  type="number"
                  step="0.1"
                  value={gstPercent}
                  onChange={e => setGstPercent(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-2.5 font-bold text-rose-600"
                />
                <span className="text-[10px] text-slate-400">Default: 18%</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Affordability & Consumer Policy */}
        <div className="lg:col-span-6 space-y-6">
          {/* Affordability & Down Payment Rules */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 shadow-sm space-y-4">
            <h3 className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2 text-sm">
              <Shield className="h-4 w-4 text-emerald-600" /> Credit Underwriting & Affordability Rules
            </h3>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300">
                  Max EMI as % of Income
                </label>
                <input
                  type="number"
                  value={maxEmiAffordability}
                  onChange={e => setMaxEmiAffordability(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-2.5 font-bold text-blue-600 text-base"
                />
                <span className="text-[10px] text-slate-400">Mandated: Max 20%</span>
              </div>

              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300">
                  Default Consumer Down Payment %
                </label>
                <input
                  type="number"
                  value={defaultDownPaymentPercent}
                  onChange={e => setDefaultDownPaymentPercent(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-2.5 font-bold text-emerald-600 text-base"
                />
                <span className="text-[10px] text-slate-400">Mandated: 20%</span>
              </div>
            </div>

            {/* Consumer Tenures Toggle */}
            <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <label className="font-semibold text-slate-700 dark:text-slate-300">
                Enabled Consumer Loan Tenures
              </label>
              <div className="grid grid-cols-5 gap-2">
                {[3, 6, 9, 12, 15].map(m => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setTenures({ ...tenures, [m]: !tenures[m as keyof typeof tenures] })}
                    className={`p-2 rounded-xl border text-xs font-bold transition ${
                      tenures[m as keyof typeof tenures]
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-400 border-slate-200'
                    }`}
                  >
                    {m} Mos {tenures[m as keyof typeof tenures] ? '✓' : '✗'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Sanction Limits by Role */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 shadow-sm space-y-4">
            <h3 className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2 text-sm">
              <Lock className="h-4 w-4 text-emerald-600" /> Approval Authority Sanction Limits (INR)
            </h3>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300">Branch Manager Limit</label>
                <input
                  type="number"
                  value={approvalLimits.branch_manager}
                  onChange={e => setApprovalLimits({ ...approvalLimits, branch_manager: Number(e.target.value) })}
                  className="mt-1 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-2.5 font-bold"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300">Regional Manager Limit</label>
                <input
                  type="number"
                  value={approvalLimits.regional_manager}
                  onChange={e => setApprovalLimits({ ...approvalLimits, regional_manager: Number(e.target.value) })}
                  className="mt-1 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-2.5 font-bold"
                />
              </div>
            </div>
          </div>

          {/* Save Button */}
          <div className="flex justify-end">
            <button
              type="submit"
              className="px-8 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold shadow-lg transition flex items-center gap-2 text-sm"
            >
              <Save className="w-4 h-4" /> Save & Persist System Policies
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
