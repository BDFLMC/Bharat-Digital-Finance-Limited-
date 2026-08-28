import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  MapPin,
  Search,
  CheckCircle2,
  AlertCircle,
  PlusCircle,
  Building2,
  Navigation,
  Mail,
} from 'lucide-react';

export const GeographyView: React.FC = () => {
  const { pinCodes, postOffices, branches } = useApp();
  const [testPin, setTestPin] = useState('');
  const [testResult, setTestResult] = useState<{ covered: boolean; details?: string } | null>(null);
  const [activeTab, setActiveTab] = useState<'pins' | 'post_offices'>('pins');
  const [searchTerm, setSearchTerm] = useState('');

  const handleTestPin = (e: React.FormEvent) => {
    e.preventDefault();
    const pin = testPin.trim();
    const match = pinCodes.find(p => p.pinCode === pin && p.active);
    if (match) {
      const pos = postOffices.filter(po => po.pinCode === pin);
      setTestResult({
        covered: true,
        details: `Block: ${match.block}, ${match.district} District (${pos.length} Post Offices covered: ${pos.map(p => p.postOfficeName).join(', ')})`,
      });
    } else {
      setTestResult({ covered: false });
    }
  };

  return (
    <div id="bdfl-geography-view" className="space-y-6 animate-in fade-in duration-150">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-cinzel text-xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <MapPin className="h-6 w-6 text-blue-900 dark:text-amber-400" />
            <span>Malda District Geography & PIN Master</span>
          </h1>
          <p className="text-xs text-slate-500">
            Designated operating zones, postal coverage master, and automated KYC location validation database.
          </p>
        </div>
      </div>

      {/* PIN Code Verification Checker Tool */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 shadow-xs space-y-3">
        <h3 className="font-bold text-slate-900 dark:text-slate-100 text-xs flex items-center gap-2">
          <Navigation className="h-4 w-4 text-amber-500" />
          <span>Instant Borrower Postal Code Eligibility Checker</span>
        </h3>

        <form onSubmit={handleTestPin} className="flex gap-2 max-w-md">
          <input
            type="text"
            maxLength={6}
            value={testPin}
            onChange={e => setTestPin(e.target.value)}
            placeholder="Enter 6-digit Malda PIN (e.g. 732101)"
            className="flex-1 rounded-xl border border-slate-300 bg-slate-50 p-2.5 text-xs font-mono font-bold text-slate-900 outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
          <button
            type="submit"
            className="rounded-xl bg-blue-900 px-4 py-2 text-xs font-bold text-white hover:bg-blue-950 dark:bg-blue-800"
          >
            Verify Coverage
          </button>
        </form>

        {testResult && (
          <div className={`p-3 rounded-xl text-xs flex items-center gap-2 ${
            testResult.covered
              ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
              : 'bg-rose-50 text-rose-800 dark:bg-rose-950/40 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
          }`}>
            {testResult.covered ? (
              <>
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                <span><strong>Sanctioned Zone:</strong> {testResult.details}. Borrowers residing here are eligible for loan origination.</span>
              </>
            ) : (
              <>
                <AlertCircle className="h-4 w-4 text-rose-600 shrink-0" />
                <span><strong>Outside Service Coverage:</strong> PIN is not currently mapped to an active BDFL Malda branch.</span>
              </>
            )}
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 bg-white px-2 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
        <button
          onClick={() => setActiveTab('pins')}
          className={`flex items-center gap-2 border-b-2 py-3 px-4 transition-all ${
            activeTab === 'pins'
              ? 'border-amber-500 font-bold text-blue-900 dark:text-amber-400'
              : 'border-transparent hover:text-slate-900 dark:hover:text-slate-100'
          }`}
        >
          <MapPin className="h-4 w-4" /> PIN Code Zones ({pinCodes.length})
        </button>
        <button
          onClick={() => setActiveTab('post_offices')}
          className={`flex items-center gap-2 border-b-2 py-3 px-4 transition-all ${
            activeTab === 'post_offices'
              ? 'border-amber-500 font-bold text-blue-900 dark:text-amber-400'
              : 'border-transparent hover:text-slate-900 dark:hover:text-slate-100'
          }`}
        >
          <Mail className="h-4 w-4" /> Post Offices Master ({postOffices.length})
        </button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
        <input
          type="text"
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
          placeholder="Filter by PIN, Post Office, Block, or District..."
          className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-4 text-xs text-slate-900 outline-none focus:border-amber-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
        />
      </div>

      {/* PIN Codes Master Grid */}
      {activeTab === 'pins' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {pinCodes
            .filter(p =>
              p.pinCode.includes(searchTerm) ||
              p.block.toLowerCase().includes(searchTerm.toLowerCase()) ||
              p.district.toLowerCase().includes(searchTerm.toLowerCase())
            )
            .map(p => {
              const matchedPOs = postOffices.filter(po => po.pinCode === p.pinCode);
              return (
                <div
                  key={p.id}
                  className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 shadow-xs space-y-2 text-xs"
                >
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2 dark:border-slate-800">
                    <span className="font-mono text-base font-black text-blue-900 dark:text-amber-400">
                      {p.pinCode}
                    </span>
                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800 uppercase dark:bg-emerald-950/40 dark:text-emerald-300">
                      {p.active ? 'Active Zone' : 'Inactive'}
                    </span>
                  </div>

                  <div>
                    <p className="font-bold text-slate-900 dark:text-slate-100">{p.block} Block</p>
                    <p className="text-[11px] text-slate-500">District: {p.district}, {p.state}</p>
                  </div>

                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500">
                    <span>Mapped Post Offices: <strong>{matchedPOs.length} POs</strong></span>
                    <div className="mt-1 flex flex-wrap gap-1">
                      {matchedPOs.slice(0, 3).map(po => (
                        <span key={po.id} className="rounded bg-slate-100 px-1.5 py-0.5 text-[9px] dark:bg-slate-800">
                          {po.postOfficeName}
                        </span>
                      ))}
                      {matchedPOs.length > 3 && (
                        <span className="text-[9px] text-slate-400">+{matchedPOs.length - 3} more</span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
        </div>
      )}

      {/* Post Offices Table */}
      {activeTab === 'post_offices' && (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-950 font-semibold">
              <tr>
                <th className="py-3 px-4">Post Office Name</th>
                <th className="py-3 px-4">Type</th>
                <th className="py-3 px-4">PIN Code</th>
                <th className="py-3 px-4">District</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {postOffices
                .filter(po =>
                  po.postOfficeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                  po.pinCode.includes(searchTerm) ||
                  po.district.toLowerCase().includes(searchTerm.toLowerCase())
                )
                .map(po => (
                  <tr key={po.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                    <td className="py-3 px-4 font-medium text-slate-900 dark:text-slate-100">
                      {po.postOfficeName}
                    </td>
                    <td className="py-3 px-4 text-slate-500">
                      {po.postOfficeType}
                    </td>
                    <td className="py-3 px-4 font-mono font-bold text-blue-900 dark:text-amber-400">
                      {po.pinCode}
                    </td>
                    <td className="py-3 px-4 text-slate-600 dark:text-slate-400">
                      {po.district}, {po.state}
                    </td>
                    <td className="py-3 px-4">
                      <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800 uppercase dark:bg-emerald-950/40 dark:text-emerald-300">
                        {po.active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
