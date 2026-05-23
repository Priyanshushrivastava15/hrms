import React, { useState, useCallback } from 'react';
import { useSession } from '../context/SessionContext';
import { useEmployees } from '../context/EmployeeContext';
import { useAssets } from '../context/AssetContext';
import { Asset } from '../data/mockData';
import {
  Package,
  Plus,
  CheckCircle,
  XCircle,
  ArrowRightLeft,
  Laptop,
  Smartphone,
  Tv,
  Keyboard,
  AlertTriangle,
  Clock
} from 'lucide-react';

// ─── Toast System ────────────────────────────────────────────────────────────
interface Toast { id: string; type: 'success' | 'error' | 'info'; message: string; }
const useToast = () => {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const addToast = useCallback((type: Toast['type'], message: string) => {
    const id = `toast_${Date.now()}`;
    setToasts(prev => [...prev, { id, type, message }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 4000);
  }, []);
  return { toasts, addToast };
};
const ToastContainer: React.FC<{ toasts: Toast[] }> = ({ toasts }) => (
  <div className="fixed top-4 right-4 z-[9999] space-y-2 pointer-events-none">
    {toasts.map(t => (
      <div key={t.id} className={`flex items-center space-x-2.5 px-4 py-3 rounded-xl shadow-2xl border text-xs font-semibold animate-fade-in max-w-xs pointer-events-auto backdrop-blur-sm ${
        t.type === 'success' ? 'bg-emerald-950/90 border-emerald-500/30 text-emerald-300' :
        t.type === 'error' ? 'bg-rose-950/90 border-rose-500/30 text-rose-300' :
        'bg-indigo-950/90 border-indigo-500/30 text-indigo-300'
      }`}>
        {t.type === 'success' ? <CheckCircle size={14} /> : t.type === 'error' ? <XCircle size={14} /> : <Clock size={14} />}
        <span>{t.message}</span>
      </div>
    ))}
  </div>
);

// ─── Main Component ────────────────────────────────────────────────────────────
export const AssetDirectory: React.FC = () => {
  const { selectedCompany, currentRole, currentUser } = useSession();
  const { employees } = useEmployees();
  const { assets, allocateAsset, recoverAsset, addAsset } = useAssets();
  const { toasts, addToast } = useToast();

  const companyEmployees = employees.filter(e => e.companyId === selectedCompany.id);
  const [selectedAssetId, setSelectedAssetId] = useState<string | null>(null);
  const [allocationEmployeeId, setAllocationEmployeeId] = useState('');
  const [activeFilter, setActiveFilter] = useState<'All' | 'Available' | 'Allocated' | 'Under Repair'>('All');

  // New asset form state
  const [showAddAssetModal, setShowAddAssetModal] = useState(false);
  const [newAssetName, setNewAssetName] = useState('');
  const [newAssetCategory, setNewAssetCategory] = useState<Asset['category']>('Laptop');
  const [newAssetSerial, setNewAssetSerial] = useState('');

  // Recover confirmation state
  const [recoverConfirmId, setRecoverConfirmId] = useState<string | null>(null);

  const getEmpName = (id: string | null) => {
    if (!id) return '-';
    const e = employees.find(x => x.id === id);
    return e ? `${e.firstName} ${e.lastName}` : '-';
  };

  const handleAllocateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAssetId || !allocationEmployeeId) {
      addToast('error', 'Please select an employee to allocate the asset to.');
      return;
    }
    await allocateAsset(selectedAssetId, allocationEmployeeId);
    setSelectedAssetId(null);
    setAllocationEmployeeId('');
    addToast('success', 'Asset allocated and checked out successfully! Hardware register updated.');
  };

  const handleRecover = async (assetId: string) => {
    await recoverAsset(assetId);
    setRecoverConfirmId(null);
    addToast('success', 'Asset recovered and returned to active IT inventory.');
  };

  const handleAddAsset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAssetName.trim()) { addToast('error', 'Asset name is required.'); return; }
    if (!newAssetSerial.trim()) { addToast('error', 'Serial number is required.'); return; }
    const existing = assets.find(a => a.serialNumber.toLowerCase() === newAssetSerial.trim().toLowerCase());
    if (existing) { addToast('error', 'An asset with this serial number already exists.'); return; }

    await addAsset({
      name: newAssetName.trim(),
      category: newAssetCategory,
      serialNumber: newAssetSerial.trim().toUpperCase(),
      status: 'Available',
      employeeId: null,
      allocationDate: null,
    });
    setNewAssetName(''); setNewAssetSerial(''); setShowAddAssetModal(false);
    addToast('success', `Asset "${newAssetName}" registered in IT inventory successfully!`);
  };

  const getCategoryIcon = (cat: Asset['category']) => {
    if (cat === 'Laptop' || cat === 'Desktop') return <Laptop size={16} className="text-brand-500" />;
    if (cat === 'Mobile') return <Smartphone size={16} className="text-emerald-500" />;
    if (cat === 'Monitor') return <Tv size={16} className="text-indigo-500" />;
    return <Keyboard size={16} className="text-slate-400" />;
  };

  const visibleAssets = currentRole === 'Employee'
    ? assets.filter(a => a.employeeId === currentUser.id)
    : assets.filter(a => activeFilter === 'All' || a.status === activeFilter);

  return (
    <div className="space-y-6 animate-fade-in">
      <ToastContainer toasts={toasts} />

      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display font-bold text-xl sm:text-2xl text-slate-800 dark:text-slate-100">
            Asset register &amp; recovery directory
          </h2>
          <p className="text-xxs text-slate-400 mt-0.5">
            Track hardware laptops, mobile lines allocation histories, and IT inventory recoveries.
          </p>
        </div>

        {currentRole !== 'Employee' && (
          <div className="flex items-center gap-2 shrink-0">
            <div className="flex bg-slate-100 dark:bg-slate-900 p-1 rounded-lg text-xxs font-semibold shadow-inner">
              {(['All', 'Available', 'Allocated', 'Under Repair'] as const).map(f => (
                <button
                  key={f}
                  onClick={() => setActiveFilter(f)}
                  className={`px-2.5 py-1.5 rounded-md transition-colors ${
                    activeFilter === f ? 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
            <button
              onClick={() => setShowAddAssetModal(true)}
              className="px-3 py-2 bg-brand-500 hover:bg-brand-600 text-white rounded-lg text-xxs font-semibold shadow-xs flex items-center space-x-1.5"
            >
              <Plus size={14} />
              <span>Register Asset</span>
            </button>
          </div>
        )}
      </div>

      {currentRole === 'Employee' ? (
        /* EMPLOYEE SELF SERVICE */
        <div className="glass-panel rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
          <h3 className="font-semibold text-slate-800 dark:text-slate-200 text-sm">Issued Company Assets Checklist</h3>
          {visibleAssets.length === 0 ? (
            <div className="p-8 text-center text-slate-400">
              <Package size={32} className="mx-auto text-slate-350 dark:text-slate-750 mb-2" />
              <p className="text-xs font-semibold">No assets currently registered under your account.</p>
              <p className="text-xxs text-slate-400 mt-0.5">Contact IT support to request hardware.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {visibleAssets.map(a => (
                <div key={a.id} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center space-x-3.5 hover:shadow-xs transition-shadow">
                  <div className="p-3 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl">
                    {getCategoryIcon(a.category)}
                  </div>
                  <div className="space-y-0.5 text-xxs">
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-250 block">{a.name}</span>
                    <span className="text-slate-400 block font-mono">Serial: {a.serialNumber}</span>
                    <span className="text-slate-500 block italic">Allocated: {a.allocationDate}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        /* ADMIN HARDWARE DIRECTORY */
        <div className="glass-panel rounded-xl border border-slate-200 dark:border-slate-800 p-5 overflow-x-auto">
          <div className="flex justify-between items-center mb-3">
            <h3 className="font-semibold text-slate-800 dark:text-slate-200 text-sm">IT Hardware Inventory Register</h3>
            <span className="text-xxs text-slate-400 font-mono">{visibleAssets.length} asset{visibleAssets.length !== 1 ? 's' : ''} found</span>
          </div>

          <table className="w-full text-left border-collapse text-xxs">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 font-semibold text-slate-400 uppercase">
                <th className="pb-2">Asset details</th>
                <th className="pb-2">Serial Number</th>
                <th className="pb-2">Condition</th>
                <th className="pb-2">Assigned User</th>
                <th className="pb-2">Issue Date</th>
                <th className="pb-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-850">
              {visibleAssets.map(a => (
                <tr key={a.id} className="hover:bg-slate-50/40 dark:hover:bg-slate-900/30 transition-colors">
                  <td className="py-3 flex items-center space-x-2.5">
                    <span className="p-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-lg">
                      {getCategoryIcon(a.category)}
                    </span>
                    <div>
                      <span className="font-semibold text-slate-700 dark:text-slate-200 block">{a.name}</span>
                      <span className="text-[10px] text-slate-400 italic capitalize">{a.category}</span>
                    </div>
                  </td>
                  <td className="py-3 font-mono text-slate-500">{a.serialNumber}</td>
                  <td className="py-3">
                    <span className={`px-2 py-0.5 rounded-full font-bold font-mono text-[9px] ${
                      a.status === 'Available' ? 'bg-emerald-500/10 text-emerald-500' :
                      a.status === 'Allocated' ? 'bg-blue-500/10 text-blue-500' :
                      'bg-rose-500/10 text-rose-600'
                    }`}>
                      {a.status.toUpperCase()}
                    </span>
                  </td>
                  <td className="py-3 font-medium text-slate-700 dark:text-slate-200">{getEmpName(a.employeeId)}</td>
                  <td className="py-3 text-slate-400 font-mono">{a.allocationDate || '-'}</td>
                  <td className="py-3 text-right space-x-2">
                    {a.status === 'Available' ? (
                      <button
                        onClick={() => setSelectedAssetId(a.id)}
                        className="text-brand-500 hover:underline font-semibold"
                      >
                        Checkout / Allocate
                      </button>
                    ) : a.status === 'Allocated' ? (
                      recoverConfirmId === a.id ? (
                        <span className="inline-flex items-center gap-1.5">
                          <span className="text-slate-500 text-[10px]">Confirm?</span>
                          <button onClick={() => handleRecover(a.id)} className="text-rose-500 font-bold hover:underline">Yes</button>
                          <button onClick={() => setRecoverConfirmId(null)} className="text-slate-400 hover:underline">No</button>
                        </span>
                      ) : (
                        <button
                          onClick={() => setRecoverConfirmId(a.id)}
                          className="text-rose-500 hover:underline font-semibold"
                        >
                          Recover Asset
                        </button>
                      )
                    ) : (
                      <span className="text-slate-400 italic">Repair Locked</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ALLOCATION MODAL */}
      {selectedAssetId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-fade-in">
          <div className="w-full max-w-sm bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl p-6 relative">
            <h3 className="font-display font-bold text-base text-slate-800 dark:text-slate-100 flex items-center space-x-2 mb-1">
              <ArrowRightLeft className="text-brand-500" size={18} />
              <span>Allocate Hardware Asset</span>
            </h3>
            <p className="text-xxs text-slate-400 mb-4">
              Allocate asset <strong>{assets.find(x => x.id === selectedAssetId)?.serialNumber}</strong> to an active employee.
            </p>
            <form onSubmit={handleAllocateSubmit} className="space-y-4 text-xxs">
              <div>
                <label className="block text-slate-400 font-bold mb-1">Choose Employee User</label>
                <select
                  required
                  value={allocationEmployeeId}
                  onChange={e => setAllocationEmployeeId(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-700 dark:text-slate-350 focus:ring-1 focus:ring-brand-500 outline-none"
                >
                  <option value="">-- Choose Employee --</option>
                  {companyEmployees.filter(e => e.status !== 'Separated').map(e => (
                    <option key={e.id} value={e.id}>
                      {e.firstName} {e.lastName} ({e.employeeCode})
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex items-center space-x-2 pt-2">
                <button type="submit" className="flex-1 py-2 bg-brand-500 hover:bg-brand-600 text-white font-semibold rounded-lg shadow-sm">
                  Commit Allocation
                </button>
                <button type="button" onClick={() => setSelectedAssetId(null)} className="px-4 py-2 border border-slate-200 dark:border-slate-850 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-500 font-semibold rounded-lg">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADD NEW ASSET MODAL */}
      {showAddAssetModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-fade-in">
          <div className="w-full max-w-sm bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl p-6 relative">
            <h3 className="font-display font-bold text-base text-slate-800 dark:text-slate-100 flex items-center space-x-2 mb-1">
              <Package className="text-brand-500" size={18} />
              <span>Register New Asset</span>
            </h3>
            <p className="text-xxs text-slate-400 mb-4">Add purchased hardware to the IT inventory register.</p>

            <form onSubmit={handleAddAsset} className="space-y-3.5 text-xxs">
              <div>
                <label className="block text-slate-400 font-bold mb-1">Asset Name *</label>
                <input
                  type="text"
                  required
                  value={newAssetName}
                  onChange={e => setNewAssetName(e.target.value)}
                  placeholder="e.g. MacBook Pro 14-inch M3, Dell XPS 15"
                  className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-700 dark:text-slate-300 focus:ring-1 focus:ring-brand-500 outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-400 font-bold mb-1">Category *</label>
                  <select
                    value={newAssetCategory}
                    onChange={e => setNewAssetCategory(e.target.value as Asset['category'])}
                    className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-700 dark:text-slate-350 focus:ring-1 focus:ring-brand-500 outline-none"
                  >
                    <option value="Laptop">Laptop</option>
                    <option value="Desktop">Desktop</option>
                    <option value="Mobile">Mobile</option>
                    <option value="Monitor">Monitor</option>
                    <option value="Accessory">Accessory</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-400 font-bold mb-1">Serial Number *</label>
                  <input
                    type="text"
                    required
                    value={newAssetSerial}
                    onChange={e => setNewAssetSerial(e.target.value)}
                    placeholder="e.g. MBP-2024-XYZ"
                    className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-700 dark:text-slate-300 focus:ring-1 focus:ring-brand-500 outline-none font-mono"
                  />
                </div>
              </div>
              <div className="px-3 py-2 bg-blue-500/5 border border-blue-500/20 rounded-lg flex items-center gap-2">
                <AlertTriangle size={12} className="text-blue-400 shrink-0" />
                <p className="text-[10px] text-blue-600 dark:text-blue-400">Asset will be added as <strong>Available</strong> in the inventory, ready for allocation.</p>
              </div>
              <div className="flex items-center space-x-2 pt-2">
                <button type="submit" className="flex-1 py-2 bg-brand-500 hover:bg-brand-600 text-white font-semibold rounded-lg shadow-sm">
                  Register to Inventory
                </button>
                <button type="button" onClick={() => setShowAddAssetModal(false)} className="px-4 py-2 border border-slate-200 dark:border-slate-850 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-500 font-semibold rounded-lg">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
