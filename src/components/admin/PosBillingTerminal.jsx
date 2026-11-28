import React, { useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import {
  Calculator,
  Search,
  Barcode,
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  Check,
  CreditCard,
  Banknote,
  QrCode,
  User,
  Printer,
  X,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  RotateCcw,
  PauseCircle,
  PlayCircle,
  FileText,
  Percent,
  Clock,
  Store,
  Wallet,
  Receipt,
  CheckCircle2,
  Share2,
  MessageSquare,
  AlertCircle
} from 'lucide-react';

export const PosBillingTerminal = ({
  inventoryList = [],
  setInventoryList,
  shopsList = [],
  currentShop,
  setCurrentShop,
  orders = [],
  setOrders,
  showToast,
  user
}) => {
  // Active branch for POS counter
  const [activeBranchId, setActiveBranchId] = useState(currentShop?.id || 'shop1');

  // Active cashier
  const [cashierName, setCashierName] = useState(user?.name || 'Ramesh Varma (Cashier #04)');

  // POS Cart (line items being billed)
  const [posCart, setPosCart] = useState([]);

  // Customer Information (Walk-in or Registered)
  const [customerInfo, setCustomerInfo] = useState({
    name: '',
    phone: '',
    isGuest: true,
    loyaltyPoints: 0,
    creditKhataLimit: 5000
  });

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  // Payment State: 'cash' | 'upi' | 'card' | 'credit'
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [cashTendered, setCashTendered] = useState('');
  const [cardDetails, setCardDetails] = useState({ cardType: 'Visa / RuPay', authCode: '', last4: '' });
  const [discountType, setDiscountType] = useState('none'); // 'none' | 'percent' | 'fixed'
  const [discountValue, setDiscountValue] = useState(0);

  // Held Bills (Park / Recall cart)
  const [heldBills, setHeldBills] = useState(() => {
    try {
      const saved = localStorage.getItem('sumadhura_pos_held_bills');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Today's Recent POS Receipts
  const [recentPosOrders, setRecentPosOrders] = useState(() => {
    try {
      const saved = localStorage.getItem('sumadhura_pos_recent_orders');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Shift Cash Till Register
  const [shiftRegister, setShiftRegister] = useState(() => {
    try {
      const saved = localStorage.getItem('sumadhura_pos_shift_register');
      return saved
        ? JSON.parse(saved)
        : {
            openingCash: 5000,
            cashSales: 12450,
            upiSales: 18900,
            cardSales: 6300,
            cashPayouts: 450,
            status: 'OPEN',
            openedAt: new Date().toLocaleDateString('en-IN') + ' 08:00 AM'
          };
    } catch {
      return {
        openingCash: 5000,
        cashSales: 0,
        upiSales: 0,
        cardSales: 0,
        cashPayouts: 0,
        status: 'OPEN',
        openedAt: new Date().toLocaleDateString('en-IN') + ' 08:00 AM'
      };
    }
  });

  // Modals
  const [activeReceiptModal, setActiveReceiptModal] = useState(null);
  const [showShiftModal, setShowShiftModal] = useState(false);
  const [showHeldBillsModal, setShowHeldBillsModal] = useState(false);

  // Barcode / Search Input Ref for quick focus
  const searchInputRef = useRef(null);

  // Focus search input on mount or reset
  useEffect(() => {
    searchInputRef.current?.focus();
  }, []);

  // Save held bills to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('sumadhura_pos_held_bills', JSON.stringify(heldBills));
    } catch {}
  }, [heldBills]);

  // Save recent POS orders
  useEffect(() => {
    try {
      localStorage.setItem('sumadhura_pos_recent_orders', JSON.stringify(recentPosOrders));
    } catch {}
  }, [recentPosOrders]);

  // Save shift register
  useEffect(() => {
    try {
      localStorage.setItem('sumadhura_pos_shift_register', JSON.stringify(shiftRegister));
    } catch {}
  }, [shiftRegister]);

  // Active Store Info
  const currentBranch = shopsList.find((s) => s.id === activeBranchId) || {
    id: 'shop1',
    name: 'Balapur Main Store & Dark Store',
    address: 'Near RCI Road, Balapur, Hyderabad - 500005',
    phone: '+91 91212 88450',
    gstin: '36AAACS1234F1Z8'
  };

  // Product categories for quick filter buttons
  const categories = ['All', 'Dairy', 'Vegetables', 'Fruits', 'Oils & Ghee', 'Groceries', 'Catering'];

  // Filter products by category and search query (including Barcode & SKU)
  const filteredProducts = inventoryList.filter((item, idx) => {
    const matchesCat =
      selectedCategory === 'All' ||
      item.category?.toLowerCase() === selectedCategory.toLowerCase() ||
      (selectedCategory === 'Dairy' && (item.category?.includes('Dairy') || item.name?.includes('Milk') || item.name?.includes('Paneer') || item.name?.includes('Ghee')));

    const q = searchQuery.toLowerCase().trim();
    if (!q) return matchesCat;

    const numericPart = String(item.id || '').replace(/\D/g, '');
    const defaultBarcode = `89012346${(numericPart || String(idx + 1)).padStart(4, '0').slice(-4)}`;
    const itemBarcode = (item.barcode || defaultBarcode).toLowerCase();

    const matchesSearch =
      item.name?.toLowerCase().includes(q) ||
      item.id?.toLowerCase().includes(q) ||
      item.sku?.toLowerCase().includes(q) ||
      itemBarcode.includes(q) ||
      item.category?.toLowerCase().includes(q);

    return matchesCat && matchesSearch;
  });

  // Add Item to POS Cart
  const handleAddToCart = (product, qtyToAdd = 1) => {
    const price = Number(product.retailPrice || product.price || 0);
    const existingIndex = posCart.findIndex((i) => i.id === product.id);

    if (existingIndex > -1) {
      const updated = [...posCart];
      updated[existingIndex].quantity += qtyToAdd;
      setPosCart(updated);
    } else {
      const newItem = {
        id: product.id,
        name: product.name,
        price: price,
        originalPrice: Number(product.originalPrice || price * 1.2),
        quantity: qtyToAdd,
        unit: product.unit || product.retailUnit || 'Pack',
        category: product.category || 'General',
        image: product.image,
        gstRate: product.category?.includes('Oil') || product.category?.includes('Ghee') ? 12 : 5
      };
      setPosCart([...posCart, newItem]);
    }

    // Auto-focus search input for next item scan
    searchInputRef.current?.focus();
  };

  // Update item quantity
  const handleUpdateQuantity = (index, delta) => {
    const updated = [...posCart];
    const newQty = updated[index].quantity + delta;
    if (newQty <= 0) {
      updated.splice(index, 1);
    } else {
      updated[index].quantity = newQty;
    }
    setPosCart(updated);
  };

  // Remove single line item
  const handleRemoveItem = (index) => {
    const updated = posCart.filter((_, i) => i !== index);
    setPosCart(updated);
  };

  // Clear current POS Cart
  const handleClearCart = () => {
    if (posCart.length === 0) return;
    if (window.confirm('Clear all items from the current POS bill?')) {
      setPosCart([]);
      setCashTendered('');
      setDiscountValue(0);
      setDiscountType('none');
      setCustomerInfo({ name: '', phone: '', isGuest: true, loyaltyPoints: 0, creditKhataLimit: 5000 });
      showToast?.('Bill cleared');
    }
  };

  // Park / Hold Current Bill
  const handleHoldBill = () => {
    if (posCart.length === 0) {
      showToast?.('Cart is empty. Cannot hold empty bill.', 'error');
      return;
    }
    const newHold = {
      id: `HOLD-${Date.now().toString().slice(-4)}`,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      cart: posCart,
      customer: customerInfo,
      subtotal: subtotal
    };
    setHeldBills([newHold, ...heldBills]);
    setPosCart([]);
    setCustomerInfo({ name: '', phone: '', isGuest: true, loyaltyPoints: 0, creditKhataLimit: 5000 });
    showToast?.(`Bill held successfully as #${newHold.id}!`);
  };

  // Recall Held Bill
  const handleRecallBill = (held) => {
    setPosCart(held.cart);
    setCustomerInfo(held.customer);
    setHeldBills(heldBills.filter((h) => h.id !== held.id));
    setShowHeldBillsModal(false);
    showToast?.(`Recalled bill #${held.id}`);
  };

  // Computations
  const subtotal = posCart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  // Discount calculation
  let discountAmount = 0;
  if (discountType === 'percent' && discountValue > 0) {
    discountAmount = Math.round((subtotal * Math.min(discountValue, 100)) / 100);
  } else if (discountType === 'fixed' && discountValue > 0) {
    discountAmount = Math.min(discountValue, subtotal);
  }

  const taxableAmount = Math.max(0, subtotal - discountAmount);
  // Average GST 5% composite (2.5% CGST + 2.5% SGST)
  const totalTax = Math.round(taxableAmount * 0.05 * 100) / 100;
  const cgst = Math.round((totalTax / 2) * 100) / 100;
  const sgst = Math.round((totalTax / 2) * 100) / 100;
  const rawTotal = taxableAmount + totalTax;
  const grandTotal = Math.round(rawTotal);
  const roundOff = Math.round((grandTotal - rawTotal) * 100) / 100;

  // Change due computation for Cash payments
  const changeDue = Math.max(0, Number(cashTendered || 0) - grandTotal);

  // =========================================================================
  // COMPLETE CHECKOUT & BACKEND INTEGRATION
  // =========================================================================
  const handleCompleteCheckout = () => {
    if (posCart.length === 0) {
      showToast?.('Please add items to bill before checkout.', 'error');
      return;
    }

    if (paymentMethod === 'cash') {
      const tendered = Number(cashTendered || grandTotal);
      if (tendered < grandTotal) {
        showToast?.(`Cash received (₹${tendered}) is less than Total (₹${grandTotal}).`, 'error');
        return;
      }
    }

    const billNumber = `POS-${currentBranch.id.toUpperCase()}-${Date.now().toString().slice(-6)}`;
    const nowIso = new Date().toISOString();
    const formattedDate = new Date().toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
    const formattedTime = new Date().toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit'
    });

    // 1. BACKEND INVENTORY DEDUCTION (Real-time stock reduction)
    if (setInventoryList && Array.isArray(inventoryList)) {
      const updatedInventory = inventoryList.map((item) => {
        const cartItem = posCart.find((ci) => ci.id === item.id);
        if (cartItem) {
          const currentStock = Number(item.stock || item.stockQuantity || 50);
          const newStock = Math.max(0, currentStock - cartItem.quantity);
          return {
            ...item,
            stock: newStock,
            stockQuantity: newStock,
            inStock: newStock > 0
          };
        }
        return item;
      });

      setInventoryList(updatedInventory);
      try {
        localStorage.setItem('sumadhura_admin_inventory', JSON.stringify(updatedInventory));
        // Real-time broadcast to all browser tabs so customer app sees deducted stock
        const channel = new BroadcastChannel('sumadhura_store_sync');
        channel.postMessage({ type: 'PRODUCTS_UPDATED' });
      } catch (err) {
        console.error('Failed to sync inventory deduction:', err);
      }
    }

    // 2. CREATE REAL COMPLETED ORDER RECORD IN ORDERS DATABASE
    const newOrder = {
      id: billNumber,
      type: 'b2c',
      customer: customerInfo.name.trim() || 'Walk-in Counter Guest',
      contact: customerInfo.phone.trim() || '+91 Counter Guest',
      phone: customerInfo.phone.trim() || '+91 Counter Guest',
      email: 'pos.counter@sumadhurafoods.com',
      items: posCart.map((i) => ({ ...i, qty: i.quantity })),
      itemsSummary: posCart.map((i) => `${i.quantity}x ${i.name}`).join(', '),
      itemsDetail: posCart,
      total: grandTotal,
      subtotal: subtotal,
      discount: discountAmount,
      tax: totalTax,
      cgst: cgst,
      sgst: sgst,
      roundOff: roundOff,
      status: 'Delivered', // Instantly fulfilled at store counter
      time: 'Just now',
      timestamp: `${formattedDate} ${formattedTime}`,
      date: nowIso,
      displayDate: `${formattedDate} ${formattedTime}`,
      deliverySlot: `POS Counter (${currentBranch.name})`,
      channel: 'POS Counter',
      source: `Store Counter (${currentBranch.name})`,
      branchId: activeBranchId,
      branchName: currentBranch.name,
      cashier: cashierName,
      paymentMode: paymentMethod.toUpperCase(),
      paymentMethod: paymentMethod.toUpperCase(),
      paymentStatus: 'Paid',
      cashTendered: paymentMethod === 'cash' ? Number(cashTendered || grandTotal) : null,
      changeReturned: paymentMethod === 'cash' ? changeDue : null
    };

    if (setOrders) {
      const updatedOrders = [newOrder, ...(orders || [])];
      setOrders(updatedOrders);
      try {
        localStorage.setItem('sumadhura_orders', JSON.stringify(updatedOrders));
      } catch (err) {
        console.error('Failed to save order to storage:', err);
      }
    }

    // 3. AUTO-POST CASH/INCOME VOUCHER TO GENERAL LEDGER (FinanceAccounts)
    try {
      const existingLedger = JSON.parse(localStorage.getItem('sumadhura_finance_vouchers') || '[]');
      const newLedgerVoucher = {
        id: `VCH-POS-${Date.now().toString().slice(-6)}`,
        voucherNumber: `VCH-POS-${Date.now().toString().slice(-6)}`,
        date: nowIso.split('T')[0],
        type: 'INCOME',
        category: 'Counter POS Sales',
        description: `POS Counter Sale #${billNumber} (${posCart.length} items)`,
        amount: grandTotal,
        paymentMode: paymentMethod.toUpperCase(),
        refNo: billNumber,
        branch: currentBranch.name,
        branchId: activeBranchId,
        cashier: cashierName,
        createdAt: nowIso
      };
      existingLedger.unshift(newLedgerVoucher);
      localStorage.setItem('sumadhura_finance_vouchers', JSON.stringify(existingLedger));
      window.dispatchEvent(new CustomEvent('sumadhura_finance_ledger_updated', { detail: newLedgerVoucher }));
    } catch (err) {
      console.error('Failed to post voucher to general ledger:', err);
    }

    // 4. UPDATE SHIFT TILL CASH BALANCE
    setShiftRegister((prev) => {
      const isCash = paymentMethod === 'cash';
      const isUpi = paymentMethod === 'upi';
      const isCard = paymentMethod === 'card';
      return {
        ...prev,
        cashSales: isCash ? prev.cashSales + grandTotal : prev.cashSales,
        upiSales: isUpi ? prev.upiSales + grandTotal : prev.upiSales,
        cardSales: isCard ? prev.cardSales + grandTotal : prev.cardSales
      };
    });

    // 5. UPDATE RECENT POS TRANSACTIONS LIST
    setRecentPosOrders((prev) => [newOrder, ...prev.slice(0, 49)]);

    // 6. CELEBRATION & OPEN THERMAL RECEIPT MODAL
    try {
      confetti({ particleCount: 90, spread: 60, origin: { y: 0.6 } });
    } catch {}

    showToast?.(`✅ Bill #${billNumber} completed! Recorded ₹${grandTotal} in ledger.`);
    setActiveReceiptModal(newOrder);

    // Reset POS form for next customer
    setPosCart([]);
    setCashTendered('');
    setDiscountValue(0);
    setDiscountType('none');
    setCustomerInfo({ name: '', phone: '', isGuest: true, loyaltyPoints: 0, creditKhataLimit: 5000 });
  };

  // WhatsApp formatted receipt dispatch
  const handleSendWhatsAppReceipt = (order) => {
    const phone = order.phone?.replace(/[^0-9]/g, '') || '';
    const targetPhone = phone.length === 10 ? `91${phone}` : phone;

    const itemsText = order.itemsDetail
      ?.map((item, idx) => `${idx + 1}. ${item.name} (${item.quantity} ${item.unit}) - ₹${item.price * item.quantity}`)
      .join('\n');

    const msg = `🧾 *SUMADHURA FOODS - RETAIL RECEIPT*\n-------------------------------\n*Bill No:* ${order.id}\n*Date:* ${order.displayDate || order.time}\n*Store:* ${order.branchName}\n*Cashier:* ${order.cashier}\n*Customer:* ${order.customer}\n-------------------------------\n*ITEMS:*\n${itemsText}\n-------------------------------\n*Subtotal:* ₹${order.subtotal}\n*Tax (GST 5%):* ₹${order.tax}\n${order.discount ? `*Discount:* -₹${order.discount}\n` : ''}*GRAND TOTAL:* ₹${order.total}\n*Paid via:* ${order.paymentMode}\n-------------------------------\nThank you for shopping at Sumadhura Foods! 🌾\nVisit again: https://suadhura-foods.vercel.app`;

    const encoded = encodeURIComponent(msg);
    if (targetPhone && targetPhone.length >= 10) {
      window.open(`https://wa.me/${targetPhone}?text=${encoded}`, '_blank');
    } else {
      window.open(`https://wa.me/?text=${encoded}`, '_blank');
    }
  };

  return (
    <div className="space-y-4 animate-in fade-in duration-200">
      {/* ============================================================= */}
      {/* 1. TOP HEADER & REGISTER CONTROLS                            */}
      {/* ============================================================= */}
      <div className="bg-white rounded-3xl border border-[#EDE1D1] p-4 sm:p-5 shadow-xs flex flex-col lg:flex-row items-center justify-between gap-4">
        {/* Left: Store Selector & Shift Status */}
        <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#7D0A14] to-[#4D060E] text-white flex items-center justify-center shadow-md">
            <Calculator className="w-5 h-5 text-amber-300" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base sm:text-lg font-black text-slate-900 tracking-tight">
                POS Fast Billing Counter
              </h2>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-black text-[10px] uppercase tracking-wider flex items-center gap-1 border border-emerald-300">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span>Register Live</span>
              </span>
            </div>
            <div className="text-xs text-slate-500 font-medium flex items-center gap-2">
              <span>Cashier: <strong className="text-slate-800">{cashierName}</strong></span>
              <span>•</span>
              <span>Branch: <strong className="text-[#7D0A14]">{currentBranch.name.split(' ')[0]}</strong></span>
            </div>
          </div>
        </div>

        {/* Center: Branch Selector Switcher */}
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Store className="w-4 h-4 text-slate-400 shrink-0" />
          <select
            value={activeBranchId}
            onChange={(e) => {
              setActiveBranchId(e.target.value);
              const found = shopsList.find((s) => s.id === e.target.value);
              if (found && setCurrentShop) setCurrentShop(found);
            }}
            className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-800 bg-[#FAF5EC] focus:outline-none focus:ring-1.5 focus:ring-[#7D0A14] cursor-pointer"
          >
            {shopsList.map((shop) => (
              <option key={shop.id} value={shop.id}>
                📍 {shop.name}
              </option>
            ))}
          </select>
        </div>

        {/* Right: Quick Till Stats & Action Buttons */}
        <div className="flex items-center gap-2 w-full lg:w-auto justify-end">
          {/* Held Bills Recall Pill */}
          {heldBills.length > 0 && (
            <button
              type="button"
              onClick={() => setShowHeldBillsModal(true)}
              className="px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-300 text-[#7D0A14] text-xs font-black flex items-center gap-1.5 cursor-pointer transition-all active:scale-95 animate-pulse"
            >
              <PauseCircle className="w-4 h-4 text-[#7D0A14]" />
              <span>{heldBills.length} Held Bill{heldBills.length > 1 ? 's' : ''}</span>
            </button>
          )}

          {/* Shift Drawer Summary Button */}
          <button
            type="button"
            onClick={() => setShowShiftModal(true)}
            className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <Banknote className="w-4 h-4 text-emerald-600" />
            <span>Till: ₹{(shiftRegister.openingCash + shiftRegister.cashSales - shiftRegister.cashPayouts).toLocaleString('en-IN')}</span>
          </button>
        </div>
      </div>

      {/* ============================================================= */}
      {/* 2. MAIN POS WORKSPACE: 2 COLUMNS (CATALOG LEFT, BILL RIGHT)  */}
      {/* ============================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* ----------------------------------------------------------- */}
        {/* LEFT COLUMN: FAST PRODUCT LOOKUP & CATEGORY GRID (7 Cols)  */}
        {/* ----------------------------------------------------------- */}
        <div className="lg:col-span-7 space-y-4">
          {/* Search Input with Barcode Icon */}
          <div className="bg-white rounded-2xl border border-[#EDE1D1] p-3 shadow-2xs space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                ref={searchInputRef}
                type="text"
                placeholder="Scan Barcode or Search product by name / SKU (e.g. Milk, Ghee, Paneer)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && filteredProducts.length > 0) {
                    handleAddToCart(filteredProducts[0], 1);
                    setSearchQuery('');
                  }
                }}
                className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm font-semibold text-slate-900 bg-[#FAF5EC] focus:outline-none focus:ring-2 focus:ring-[#7D0A14]"
              />
              <Barcode className="w-5 h-5 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            {/* Quick Category Filter Buttons */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 transition-all cursor-pointer ${
                    selectedCategory === cat
                      ? 'bg-[#7D0A14] text-white shadow-xs'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Product Items Grid */}
          <div className="bg-white rounded-3xl border border-[#EDE1D1] p-4 shadow-xs">
            <div className="flex items-center justify-between pb-3 mb-2 border-b border-slate-100 text-xs font-bold text-slate-500">
              <span>Available Inventory ({filteredProducts.length} items)</span>
              <span>Click item to add to bill</span>
            </div>

            {filteredProducts.length === 0 ? (
              <div className="py-12 text-center space-y-2">
                <AlertCircle className="w-8 h-8 text-slate-300 mx-auto" />
                <p className="text-xs font-bold text-slate-500">No matching products found</p>
                <p className="text-[11px] text-slate-400">Try searching for "Milk", "Ghee", "Paneer", or "Apples"</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-3 gap-3 max-h-[580px] overflow-y-auto pr-1">
                {filteredProducts.map((prod) => {
                  const stockNum = Number(prod.stock || prod.stockQuantity || 50);
                  const isOutOfStock = stockNum <= 0;
                  const inCartItem = posCart.find((ci) => ci.id === prod.id);

                  return (
                    <div
                      key={prod.id}
                      onClick={() => !isOutOfStock && handleAddToCart(prod, 1)}
                      className={`group p-3 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between relative ${
                        isOutOfStock
                          ? 'opacity-50 bg-slate-50 border-slate-200 cursor-not-allowed'
                          : inCartItem
                          ? 'bg-amber-50/70 border-amber-400 shadow-xs ring-1 ring-amber-400/50'
                          : 'bg-white border-slate-200 hover:border-[#7D0A14] hover:shadow-md'
                      }`}
                    >
                      {/* In Cart Indicator Badge */}
                      {inCartItem && (
                        <div className="absolute top-2 right-2 w-6 h-6 rounded-full bg-[#7D0A14] text-white text-xs font-black flex items-center justify-center shadow-xs">
                          {inCartItem.quantity}
                        </div>
                      )}

                      <div className="space-y-2">
                        {/* Image Thumbnail */}
                        <div className="w-full h-24 rounded-xl overflow-hidden bg-slate-100 border border-slate-100 flex items-center justify-center">
                          {prod.image ? (
                            <img
                              src={prod.image}
                              alt={prod.name}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                            />
                          ) : (
                            <Store className="w-8 h-8 text-slate-300" />
                          )}
                        </div>

                        <div>
                          <h4 className="text-xs font-black text-slate-900 line-clamp-1 leading-snug">
                            {prod.name}
                          </h4>
                          <span className="text-[10px] text-slate-500 font-medium">
                            {prod.unit || prod.retailUnit || 'Pack'}
                          </span>
                        </div>
                      </div>

                      <div className="pt-2 border-t border-slate-100 flex items-center justify-between mt-2">
                        <div>
                          <span className="text-xs font-black text-[#7D0A14]">
                            ₹{prod.retailPrice || prod.price}
                          </span>
                        </div>

                        {/* Stock Badge */}
                        <span
                          className={`text-[9px] font-bold px-1.5 py-0.5 rounded-md ${
                            stockNum > 20
                              ? 'bg-emerald-50 text-emerald-700'
                              : stockNum > 0
                              ? 'bg-amber-50 text-amber-700'
                              : 'bg-rose-50 text-rose-700'
                          }`}
                        >
                          {stockNum > 0 ? `${stockNum} left` : 'Out of stock'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* ----------------------------------------------------------- */}
        {/* RIGHT COLUMN: CURRENT POS BILL & CHECKOUT (5 Cols)         */}
        {/* ----------------------------------------------------------- */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-3xl border border-[#EDE1D1] p-4 sm:p-5 shadow-md flex flex-col justify-between min-h-[640px]">
            <div className="space-y-4">
              {/* Bill Header: Customer & Actions */}
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <Receipt className="w-5 h-5 text-[#7D0A14]" />
                  <h3 className="text-sm font-black text-slate-900">
                    Active Invoice ({posCart.length} item{posCart.length === 1 ? '' : 's'})
                  </h3>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleHoldBill}
                    title="Hold Bill (Park)"
                    className="p-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-bold transition-colors cursor-pointer border border-amber-200"
                  >
                    <PauseCircle className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={handleClearCart}
                    title="Clear Bill"
                    className="p-1.5 rounded-lg bg-slate-100 hover:bg-rose-50 text-slate-600 hover:text-rose-600 text-xs font-bold transition-colors cursor-pointer border border-slate-200"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Customer Quick Lookup (Phone & Name for WhatsApp Bill) */}
              <div className="grid grid-cols-2 gap-2 p-2.5 bg-[#FAF5EC] rounded-2xl border border-[#EDE1D1]">
                <div>
                  <label className="text-[10px] font-black uppercase text-slate-500 block mb-1">
                    Mobile No. (for WhatsApp Bill)
                  </label>
                  <input
                    type="tel"
                    placeholder="e.g. 98490 12345"
                    value={customerInfo.phone}
                    onChange={(e) => setCustomerInfo({ ...customerInfo, phone: e.target.value })}
                    className="w-full px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-900 bg-white focus:outline-none focus:ring-1 focus:ring-[#7D0A14]"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-black uppercase text-slate-500 block mb-1">
                    Customer Name
                  </label>
                  <input
                    type="text"
                    placeholder="Guest / Name"
                    value={customerInfo.name}
                    onChange={(e) => setCustomerInfo({ ...customerInfo, name: e.target.value })}
                    className="w-full px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-900 bg-white focus:outline-none focus:ring-1 focus:ring-[#7D0A14]"
                  />
                </div>
              </div>

              {/* Cart Line Items Table */}
              <div className="space-y-2 max-h-[260px] overflow-y-auto pr-1">
                {posCart.length === 0 ? (
                  <div className="py-12 text-center text-slate-400 space-y-2">
                    <ShoppingCart className="w-9 h-9 mx-auto text-slate-300" />
                    <p className="text-xs font-bold text-slate-500">Bill is empty</p>
                    <p className="text-[11px] text-slate-400">Click products or scan barcode to add</p>
                  </div>
                ) : (
                  posCart.map((item, idx) => (
                    <div
                      key={item.id}
                      className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0 flex-1">
                        <h5 className="text-xs font-black text-slate-800 truncate leading-snug">
                          {item.name}
                        </h5>
                        <div className="text-[10px] text-slate-500">
                          ₹{item.price} / {item.unit} • GST {item.gstRate}%
                        </div>
                      </div>

                      {/* Quantity Controls */}
                      <div className="flex items-center gap-1 bg-white px-1.5 py-0.5 rounded-lg border border-slate-200">
                        <button
                          type="button"
                          onClick={() => handleUpdateQuantity(idx, -1)}
                          className="w-5 h-5 rounded-md hover:bg-slate-100 flex items-center justify-center text-slate-600 font-bold"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="text-xs font-black text-slate-900 w-6 text-center">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleUpdateQuantity(idx, 1)}
                          className="w-5 h-5 rounded-md hover:bg-slate-100 flex items-center justify-center text-slate-600 font-bold"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      {/* Line Total */}
                      <div className="text-right w-16 shrink-0">
                        <div className="text-xs font-black text-slate-900">
                          ₹{item.price * item.quantity}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleRemoveItem(idx)}
                        className="text-slate-400 hover:text-rose-600 p-1 cursor-pointer transition-colors"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Calculations & Payment Engine */}
            <div className="pt-3 border-t border-slate-100 space-y-3">
              {/* Subtotal, GST & Total Summary */}
              <div className="space-y-1.5 text-xs text-slate-600 bg-slate-50 p-3 rounded-2xl border border-slate-200">
                <div className="flex justify-between">
                  <span>Items Subtotal:</span>
                  <span className="font-bold text-slate-800">₹{subtotal.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between">
                  <span>Composite GST (CGST 2.5% + SGST 2.5%):</span>
                  <span className="font-bold text-slate-800">₹{totalTax.toLocaleString('en-IN')}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-700 font-bold">
                    <span>Discount Applied:</span>
                    <span>−₹{discountAmount}</span>
                  </div>
                )}
                <div className="flex justify-between pt-1 border-t border-slate-200 text-sm sm:text-base font-black text-slate-900">
                  <span>Grand Total:</span>
                  <span className="text-[#7D0A14] font-serif text-lg sm:text-xl">
                    ₹{grandTotal.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              {/* 4 Payment Methods Selector */}
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-slate-500 tracking-wider block">
                  Select Payment Mode:
                </label>
                <div className="grid grid-cols-4 gap-1.5">
                  {[
                    { id: 'cash', label: 'Cash', icon: Banknote },
                    { id: 'upi', label: 'UPI / QR', icon: QrCode },
                    { id: 'card', label: 'Card POS', icon: CreditCard },
                    { id: 'credit', label: 'Khata', icon: Wallet }
                  ].map((pm) => {
                    const Icon = pm.icon;
                    const isSelected = paymentMethod === pm.id;
                    return (
                      <button
                        key={pm.id}
                        type="button"
                        onClick={() => setPaymentMethod(pm.id)}
                        className={`py-2 px-1 rounded-xl text-xs font-black flex flex-col items-center justify-center gap-1 border transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-[#7D0A14] text-white border-[#7D0A14] shadow-sm ring-1 ring-[#7D0A14]'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        <span className="text-[10px]">{pm.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Dynamic Payment Specific Inputs */}
              {paymentMethod === 'cash' && (
                <div className="p-2.5 bg-amber-50/70 rounded-2xl border border-amber-200 space-y-2 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-slate-700">Cash Received:</span>
                    <input
                      type="number"
                      placeholder={`₹${grandTotal}`}
                      value={cashTendered}
                      onChange={(e) => setCashTendered(e.target.value)}
                      className="w-28 px-2.5 py-1 text-right font-black text-slate-900 bg-white border border-amber-300 rounded-lg focus:outline-none"
                    />
                  </div>
                  {/* Quick Preset Cash Buttons */}
                  <div className="flex items-center gap-1">
                    {[grandTotal, 100, 200, 500, 1000].map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setCashTendered(String(preset))}
                        className="flex-1 py-1 text-[10px] font-bold bg-white hover:bg-amber-100 rounded-md border border-amber-200 text-amber-900"
                      >
                        ₹{preset}
                      </button>
                    ))}
                  </div>
                  {Number(cashTendered || 0) > grandTotal && (
                    <div className="flex justify-between items-center pt-1 border-t border-amber-200 font-bold text-emerald-800">
                      <span>Change Due to Customer:</span>
                      <span className="font-black text-sm">₹{changeDue.toLocaleString('en-IN')}</span>
                    </div>
                  )}
                </div>
              )}

              {paymentMethod === 'upi' && (
                <div className="p-3 bg-indigo-50/70 rounded-2xl border border-indigo-200 text-xs text-indigo-950 flex items-center justify-between gap-3">
                  <div>
                    <div className="font-black text-indigo-900">Dynamic UPI QR Code</div>
                    <div className="text-[10px] text-indigo-700">Scan via GPay / PhonePe / Paytm</div>
                    <div className="text-xs font-bold text-indigo-950 mt-1">Amount: ₹{grandTotal}</div>
                  </div>
                  <div className="w-16 h-16 bg-white p-1 rounded-xl border border-indigo-200 flex items-center justify-center shrink-0 shadow-2xs">
                    <QrCode className="w-14 h-14 text-indigo-900" />
                  </div>
                </div>
              )}

              {paymentMethod === 'card' && (
                <div className="p-2.5 bg-slate-100 rounded-2xl border border-slate-200 text-xs space-y-1.5">
                  <div className="flex justify-between text-slate-700 font-bold">
                    <span>Terminal:</span>
                    <span>HDFC EDC POS #01</span>
                  </div>
                  <input
                    type="text"
                    placeholder="Enter Card Approval / Auth Code..."
                    value={cardDetails.authCode}
                    onChange={(e) => setCardDetails({ ...cardDetails, authCode: e.target.value })}
                    className="w-full px-2.5 py-1 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none"
                  />
                </div>
              )}

              {paymentMethod === 'credit' && (
                <div className="p-2.5 bg-rose-50 rounded-2xl border border-rose-200 text-xs text-rose-950 space-y-1">
                  <div className="flex justify-between font-bold">
                    <span>Store Khata / Credit:</span>
                    <span>Limit: ₹5,000</span>
                  </div>
                  <div className="text-[10px] text-rose-800">
                    Will be added to {customerInfo.name || 'Customer'} monthly ledger balance.
                  </div>
                </div>
              )}

              {/* Checkout / Print Bill Button */}
              <button
                type="button"
                disabled={posCart.length === 0}
                onClick={handleCompleteCheckout}
                className={`w-full py-3.5 rounded-2xl text-white text-sm font-black shadow-lg flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-98 ${
                  posCart.length === 0
                    ? 'bg-slate-300 cursor-not-allowed shadow-none'
                    : 'bg-[#7D0A14] hover:bg-[#60060E] shadow-red-950/20'
                }`}
              >
                <Printer className="w-4 h-4 text-amber-300" />
                <span>Complete & Print Bill (₹{grandTotal.toLocaleString('en-IN')})</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ============================================================= */}
      {/* 3. THERMAL RECEIPT MODAL (58mm / 80mm REALISTIC PRINT PREVIEW) */}
      {/* ============================================================= */}
      {activeReceiptModal && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center bg-black/80 backdrop-blur-xs p-4 animate-in fade-in duration-150"
          onClick={() => setActiveReceiptModal(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-sm w-full p-5 sm:p-6 space-y-4 shadow-2xl border border-slate-200 relative text-slate-900 animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={() => setActiveReceiptModal(null)}
              className="absolute top-4 right-4 w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center cursor-pointer transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Thermal Slip Body */}
            <div
              id="printable-pos-receipt"
              className="font-mono text-xs space-y-2 border-2 border-dashed border-slate-300 p-4 rounded-2xl bg-[#FCFAF7]"
            >
              {/* Header */}
              <div className="text-center space-y-0.5 border-b border-dashed border-slate-300 pb-2">
                <h3 className="font-black text-sm uppercase tracking-wider text-slate-900">
                  SUMADHURA FOODS & CATERERS
                </h3>
                <p className="text-[10px] text-slate-600">{activeReceiptModal.branchName}</p>
                <p className="text-[9px] text-slate-500">GSTIN: {currentBranch.gstin} • FSSAI: 13622011000452</p>
                <p className="text-[9px] text-slate-500">Ph: {currentBranch.phone}</p>
              </div>

              {/* Meta Info */}
              <div className="text-[10px] text-slate-600 border-b border-dashed border-slate-300 py-1.5 space-y-0.5">
                <div className="flex justify-between">
                  <span>Bill No: <strong>{activeReceiptModal.id}</strong></span>
                  <span>{activeReceiptModal.displayDate || activeReceiptModal.time}</span>
                </div>
                <div className="flex justify-between">
                  <span>Cashier: {activeReceiptModal.cashier}</span>
                  <span>Cust: {activeReceiptModal.customer}</span>
                </div>
              </div>

              {/* Items Table */}
              <div className="py-1 border-b border-dashed border-slate-300 space-y-1">
                <div className="flex justify-between text-[10px] font-bold text-slate-700">
                  <span>Item / Qty</span>
                  <span>Amount</span>
                </div>
                {activeReceiptModal.itemsDetail?.map((it, i) => (
                  <div key={i} className="flex justify-between text-[10px] text-slate-800">
                    <span className="truncate max-w-[190px]">
                      {it.name} x {it.quantity} {it.unit}
                    </span>
                    <span className="font-bold">₹{it.price * it.quantity}</span>
                  </div>
                ))}
              </div>

              {/* Totals */}
              <div className="text-[10px] space-y-0.5 pt-1 border-b border-dashed border-slate-300 pb-1.5">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span>₹{activeReceiptModal.subtotal}</span>
                </div>
                <div className="flex justify-between">
                  <span>GST (2.5% CGST + 2.5% SGST):</span>
                  <span>₹{activeReceiptModal.tax}</span>
                </div>
                {activeReceiptModal.discount > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Discount:</span>
                    <span>−₹{activeReceiptModal.discount}</span>
                  </div>
                )}
                <div className="flex justify-between text-xs font-black text-slate-900 pt-1 border-t border-slate-200">
                  <span>TOTAL PAID:</span>
                  <span>₹{activeReceiptModal.total}</span>
                </div>
                <div className="flex justify-between text-[9px] text-slate-500">
                  <span>Paid Mode:</span>
                  <span>{activeReceiptModal.paymentMode}</span>
                </div>
              </div>

              {/* Barcode & Footer Greeting */}
              <div className="text-center pt-2 space-y-1">
                <div className="font-barcode text-xl tracking-widest text-slate-700">
                  |||||| | |||| ||| |||||||
                </div>
                <p className="text-[9px] text-slate-500">
                  Thank you for visiting Sumadhura Foods!
                </p>
                <p className="text-[8px] text-slate-400">
                  Order online: suadhura-foods.vercel.app
                </p>
              </div>
            </div>

            {/* Actions: Print & WhatsApp */}
            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => window.print()}
                className="py-2.5 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer transition-all active:scale-95"
              >
                <Printer className="w-4 h-4 text-amber-300" />
                <span>Print Slip</span>
              </button>

              <button
                type="button"
                onClick={() => handleSendWhatsAppReceipt(activeReceiptModal)}
                className="py-2.5 px-3 rounded-xl bg-[#25D366] hover:bg-[#20BD5A] text-white text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer transition-all active:scale-95"
              >
                <MessageSquare className="w-4 h-4" />
                <span>Send WhatsApp</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================= */}
      {/* 4. HELD BILLS DRAWER MODAL                                    */}
      {/* ============================================================= */}
      {showHeldBillsModal && (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center bg-black/70 backdrop-blur-xs p-4 animate-in fade-in duration-150"
          onClick={() => setShowHeldBillsModal(false)}
        >
          <div
            className="bg-white rounded-3xl max-w-md w-full p-5 sm:p-6 space-y-4 shadow-2xl border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <PauseCircle className="w-5 h-5 text-amber-600" />
                <h3 className="text-base font-black text-slate-900">
                  Parked / Held Bills ({heldBills.length})
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowHeldBillsModal(false)}
                className="w-7 h-7 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2 max-h-80 overflow-y-auto">
              {heldBills.map((held) => (
                <div
                  key={held.id}
                  className="p-3 bg-amber-50/70 rounded-2xl border border-amber-200 flex items-center justify-between gap-3"
                >
                  <div>
                    <div className="text-xs font-black text-slate-900">
                      {held.id} • {held.time}
                    </div>
                    <div className="text-[11px] text-slate-600">
                      {held.cart.length} items • ₹{held.subtotal}
                    </div>
                    {held.customer?.name && (
                      <div className="text-[10px] text-amber-800 font-bold">
                        Cust: {held.customer.name}
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleRecallBill(held)}
                    className="px-3 py-1.5 rounded-xl bg-[#7D0A14] text-white text-xs font-black flex items-center gap-1 cursor-pointer hover:bg-[#60060E]"
                  >
                    <PlayCircle className="w-3.5 h-3.5" />
                    <span>Recall</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ============================================================= */}
      {/* 5. SHIFT TILL CASH DRAWER AUDIT MODAL                         */}
      {/* ============================================================= */}
      {showShiftModal && (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center bg-black/70 backdrop-blur-xs p-4 animate-in fade-in duration-150"
          onClick={() => setShowShiftModal(false)}
        >
          <div
            className="bg-white rounded-3xl max-w-md w-full p-5 sm:p-6 space-y-4 shadow-2xl border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Banknote className="w-5 h-5 text-emerald-600" />
                <h3 className="text-base font-black text-slate-900">
                  POS Shift Cash Drawer Summary
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowShiftModal(false)}
                className="w-7 h-7 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2.5 text-xs text-slate-700">
              <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 space-y-1.5">
                <div className="flex justify-between">
                  <span>Shift Opened:</span>
                  <span className="font-bold">{shiftRegister.openedAt}</span>
                </div>
                <div className="flex justify-between">
                  <span>Opening Cash Float:</span>
                  <span className="font-bold">₹{shiftRegister.openingCash.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-emerald-700">
                  <span>Today's Counter Cash Sales:</span>
                  <span className="font-black">+₹{shiftRegister.cashSales.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-indigo-700">
                  <span>UPI / QR Digital Sales:</span>
                  <span className="font-black">+₹{shiftRegister.upiSales.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-blue-700">
                  <span>Card EDC Terminal Sales:</span>
                  <span className="font-black">+₹{shiftRegister.cardSales.toLocaleString('en-IN')}</span>
                </div>
                {shiftRegister.cashPayouts > 0 && (
                  <div className="flex justify-between text-rose-600">
                    <span>Petty Cash Payouts:</span>
                    <span>−₹{shiftRegister.cashPayouts.toLocaleString('en-IN')}</span>
                  </div>
                )}
                <div className="flex justify-between pt-2 border-t border-slate-200 font-black text-sm text-slate-900">
                  <span>Total Cash in Drawer:</span>
                  <span className="text-emerald-700 text-base">
                    ₹{(shiftRegister.openingCash + shiftRegister.cashSales - shiftRegister.cashPayouts).toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              <div className="p-3 bg-amber-50 rounded-2xl border border-amber-200 text-[11px] text-amber-900 leading-relaxed">
                All POS sales have been recorded in the central orders ledger and automatically posted to the General Ledger in Finance & Accounts.
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowShiftModal(false)}
              className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-black transition-colors"
            >
              Close Summary
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
