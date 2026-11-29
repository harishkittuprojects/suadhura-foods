import React, { useState, useEffect, useMemo } from 'react';
import {
  ShoppingBag,
  Truck,
  Plus,
  Search,
  IndianRupee,
  CheckCircle2,
  Clock,
  Store,
  Trash2,
  X,
  Bike,
  FileText,
  Package
} from 'lucide-react';

const DEFAULT_PURCHASES = [
  {
    id: 'PUR-1001',
    type: 'Raw Material',
    itemName: 'Fresh Broiler Chicken (Halal Dressed)',
    vendor: 'Sri Venkateswara Poultry Farm',
    qty: 80,
    unit: 'kg',
    rate: 185,
    total: 14800,
    branchName: 'Main Branch (Central Kitchen)',
    paymentStatus: 'Paid',
    paymentMode: 'UPI / Bank',
    date: new Date().toISOString().split('T')[0],
    notes: 'Morning 5:30 AM kitchen supply'
  },
  {
    id: 'PUR-1002',
    type: 'Raw Material',
    itemName: 'Aged Daawat Basmati Rice (25kg Bags)',
    vendor: 'Balaji Wholesale Grains',
    qty: 100,
    unit: 'kg',
    rate: 92,
    total: 9200,
    branchName: 'Main Branch (Central Kitchen)',
    paymentStatus: 'Paid',
    paymentMode: 'Bank Transfer',
    date: new Date().toISOString().split('T')[0],
    notes: 'Biryani bulk stock'
  },
  {
    id: 'PUR-1003',
    type: '3rd-Party Delivery',
    itemName: 'Rapido Parcel: Branch 2 ➔ Branch 1 (Chicken Curry Pot)',
    vendor: 'Rapido Parcel',
    qty: 1,
    unit: 'Trip',
    rate: 135,
    total: 135,
    branchName: 'Branch 1 (Madhapur)',
    paymentStatus: 'Paid',
    paymentMode: 'Cash / UPI',
    date: new Date().toISOString().split('T')[0],
    notes: 'Urgent missing item transfer between branches'
  }
];

export const PurchaseManagement = ({ shopsList = [], showToast }) => {
  const [purchases, setPurchases] = useState(() => {
    try {
      const saved = localStorage.getItem('sumadhura_purchase_entries');
      return saved ? JSON.parse(saved) : DEFAULT_PURCHASES;
    } catch {
      return DEFAULT_PURCHASES;
    }
  });

  const [activeSubTab, setActiveSubTab] = useState('all'); // 'all' | 'raw' | 'delivery' | 'own-fleet'
  const [searchQuery, setSearchQuery] = useState('');
  const [isNewPurchaseOpen, setIsNewPurchaseOpen] = useState(false);

  const [form, setForm] = useState({
    type: 'Raw Material',
    itemName: '',
    vendor: '',
    qty: '10',
    unit: 'kg',
    rate: '',
    branchName: shopsList[0]?.shortName || 'Main Branch (Central Kitchen)',
    paymentStatus: 'Paid',
    paymentMode: 'UPI / Bank',
    notes: ''
  });

  // Sync automatically when Central Kitchen logs a Rapido/Porter branch-to-branch transfer
  useEffect(() => {
    const reload = () => {
      try {
        const saved = localStorage.getItem('sumadhura_purchase_entries');
        if (saved) setPurchases(JSON.parse(saved));
      } catch {}
    };
    const handleStorage = (e) => {
      if (e.key === 'sumadhura_purchase_entries') reload();
    };
    window.addEventListener('storage', handleStorage);
    window.addEventListener('sumadhura_purchases_updated', reload);
    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('sumadhura_purchases_updated', reload);
    };
  }, []);

  const persist = (updated) => {
    setPurchases(updated);
    try {
      localStorage.setItem('sumadhura_purchase_entries', JSON.stringify(updated));
    } catch {}
  };

  const stats = useMemo(() => {
    const totalSpend = purchases.reduce((s, p) => s + Number(p.total || 0), 0);
    const rawSpend = purchases
      .filter((p) => p.type === 'Raw Material')
      .reduce((s, p) => s + Number(p.total || 0), 0);
    const deliverySpend = purchases
      .filter((p) => p.type === '3rd-Party Delivery')
      .reduce((s, p) => s + Number(p.total || 0), 0);
    const pendingSpend = purchases
      .filter((p) => p.paymentStatus === 'Pending')
      .reduce((s, p) => s + Number(p.total || 0), 0);
    return { totalSpend, rawSpend, deliverySpend, pendingSpend };
  }, [purchases]);

  const handleCreatePurchase = (e) => {
    e.preventDefault();
    if (!form.itemName.trim() || !form.rate) {
      showToast?.('Please enter item name and rate.', 'error');
      return;
    }
    const qtyNum = Number(form.qty) || 1;
    const rateNum = Number(form.rate) || 0;
    const created = {
      id: `PUR-${Date.now().toString().slice(-4)}`,
      type: form.type,
      itemName: form.itemName.trim(),
      vendor: form.vendor.trim() || (form.type === '3rd-Party Delivery' ? 'Rapido Parcel' : 'Local Supplier'),
      qty: qtyNum,
      unit: form.unit,
      rate: rateNum,
      total: Math.round(qtyNum * rateNum),
      branchName: form.branchName,
      paymentStatus: form.paymentStatus,
      paymentMode: form.paymentMode,
      date: new Date().toISOString().split('T')[0],
      notes: form.notes
    };
    persist([created, ...purchases]);
    setIsNewPurchaseOpen(false);
    setForm({
      ...form,
      itemName: '',
      vendor: '',
      rate: '',
      notes: ''
    });
    showToast?.(`✅ Added Purchase Entry ${created.id} (₹${created.total.toLocaleString('en-IN')})`);
  };

  const handleTogglePayment = (id) => {
    const updated = purchases.map((p) =>
      p.id === id ? { ...p, paymentStatus: p.paymentStatus === 'Paid' ? 'Pending' : 'Paid' } : p
    );
    persist(updated);
    showToast?.('Updated payment status');
  };

  const handleDelete = (id) => {
    if (!window.confirm('Delete this purchase entry?')) return;
    persist(purchases.filter((p) => p.id !== id));
    showToast?.('Purchase entry deleted', 'info');
  };

  const filtered = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return purchases.filter((p) => {
      if (activeSubTab === 'raw' && p.type !== 'Raw Material') return false;
      if (activeSubTab === 'delivery' && p.type !== '3rd-Party Delivery') return false;
      if (activeSubTab === 'own-fleet' && p.type !== 'Own Vehicle Fuel/Maint') return false;
      if (!q) return true;
      return (
        p.itemName?.toLowerCase().includes(q) ||
        p.vendor?.toLowerCase().includes(q) ||
        p.id?.toLowerCase().includes(q) ||
        p.branchName?.toLowerCase().includes(q)
      );
    });
  }, [purchases, activeSubTab, searchQuery]);

  return (
    <div className="space-y-5 animate-in fade-in duration-200">
      {/* ============================================================= */}
      {/* HEADER                                                        */}
      {/* ============================================================= */}
      <div className="bg-white rounded-3xl border border-[#EDE1D1] p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#7D0A14] to-[#4D060E] text-amber-300 flex items-center justify-center shadow-md shrink-0">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-md bg-[#7D0A14]/10 text-[#7D0A14] text-[10px] font-black uppercase tracking-wider border border-[#7D0A14]/20">
                PROCUREMENT &amp; FLEET LOGISTICS
              </span>
              <span className="text-xs font-semibold text-slate-400">
                • Vendors, Rapido/Porter Transfers &amp; Own Vehicles
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-[#3D040A] tracking-tight mt-0.5">
              Purchase Management
            </h2>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsNewPurchaseOpen(true)}
          className="px-5 py-3 rounded-2xl bg-[#7D0A14] hover:bg-[#60060E] text-white text-xs sm:text-sm font-black shadow-lg shadow-red-950/20 flex items-center gap-2 cursor-pointer transition-all active:scale-95 shrink-0"
        >
          <Plus className="w-4 h-4 text-amber-300" />
          <span>New Purchase Entry</span>
        </button>
      </div>

      {/* ============================================================= */}
      {/* KPI CARDS                                                     */}
      {/* ============================================================= */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-[#EDE1D1] p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>Total Purchase Spend</span>
            <IndianRupee className="w-4 h-4 text-[#7D0A14]" />
          </div>
          <div className="text-2xl font-black text-[#7D0A14] mt-1">
            ₹{stats.totalSpend.toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] font-semibold text-slate-500 mt-0.5">{purchases.length} entries</div>
        </div>

        <div className="bg-white rounded-2xl border border-[#EDE1D1] p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>Raw Materials &amp; Stock</span>
            <Package className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-slate-900 mt-1">
            ₹{stats.rawSpend.toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] font-semibold text-emerald-700 mt-0.5">Farms &amp; wholesalers</div>
        </div>

        <div className="bg-white rounded-2xl border border-[#EDE1D1] p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>Rapido / 3rd-Party Delivery</span>
            <Bike className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-black text-amber-700 mt-1">
            ₹{stats.deliverySpend.toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] font-semibold text-slate-500 mt-0.5">Branch-to-branch trips</div>
        </div>

        <div className="bg-white rounded-2xl border border-[#EDE1D1] p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>Pending Vendor Bills</span>
            <Clock className="w-4 h-4 text-rose-600" />
          </div>
          <div className="text-2xl font-black text-rose-700 mt-1">
            ₹{stats.pendingSpend.toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] font-semibold text-slate-500 mt-0.5">Awaiting settlement</div>
        </div>
      </div>

      {/* ============================================================= */}
      {/* SUB-TABS & SEARCH                                             */}
      {/* ============================================================= */}
      <div className="bg-white rounded-3xl border border-[#EDE1D1] p-5 shadow-xs space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'all', label: 'All Purchases' },
              { id: 'raw', label: 'Raw Materials & Vendors' },
              { id: 'delivery', label: 'Rapido / Porter / 3rd-Party' },
              { id: 'own-fleet', label: 'Own Vehicle Fuel & Maint' }
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveSubTab(t.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-black border cursor-pointer transition-all ${
                  activeSubTab === t.id
                    ? 'bg-[#7D0A14] text-white border-[#7D0A14]'
                    : 'bg-[#FAF5EC] text-slate-700 border-[#EDE1D1] hover:bg-amber-50'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search item, vendor, or Rapido..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-[#FAF5EC] focus:outline-none focus:ring-2 focus:ring-[#7D0A14]/25"
            />
          </div>
        </div>

        {/* Purchases Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 uppercase text-[10px] font-black">
                <th className="py-3 px-3">ID / Date</th>
                <th className="py-3 px-3">Type</th>
                <th className="py-3 px-3">Item / Trip Details</th>
                <th className="py-3 px-3">Supplier / Partner</th>
                <th className="py-3 px-3">Qty &amp; Rate</th>
                <th className="py-3 px-3">Total (₹)</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((p) => (
                <tr key={p.id} className="hover:bg-[#FAF5EC]/40">
                  <td className="py-3 px-3">
                    <div className="font-mono font-black text-[#7D0A14]">{p.id}</div>
                    <div className="text-[10px] text-slate-400">{p.date}</div>
                  </td>
                  <td className="py-3 px-3">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-black border ${
                        p.type === '3rd-Party Delivery'
                          ? 'bg-amber-50 text-amber-900 border-amber-300'
                          : p.type === 'Own Vehicle Fuel/Maint'
                          ? 'bg-blue-50 text-blue-800 border-blue-200'
                          : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      }`}
                    >
                      {p.type}
                    </span>
                  </td>
                  <td className="py-3 px-3">
                    <div className="font-bold text-slate-900">{p.itemName}</div>
                    <div className="text-[10px] text-slate-500">{p.branchName}</div>
                  </td>
                  <td className="py-3 px-3 font-semibold text-slate-700">{p.vendor}</td>
                  <td className="py-3 px-3 text-slate-600">
                    {p.qty} {p.unit} × ₹{p.rate}
                  </td>
                  <td className="py-3 px-3 font-black text-[#7D0A14]">
                    ₹{Number(p.total || 0).toLocaleString('en-IN')}
                  </td>
                  <td className="py-3 px-3">
                    <button
                      type="button"
                      onClick={() => handleTogglePayment(p.id)}
                      className={`px-2.5 py-1 rounded-xl text-[10px] font-black border cursor-pointer ${
                        p.paymentStatus === 'Paid'
                          ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                          : 'bg-rose-100 text-rose-800 border-rose-300'
                      }`}
                    >
                      {p.paymentStatus}
                    </button>
                  </td>
                  <td className="py-3 px-3 text-right">
                    <button
                      type="button"
                      onClick={() => handleDelete(p.id)}
                      className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 cursor-pointer"
                      title="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ============================================================= */}
      {/* MODAL: NEW PURCHASE ENTRY                                     */}
      {/* ============================================================= */}
      {isNewPurchaseOpen && (
        <div
          className="fixed inset-0 z-[110] bg-black/70 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setIsNewPurchaseOpen(false)}
        >
          <div
            className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-black text-slate-900">New Purchase / Logistics Entry</h3>
              <button
                type="button"
                onClick={() => setIsNewPurchaseOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreatePurchase} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Purchase Type</label>
                  <select
                    value={form.type}
                    onChange={(e) => setForm({ ...form, type: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-bold bg-[#FAF5EC]"
                  >
                    <option value="Raw Material">Raw Material</option>
                    <option value="3rd-Party Delivery">3rd-Party Delivery (Rapido / Porter)</option>
                    <option value="Own Vehicle Fuel/Maint">Own Vehicle Fuel/Maint</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Branch / Hub</label>
                  <select
                    value={form.branchName}
                    onChange={(e) => setForm({ ...form, branchName: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-bold bg-[#FAF5EC]"
                  >
                    <option value="Main Branch (Central Kitchen)">Main Branch (Central Kitchen)</option>
                    {shopsList.map((s) => (
                      <option key={s.id} value={s.shortName || s.name}>
                        {s.shortName || s.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Item / Service Description *</label>
                <input
                  type="text"
                  required
                  value={form.itemName}
                  onChange={(e) => setForm({ ...form, itemName: e.target.value })}
                  placeholder="e.g. Fresh Chicken 50kg / Rapido Parcel Trip"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 font-semibold bg-[#FAF5EC]"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Supplier / Delivery Partner</label>
                <input
                  type="text"
                  value={form.vendor}
                  onChange={(e) => setForm({ ...form, vendor: e.target.value })}
                  placeholder="e.g. Sri Venkateswara Poultry / Rapido Parcel / Porter"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 font-semibold bg-[#FAF5EC]"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Qty</label>
                  <input
                    type="number"
                    min="1"
                    value={form.qty}
                    onChange={(e) => setForm({ ...form, qty: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-black bg-[#FAF5EC]"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Unit</label>
                  <select
                    value={form.unit}
                    onChange={(e) => setForm({ ...form, unit: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-semibold bg-[#FAF5EC]"
                  >
                    <option value="kg">kg</option>
                    <option value="Litres">Litres</option>
                    <option value="Trip">Trip</option>
                    <option value="Bags">Bags</option>
                    <option value="Units">Units</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Rate (₹) *</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={form.rate}
                    onChange={(e) => setForm({ ...form, rate: e.target.value })}
                    placeholder="e.g. 185"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-black text-[#7D0A14] bg-[#FAF5EC]"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-[#7D0A14] hover:bg-[#60060E] text-white font-black cursor-pointer"
              >
                Save Purchase Entry
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
