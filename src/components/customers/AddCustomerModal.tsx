import React, { useState } from 'react';
import { Customer, CustomerDocument } from '../../types';
import { useApp } from '../../context/AppContext';
import { LivePhotoCapture } from '../common/LivePhotoCapture';
import { SignaturePad } from '../common/SignaturePad';
import { formatINR } from '../../utils/finance';
import {
  X,
  User,
  MapPin,
  IndianRupee,
  CreditCard,
  Camera,
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  ShieldCheck,
  AlertCircle,
} from 'lucide-react';

interface AddCustomerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCustomerCreated?: (created: Customer) => void;
}

export const AddCustomerModal: React.FC<AddCustomerModalProps> = ({
  isOpen,
  onClose,
  onCustomerCreated,
}) => {
  const { registerCustomer, branches, pinCodes, postOffices, currentUser } = useApp();

  const [currentStep, setCurrentStep] = useState<number>(1);
  const [formData, setFormData] = useState({
    // Step 1: Personal
    fullName: '',
    guardianName: '',
    guardianRelation: 'Spouse' as 'Father' | 'Spouse' | 'Mother' | 'Guardian',
    dob: '1992-05-15',
    gender: 'Female' as 'Female' | 'Male' | 'Other',
    mobile: '',
    alternateMobile: '',
    occupation: 'Grocery Store Owner',
    branchId: branches[0]?.id || 'b1',

    // Step 2: Geography
    district: 'Malda',
    state: 'West Bengal',
    pinCode: '732101',
    postOffice: 'Malda PO',
    village: '',
    addressLine: '',

    // Step 3: Financials
    monthlyIncome: 25000,
    monthlyExpenses: 12000,

    // Step 4: Bank & Nominee
    bankName: 'State Bank of India',
    bankAccountNo: '',
    bankIfsc: 'SBIN0000129',
    bankBranch: 'English Bazar Malda',
    nomineeName: '',
    nomineeRelation: 'Spouse',
    nomineeMobile: '',

    // Step 5: KYC & Media
    aadhaarNo: '',
    voterId: '',
    panCard: '',
    photoUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&auto=format&fit=crop&q=80',
    signatureUrl: '',
    notes: '',
  });

  const [validationError, setValidationError] = useState<string | null>(null);

  if (!isOpen) return null;

  // Filter post offices by selected PIN code
  const availablePOs = postOffices.filter(p => p.pinCode === formData.pinCode);

  const handlePinChange = (pin: string) => {
    const pos = postOffices.filter(p => p.pinCode === pin);
    setFormData(prev => ({
      ...prev,
      pinCode: pin,
      postOffice: pos[0]?.postOfficeName || '',
    }));
  };

  const validateStep = (step: number): boolean => {
    setValidationError(null);
    if (step === 1) {
      if (!formData.fullName.trim()) {
        setValidationError('Customer Full Name is required.');
        return false;
      }
      if (!formData.guardianName.trim()) {
        setValidationError('Father / Husband name is required.');
        return false;
      }
      if (!formData.mobile || formData.mobile.length !== 10) {
        setValidationError('Please enter a valid 10-digit primary mobile number.');
        return false;
      }
    } else if (step === 2) {
      if (!formData.village.trim()) {
        setValidationError('Village or Locality name is required.');
        return false;
      }
      if (!formData.addressLine.trim()) {
        setValidationError('Detailed street address is required.');
        return false;
      }
    } else if (step === 3) {
      if (formData.monthlyIncome <= 0) {
        setValidationError('Monthly income must be greater than zero.');
        return false;
      }
      if (formData.monthlyIncome <= formData.monthlyExpenses) {
        setValidationError('Monthly income must exceed expenses to maintain positive cash surplus.');
        return false;
      }
    } else if (step === 4) {
      if (!formData.bankAccountNo.trim()) {
        setValidationError('Bank account number is mandatory for microfinance disbursement.');
        return false;
      }
      if (!formData.nomineeName.trim()) {
        setValidationError('Nominee name is mandatory.');
        return false;
      }
    } else if (step === 5) {
      if (!formData.photoUrl) {
        setValidationError('Live customer photo is required.');
        return false;
      }
      if (!formData.aadhaarNo && !formData.voterId) {
        setValidationError('Either 12-digit Aadhaar Number or Voter ID is required.');
        return false;
      }
    }
    return true;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(prev => prev + 1);
    }
  };

  const handlePrev = () => {
    setValidationError(null);
    setCurrentStep(prev => prev - 1);
  };

  const handleSubmit = () => {
    if (!validateStep(5)) return;

    const selectedBranch = branches.find(b => b.id === formData.branchId) || branches[0];

    const kycDocuments: CustomerDocument[] = [];
    if (formData.aadhaarNo) {
      kycDocuments.push({
        id: 'doc-adh-' + Date.now(),
        type: 'Aadhaar Card',
        docNumber: formData.aadhaarNo,
        fileUrl: 'https://images.unsplash.com/photo-1589330694653-dad6d3240a2b?w=600&auto=format&fit=crop&q=80',
        verified: true,
        uploadedAt: new Date().toISOString().split('T')[0],
      });
    }
    if (formData.voterId) {
      kycDocuments.push({
        id: 'doc-vot-' + Date.now(),
        type: 'Voter ID',
        docNumber: formData.voterId,
        fileUrl: 'https://images.unsplash.com/photo-1589330694653-dad6d3240a2b?w=600&auto=format&fit=crop&q=80',
        verified: true,
        uploadedAt: new Date().toISOString().split('T')[0],
      });
    }
    if (formData.panCard) {
      kycDocuments.push({
        id: 'doc-pan-' + Date.now(),
        type: 'PAN Card',
        docNumber: formData.panCard,
        fileUrl: 'https://images.unsplash.com/photo-1589330694653-dad6d3240a2b?w=600&auto=format&fit=crop&q=80',
        verified: true,
        uploadedAt: new Date().toISOString().split('T')[0],
      });
    }

    const created = registerCustomer({
      fullName: formData.fullName.trim(),
      guardianName: formData.guardianName.trim(),
      guardianRelation: formData.guardianRelation,
      dob: formData.dob,
      gender: formData.gender,
      mobile: formData.mobile.trim(),
      alternateMobile: formData.alternateMobile.trim() || undefined,
      addressLine: formData.addressLine.trim(),
      village: formData.village.trim(),
      postOffice: formData.postOffice,
      pinCode: formData.pinCode,
      district: formData.district,
      state: formData.state,
      occupation: formData.occupation,
      monthlyIncome: Number(formData.monthlyIncome),
      monthlyExpenses: Number(formData.monthlyExpenses),
      bankName: formData.bankName,
      bankAccountNo: formData.bankAccountNo.trim(),
      bankIfsc: formData.bankIfsc.trim().toUpperCase(),
      bankBranch: formData.bankBranch,
      nomineeName: formData.nomineeName.trim(),
      nomineeRelation: formData.nomineeRelation,
      nomineeMobile: formData.nomineeMobile.trim() || undefined,
      photoUrl: formData.photoUrl,
      signatureUrl: formData.signatureUrl || undefined,
      branchId: selectedBranch.id,
      kycDocuments,
      notes: formData.notes.trim() || undefined,
    });

    if (onCustomerCreated) {
      onCustomerCreated(created);
    }
    onClose();
  };

  const steps = [
    { num: 1, label: 'Personal', icon: User },
    { num: 2, label: 'Address', icon: MapPin },
    { num: 3, label: 'Income', icon: IndianRupee },
    { num: 4, label: 'Bank & Nominee', icon: CreditCard },
    { num: 5, label: 'Photo & KYC', icon: Camera },
  ];

  return (
    <div
      id="add-customer-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 p-4 backdrop-blur-sm animate-in fade-in duration-200"
    >
      <div
        id="add-customer-modal-card"
        className="relative flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-slate-900"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/90 px-6 py-4 dark:border-slate-800 dark:bg-slate-950/90">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              New Customer Enrollment Wizard
            </h2>
            <p className="text-xs text-slate-500">
              Bharat Digital Finance Limited • Malda Hub Branch Registration
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Stepper Progress Bar */}
        <div className="flex border-b border-slate-200 bg-white px-6 py-3 dark:border-slate-800 dark:bg-slate-900 overflow-x-auto">
          <div className="flex w-full items-center justify-between min-w-[500px]">
            {steps.map(s => {
              const StepIcon = s.icon;
              const isCompleted = currentStep > s.num;
              const isCurrent = currentStep === s.num;
              return (
                <div key={s.num} className="flex items-center gap-2">
                  <div
                    className={`flex h-8 w-8 items-center justify-center rounded-xl font-bold text-xs transition ${
                      isCompleted
                        ? 'bg-emerald-500 text-white'
                        : isCurrent
                        ? 'bg-blue-950 text-amber-400 ring-2 ring-amber-500/50'
                        : 'bg-slate-100 text-slate-400 dark:bg-slate-800'
                    }`}
                  >
                    {isCompleted ? <CheckCircle2 className="h-4 w-4" /> : s.num}
                  </div>
                  <span
                    className={`text-xs font-semibold ${
                      isCurrent
                        ? 'text-blue-950 dark:text-amber-400 font-bold'
                        : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {s.label}
                  </span>
                  {s.num < 5 && <div className="h-0.5 w-6 bg-slate-200 dark:bg-slate-800 mx-2" />}
                </div>
              );
            })}
          </div>
        </div>

        {/* Form Error Banner */}
        {validationError && (
          <div className="mx-6 mt-4 flex items-center gap-2 rounded-xl bg-rose-50 p-3 text-xs text-rose-700 border border-rose-200 dark:bg-rose-950/40 dark:border-rose-900 dark:text-rose-300 animate-in fade-in">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{validationError}</span>
          </div>
        )}

        {/* Scrollable Form Body */}
        <div className="flex-1 overflow-y-auto p-6 text-xs space-y-4">
          {/* STEP 1: PERSONAL DETAILS */}
          {currentStep === 1 && (
            <div className="space-y-4">
              <h3 className="font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider text-[11px]">
                Step 1: Primary Personal Details
              </h3>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-300">
                    Customer Full Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.fullName}
                    onChange={e => setFormData({ ...formData, fullName: e.target.value })}
                    placeholder="e.g. Smt. Manju Mandal"
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white p-2.5 text-xs text-slate-900 outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-300">
                    Assigned Branch <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={formData.branchId}
                    onChange={e => setFormData({ ...formData, branchId: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white p-2.5 text-xs text-slate-900 outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  >
                    {branches.map(b => (
                      <option key={b.id} value={b.id}>
                        {b.name} ({b.code})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-300">
                    Relationship Type
                  </label>
                  <select
                    value={formData.guardianRelation}
                    onChange={e =>
                      setFormData({
                        ...formData,
                        guardianRelation: e.target.value as any,
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white p-2.5 text-xs text-slate-900 outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  >
                    <option value="Spouse">Spouse's Name (Husband/Wife)</option>
                    <option value="Father">Father's Name</option>
                    <option value="Mother">Mother's Name</option>
                    <option value="Guardian">Guardian's Name</option>
                  </select>
                </div>

                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-300">
                    {formData.guardianRelation}'s Full Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.guardianName}
                    onChange={e => setFormData({ ...formData, guardianName: e.target.value })}
                    placeholder="e.g. Subal Mandal"
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white p-2.5 text-xs text-slate-900 outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-300">
                    Date of Birth <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="date"
                    value={formData.dob}
                    onChange={e => setFormData({ ...formData, dob: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white p-2.5 text-xs text-slate-900 outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-300">Gender</label>
                  <select
                    value={formData.gender}
                    onChange={e => setFormData({ ...formData, gender: e.target.value as any })}
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white p-2.5 text-xs text-slate-900 outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  >
                    <option value="Female">Female</option>
                    <option value="Male">Male</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-300">
                    Primary Mobile (10 Digits) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="tel"
                    maxLength={10}
                    value={formData.mobile}
                    onChange={e => setFormData({ ...formData, mobile: e.target.value.replace(/\D/g, '') })}
                    placeholder="9876543210"
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white p-2.5 text-xs font-mono text-slate-900 outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-300">
                    Alternate / WhatsApp Mobile
                  </label>
                  <input
                    type="tel"
                    maxLength={10}
                    value={formData.alternateMobile}
                    onChange={e => setFormData({ ...formData, alternateMobile: e.target.value.replace(/\D/g, '') })}
                    placeholder="Optional"
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white p-2.5 text-xs font-mono text-slate-900 outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="font-semibold text-slate-700 dark:text-slate-300">
                    Occupation / Small Business <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.occupation}
                    onChange={e => setFormData({ ...formData, occupation: e.target.value })}
                    placeholder="e.g. Sari Weaving, Tea Stall, Grocery Store, Vegetable Vendor"
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white p-2.5 text-xs text-slate-900 outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: GEOGRAPHIC ADDRESS (MALDA REGION) */}
          {currentStep === 2 && (
            <div className="space-y-4">
              <h3 className="font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider text-[11px]">
                Step 2: Geographic & Residence Details (Malda District)
              </h3>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-300">
                    District & State
                  </label>
                  <input
                    type="text"
                    disabled
                    value="Malda, West Bengal"
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-100 p-2.5 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-400"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-300">
                    PIN Code (Malda Hub) <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={formData.pinCode}
                    onChange={e => handlePinChange(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white p-2.5 text-xs font-mono font-bold text-blue-900 outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-slate-950 dark:text-amber-400"
                  >
                    {pinCodes.map(p => (
                      <option key={p.pinCode} value={p.pinCode}>
                        {p.pinCode} ({p.block})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-300">
                    Post Office <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={formData.postOffice}
                    onChange={e => setFormData({ ...formData, postOffice: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white p-2.5 text-xs text-slate-900 outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  >
                    {availablePOs.map(po => (
                      <option key={po.id} value={po.postOfficeName}>
                        {po.postOfficeName} ({po.postOfficeType})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-300">
                    Village / Locality / Para <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.village}
                    onChange={e => setFormData({ ...formData, village: e.target.value })}
                    placeholder="e.g. Netaji Pally, Ward 5"
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white p-2.5 text-xs text-slate-900 outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="font-semibold text-slate-700 dark:text-slate-300">
                    Detailed Street / House / Landmark Address <span className="text-rose-500">*</span>
                  </label>
                  <textarea
                    rows={2}
                    value={formData.addressLine}
                    onChange={e => setFormData({ ...formData, addressLine: e.target.value })}
                    placeholder="House No., Near Primary School, Rathbari Road"
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white p-2.5 text-xs text-slate-900 outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: FINANCIAL & INCOME PROFILE */}
          {currentStep === 3 && (
            <div className="space-y-4">
              <h3 className="font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider text-[11px]">
                Step 3: Income, Household Expenses & Debt Capacity
              </h3>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-300">
                    Monthly Household Income (₹) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    step={1000}
                    value={formData.monthlyIncome}
                    onChange={e => setFormData({ ...formData, monthlyIncome: Number(e.target.value) })}
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white p-2.5 text-xs font-bold text-slate-900 outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-300">
                    Estimated Monthly Expenses (₹) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    step={500}
                    value={formData.monthlyExpenses}
                    onChange={e => setFormData({ ...formData, monthlyExpenses: Number(e.target.value) })}
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white p-2.5 text-xs text-slate-900 outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  />
                </div>
              </div>

              {/* Real-time Calculation Panel */}
              <div className="rounded-xl bg-blue-950 p-4 text-white shadow-inner space-y-2">
                <p className="text-xs font-bold text-amber-400">
                  BDFL Financial Capacity Evaluator
                </p>
                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-blue-900 text-xs">
                  <div>
                    <span className="text-blue-300 text-[10px]">Monthly Surplus</span>
                    <p className="font-bold text-emerald-400">
                      {formatINR(formData.monthlyIncome - formData.monthlyExpenses)}
                    </p>
                  </div>
                  <div>
                    <span className="text-blue-300 text-[10px]">Max Daily Capacity</span>
                    <p className="font-bold text-amber-300">
                      {formatINR(Math.round((formData.monthlyIncome - formData.monthlyExpenses) / 30))} / day
                    </p>
                  </div>
                  <div>
                    <span className="text-blue-300 text-[10px]">Pre-Eligibility</span>
                    <p className="font-bold text-white">
                      {formData.monthlyIncome >= 15000 ? 'Eligible for ₹10,000 Loan' : 'Needs Verification'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: BANK & NOMINEE */}
          {currentStep === 4 && (
            <div className="space-y-4">
              <h3 className="font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider text-[11px]">
                Step 4: Bank Account & Nominee Declaration
              </h3>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-300">
                    Bank Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.bankName}
                    onChange={e => setFormData({ ...formData, bankName: e.target.value })}
                    placeholder="e.g. State Bank of India, Bangiya Gramin Vikash Bank"
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white p-2.5 text-xs text-slate-900 outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-300">
                    Account Number <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.bankAccountNo}
                    onChange={e => setFormData({ ...formData, bankAccountNo: e.target.value })}
                    placeholder="e.g. 30891234567"
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white p-2.5 text-xs font-mono font-bold text-slate-900 outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-300">
                    IFSC Code <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.bankIfsc}
                    onChange={e => setFormData({ ...formData, bankIfsc: e.target.value.toUpperCase() })}
                    placeholder="SBIN0000129"
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white p-2.5 text-xs font-mono text-slate-900 outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-300">
                    Bank Branch
                  </label>
                  <input
                    type="text"
                    value={formData.bankBranch}
                    onChange={e => setFormData({ ...formData, bankBranch: e.target.value })}
                    placeholder="English Bazar Malda"
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white p-2.5 text-xs text-slate-900 outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  />
                </div>

                <div className="border-t border-slate-200 pt-3 sm:col-span-2 dark:border-slate-800">
                  <h4 className="font-bold text-slate-800 dark:text-slate-200 mb-2">
                    Nominee Details
                  </h4>
                </div>

                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-300">
                    Nominee Full Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.nomineeName}
                    onChange={e => setFormData({ ...formData, nomineeName: e.target.value })}
                    placeholder="Nominee Name"
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white p-2.5 text-xs text-slate-900 outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-300">
                    Nominee Relationship
                  </label>
                  <select
                    value={formData.nomineeRelation}
                    onChange={e => setFormData({ ...formData, nomineeRelation: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white p-2.5 text-xs text-slate-900 outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  >
                    <option value="Spouse">Spouse</option>
                    <option value="Son">Son</option>
                    <option value="Daughter">Daughter</option>
                    <option value="Father">Father</option>
                    <option value="Mother">Mother</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* STEP 5: KYC DOCUMENTS, LIVE PHOTO & SIGNATURE */}
          {currentStep === 5 && (
            <div className="space-y-5">
              <h3 className="font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider text-[11px]">
                Step 5: KYC Identity & Live Biometric Verification
              </h3>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-300">
                    Aadhaar Number (12 Digits) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    maxLength={14}
                    value={formData.aadhaarNo}
                    onChange={e => setFormData({ ...formData, aadhaarNo: e.target.value })}
                    placeholder="XXXX XXXX 8912"
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white p-2.5 text-xs font-mono text-slate-900 outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-300">
                    Voter ID Card Number (EPIC)
                  </label>
                  <input
                    type="text"
                    value={formData.voterId}
                    onChange={e => setFormData({ ...formData, voterId: e.target.value.toUpperCase() })}
                    placeholder="WB/04/032/123456"
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white p-2.5 text-xs font-mono text-slate-900 outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  />
                </div>
              </div>

              {/* Live Photo Capture Component */}
              <LivePhotoCapture
                initialPhotoUrl={formData.photoUrl}
                onPhotoCaptured={url => setFormData(prev => ({ ...prev, photoUrl: url }))}
              />

              {/* Signature Pad Component */}
              <SignaturePad
                initialSignatureUrl={formData.signatureUrl}
                onSignatureCaptured={url => setFormData(prev => ({ ...prev, signatureUrl: url }))}
              />

              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300">
                  Officer Verification Notes
                </label>
                <textarea
                  rows={2}
                  value={formData.notes}
                  onChange={e => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="e.g. Physical residence visited, verified local reputation in ward."
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white p-2.5 text-xs text-slate-900 outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50 px-6 py-4 dark:border-slate-800 dark:bg-slate-950">
          {currentStep > 1 ? (
            <button
              onClick={handlePrev}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-sm hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <ChevronLeft className="h-4 w-4" /> Previous
            </button>
          ) : (
            <div />
          )}

          {currentStep < 5 ? (
            <button
              onClick={handleNext}
              className="inline-flex items-center gap-1 rounded-xl bg-blue-900 px-5 py-2 text-xs font-bold text-white shadow-sm hover:bg-blue-950 dark:bg-blue-800"
            >
              Continue <ChevronRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-6 py-2.5 text-xs font-bold text-white shadow-md hover:bg-emerald-700"
            >
              <CheckCircle2 className="h-4 w-4" /> Complete Registration
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
