import React, { useState, useEffect, useMemo } from 'react';
import {
  Utensils,
  ClipboardList,
  Calendar,
  Users,
  IndianRupee,
  Phone,
  MessageSquare,
  Search,
  Plus,
  CheckCircle2,
  Clock,
  Sparkles,
  Trash2,
  X,
  Check,
  ChefHat,
  Wallet
} from 'lucide-react';

const CATERING_MENUS_SUMMARY = [
  { id: 'cm-1', slot: 'Morning (Breakfast)', title: 'Royal South Indian Tiffin Banquet', type: 'Veg', price: 169, minGuests: 15, time: '7:00 AM – 10:30 AM' },
  { id: 'cm-2', slot: 'Morning (Breakfast)', title: 'Telugu Traditional Ulavacharu Tiffin Feast', type: 'Non-Veg', price: 219, minGuests: 20, time: '7:30 AM – 10:30 AM' },
  { id: 'cm-3', slot: 'Morning (Breakfast)', title: 'Executive Corporate Morning Breakfast Box', type: 'Veg', price: 139, minGuests: 15, time: '7:30 AM – 11:00 AM' },
  { id: 'cm-4', slot: 'Afternoon (Lunch)', title: 'Shahi Hyderabadi Dum Biryani Lunch Feast', type: 'Non-Veg', price: 329, minGuests: 20, time: '12:00 PM – 3:30 PM' },
  { id: 'cm-5', slot: 'Afternoon (Lunch)', title: 'Traditional Andhra Bhojanam (Banana Leaf)', type: 'Veg', price: 279, minGuests: 25, time: '12:00 PM – 3:30 PM' },
  { id: 'cm-6', slot: 'Afternoon (Lunch)', title: 'Deluxe Corporate Executive Lunch Box', type: 'Veg', price: 199, minGuests: 15, time: '12:00 PM – 3:30 PM' },
  { id: 'cm-7', slot: 'Snacks & High Tea', title: 'Hyderabadi Irani Chai & Snack Platter', type: 'Veg', price: 129, minGuests: 15, time: '4:00 PM – 7:00 PM' },
  { id: 'cm-8', slot: 'Snacks & High Tea', title: 'Live Chaat & Street Food Carnival Counter', type: 'Veg', price: 189, minGuests: 25, time: '4:00 PM – 7:30 PM' },
  { id: 'cm-9', slot: 'Snacks & High Tea', title: 'High-Tea Cocktail Party Snack Box', type: 'Veg', price: 159, minGuests: 15, time: '4:00 PM – 7:00 PM' },
  { id: 'cm-10', slot: 'Night (Dinner)', title: 'Royal Nizami Live Banquet Dinner', type: 'Non-Veg', price: 489, minGuests: 30, time: '7:30 PM – 11:30 PM' },
  { id: 'cm-11', slot: 'Night (Dinner)', title: 'Rayalaseema & Telangana Ragi Sankati Night', type: 'Non-Veg', price: 369, minGuests: 25, time: '7:30 PM – 11:00 PM' },
  { id: 'cm-12', slot: 'Night (Dinner)', title: 'Midnight Party Biryani Dinner Box', type: 'Non-Veg', price: 249, minGuests: 10, time: '8:00 PM – 11:30 PM' }
];

const STATUS_OPTIONS = ['New Lead', 'Quoted', 'Confirmed', 'Completed', 'Cancelled'];

const STATUS_STYLES = {
  'New Lead': 'bg-amber-100 text-amber-900 border-amber-300',
  Quoted: 'bg-blue-100 text-blue-900 border-blue-300',
  Confirmed: 'bg-emerald-100 text-emerald-900 border-emerald-300',
  Completed: 'bg-slate-100 text-slate-800 border-slate-300',
  Cancelled: 'bg-rose-100 text-rose-800 border-rose-300'
};

export const CateringManagement = ({ currentShop, showToast }) => {
  const [enquiries, setEnquiries] = useState(() => {
    try {
      const saved = localStorage.getItem('sumadhura_catering_enquiries');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [activeSubTab, setActiveSubTab] = useState('enquiries'); // 'enquiries' | 'menus' | 'schedule'
  const [statusFilter, setStatusFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [isNewBookingOpen, setIsNewBookingOpen] = useState(false);
  const [advanceModalLead, setAdvanceModalLead] = useState(null);
  const [advanceAmount, setAdvanceAmount] = useState('');

  const [newBooking, setNewBooking] = useState({
    name: '',
    phone: '',
    occasion: 'Wedding / Reception',
    guests: '100',
    date: '',
    mealTime: 'Lunch',
    preference: 'Both Veg & Non-Veg',
    serviceStyle: 'Live Buffet Catering',
    budgetPerPlate: '₹350 - ₹500 (Deluxe)',
    status: 'Confirmed',
    notes: ''
  });

  // Sync live enquiries from CateringPage & across tabs
  useEffect(() => {
    const reload = () => {
      try {
        const saved = localStorage.getItem('sumadhura_catering_enquiries');
        if (saved) setEnquiries(JSON.parse(saved));
      } catch {}
    };

    const handleStorage = (e) => {
      if (e.key === 'sumadhura_catering_enquiries') reload();
    };
    window.addEventListener('storage', handleStorage);
    window.addEventListener('sumadhura_catering_enquiries_updated', reload);

    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('sumadhura_catering_enquiries_updated', reload);
    };
  }, []);

  const persistEnquiries = (updated) => {
    setEnquiries(updated);
    try {
      localStorage.setItem('sumadhura_catering_enquiries', JSON.stringify(updated));
    } catch {}
  };

  const handleStatusChange = (id, nextStatus) => {
    const updated = enquiries.map((item) => (item.id === id ? { ...item, status: nextStatus } : item));
    persistEnquiries(updated);
    showToast?.(`Updated ${id} status to ${nextStatus}`);
  };

  const handleDeleteEnquiry = (id) => {
    if (!window.confirm('Delete this catering enquiry?')) return;
    const updated = enquiries.filter((item) => item.id !== id);
    persistEnquiries(updated);
    showToast?.('Catering enquiry removed', 'info');
  };

  const handleCreateManualBooking = (e) => {
    e.preventDefault();
    if (!newBooking.name.trim() || !newBooking.phone.trim()) {
      showToast?.('Please enter Customer Name and Mobile Number.', 'error');
      return;
    }
    const created = {
      id: `ENQ-${Date.now().toString().slice(-6)}`,
      createdAt: new Date().toISOString(),
      ...newBooking
    };
    persistEnquiries([created, ...enquiries]);
    setIsNewBookingOpen(false);
    setNewBooking({
      name: '',
      phone: '',
      occasion: 'Wedding / Reception',
      guests: '100',
      date: '',
      mealTime: 'Lunch',
      preference: 'Both Veg & Non-Veg',
      serviceStyle: 'Live Buffet Catering',
      budgetPerPlate: '₹350 - ₹500 (Deluxe)',
      status: 'Confirmed',
      notes: ''
    });
    showToast?.(`✅ Added catering booking #${created.id} for ${created.name}`);
  };

  const handlePostAdvanceToFinance = (e) => {
    e.preventDefault();
    if (!advanceModalLead) return;
    const amt = Number(advanceAmount || 0);
    if (amt <= 0) {
      showToast?.('Enter a valid advance amount.', 'error');
      return;
    }

    const updated = enquiries.map((item) =>
      item.id === advanceModalLead.id
        ? {
            ...item,
            advancePaid: (Number(item.advancePaid) || 0) + amt,
            status: item.status === 'New Lead' || item.status === 'Quoted' ? 'Confirmed' : item.status
          }
        : item
    );
    persistEnquiries(updated);

    try {
      const existingLedger = JSON.parse(localStorage.getItem('sumadhura_finance_vouchers') || '[]');
      const voucher = {
        id: `VCH-CAT-${Date.now().toString().slice(-6)}`,
        voucherNumber: `VCH-CAT-${Date.now().toString().slice(-6)}`,
        date: new Date().toISOString().split('T')[0],
        type: 'INCOME',
        category: 'Catering Advance & Bookings',
        description: `Catering Advance #${advanceModalLead.id} - ${advanceModalLead.name} (${advanceModalLead.occasion})`,
        amount: amt,
        paymentMode: 'UPI/BANK',
        refNo: advanceModalLead.id,
        branch: currentShop?.name || 'Sumadhura Main Catering Kitchen',
        createdAt: new Date().toISOString()
      };
      existingLedger.unshift(voucher);
      localStorage.setItem('sumadhura_finance_vouchers', JSON.stringify(existingLedger));
      window.dispatchEvent(new CustomEvent('sumadhura_finance_ledger_updated', { detail: voucher }));
    } catch {}

    showToast?.(`✅ Recorded ₹${amt.toLocaleString('en-IN')} advance & posted to Finance Ledger!`);
    setAdvanceModalLead(null);
    setAdvanceAmount('');
  };

  const handleWhatsAppReply = (lead) => {
    const cleanPhone = String(lead.phone || '').replace(/\D/g, '');
    const target = cleanPhone.length === 10 ? `91${cleanPhone}` : cleanPhone;
    const msg = `Namaste ${lead.name}! 🙏\n\nThank you for contacting *Sumadhura Caterers* regarding your *${lead.occasion}* (${lead.guests} guests, ${lead.mealTime}).\n\nOur Banquet Manager has reviewed your request (${lead.preference}) and prepared a customized menu quote. When is a good time for a quick call?\n\nRef ID: ${lead.id}`;
    const url = target ? `https://wa.me/${target}?text=${encodeURIComponent(msg)}` : `https://wa.me/?text=${encodeURIComponent(msg)}`;
    window.open(url, '_blank');
  };

  const filteredEnquiries = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return enquiries.filter((item) => {
      const matchesStatus = statusFilter === 'All' || (item.status || 'New Lead') === statusFilter;
      if (!matchesStatus) return false;
      if (!q) return true;
      return (
        item.name?.toLowerCase().includes(q) ||
        item.phone?.toLowerCase().includes(q) ||
        item.occasion?.toLowerCase().includes(q) ||
        item.id?.toLowerCase().includes(q)
      );
    });
  }, [enquiries, statusFilter, searchQuery]);

  const stats = useMemo(() => {
    const newLeads = enquiries.filter((e) => !e.status || e.status === 'New Lead').length;
    const confirmed = enquiries.filter((e) => e.status === 'Confirmed').length;
    const totalGuests = enquiries
      .filter((e) => e.status !== 'Cancelled')
      .reduce((sum, e) => sum + (Number(String(e.guests || '0').replace(/\D/g, '')) || 0), 0);
    const totalAdvance = enquiries.reduce((sum, e) => sum + (Number(e.advancePaid) || 0), 0);
    return { total: enquiries.length, newLeads, confirmed, totalGuests, totalAdvance };
  }, [enquiries]);

  return (
    <div className="space-y-5 animate-in fade-in duration-200">
      {/* ============================================================= */}
      {/* HEADER BANNER                                                 */}
      {/* ============================================================= */}
      <div className="bg-white rounded-3xl border border-[#EDE1D1] p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#7D0A14] to-[#4D060E] text-amber-300 flex items-center justify-center shadow-md shrink-0">
            <ChefHat className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-md bg-amber-100 text-[#7D0A14] text-[10px] font-black uppercase tracking-wider border border-amber-300">
                CATERING &amp; BANQUETS DESK
              </span>
              {stats.newLeads > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-black animate-pulse">
                  {stats.newLeads} New Lead{stats.newLeads > 1 ? 's' : ''}
                </span>
              )}
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-[#3D040A] tracking-tight mt-0.5">
              Catering Management &amp; Event Bookings
            </h2>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsNewBookingOpen(true)}
          className="px-5 py-3 rounded-2xl bg-[#7D0A14] hover:bg-[#60060E] text-white text-xs sm:text-sm font-black shadow-lg shadow-red-950/20 flex items-center gap-2 cursor-pointer transition-all active:scale-95 shrink-0"
        >
          <Plus className="w-4 h-4 text-amber-300" />
          <span>New Catering Booking</span>
        </button>
      </div>

      {/* ============================================================= */}
      {/* KPI CARDS                                                     */}
      {/* ============================================================= */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-[#EDE1D1] p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>Total Enquiries</span>
            <ClipboardList className="w-4 h-4 text-[#7D0A14]" />
          </div>
          <div className="text-2xl font-black text-slate-900 mt-1">{stats.total}</div>
          <div className="text-[11px] font-semibold text-amber-700 mt-0.5">{stats.newLeads} awaiting quote</div>
        </div>

        <div className="bg-white rounded-2xl border border-[#EDE1D1] p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>Confirmed Events</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-emerald-700 mt-1">{stats.confirmed}</div>
          <div className="text-[11px] font-semibold text-slate-500 mt-0.5">Active banquet pipeline</div>
        </div>

        <div className="bg-white rounded-2xl border border-[#EDE1D1] p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>Total Guests</span>
            <Users className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-black text-slate-900 mt-1">{stats.totalGuests.toLocaleString('en-IN')}</div>
          <div className="text-[11px] font-semibold text-slate-500 mt-0.5">Across active enquiries</div>
        </div>

        <div className="bg-white rounded-2xl border border-[#EDE1D1] p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>Advances Collected</span>
            <Wallet className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-black text-[#7D0A14] mt-1">₹{stats.totalAdvance.toLocaleString('en-IN')}</div>
          <div className="text-[11px] font-semibold text-emerald-700 mt-0.5">Synced to Finance Ledger</div>
        </div>
      </div>

      {/* ============================================================= */}
      {/* SUB-TAB NAVIGATION                                            */}
      {/* ============================================================= */}
      <div className="flex flex-wrap items-center gap-2">
        {[
          { id: 'enquiries', label: 'Enquiries & Leads', count: enquiries.length, icon: ClipboardList },
          { id: 'schedule', label: 'Confirmed Event Schedule', count: stats.confirmed, icon: Calendar },
          { id: 'menus', label: 'Catering Menu Packages', count: CATERING_MENUS_SUMMARY.length, icon: Utensils }
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeSubTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveSubTab(tab.id)}
              className={`px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-black flex items-center gap-2 transition-all cursor-pointer border ${
                isActive
                  ? 'bg-[#7D0A14] text-white border-[#7D0A14] shadow-sm'
                  : 'bg-white text-slate-700 border-[#EDE1D1] hover:bg-[#FAF5EC]'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                  isActive ? 'bg-amber-400 text-[#3D040A]' : 'bg-slate-100 text-slate-700'
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* ============================================================= */}
      {/* TAB 1: ENQUIRIES & LEADS                                      */}
      {/* ============================================================= */}
      {activeSubTab === 'enquiries' && (
        <div className="bg-white rounded-3xl border border-[#EDE1D1] p-5 shadow-xs space-y-4">
          {/* Search & Status Filters */}
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search by customer name, phone, occasion, or ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm font-semibold bg-[#FAF5EC] focus:outline-none focus:ring-2 focus:ring-[#7D0A14]/25"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {['All', ...STATUS_OPTIONS].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer transition-colors ${
                    statusFilter === st
                      ? 'bg-[#7D0A14] text-white border-[#7D0A14]'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          {/* Enquiries List */}
          {filteredEnquiries.length === 0 ? (
            <div className="py-14 text-center space-y-2 border-2 border-dashed border-slate-200 rounded-2xl bg-[#FAF5EC]/40">
              <ChefHat className="w-10 h-10 text-slate-300 mx-auto" />
              <h4 className="text-sm font-black text-slate-700">No Catering Enquiries Found</h4>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Enquiries submitted by customers on the <strong>Catering &amp; Bulk</strong> page appear here automatically, or click <strong>+ New Catering Booking</strong> to log a phone booking.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredEnquiries.map((lead) => (
                <div
                  key={lead.id}
                  className="p-4 rounded-2xl border border-[#EDE1D1] bg-[#FAF5EC]/40 hover:bg-white transition-all flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-black text-[#7D0A14] bg-rose-50 px-2 py-0.5 rounded-md border border-rose-200">
                        {lead.id}
                      </span>
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black border ${STATUS_STYLES[lead.status || 'New Lead'] || STATUS_STYLES['New Lead']}`}>
                        {lead.status || 'New Lead'}
                      </span>
                      <span className="text-xs font-black text-slate-900">{lead.occasion}</span>
                      {lead.advancePaid > 0 && (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-black">
                          Advance Paid: ₹{Number(lead.advancePaid).toLocaleString('en-IN')}
                        </span>
                      )}
                    </div>

                    <div className="text-sm font-black text-slate-900">
                      {lead.name} <span className="text-slate-500 font-semibold text-xs">({lead.phone})</span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600 font-medium">
                      <span>👥 <strong>{lead.guests}</strong> Guests</span>
                      <span>📅 <strong>{lead.date || 'Date TBD'}</strong></span>
                      <span>🍽️ <strong>{lead.mealTime}</strong></span>
                      <span>🥗 <strong>{lead.preference}</strong></span>
                      {lead.budgetPerPlate && <span>💰 {lead.budgetPerPlate}</span>}
                    </div>

                    {lead.notes && (
                      <div className="text-xs text-slate-600 bg-white px-3 py-1.5 rounded-xl border border-slate-200 italic">
                        “{lead.notes}”
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <select
                      value={lead.status || 'New Lead'}
                      onChange={(e) => handleStatusChange(lead.id, e.target.value)}
                      className="px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs font-bold bg-white text-slate-800 cursor-pointer"
                    >
                      {STATUS_OPTIONS.map((st) => (
                        <option key={st} value={st}>{st}</option>
                      ))}
                    </select>

                    <button
                      type="button"
                      onClick={() => {
                        setAdvanceModalLead(lead);
                        setAdvanceAmount('');
                      }}
                      className="px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-300 text-[#7D0A14] text-xs font-black flex items-center gap-1 cursor-pointer"
                      title="Record advance payment & post to Finance Ledger"
                    >
                      <IndianRupee className="w-3.5 h-3.5" />
                      <span>Advance</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleWhatsAppReply(lead)}
                      className="px-3 py-1.5 rounded-xl bg-[#25D366] hover:bg-[#20BD5A] text-white text-xs font-black flex items-center gap-1 cursor-pointer"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>WhatsApp</span>
                    </button>

                    <a
                      href={`tel:${lead.phone}`}
                      className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700"
                      title="Call Customer"
                    >
                      <Phone className="w-3.5 h-3.5" />
                    </a>

                    <button
                      type="button"
                      onClick={() => handleDeleteEnquiry(lead.id)}
                      className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 cursor-pointer"
                      title="Delete Enquiry"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ============================================================= */}
      {/* TAB 2: CONFIRMED EVENT SCHEDULE                               */}
      {/* ============================================================= */}
      {activeSubTab === 'schedule' && (
        <div className="bg-white rounded-3xl border border-[#EDE1D1] p-5 shadow-xs space-y-4">
          <h3 className="text-base font-black text-slate-900">Confirmed Catering Events</h3>
          {enquiries.filter((e) => e.status === 'Confirmed').length === 0 ? (
            <div className="py-12 text-center text-xs font-semibold text-slate-500">
              No confirmed events yet. Mark an enquiry as <strong>Confirmed</strong> to schedule it here.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {enquiries
                .filter((e) => e.status === 'Confirmed')
                .map((ev) => (
                  <div key={ev.id} className="p-4 rounded-2xl border border-emerald-200 bg-emerald-50/40 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-black text-emerald-800">{ev.id}</span>
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-black">
                        {ev.date || 'Date TBD'} • {ev.mealTime}
                      </span>
                    </div>
                    <div className="text-sm font-black text-slate-900">
                      {ev.occasion} — {ev.name}
                    </div>
                    <div className="text-xs text-slate-700 font-semibold">
                      👥 {ev.guests} Guests • 🥗 {ev.preference} • 📞 {ev.phone}
                    </div>
                    {ev.advancePaid > 0 && (
                      <div className="text-xs font-black text-emerald-800">
                        Advance Received: ₹{Number(ev.advancePaid).toLocaleString('en-IN')}
                      </div>
                    )}
                  </div>
                ))}
            </div>
          )}
        </div>
      )}

      {/* ============================================================= */}
      {/* TAB 3: CATERING MENU PACKAGES (MORNING/AFTERNOON/SNACKS/NIGHT)*/}
      {/* ============================================================= */}
      {activeSubTab === 'menus' && (
        <div className="bg-white rounded-3xl border border-[#EDE1D1] p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-black text-slate-900">Active Catering Menu Packages</h3>
              <p className="text-xs text-slate-500">Synced with storefront Morning, Afternoon, Snacks &amp; Night menus</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {CATERING_MENUS_SUMMARY.map((m) => (
              <div key={m.id} className="p-4 rounded-2xl border border-[#EDE1D1] bg-[#FAF5EC]/40 space-y-2 flex flex-col justify-between">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[10px] font-black">
                    <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-[#7D0A14]">
                      {m.slot}
                    </span>
                    <span className={m.type === 'Veg' ? 'text-emerald-700' : 'text-rose-700'}>
                      {m.type === 'Veg' ? '🟢 Pure Veg' : '🔴 Non-Veg'}
                    </span>
                  </div>
                  <h4 className="text-sm font-black text-slate-900">{m.title}</h4>
                  <div className="text-[11px] text-slate-500 font-medium">
                    ⏰ {m.time} • Min. {m.minGuests} guests
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-200 flex items-center justify-between">
                  <span className="text-base font-black text-[#7D0A14]">
                    ₹{m.price} <span className="text-[10px] font-normal text-slate-500">/ guest</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setNewBooking({
                        ...newBooking,
                        guests: String(m.minGuests),
                        mealTime: m.slot.includes('Morning')
                          ? 'Breakfast'
                          : m.slot.includes('Afternoon')
                          ? 'Lunch'
                          : m.slot.includes('Snacks')
                          ? 'High Tea & Snacks'
                          : 'Dinner',
                        preference: m.type === 'Veg' ? 'Pure Vegetarian' : 'Both Veg & Non-Veg',
                        budgetPerPlate: `₹${m.price} / guest`,
                        notes: `Package: ${m.title}`
                      });
                      setIsNewBookingOpen(true);
                    }}
                    className="px-3 py-1.5 rounded-xl bg-[#7D0A14] hover:bg-[#60060E] text-white text-xs font-black cursor-pointer"
                  >
                    + Book Menu
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ============================================================= */}
      {/* NEW MANUAL BOOKING MODAL                                      */}
      {/* ============================================================= */}
      {isNewBookingOpen && (
        <div
          className="fixed inset-0 z-[110] bg-black/70 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setIsNewBookingOpen(false)}
        >
          <div
            className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-black text-slate-900">New Catering Booking / Enquiry</h3>
              <button
                type="button"
                onClick={() => setIsNewBookingOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateManualBooking} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Customer Name *</label>
                  <input
                    type="text"
                    required
                    value={newBooking.name}
                    onChange={(e) => setNewBooking({ ...newBooking, name: e.target.value })}
                    placeholder="e.g. Suresh Reddy"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-semibold bg-[#FAF5EC]"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Mobile Number *</label>
                  <input
                    type="tel"
                    required
                    value={newBooking.phone}
                    onChange={(e) => setNewBooking({ ...newBooking, phone: e.target.value })}
                    placeholder="e.g. 98490 12345"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-semibold bg-[#FAF5EC]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Occasion</label>
                  <select
                    value={newBooking.occasion}
                    onChange={(e) => setNewBooking({ ...newBooking, occasion: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-semibold bg-[#FAF5EC]"
                  >
                    <option>Wedding / Reception</option>
                    <option>Birthday Party</option>
                    <option>Corporate Event</option>
                    <option>Housewarming</option>
                    <option>Pooja / Function</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Event Date</label>
                  <input
                    type="date"
                    value={newBooking.date}
                    onChange={(e) => setNewBooking({ ...newBooking, date: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-semibold bg-[#FAF5EC]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Guests</label>
                  <input
                    type="number"
                    min="10"
                    value={newBooking.guests}
                    onChange={(e) => setNewBooking({ ...newBooking, guests: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-semibold bg-[#FAF5EC]"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Meal Time</label>
                  <select
                    value={newBooking.mealTime}
                    onChange={(e) => setNewBooking({ ...newBooking, mealTime: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-semibold bg-[#FAF5EC]"
                  >
                    <option>Breakfast</option>
                    <option>Lunch</option>
                    <option>High Tea &amp; Snacks</option>
                    <option>Dinner</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Status</label>
                  <select
                    value={newBooking.status}
                    onChange={(e) => setNewBooking({ ...newBooking, status: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-semibold bg-[#FAF5EC]"
                  >
                    {STATUS_OPTIONS.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Menu / Notes</label>
                <textarea
                  rows={2}
                  value={newBooking.notes}
                  onChange={(e) => setNewBooking({ ...newBooking, notes: e.target.value })}
                  placeholder="Selected menu package, live counters, venue address..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 font-medium bg-[#FAF5EC] resize-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsNewBookingOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#7D0A14] text-white font-black cursor-pointer hover:bg-[#60060E]"
                >
                  Save Booking
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================= */}
      {/* ADVANCE PAYMENT MODAL                                         */}
      {/* ============================================================= */}
      {advanceModalLead && (
        <div
          className="fixed inset-0 z-[110] bg-black/70 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setAdvanceModalLead(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-sm w-full p-6 space-y-4 shadow-2xl border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-black text-slate-900">Record Catering Advance</h3>
              <button
                type="button"
                onClick={() => setAdvanceModalLead(null)}
                className="w-7 h-7 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handlePostAdvanceToFinance} className="space-y-3 text-xs">
              <div className="p-3 rounded-xl bg-[#FAF5EC] border border-[#EDE1D1]">
                <div className="font-black text-slate-900">{advanceModalLead.name}</div>
                <div className="text-slate-600">{advanceModalLead.occasion} • {advanceModalLead.guests} Guests</div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Advance Amount (₹) *</label>
                <input
                  type="number"
                  min="1"
                  required
                  value={advanceAmount}
                  onChange={(e) => setAdvanceAmount(e.target.value)}
                  placeholder="e.g. 25000"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 font-black text-base text-[#7D0A14] bg-[#FAF5EC]"
                  autoFocus
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black cursor-pointer"
              >
                Confirm &amp; Post to Finance Ledger
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
