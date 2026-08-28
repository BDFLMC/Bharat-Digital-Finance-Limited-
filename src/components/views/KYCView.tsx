import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Customer, Form60Declaration, KycOverallStatus } from '../../types';
import { formatINR, maskAadhaar, maskPan, calculateAge } from '../../utils/finance';
import {
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  FileText,
  UserCheck,
  Camera,
  PenTool,
  Building,
  CreditCard,
  MapPin,
  Phone,
  Briefcase,
  Search,
  Filter,
  Eye,
  RefreshCw,
  Stamp,
  Lock,
} from 'lucide-react';

export const KYCView: React.FC = () => {
  const {
    customers,
    updateCustomer,
    verifyAadhaar,
    verifyPan,
    submitForm60,
    setSelectedCustomerForDetail,
    setIsAddCustomerOpen,
    currentUser,
  } = useApp();

  const [selectedCustomerId, setSelectedCustomerId] = useState<string>(customers[0]?.id || '');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [activeKycTab, setActiveKycTab] = useState<'identity' | 'address' | 'contact' | 'income' | 'bank' | 'documents' | 'consent'>('identity');

  // Form 60 submodal or inline state
  const [isForm60ModalOpen, setIsForm60ModalOpen] = useState(false);
  const [form60Data, setForm60Data] = useState<Form60Declaration>({
    declarantName: '',
    declarantAddress: '',
    dob: '',
    fatherName: '',
    mobile: '',
    amountOfTransaction: 20000,
    natureOfTransaction: 'Loan Application / Financial Facility',
    agriculturalIncome: 0,
    otherIncome: 240000,
    hasAppliedForPan: false,
    panApplicationAckNo: '',
    declarationDate: new Date().toISOString().split('T')[0],
    declarationPlace: 'Malda',
    verified: true,
  });

  const selectedCustomer = customers.find(c => c.id === selectedCustomerId || c.customerId === selectedCustomerId) || customers[0];

  const filteredCustomers = customers.filter(c => {
    const matchSearch =
      c.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.customerId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.mobile.includes(searchTerm);
    if (filterStatus === 'all') return matchSearch;
    return matchSearch && c.kycStatus === filterStatus;
  });

  const handleSimulateAadhaarVerify = () => {
    if (!selectedCustomer) return;
    const clean = selectedCustomer.aadhaarNo || '849210485920';
    verifyAadhaar(selectedCustomer.id, clean, selectedCustomer.fullName);
  };

  const handleSimulatePanVerify = () => {
    if (!selectedCustomer) return;
    const clean = selectedCustomer.panNo || 'BGFPS8291K';
    verifyPan(selectedCustomer.id, clean);
  };

  const handleSaveForm60 = () => {
    if (!selectedCustomer) return;
    submitForm60(selectedCustomer.id, form60Data);
    setIsForm60ModalOpen(false);
  };

  const getKycBadge = (status: KycOverallStatus) => {
    switch (status) {
      case 'verified':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
            <CheckCircle2 className="w-3.5 h-3.5" /> KYC Verified
          </span>
        );
      case 'pending':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
            <AlertTriangle className="w-3.5 h-3.5" /> Pending Verification
          </span>
        );
      case 'incomplete':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300">
            <RefreshCw className="w-3.5 h-3.5" /> Incomplete
          </span>
        );
      case 'rejected':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300">
            <XCircle className="w-3.5 h-3.5" /> Rejected
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300">
            Not Started
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
            <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
              KYC & Statutory Verification Hub
            </h1>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Official Aadhaar (Masked), PAN Card, and Rule 114B Form 60 identification gateway
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsAddCustomerOpen(true)}
            className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-semibold shadow-sm transition flex items-center gap-2"
          >
            <UserCheck className="w-4 h-4" /> New Customer KYC
          </button>
        </div>
      </div>

      {customers.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-12 border border-slate-200 dark:border-slate-800 text-center space-y-4">
          <div className="w-16 h-16 bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center justify-center mx-auto">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">No Customers Enrolled Yet</h3>
          <p className="text-sm text-slate-500 max-w-md mx-auto">
            The platform is running in clean production mode. Enroll a new customer to perform Aadhaar masking, PAN authentication, or Form 60 declaration.
          </p>
          <button
            onClick={() => setIsAddCustomerOpen(true)}
            className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-sm rounded-xl shadow transition"
          >
            Register First Customer
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Customer List */}
          <div className="lg:col-span-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-4 space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
              <input
                type="text"
                placeholder="Search name, customer ID, mobile..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div className="flex gap-2 overflow-x-auto pb-1 text-xs">
              {['all', 'verified', 'pending', 'incomplete'].map(st => (
                <button
                  key={st}
                  onClick={() => setFilterStatus(st)}
                  className={`px-3 py-1.5 rounded-lg font-medium capitalize whitespace-nowrap transition ${
                    filterStatus === st
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
                  }`}
                >
                  {st === 'all' ? 'All Records' : st}
                </button>
              ))}
            </div>

            <div className="space-y-2 max-h-[600px] overflow-y-auto pr-1">
              {filteredCustomers.map(cust => {
                const isSelected = cust.id === selectedCustomer?.id;
                return (
                  <div
                    key={cust.id}
                    onClick={() => setSelectedCustomerId(cust.id)}
                    className={`p-3 rounded-xl border transition cursor-pointer ${
                      isSelected
                        ? 'border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/30'
                        : 'border-slate-100 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-white dark:bg-slate-900'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900 dark:text-slate-100 text-sm">{cust.fullName}</span>
                      <span className="text-xs font-semibold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                        {cust.kycScore}%
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-xs text-slate-500 mt-1">
                      <span>{cust.customerId}</span>
                      <span>{cust.mobile}</span>
                    </div>
                    <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                      {getKycBadge(cust.kycStatus)}
                      <span className="text-[11px] text-slate-400">
                        {cust.hasPan ? (cust.panVerified ? 'PAN ✓' : 'PAN Pending') : 'Form 60'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right KYC Details & Workflow */}
          {selectedCustomer && (
            <div className="lg:col-span-8 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 space-y-6">
              {/* Profile Card Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-4">
                  {selectedCustomer.photoUrl ? (
                    <img
                      src={selectedCustomer.photoUrl}
                      alt={selectedCustomer.fullName}
                      className="w-16 h-16 rounded-2xl object-cover border-2 border-emerald-500"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-2xl bg-emerald-100 dark:bg-emerald-950 text-emerald-700 flex items-center justify-center font-bold text-xl">
                      {selectedCustomer.fullName.charAt(0)}
                    </div>
                  )}
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">{selectedCustomer.fullName}</h2>
                      {getKycBadge(selectedCustomer.kycStatus)}
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      ID: {selectedCustomer.customerId} • {selectedCustomer.occupation} • Age: {calculateAge(selectedCustomer.dob)} Yrs
                    </p>
                  </div>
                </div>

                <div className="flex flex-col items-end">
                  <span className="text-xs text-slate-400 uppercase tracking-wider font-semibold">KYC Score</span>
                  <div className="flex items-center gap-2 mt-1">
                    <div className="w-24 bg-slate-200 dark:bg-slate-700 rounded-full h-2.5">
                      <div
                        className="bg-emerald-600 h-2.5 rounded-full"
                        style={{ width: `${selectedCustomer.kycScore}%` }}
                      ></div>
                    </div>
                    <span className="text-sm font-bold text-emerald-600">{selectedCustomer.kycScore}/100</span>
                  </div>
                </div>
              </div>

              {/* KYC Checklist Bar */}
              <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-xl border border-slate-200 dark:border-slate-700">
                <h4 className="text-xs font-bold uppercase text-slate-500 tracking-wider mb-3">Mandatory KYC Checklist</h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div className="flex items-center gap-2">
                    {selectedCustomer.kycChecklist?.aadhaarChecked ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
                    )}
                    <span>Aadhaar Masked</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {selectedCustomer.kycChecklist?.panOrForm60Checked ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
                    )}
                    <span>PAN / Form 60</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {selectedCustomer.kycChecklist?.photoChecked ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
                    )}
                    <span>Customer Photo</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {selectedCustomer.kycChecklist?.signatureChecked ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
                    )}
                    <span>Digital Signature</span>
                  </div>
                </div>
              </div>

              {/* Navigation Tabs */}
              <div className="flex border-b border-slate-200 dark:border-slate-800 gap-2 overflow-x-auto text-sm">
                {[
                  { id: 'identity', label: '1. Identity & Tax (Aadhaar / PAN)', icon: ShieldCheck },
                  { id: 'address', label: '2. Address & Geo', icon: MapPin },
                  { id: 'contact', label: '3. Contact & Nominee', icon: Phone },
                  { id: 'income', label: '4. Income & Liabilities', icon: Briefcase },
                  { id: 'bank', label: '5. Bank Details', icon: Building },
                  { id: 'documents', label: '6. Documents Vault', icon: FileText },
                  { id: 'consent', label: '7. Consent & Audit', icon: Stamp },
                ].map(tab => {
                  const Icon = tab.icon;
                  const isActive = activeKycTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveKycTab(tab.id as any)}
                      className={`pb-3 px-3 font-semibold text-xs whitespace-nowrap border-b-2 transition flex items-center gap-2 ${
                        isActive
                          ? 'border-emerald-600 text-emerald-600 dark:text-emerald-400'
                          : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                      }`}
                    >
                      <Icon className="w-4 h-4" /> {tab.label}
                    </button>
                  );
                })}
              </div>

              {/* Tab 1: Identity & Tax */}
              {activeKycTab === 'identity' && (
                <div className="space-y-6">
                  {/* Aadhaar Section */}
                  <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Lock className="w-4 h-4 text-emerald-600" />
                        <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">Aadhaar Identification (Masked)</h3>
                      </div>
                      {selectedCustomer.aadhaarVerified ? (
                        <span className="text-xs px-2.5 py-1 rounded-full font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Authenticated
                        </span>
                      ) : (
                        <button
                          onClick={handleSimulateAadhaarVerify}
                          className="text-xs px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-semibold transition"
                        >
                          Verify Aadhaar
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                      <div>
                        <span className="text-slate-400">Masked Display:</span>
                        <p className="font-mono font-bold text-sm text-slate-800 dark:text-slate-200 mt-0.5">
                          {selectedCustomer.aadhaarMasked || (selectedCustomer.aadhaarNo ? maskAadhaar(selectedCustomer.aadhaarNo) : 'XXXX XXXX XXXX')}
                        </p>
                      </div>
                      <div>
                        <span className="text-slate-400">Name as per Aadhaar:</span>
                        <p className="font-medium text-slate-800 dark:text-slate-200 mt-0.5">
                          {selectedCustomer.aadhaarNameAsPerDoc || selectedCustomer.fullName}
                        </p>
                      </div>
                      <div>
                        <span className="text-slate-400">Auth Token / Ref:</span>
                        <p className="font-mono text-slate-500 mt-0.5">
                          {selectedCustomer.aadhaarRefToken || 'UID-AUTH-PENDING'}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* PAN / Form 60 Section */}
                  <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <CreditCard className="w-4 h-4 text-emerald-600" />
                        <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                          {selectedCustomer.hasPan ? 'PAN Card Verification' : 'Statutory Form 60 Declaration'}
                        </h3>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-slate-500">Has PAN?</span>
                        <button
                          onClick={() => updateCustomer(selectedCustomer.id, { hasPan: !selectedCustomer.hasPan })}
                          className={`text-xs px-2.5 py-1 rounded font-semibold transition ${
                            selectedCustomer.hasPan ? 'bg-blue-600 text-white' : 'bg-amber-600 text-white'
                          }`}
                        >
                          {selectedCustomer.hasPan ? 'Yes (PAN)' : 'No (Form 60)'}
                        </button>
                      </div>
                    </div>

                    {selectedCustomer.hasPan ? (
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                        <div>
                          <span className="text-slate-400">Masked PAN Number:</span>
                          <p className="font-mono font-bold text-sm text-slate-800 dark:text-slate-200 mt-0.5">
                            {selectedCustomer.panMasked || (selectedCustomer.panNo ? maskPan(selectedCustomer.panNo) : 'ABCDE****F')}
                          </p>
                        </div>
                        <div>
                          <span className="text-slate-400">Name as per PAN:</span>
                          <p className="font-medium text-slate-800 dark:text-slate-200 mt-0.5">
                            {selectedCustomer.panNameAsPerDoc || selectedCustomer.fullName}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          {selectedCustomer.panVerified ? (
                            <span className="text-xs px-2.5 py-1 rounded-full font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 flex items-center gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5" /> Income Tax Verified
                            </span>
                          ) : (
                            <button
                              onClick={handleSimulatePanVerify}
                              className="text-xs px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-semibold transition"
                            >
                              Verify with ITD
                            </button>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="p-3 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 rounded-xl text-xs space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-amber-900 dark:text-amber-300">
                            Rule 114B Form 60 Statutory Record
                          </span>
                          <button
                            onClick={() => {
                              setForm60Data({
                                declarantName: selectedCustomer.fullName,
                                declarantAddress: selectedCustomer.addressLine,
                                dob: selectedCustomer.dob,
                                fatherName: selectedCustomer.guardianName,
                                mobile: selectedCustomer.mobile,
                                amountOfTransaction: 20000,
                                natureOfTransaction: 'Microfinance / Consumer Credit Facility',
                                agriculturalIncome: 0,
                                otherIncome: selectedCustomer.monthlyIncome * 12,
                                hasAppliedForPan: false,
                                declarationDate: new Date().toISOString().split('T')[0],
                                declarationPlace: 'Malda, WB',
                                verified: true,
                              });
                              setIsForm60ModalOpen(true);
                            }}
                            className="px-3 py-1 bg-amber-600 text-white rounded-lg font-semibold hover:bg-amber-700"
                          >
                            {selectedCustomer.form60 ? 'Edit Form 60' : 'Fill Form 60 Declaration'}
                          </button>
                        </div>
                        <p className="text-amber-800 dark:text-amber-400">
                          {selectedCustomer.form60
                            ? `Form 60 submitted on ${selectedCustomer.form60.declarationDate}. Declarant: ${selectedCustomer.form60.declarantName} (Annual Income: ${formatINR(selectedCustomer.form60.otherIncome || selectedCustomer.form60.agriculturalIncome || 0)}).`
                            : 'Applicant has no PAN. Statutory declaration under Form 60 is legally required before loan approval.'}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Tab 2: Address & Geo */}
              {activeKycTab === 'address' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2">
                    <span className="font-bold text-slate-900 dark:text-slate-100">Current Residence Address</span>
                    <p className="text-slate-600 dark:text-slate-300">{selectedCustomer.addressLine}</p>
                    <p className="text-slate-500">Village/Locality: {selectedCustomer.village || 'N/A'}</p>
                  </div>
                  <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2">
                    <span className="font-bold text-slate-900 dark:text-slate-100">Territory Network</span>
                    <p className="text-slate-600 dark:text-slate-300">
                      Post Office: {selectedCustomer.postOffice} • PIN: {selectedCustomer.pinCode}
                    </p>
                    <p className="text-slate-500">District: {selectedCustomer.district} • State: {selectedCustomer.state}</p>
                  </div>
                </div>
              )}

              {/* Tab 4: Income & Affordability */}
              {activeKycTab === 'income' && (
                <div className="space-y-4 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
                      <span className="text-slate-400">Monthly Income:</span>
                      <p className="text-lg font-bold text-emerald-600 mt-1">{formatINR(selectedCustomer.monthlyIncome)}</p>
                      <span className="text-[11px] text-slate-500">Source: {selectedCustomer.incomeSource}</span>
                    </div>
                    <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
                      <span className="text-slate-400">Max Affordable EMI (20%):</span>
                      <p className="text-lg font-bold text-blue-600 mt-1">
                        {formatINR((selectedCustomer.monthlyIncome * 20) / 100)}/mo
                      </p>
                      <span className="text-[11px] text-slate-500">Regulatory Ceiling</span>
                    </div>
                    <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
                      <span className="text-slate-400">Existing Liabilities / EMI:</span>
                      <p className="text-lg font-bold text-slate-700 dark:text-slate-300 mt-1">
                        {formatINR(selectedCustomer.existingEmi || 0)}/mo
                      </p>
                      <span className="text-[11px] text-slate-500">
                        {selectedCustomer.existingLoanCount || 0} active external loans
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Tab 5: Bank Details */}
              {activeKycTab === 'bank' && (
                <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-slate-900 dark:text-slate-100">Disbursement Bank Account</span>
                    <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-xs font-semibold">
                      Account Verified
                    </span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <div>
                      <span className="text-slate-400">Bank Name:</span>
                      <p className="font-medium text-slate-800 dark:text-slate-200 mt-0.5">{selectedCustomer.bankName}</p>
                    </div>
                    <div>
                      <span className="text-slate-400">Account Number:</span>
                      <p className="font-mono font-medium text-slate-800 dark:text-slate-200 mt-0.5">
                        {selectedCustomer.bankAccountNo}
                      </p>
                    </div>
                    <div>
                      <span className="text-slate-400">IFSC Code:</span>
                      <p className="font-mono font-medium text-slate-800 dark:text-slate-200 mt-0.5">
                        {selectedCustomer.bankIfsc}
                      </p>
                    </div>
                    <div>
                      <span className="text-slate-400">Branch:</span>
                      <p className="font-medium text-slate-800 dark:text-slate-200 mt-0.5">{selectedCustomer.bankBranch}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Tab 7: Consent & Audit */}
              {activeKycTab === 'consent' && (
                <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-4 text-xs">
                  <div className="flex items-center gap-2 text-emerald-600 font-bold text-sm">
                    <Stamp className="w-5 h-5" /> Customer Electronic Declaration & Consent
                  </div>
                  <p className="text-slate-600 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-800 p-3 rounded-lg border border-slate-200 dark:border-slate-700">
                    "I hereby voluntarily declare that all details, Aadhaar number, PAN / Form 60 declaration, and income statements submitted to Bharat Digital Finance Limited (BDFL) are true and correct. I consent to BDFL verifying my credentials with authorized KYC agencies for processing credit facilities."
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                    <div>
                      <span className="text-slate-400">Consent Status:</span>
                      <p className="font-bold text-emerald-600 mt-0.5">Consent Recorded</p>
                    </div>
                    <div>
                      <span className="text-slate-400">Enrolled By Employee:</span>
                      <p className="font-medium text-slate-700 dark:text-slate-300 mt-0.5">
                        {selectedCustomer.createdByEmpId}
                      </p>
                    </div>
                    <div>
                      <span className="text-slate-400">Digital Signature:</span>
                      {selectedCustomer.signatureUrl ? (
                        <span className="font-mono text-emerald-600">Verified Signature on file ✓</span>
                      ) : (
                        <span className="text-amber-500">Pending Capture</span>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Form 60 Modal */}
      {isForm60ModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 max-w-2xl w-full rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-bold text-slate-900 dark:text-slate-100 text-lg">
                Income Tax Rules, 1962 — Form No. 60
              </h3>
              <button onClick={() => setIsForm60ModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <XCircle className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-slate-500">
              Form for declaration to be filed by an individual or a person (not being a company or firm) who does not have a permanent account number and who enters into any transaction specified in rule 114B.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block text-slate-600 dark:text-slate-300 font-semibold mb-1">Declarant Name</label>
                <input
                  type="text"
                  value={form60Data.declarantName}
                  onChange={e => setForm60Data({ ...form60Data, declarantName: e.target.value })}
                  className="w-full p-2 bg-slate-50 dark:bg-slate-800 border rounded-lg"
                />
              </div>
              <div>
                <label className="block text-slate-600 dark:text-slate-300 font-semibold mb-1">Father's Name</label>
                <input
                  type="text"
                  value={form60Data.fatherName}
                  onChange={e => setForm60Data({ ...form60Data, fatherName: e.target.value })}
                  className="w-full p-2 bg-slate-50 dark:bg-slate-800 border rounded-lg"
                />
              </div>
              <div>
                <label className="block text-slate-600 dark:text-slate-300 font-semibold mb-1">Estimated Annual Non-Agri Income (₹)</label>
                <input
                  type="number"
                  value={form60Data.otherIncome}
                  onChange={e => setForm60Data({ ...form60Data, otherIncome: Number(e.target.value) })}
                  className="w-full p-2 bg-slate-50 dark:bg-slate-800 border rounded-lg"
                />
              </div>
              <div>
                <label className="block text-slate-600 dark:text-slate-300 font-semibold mb-1">Estimated Agri Income (₹)</label>
                <input
                  type="number"
                  value={form60Data.agriculturalIncome}
                  onChange={e => setForm60Data({ ...form60Data, agriculturalIncome: Number(e.target.value) })}
                  className="w-full p-2 bg-slate-50 dark:bg-slate-800 border rounded-lg"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t">
              <button
                onClick={() => setIsForm60ModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveForm60}
                className="px-5 py-2 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl shadow"
              >
                Save & Verify Form 60
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
