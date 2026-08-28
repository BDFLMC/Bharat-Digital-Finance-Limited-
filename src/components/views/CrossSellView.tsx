import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { formatINR, getCrossSellRecommendations } from '../../utils/finance';
import { CrossSellProduct, CrossSellTier } from '../../types';
import {
  Sparkles,
  ShieldCheck,
  HeartPulse,
  Store,
  Sun,
  CheckCircle2,
  Users,
  PlusCircle,
  Clock,
  Filter,
  Search,
  ArrowRight,
  Star,
  Zap,
} from 'lucide-react';

export const CrossSellView: React.FC = () => {
  const { customers, crossSellProducts, crossSellEnrollments, enrollCrossSell } = useApp();

  const [selectedCustomerId, setSelectedCustomerId] = useState<string>(customers[0]?.id || '');
  const [selectedTier, setSelectedTier] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [enrollModalProduct, setEnrollModalProduct] = useState<CrossSellProduct | null>(null);

  const selectedCustomer = customers.find(c => c.id === selectedCustomerId || c.customerId === selectedCustomerId) || customers[0];

  // Automated Recommender Engine for Selected Customer
  const recommendations = useMemo(() => {
    if (!selectedCustomer) return [];
    return getCrossSellRecommendations(
      selectedCustomer,
      selectedCustomer.monthlyIncome * 0.8, // simulated credit limit
      'daily_micro',
      crossSellProducts
    );
  }, [crossSellProducts, selectedCustomer]);

  const filteredProducts = useMemo(() => {
    return crossSellProducts.filter(p => {
      const matchSearch =
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.description.toLowerCase().includes(searchTerm.toLowerCase());
      const matchTier = selectedTier === 'all' || p.tier === selectedTier;
      return matchSearch && matchTier;
    });
  }, [crossSellProducts, searchTerm, selectedTier]);

  const handleEnrollSubmit = (product: CrossSellProduct) => {
    if (!selectedCustomer) {
      alert('Please select or register a customer first.');
      return;
    }
    enrollCrossSell(selectedCustomer.id, product.id);
    setEnrollModalProduct(null);
    alert(`Successfully enrolled ${selectedCustomer.fullName} into ${product.name} (₹${product.price})!`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-amber-500" />
            <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
              BDFL Cross-Sell & Value-Added Products
            </h1>
          </div>
          <p className="text-sm text-slate-500 mt-1">
            16 Optional services & protection plans from ₹249 to ₹1,699 across 4 standardized tiers
          </p>
        </div>

        {customers.length > 0 && (
          <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-800 p-2 rounded-xl border border-slate-200 dark:border-slate-700">
            <span className="text-xs font-semibold text-slate-500">Target Applicant:</span>
            <select
              value={selectedCustomerId}
              onChange={e => setSelectedCustomerId(e.target.value)}
              className="bg-white dark:bg-slate-900 text-xs font-bold p-1.5 rounded-lg border border-slate-300 dark:border-slate-600"
            >
              {customers.map(c => (
                <option key={c.id} value={c.id}>
                  {c.fullName} ({c.customerId})
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* AI / Rule-Based Recommendations Strip for Selected Customer */}
      {selectedCustomer && recommendations.length > 0 && (
        <div className="bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-950/40 dark:to-teal-950/40 p-5 rounded-2xl border border-emerald-200 dark:border-emerald-800/60 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Zap className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              <h3 className="font-bold text-emerald-950 dark:text-emerald-200 text-sm">
                Rule-Based Recommendations for {selectedCustomer.fullName}
              </h3>
            </div>
            <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
              Matched by Income & Profile Suitability
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {recommendations.slice(0, 3).map(product => (
              <div
                key={product.id}
                className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-emerald-200 dark:border-emerald-900 shadow-xs flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded">
                      {product.tier}
                    </span>
                    <span className="font-extrabold text-sm text-slate-900 dark:text-slate-100">
                      ₹{product.price}
                    </span>
                  </div>
                  <h4 className="font-bold text-slate-900 dark:text-slate-100 text-sm mt-2">{product.name}</h4>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-2">{product.description}</p>
                </div>

                <div className="pt-3 mt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <span className="text-[10px] text-emerald-600 font-semibold">{product.recommendedReason || 'Suitable for borrower profile'}</span>
                  <button
                    onClick={() => handleEnrollSubmit(product)}
                    className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition shadow"
                  >
                    Enroll
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Catalog Search & Tier Filters */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row gap-4 justify-between items-center">
        <div className="flex flex-wrap gap-2 text-xs font-semibold">
          {['all', '₹250–₹399', '₹400–₹699', '₹700–₹999', '₹1,000–₹1,699'].map(tier => (
            <button
              key={tier}
              onClick={() => setSelectedTier(tier)}
              className={`px-3 py-1.5 rounded-xl transition ${
                selectedTier === tier
                  ? 'bg-emerald-600 text-white font-bold'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
              }`}
            >
              {tier === 'all' ? 'All 16 Products' : tier}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search products..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-800 border rounded-xl"
          />
        </div>
      </div>

      {/* 16 Products Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {filteredProducts.map(prod => (
          <div
            key={prod.id}
            className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between hover:border-emerald-500 transition space-y-4"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase text-slate-500 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded">
                  {prod.tier}
                </span>
                <span className="font-mono text-xs text-slate-400">{prod.code}</span>
              </div>
              <h3 className="font-bold text-base text-slate-900 dark:text-slate-100 mt-2">{prod.name}</h3>
              <div className="flex items-baseline gap-1 mt-1">
                <span className="text-xl font-extrabold text-emerald-600">₹{prod.price}</span>
                <span className="text-xs text-slate-400">/ {prod.validityMonths} months</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 line-clamp-3">{prod.description}</p>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <span className="text-[10px] text-slate-400">Commission: ₹{prod.commission}</span>
              <button
                onClick={() => setEnrollModalProduct(prod)}
                className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow transition"
              >
                Enroll Customer
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Active Enrollments History */}
      {crossSellEnrollments.length > 0 && (
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <h3 className="font-bold text-base text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" /> Active Customer Enrollments ({crossSellEnrollments.length})
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800 font-bold">
                <tr>
                  <th className="p-2.5">Customer</th>
                  <th className="p-2.5">Product</th>
                  <th className="p-2.5">Category</th>
                  <th className="p-2.5">Fee</th>
                  <th className="p-2.5">Enrolled Date</th>
                  <th className="p-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {crossSellEnrollments.map(enr => (
                  <tr key={enr.id}>
                    <td className="p-2.5 font-bold text-slate-800 dark:text-slate-200">{enr.customerName}</td>
                    <td className="p-2.5">{enr.productName}</td>
                    <td className="p-2.5 text-slate-500">{enr.category}</td>
                    <td className="p-2.5 font-bold text-emerald-600">₹{enr.price}</td>
                    <td className="p-2.5 font-mono text-slate-400">{enr.enrolledDate}</td>
                    <td className="p-2.5">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                        {enr.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Enrollment Confirmation Modal */}
      {enrollModalProduct && selectedCustomer && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 max-w-md w-full p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl space-y-4">
            <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base">
              Confirm Value-Added Service Enrollment
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Enroll <strong>{selectedCustomer.fullName}</strong> ({selectedCustomer.customerId}) into{' '}
              <strong>{enrollModalProduct.name}</strong>?
            </p>
            <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Service Fee:</span>
                <span className="font-bold text-emerald-600">₹{enrollModalProduct.price}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Validity:</span>
                <span className="font-medium text-slate-700 dark:text-slate-300">
                  {enrollModalProduct.validityMonths} Months
                </span>
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => setEnrollModalProduct(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 rounded-lg hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                onClick={() => handleEnrollSubmit(enrollModalProduct)}
                className="px-5 py-2 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl shadow"
              >
                Confirm & Enroll
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
