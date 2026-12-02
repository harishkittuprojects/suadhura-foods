import React, { useState, useEffect, useMemo } from 'react';
import {
  ChefHat,
  Utensils,
  Truck,
  Store,
  Plus,
  CheckCircle2,
  Clock,
  Flame,
  Package,
  ArrowRight,
  X,
  Search,
  ClipboardList,
  Thermometer,
  Trash2,
  Zap
} from 'lucide-react';

const getDefaultFoodImage = (name = '', category = '') => {
  const text = `${name} ${category}`.toLowerCase();
  if (text.includes('biryani') || text.includes('pulao') || text.includes('rice')) {
    return 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=400&q=80';
  }
  if (text.includes('chicken') || text.includes('mutton') || text.includes('fish') || text.includes('meat')) {
    return 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=400&q=80';
  }
  if (text.includes('idli') || text.includes('dosa') || text.includes('vada') || text.includes('tiffin') || text.includes('poori')) {
    return 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=400&q=80';
  }
  if (text.includes('sweet') || text.includes('jamun') || text.includes('laddu') || text.includes('halwa') || text.includes('dessert') || text.includes('pak')) {
    return 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=400&q=80';
  }
  if (text.includes('snack') || text.includes('samosa') || text.includes('chaat') || text.includes('chai') || text.includes('bajji')) {
    return 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=400&q=80';
  }
  if (text.includes('curry') || text.includes('paneer') || text.includes('dal') || text.includes('sambar') || text.includes('gravy')) {
    return 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=400&q=80';
  }
  return 'https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=400&q=80';
};

const DEFAULT_BATCHES = [
  {
    id: 'CK-B101',
    itemName: 'Hyderabadi Chicken Dum Biryani (Bulk Handi)',
    category: 'Main Course',
    shift: 'Afternoon (11:00 AM)',
    preparedQty: 60,
    allocatedQty: 45,
    unit: 'kg',
    chef: 'Master Chef Ismail',
    tempCheck: '72°C Hot-Hold OK',
    status: 'Ready for Allocation',
    createdAt: 'Today, 09:30 AM'
  },
  {
    id: 'CK-B102',
    itemName: 'Idli & Dosa Stone-Ground Batter',
    category: 'Morning Tiffin',
    shift: 'Morning (5:00 AM)',
    preparedQty: 120,
    allocatedQty: 120,
    unit: 'kg',
    chef: 'Chef Venkat Rao',
    tempCheck: '4.1°C Chilled OK',
    status: 'Dispatched',
    createdAt: 'Today, 04:45 AM'
  },
  {
    id: 'CK-B103',
    itemName: 'Pure Cow Desi Ghee Mysore Pak & Laddu',
    category: 'Sweets & Desserts',
    shift: 'Morning (6:30 AM)',
    preparedQty: 40,
    allocatedQty: 20,
    unit: 'kg',
    chef: 'Chef Narayana',
    tempCheck: 'Room Ambient OK',
    status: 'Ready for Allocation',
    createdAt: 'Today, 07:15 AM'
  },
  {
    id: 'CK-B104',
    itemName: 'Andhra Gutti Vankaya & Mirchi Ka Salan',
    category: 'Curries & Gravies',
    shift: 'Evening (4:00 PM)',
    preparedQty: 50,
    allocatedQty: 0,
    unit: 'kg',
    chef: 'Chef Lakshmi',
    tempCheck: 'Cooking in Progress',
    status: 'Cooking',
    createdAt: 'Today, 03:20 PM'
  }
];

const DEFAULT_ALLOCATIONS = [
  {
    id: 'ALLOC-401',
    batchId: 'CK-B101',
    itemName: 'Hyderabadi Chicken Dum Biryani (Bulk Handi)',
    branchId: 'shop1',
    branchName: 'Branch 1 (Madhapur)',
    qty: 20,
    unit: 'kg',
    driver: 'Ramesh K. (Van #02)',
    dispatchedAt: '11:15 AM',
    expectedArrival: '11:40 AM',
    slaStatus: 'On-Time',
    status: 'Received by Outlet'
  },
  {
    id: 'ALLOC-402',
    batchId: 'CK-B101',
    itemName: 'Hyderabadi Chicken Dum Biryani (Bulk Handi)',
    branchId: 'shop2',
    branchName: 'Branch 2 (Gachibowli)',
    qty: 25,
    unit: 'kg',
    driver: 'Suresh V. (Van #04)',
    dispatchedAt: '11:30 AM',
    expectedArrival: '12:00 PM',
    slaStatus: 'On-Time',
    status: 'In Transit'
  },
  {
    id: 'ALLOC-403',
    batchId: 'CK-B103',
    itemName: 'Pure Cow Desi Ghee Mysore Pak & Laddu',
    branchId: 'shop3',
    branchName: 'Branch 3 (Jubilee Hills)',
    qty: 20,
    unit: 'kg',
    driver: 'Praveen T. (Van #01)',
    dispatchedAt: '09:00 AM',
    expectedArrival: '09:25 AM',
    slaStatus: 'On-Time',
    status: 'Received by Outlet'
  }
];

const DEFAULT_INDENTS = [
  {
    id: 'IND-901',
    branchId: 'shop3',
    branchName: 'Branch 3 (Jubilee Hills)',
    itemName: 'Fresh Paneer Butter Masala Base',
    qty: 25,
    unit: 'kg',
    neededBy: 'Today 6:30 PM',
    priority: 'Urgent',
    status: 'Pending'
  },
  {
    id: 'IND-902',
    branchId: 'shop1',
    branchName: 'Branch 1 (Madhapur)',
    itemName: 'Andhra Gongura Pachadi (Retail Jars)',
    qty: 30,
    unit: 'kg',
    neededBy: 'Tomorrow 7:00 AM',
    priority: 'Normal',
    status: 'Pending'
  }
];

const DEFAULT_TRANSFERS = [
  {
    id: 'TRF-201',
    fromBranchId: 'shop2',
    fromBranchName: 'Branch 2 (Gachibowli)',
    toBranchId: 'shop1',
    toBranchName: 'Branch 1 (Madhapur)',
    itemName: 'Special Chicken Curry & Gravy (Surplus Pot)',
    qty: 15,
    unit: 'kg',
    reason: 'Food finished in Branch 1 during customer rush • Surplus available in Branch 2',
    driver: 'Suresh V. (Bike #03)',
    eta: '15 mins (Urgent)',
    createdAt: '12:40 PM',
    status: 'In Transit'
  }
];

const BATCH_STATUSES = ['Planned', 'Cooking', 'Quality Checked', 'Ready for Allocation', 'Dispatched'];

export const CentralKitchen = ({ isMainBranch = false, shopsList = [], orders = [], inventoryList = [], showToast }) => {
  const [isAutoEntryEnabled, setIsAutoEntryEnabled] = useState(() => {
    try {
      const saved = localStorage.getItem('sumadhura_ck_auto_entry');
      return saved !== null ? JSON.parse(saved) : true;
    } catch {
      return true;
    }
  });
  const [batches, setBatches] = useState(() => {
    try {
      const saved = localStorage.getItem('sumadhura_ck_batches_manual');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [allocations, setAllocations] = useState(() => {
    try {
      const saved = localStorage.getItem('sumadhura_ck_allocations_manual');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [indents, setIndents] = useState(() => {
    try {
      const saved = localStorage.getItem('sumadhura_ck_indents_manual');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [transfers, setTransfers] = useState(() => {
    try {
      const saved = localStorage.getItem('sumadhura_ck_transfers_manual');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Central Kitchen Prepared Food Inventory (synced across all 3 retail branches)
  const [kitchenFoodInventory, setKitchenFoodInventory] = useState(() => {
    try {
      const saved = localStorage.getItem('sumadhura_ck_prepared_inventory');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [newFoodItemForm, setNewFoodItemForm] = useState({
    name: '',
    category: 'Main Course',
    qty: '25',
    unit: 'kg'
  });

  const [activeSubTab, setActiveSubTab] = useState('inventory'); // Neat & clean default: Food Inventory first
  const [selectedBranchId, setSelectedBranchId] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Modals
  const [isNewBatchOpen, setIsNewBatchOpen] = useState(false);
  const [allocateBatch, setAllocateBatch] = useState(null);
  const [isTransferModalOpen, setIsTransferModalOpen] = useState(false);
  const [isCustomTransferItem, setIsCustomTransferItem] = useState(false);
  const [isNewIndentOpen, setIsNewIndentOpen] = useState(false);

  // All items in shopsList are retail branches; Central Kitchen is the separate Main Hub
  const allBranches = shopsList;

  const [transferForm, setTransferForm] = useState({
    fromBranchId: allBranches[1]?.id || 'shop2',
    toBranchId: allBranches[0]?.id || 'shop1',
    itemName: '',
    qty: '',
    unit: 'kg',
    reason: 'Missing / finished item transfer between branches',
    deliveryPartner: 'Rapido Parcel',
    deliveryCost: '120',
    driver: 'Rapido Rider',
    eta: '20 mins (Urgent)'
  });

  const [newBatchForm, setNewBatchForm] = useState({
    itemName: '',
    category: 'Main Course',
    shift: 'Morning (5:00 AM)',
    preparedQty: '',
    unit: 'kg',
    chef: '',
    tempCheck: '',
    status: 'Cooking'
  });

  const [allocForm, setAllocForm] = useState({
    branchId: shopsList[0]?.id || 'shop1',
    qty: '',
    driver: '',
    expectedArrival: ''
  });

  const [newIndentForm, setNewIndentForm] = useState({
    branchId: shopsList[0]?.id || 'shop1',
    itemName: '',
    qty: '',
    unit: 'kg',
    neededBy: '',
    priority: 'Normal'
  });

  // Persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('sumadhura_ck_batches_manual', JSON.stringify(batches));
    } catch {}
  }, [batches]);

  useEffect(() => {
    try {
      localStorage.setItem('sumadhura_ck_allocations_manual', JSON.stringify(allocations));
    } catch {}
  }, [allocations]);

  useEffect(() => {
    try {
      localStorage.setItem('sumadhura_ck_transfers_manual', JSON.stringify(transfers));
      const bc = new BroadcastChannel('sumadhura_sync_channel');
      bc.postMessage({ type: 'CK_TRANSFERS_UPDATED' });
      bc.close();
    } catch {}
  }, [transfers]);

  useEffect(() => {
    const syncFromStorage = () => {
      try {
        const savedTransfers = localStorage.getItem('sumadhura_ck_transfers_manual');
        if (savedTransfers) setTransfers(JSON.parse(savedTransfers));
      } catch {}
    };
    const syncInvFromStorage = () => {
      try {
        const savedInv = localStorage.getItem('sumadhura_ck_prepared_inventory');
        if (savedInv) setKitchenFoodInventory(JSON.parse(savedInv));
      } catch {}
    };

    window.addEventListener('sumadhura_ck_transfers_updated', syncFromStorage);
    window.addEventListener('sumadhura_ck_inventory_updated', syncInvFromStorage);
    let bc;
    try {
      bc = new BroadcastChannel('sumadhura_sync_channel');
      bc.onmessage = (ev) => {
        if (ev?.data?.type === 'CK_TRANSFERS_UPDATED') syncFromStorage();
        if (ev?.data?.type === 'CK_INVENTORY_UPDATED') syncInvFromStorage();
      };
    } catch {}

    return () => {
      window.removeEventListener('sumadhura_ck_transfers_updated', syncFromStorage);
      window.removeEventListener('sumadhura_ck_inventory_updated', syncInvFromStorage);
      if (bc) bc.close();
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('sumadhura_ck_auto_entry', JSON.stringify(isAutoEntryEnabled));
    } catch {}
  }, [isAutoEntryEnabled]);

  const persistKitchenInventory = (updated) => {
    setKitchenFoodInventory(updated);
    try {
      localStorage.setItem('sumadhura_ck_prepared_inventory', JSON.stringify(updated));
      window.dispatchEvent(new CustomEvent('sumadhura_ck_inventory_updated', { detail: updated }));
      const bc = new BroadcastChannel('sumadhura_sync_channel');
      bc.postMessage({ type: 'CK_INVENTORY_UPDATED' });
      bc.close();
    } catch {}
  };

  const handleAddKitchenFoodItem = (e) => {
    e.preventDefault();
    if (!newFoodItemForm.name.trim()) {
      showToast?.('Please enter food item name.', 'error');
      return;
    }
    const qtyNum = Number(newFoodItemForm.qty) || 1;
    const perBranchDefault = Math.max(0, Math.floor(qtyNum / Math.max(1, shopsList.length || 3)));
    const branchStocks = {};
    shopsList.forEach((s) => {
      branchStocks[s.id] = perBranchDefault;
    });

    const newItem = {
      id: `CK-FOOD-${Date.now().toString().slice(-5)}`,
      name: newFoodItemForm.name.trim(),
      category: newFoodItemForm.category,
      qty: qtyNum,
      unit: newFoodItemForm.unit,
      image: getDefaultFoodImage(newFoodItemForm.name, newFoodItemForm.category),
      branchStocks,
      addedAt: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
    };

    persistKitchenInventory([newItem, ...kitchenFoodInventory]);
    setNewFoodItemForm({ ...newFoodItemForm, name: '', qty: '25' });
    showToast?.(`✅ Added "${newItem.name}" to Central Kitchen Inventory & synced to all ${shopsList.length} branches!`);
  };

  const handleSetKitchenDeliveryStatus = (itemId, status) => {
    const updated = kitchenFoodInventory.map((item) => {
      if (item.id !== itemId) return item;
      const nextMap = { ...(item.branchDeliveryStatus || {}) };
      const targetBranches =
        selectedBranchId === 'all' ? shopsList : shopsList.filter((s) => s.id === selectedBranchId);
      targetBranches.forEach((s) => {
        nextMap[s.id] = status;
      });
      return { ...item, branchDeliveryStatus: nextMap };
    });
    persistKitchenInventory(updated);
    showToast?.(
      `Marked as ${status === 'reached' ? 'Reached' : 'Not Reached'} for ${
        selectedBranchId === 'all' ? 'All Branches' : 'Selected Branch'
      }`
    );
  };

  const handleAdjustKitchenFoodQty = (id, delta) => {
    const updated = kitchenFoodInventory.map((item) => {
      if (item.id !== id) return item;
      const nextQty = Math.max(0, Number(item.qty || 0) + delta);
      return { ...item, qty: nextQty };
    });
    persistKitchenInventory(updated);
  };

  const handleDeleteKitchenFoodItem = (id) => {
    persistKitchenInventory(kitchenFoodInventory.filter((i) => i.id !== id));
    showToast?.('Removed food item from Central Kitchen inventory', 'info');
  };

  const handleToggleBranchFoodStatus = (itemId, branchId) => {
    const updated = kitchenFoodInventory.map((item) => {
      if (item.id !== itemId) return item;
      const currentStatus = item.branchStatus?.[branchId] !== false; // default ON
      return {
        ...item,
        branchStatus: {
          ...(item.branchStatus || {}),
          [branchId]: !currentStatus
        }
      };
    });
    persistKitchenInventory(updated);
  };

  // =========================================================================
  // AUTOMATED ENTRY ENGINE (Orders + Low Stock + Branch Surplus Balancing)
  // =========================================================================
  const runAutomatedKitchenSync = (manualTrigger = false) => {
    if (!isAutoEntryEnabled && !manualTrigger) return;

    let addedBatches = 0;
    let addedTransfers = 0;
    let addedAllocs = 0;

    const nowTime = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });

    // 1. Auto-create Prep Batches & Branch Allocations from Low-Stock / Ordered items
    const nextBatches = [...batches];
    const nextAllocs = [...allocations];

    const lowStockItems = (inventoryList || []).filter((item) => {
      const qty = Number(item.stock ?? item.stockQuantity ?? 50);
      return qty <= 30 || item.inStock === false;
    });

    // Also pull items from latest 5 live orders
    const recentOrderItems = [];
    (orders || []).slice(0, 5).forEach((ord) => {
      const list = Array.isArray(ord.items) ? ord.items : Array.isArray(ord.itemsDetail) ? ord.itemsDetail : [];
      list.forEach((it) => {
        if (it?.name) recentOrderItems.push({ name: it.name, qty: Number(it.qty || it.quantity || 1), branchId: ord.branchId || shopsList[0]?.id || 'shop1' });
      });
    });

    lowStockItems.slice(0, 4).forEach((item, idx) => {
      const exists = nextBatches.some(
        (b) => b.itemName.toLowerCase() === item.name.toLowerCase() && b.status !== 'Dispatched'
      );
      if (!exists) {
        const batchId = `AUTO-CK-${Date.now().toString().slice(-4)}${idx}`;
        const prepQty = 30;
        const targets = allBranches.length > 0 ? allBranches : [{ id: 'shop1', shortName: 'Branch 1 (Madhapur)' }];
        const perBranchQty = Math.max(1, Math.floor(prepQty / targets.length));
        nextBatches.unshift({
          id: batchId,
          itemName: item.name,
          category: item.category || 'Auto-Replenish',
          shift: 'Main Central Kitchen',
          preparedQty: prepQty,
          allocatedQty: perBranchQty * targets.length,
          unit: item.unit || 'kg',
          chef: 'Main Central Kitchen Hub',
          tempCheck: 'SLA Active • On-Time',
          status: 'Ready for Allocation',
          isAutomated: true,
          createdAt: `Auto • ${nowTime}`
        });
        targets.forEach((tb, tIdx) => {
          nextAllocs.unshift({
            id: `AUTO-ALC-${Date.now().toString().slice(-4)}${idx}${tIdx}`,
            batchId,
            itemName: item.name,
            branchId: tb.id,
            branchName: tb.shortName || tb.name,
            qty: perBranchQty,
            unit: item.unit || 'kg',
            driver: `Own Vehicle Van #0${tIdx + 1}`,
            dispatchedAt: nowTime,
            expectedArrival: 'Within 30 mins',
            slaStatus: 'On-Time',
            isAutomated: true,
            status: 'Allocated'
          });
          addedAllocs++;
        });
        addedBatches++;
      }
    });

    recentOrderItems.slice(0, 3).forEach((oi, idx) => {
      const exists = nextBatches.some(
        (b) => b.itemName.toLowerCase() === oi.name.toLowerCase() && b.status !== 'Dispatched'
      );
      if (!exists) {
        const batchId = `AUTO-ORD-${Date.now().toString().slice(-4)}${idx}`;
        const targets = allBranches.length > 0 ? allBranches : [{ id: 'shop1', shortName: 'Branch 1 (Madhapur)' }];
        const prepQty = Math.max(15, oi.qty * 6);
        const perBranchQty = Math.max(2, Math.floor(prepQty / targets.length));
        nextBatches.unshift({
          id: batchId,
          itemName: oi.name,
          category: 'Live Order Prep',
          shift: 'Main Central Kitchen',
          preparedQty: prepQty,
          allocatedQty: perBranchQty * targets.length,
          unit: 'kg',
          chef: 'Main Central Kitchen Hub',
          tempCheck: 'On-Time Priority',
          status: 'Ready for Allocation',
          isAutomated: true,
          createdAt: `Order Auto • ${nowTime}`
        });
        targets.forEach((tb, tIdx) => {
          nextAllocs.unshift({
            id: `AUTO-ALC-O${Date.now().toString().slice(-3)}${idx}${tIdx}`,
            batchId,
            itemName: oi.name,
            branchId: tb.id,
            branchName: tb.shortName || tb.name,
            qty: perBranchQty,
            unit: 'kg',
            driver: `Own Vehicle Van #0${tIdx + 1}`,
            dispatchedAt: nowTime,
            expectedArrival: 'Within 25 mins',
            slaStatus: 'On-Time',
            isAutomated: true,
            status: 'In Transit'
          });
          addedAllocs++;
        });
        addedBatches++;
      }
    });

    // 2. Auto Branch-to-Branch Surplus Transfer (compare branch inventories in shopsList)
    const nextTransfers = [...transfers];
    if (shopsList.length >= 2) {
      const itemMap = new Map();
      shopsList.forEach((shop) => {
        (shop.inventory || []).forEach((inv) => {
          const key = inv.name?.toLowerCase().trim();
          if (!key) return;
          if (!itemMap.has(key)) itemMap.set(key, []);
          itemMap.get(key).push({
            shop,
            name: inv.name,
            stock: Number(inv.stock ?? 0),
            unit: inv.unit || 'kg'
          });
        });
      });

      itemMap.forEach((entries) => {
        const sorted = [...entries].sort((a, b) => a.stock - b.stock);
        const lowest = sorted[0];
        const highest = sorted[sorted.length - 1];
        if (lowest && highest && lowest.shop.id !== highest.shop.id && highest.stock - lowest.stock >= 25) {
          const alreadyExists = nextTransfers.some(
            (t) =>
              t.itemName.toLowerCase() === lowest.name.toLowerCase() &&
              t.toBranchId === lowest.shop.id &&
              t.status !== 'Received at Branch'
          );
          if (!alreadyExists) {
            const transferQty = Math.max(5, Math.round((highest.stock - lowest.stock) / 3));
            nextTransfers.unshift({
              id: `AUTO-TRF-${Date.now().toString().slice(-4)}`,
              fromBranchId: highest.shop.id,
              fromBranchName: highest.shop.shortName || highest.shop.name,
              toBranchId: lowest.shop.id,
              toBranchName: lowest.shop.shortName || lowest.shop.name,
              itemName: lowest.name,
              qty: transferQty,
              unit: lowest.unit,
              reason: `Automated surplus balance (${highest.stock} ${lowest.unit} ➔ ${lowest.stock} ${lowest.unit})`,
              driver: 'Auto-Dispatched Runner',
              eta: '20 mins (Auto)',
              createdAt: nowTime,
              isAutomated: true,
              status: 'In Transit'
            });
            addedTransfers++;
          }
        }
      });
    }

    if (addedBatches > 0) setBatches(nextBatches);
    if (addedAllocs > 0) setAllocations(nextAllocs);
    if (addedTransfers > 0) setTransfers(nextTransfers);

    if (manualTrigger) {
      if (addedBatches + addedTransfers + addedAllocs > 0) {
        showToast?.(`⚡ Auto-Entry created ${addedBatches} prep batches, ${addedAllocs} allocations & ${addedTransfers} branch transfers!`);
      } else {
        showToast?.('⚡ All branches & kitchen queues are already balanced and synced!', 'info');
      }
    }
  };

  // Run automated entry automatically when Auto-Entry is ON or when orders/inventory change
  useEffect(() => {
    if (isAutoEntryEnabled) {
      runAutomatedKitchenSync(false);
    }
  }, [isAutoEntryEnabled, orders?.length, inventoryList?.length]);

  // Metrics
  const stats = useMemo(() => {
    const activeCooking = batches.filter((b) => b.status === 'Cooking' || b.status === 'Planned').length;
    const readyCount = batches.filter((b) => b.status === 'Ready for Allocation').length;
    const totalPrepared = batches.reduce((sum, b) => sum + Number(b.preparedQty || 0), 0);
    const totalAllocated = allocations.reduce((sum, a) => sum + Number(a.qty || 0), 0);
    const pendingIndents = indents.filter((i) => i.status === 'Pending').length;
    return { activeCooking, readyCount, totalPrepared, totalAllocated, pendingIndents };
  }, [batches, allocations, indents]);

  const handleCreateBatch = (e) => {
    e.preventDefault();
    if (!newBatchForm.itemName.trim()) {
      showToast?.('Please enter dish / preparation item name.', 'error');
      return;
    }
    const created = {
      id: `CK-B${Math.floor(100 + Math.random() * 899)}`,
      itemName: newBatchForm.itemName.trim(),
      category: newBatchForm.category,
      shift: newBatchForm.shift,
      preparedQty: Number(newBatchForm.preparedQty) || 10,
      allocatedQty: 0,
      unit: newBatchForm.unit,
      chef: newBatchForm.chef,
      tempCheck: newBatchForm.tempCheck,
      status: newBatchForm.status,
      createdAt: 'Just now'
    };
    setBatches([created, ...batches]);
    setIsNewBatchOpen(false);
    setNewBatchForm({
      itemName: '',
      category: 'Main Course',
      shift: 'Morning (5:00 AM)',
      preparedQty: '25',
      unit: 'kg',
      chef: 'Master Chef Ismail',
      tempCheck: '70°C Hot-Hold OK',
      status: 'Cooking'
    });
    showToast?.(`✅ Started Central Kitchen Batch ${created.id}`);
  };

  const handleBatchStatusChange = (id, nextStatus) => {
    setBatches(batches.map((b) => (b.id === id ? { ...b, status: nextStatus } : b)));
    showToast?.(`Batch ${id} marked as ${nextStatus}`);
  };

  const handleDeleteBatch = (id) => {
    if (!window.confirm('Remove this preparation batch?')) return;
    setBatches(batches.filter((b) => b.id !== id));
    showToast?.('Preparation batch removed', 'info');
  };

  const handleSubmitAllocation = (e) => {
    e.preventDefault();
    if (!allocateBatch) return;
    const qtyToAlloc = Number(allocForm.qty || 0);
    const remaining = Number(allocateBatch.preparedQty) - Number(allocateBatch.allocatedQty || 0);

    if (qtyToAlloc <= 0) {
      showToast?.('Enter a valid allocation quantity.', 'error');
      return;
    }
    if (qtyToAlloc > remaining) {
      showToast?.(`Only ${remaining} ${allocateBatch.unit} left unallocated in this batch.`, 'error');
      return;
    }

    const targetBranch = shopsList.find((s) => s.id === allocForm.branchId) || {
      id: allocForm.branchId,
      shortName: allocForm.branchId
    };

    const newAlloc = {
      id: `ALLOC-${Date.now().toString().slice(-4)}`,
      batchId: allocateBatch.id,
      itemName: allocateBatch.itemName,
      branchId: targetBranch.id,
      branchName: targetBranch.shortName || targetBranch.name,
      qty: qtyToAlloc,
      unit: allocateBatch.unit,
      driver: allocForm.driver,
      dispatchedAt: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
      expectedArrival: allocForm.expectedArrival || 'Within 30 mins',
      slaStatus: 'On-Time',
      status: 'In Transit'
    };

    setAllocations([newAlloc, ...allocations]);
    setBatches(
      batches.map((b) => {
        if (b.id !== allocateBatch.id) return b;
        const newAllocated = Number(b.allocatedQty || 0) + qtyToAlloc;
        return {
          ...b,
          allocatedQty: newAllocated,
          status: newAllocated >= Number(b.preparedQty) ? 'Dispatched' : b.status
        };
      })
    );

    showToast?.(`🚚 Allocated ${qtyToAlloc} ${allocateBatch.unit} to ${newAlloc.branchName}!`);
    setAllocateBatch(null);
  };

  const handleAllocationStatus = (allocId, nextStatus) => {
    setAllocations(allocations.map((a) => (a.id === allocId ? { ...a, status: nextStatus } : a)));
    showToast?.(`Allocation ${allocId} updated to ${nextStatus}`);
  };

  const handleApproveIndent = (indent) => {
    const newBatch = {
      id: `CK-B${Math.floor(100 + Math.random() * 899)}`,
      itemName: indent.itemName,
      category: 'Branch Indent Prep',
      shift: 'Priority Dispatch',
      preparedQty: indent.qty,
      allocatedQty: 0,
      unit: indent.unit,
      chef: 'Master Chef Ismail',
      tempCheck: 'Prep Started',
      status: 'Cooking',
      createdAt: 'From Indent ' + indent.id
    };
    setBatches([newBatch, ...batches]);
    setIndents(indents.map((i) => (i.id === indent.id ? { ...i, status: 'Approved & In Prep' } : i)));
    setActiveSubTab('preparation');
    showToast?.(`🍳 Approved ${indent.id} and created Batch ${newBatch.id}!`);
  };

  const filteredBatches = batches.filter((b) => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    return (
      b.itemName.toLowerCase().includes(q) ||
      b.id.toLowerCase().includes(q) ||
      b.chef.toLowerCase().includes(q) ||
      b.category.toLowerCase().includes(q)
    );
  });

  const filteredAllocations = allocations.filter(
    (a) => selectedBranchId === 'all' || a.branchId === selectedBranchId
  );

  const filteredIndents = indents.filter(
    (ind) => selectedBranchId === 'all' || ind.branchId === selectedBranchId
  );

  const filteredTransfers = transfers.filter(
    (t) =>
      selectedBranchId === 'all' ||
      t.fromBranchId === selectedBranchId ||
      t.toBranchId === selectedBranchId
  );

  const handleCreateIndent = (e) => {
    e.preventDefault();
    if (!newIndentForm.itemName.trim() || !newIndentForm.qty) {
      showToast?.('Please enter item name and quantity.', 'error');
      return;
    }
    const targetShop = shopsList.find((s) => s.id === newIndentForm.branchId);
    const created = {
      id: `IND-${Date.now().toString().slice(-4)}`,
      branchId: newIndentForm.branchId,
      branchName: targetShop?.shortName || targetShop?.name || newIndentForm.branchId,
      itemName: newIndentForm.itemName.trim(),
      qty: Number(newIndentForm.qty),
      unit: newIndentForm.unit,
      neededBy: newIndentForm.neededBy || 'Today',
      priority: newIndentForm.priority,
      status: 'Pending'
    };
    setIndents([created, ...indents]);
    setIsNewIndentOpen(false);
    setNewIndentForm({
      branchId: shopsList[0]?.id || 'shop1',
      itemName: '',
      qty: '',
      unit: 'kg',
      neededBy: '',
      priority: 'Normal'
    });
    showToast?.(`✅ Added Branch Indent ${created.id}`);
  };

  const handleCreateTransfer = (e) => {
    e.preventDefault();
    if (!transferForm.itemName.trim()) {
      showToast?.('Please enter food/curry item to transfer.', 'error');
      return;
    }
    if (transferForm.fromBranchId === transferForm.toBranchId) {
      showToast?.('From Branch and To Branch must be different.', 'error');
      return;
    }

    const fromShop = shopsList.find((s) => s.id === transferForm.fromBranchId);
    const toShop = shopsList.find((s) => s.id === transferForm.toBranchId);

    const created = {
      id: `TRF-${Date.now().toString().slice(-4)}`,
      fromBranchId: transferForm.fromBranchId,
      fromBranchName: fromShop?.shortName || fromShop?.name || transferForm.fromBranchId,
      toBranchId: transferForm.toBranchId,
      toBranchName: toShop?.shortName || toShop?.name || transferForm.toBranchId,
      itemName: transferForm.itemName.trim(),
      category: transferForm.category || 'Main Course',
      image: getDefaultFoodImage(transferForm.itemName, transferForm.category || 'Main Course'),
      qty: Number(transferForm.qty) || 5,
      unit: transferForm.unit,
      reason: transferForm.reason,
      deliveryPartner: transferForm.deliveryPartner || 'Rapido Parcel',
      deliveryCost: Number(transferForm.deliveryCost) || 0,
      driver: transferForm.driver || transferForm.deliveryPartner || 'Rapido Rider',
      eta: transferForm.eta || '20 mins',
      createdAt: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
      status: 'In Transit'
    };

    setTransfers([created, ...transfers]);

    // Update Branch Stocks in Central Kitchen Prepared Food Inventory
    if (kitchenFoodInventory.length > 0) {
      const updatedFoodInv = kitchenFoodInventory.map((fi) => {
        if (fi.name.toLowerCase().trim() !== created.itemName.toLowerCase().trim()) return fi;
        const currentStocks = { ...(fi.branchStocks || {}) };
        const fromCurrent = Number(currentStocks[created.fromBranchId] ?? 0);
        const toCurrent = Number(currentStocks[created.toBranchId] ?? 0);
        currentStocks[created.fromBranchId] = Math.max(0, fromCurrent - created.qty);
        currentStocks[created.toBranchId] = toCurrent + created.qty;
        return { ...fi, branchStocks: currentStocks };
      });
      persistKitchenInventory(updatedFoodInv);
    }

    // Auto-log 3rd-party delivery charge (Rapido / Porter / Dunzo) into Purchase Management
    if (created.deliveryPartner !== 'Sumadhura Own Vehicle' && created.deliveryCost > 0) {
      try {
        const existingPurchases = JSON.parse(localStorage.getItem('sumadhura_purchase_entries') || '[]');
        const newPur = {
          id: `PUR-LOG-${Date.now().toString().slice(-4)}`,
          type: '3rd-Party Delivery',
          itemName: `${created.deliveryPartner}: ${created.fromBranchName} ➔ ${created.toBranchName} (${created.itemName})`,
          vendor: created.deliveryPartner,
          qty: 1,
          unit: 'Trip',
          rate: created.deliveryCost,
          total: created.deliveryCost,
          branchName: created.toBranchName,
          paymentStatus: 'Paid',
          paymentMode: 'UPI / Cash',
          date: new Date().toISOString().split('T')[0],
          notes: `Auto-logged from Branch Transfer ${created.id}`
        };
        existingPurchases.unshift(newPur);
        localStorage.setItem('sumadhura_purchase_entries', JSON.stringify(existingPurchases));
        window.dispatchEvent(new CustomEvent('sumadhura_purchases_updated', { detail: newPur }));
      } catch {}
    }

    setIsTransferModalOpen(false);
    setTransferForm({
      ...transferForm,
      itemName: '',
      qty: '5'
    });
    showToast?.(`⇄ Sent ${created.qty} ${created.unit} of ${created.itemName} (${created.fromBranchName} ➔ ${created.toBranchName}) via ${created.deliveryPartner}!`);
  };

  const handleTransferStatus = (trfId, nextStatus) => {
    setTransfers(transfers.map((t) => (t.id === trfId ? { ...t, status: nextStatus } : t)));
    showToast?.(`Transfer ${trfId} marked as ${nextStatus}`);
  };

  // Send remaining prepared food from Main Central Kitchen to ALL retail branches (Branch 1, 2, 3)
  const handleSendToAllBranches = (batch) => {
    const remaining = Math.max(0, Number(batch.preparedQty) - Number(batch.allocatedQty || 0));
    if (remaining <= 0) return;

    const targets = allBranches;
    if (targets.length === 0) return;

    const baseQty = Math.floor(remaining / targets.length);
    const extra = remaining % targets.length;
    const nowTime = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });

    const newAllocs = [];
    targets.forEach((tb, idx) => {
      const qtyForBranch = baseQty + (idx < extra ? 1 : 0);
      if (qtyForBranch <= 0) return;
      newAllocs.push({
        id: `ALLOC-${Date.now().toString().slice(-4)}-${idx + 1}`,
        batchId: batch.id,
        itemName: batch.itemName,
        branchId: tb.id,
        branchName: tb.shortName || tb.name,
        qty: qtyForBranch,
        unit: batch.unit,
        driver: `Sumadhura Own Vehicle #0${idx + 1}`,
        dispatchedAt: nowTime,
        expectedArrival: 'Within 30 mins',
        slaStatus: 'On-Time',
        status: 'In Transit'
      });
    });

    setAllocations([...newAllocs, ...allocations]);
    setBatches(
      batches.map((b) =>
        b.id === batch.id
          ? { ...b, allocatedQty: Number(b.preparedQty), status: 'Dispatched' }
          : b
      )
    );
    showToast?.(`🚚 Main Central Kitchen sent ${remaining} ${batch.unit} of ${batch.itemName} to all ${targets.length} branches!`);
  };

  return (
    <div className="space-y-5 animate-in fade-in duration-200">
      {/* ============================================================= */}
      {/* TOP HEADER                                                    */}
      {/* ============================================================= */}
      <div className="bg-white rounded-3xl border border-[#EDE1D1] p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#7D0A14] to-[#4D060E] text-amber-300 flex items-center justify-center shadow-md shrink-0">
            <Flame className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-md bg-[#7D0A14]/10 text-[#7D0A14] text-[10px] font-black uppercase tracking-wider border border-[#7D0A14]/20">
                CENTRAL KITCHEN HUB
              </span>
              <span className="text-xs font-semibold text-slate-400">
                • Food Preparation &amp; Outlet Allocation
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-[#3D040A] tracking-tight mt-0.5">
              Central Kitchen Operations
            </h2>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {!isMainBranch && (
            <button
              type="button"
              onClick={() => setIsTransferModalOpen(true)}
              className="px-4 py-2.5 rounded-2xl bg-amber-100 hover:bg-amber-200 border border-amber-300 text-[#3D040A] text-xs font-black flex items-center gap-1.5 cursor-pointer transition-all active:scale-95"
            >
              <ArrowRight className="w-4 h-4 text-[#7D0A14]" />
              <span>Branch-to-Branch</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setIsNewBatchOpen(true)}
            className="px-4 py-2.5 rounded-2xl bg-[#7D0A14] hover:bg-[#60060E] text-white text-xs font-black shadow-lg shadow-red-950/20 flex items-center gap-2 cursor-pointer transition-all active:scale-95"
          >
            <Plus className="w-4 h-4 text-amber-300" />
            <span>New Batch</span>
          </button>
        </div>
      </div>

      {/* ============================================================= */}
      {/* BRANCHES / OUTLETS SCOPE BAR                                  */}
      {/* ============================================================= */}
      <div className="bg-white rounded-2xl border border-[#EDE1D1] p-3.5 shadow-2xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-black text-slate-700">
          <Flame className="w-4 h-4 text-[#7D0A14]" />
          <span>Main Central Kitchen ➔ Retail Branches ({shopsList.length}):</span>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="px-3 py-1.5 rounded-xl text-xs font-black bg-amber-100 text-[#3D040A] border border-amber-300 flex items-center gap-1.5">
            <span>⭐ Main Central Kitchen Hub</span>
          </span>
          <span className="text-slate-400 font-black">➔</span>
          <button
            type="button"
            onClick={() => setSelectedBranchId('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-black border cursor-pointer transition-all ${
              selectedBranchId === 'all'
                ? 'bg-[#7D0A14] text-white border-[#7D0A14] shadow-xs'
                : 'bg-[#FAF5EC] text-slate-700 border-[#EDE1D1] hover:bg-amber-50'
            }`}
          >
            All Branches ({shopsList.length})
          </button>
          {shopsList.map((shop) => {
            const branchAllocated = allocations
              .filter((a) => a.branchId === shop.id)
              .reduce((sum, a) => sum + Number(a.qty || 0), 0);
            const isSelected = selectedBranchId === shop.id;
            return (
              <button
                key={shop.id}
                type="button"
                onClick={() => setSelectedBranchId(shop.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer transition-all flex items-center gap-1.5 ${
                  isSelected
                    ? 'bg-[#7D0A14] text-white border-[#7D0A14] shadow-xs'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-[#FAF5EC]'
                }`}
              >
                <span>📍 {shop.shortName || shop.name}</span>
                <span
                  className={`px-1.5 py-0.5 rounded-md text-[10px] font-black ${
                    isSelected ? 'bg-amber-400 text-[#3D040A]' : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {branchAllocated} kg
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ============================================================= */}
      {/* TAB 1: FOOD PREPARATION BATCHES                               */}
      {/* ============================================================= */}
      {activeSubTab === 'preparation' && (
        <div className="bg-white rounded-3xl border border-[#EDE1D1] p-5 shadow-xs space-y-4">
          <div className="relative max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search dish, batch ID, or chef..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm font-semibold bg-[#FAF5EC] focus:outline-none focus:ring-2 focus:ring-[#7D0A14]/25"
            />
          </div>

          <div className="space-y-3">
            {filteredBatches.length === 0 ? (
              <div className="py-12 text-center border-2 border-dashed border-slate-200 rounded-2xl bg-[#FAF5EC]/40 space-y-2">
                <ChefHat className="w-9 h-9 text-slate-300 mx-auto" />
                <div className="text-sm font-black text-slate-700">No Preparation Batches Logged Yet</div>
                <p className="text-xs text-slate-500">Click <strong>+ New Preparation Batch</strong> to manually log a cooking batch.</p>
              </div>
            ) : filteredBatches.map((batch) => {
              const remaining = Math.max(0, Number(batch.preparedQty) - Number(batch.allocatedQty || 0));
              const pct = Math.min(100, Math.round(((batch.allocatedQty || 0) / batch.preparedQty) * 100));

              return (
                <div
                  key={batch.id}
                  className="p-4 rounded-2xl border border-[#EDE1D1] bg-[#FAF5EC]/40 hover:bg-white transition-all flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-black text-[#7D0A14] bg-rose-50 px-2 py-0.5 rounded-md border border-rose-200">
                        {batch.id}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-amber-100 text-amber-900 border border-amber-300">
                        {batch.shift}
                      </span>
                      <span className="text-[11px] font-bold text-slate-500">{batch.category}</span>
                    </div>

                    <h4 className="text-sm sm:text-base font-black text-slate-900">{batch.itemName}</h4>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600 font-medium">
                      <span>👨‍🍳 {batch.chef}</span>
                      <span className="flex items-center gap-1">
                        <Thermometer className="w-3.5 h-3.5 text-emerald-600" />
                        {batch.tempCheck}
                      </span>
                      <span>
                        📦 Prepared: <strong>{batch.preparedQty} {batch.unit}</strong> • Remaining:{' '}
                        <strong className={remaining > 0 ? 'text-[#7D0A14]' : 'text-emerald-700'}>
                          {remaining} {batch.unit}
                        </strong>
                      </span>
                    </div>

                    {/* Allocation progress bar */}
                    <div className="w-full max-w-md pt-1">
                      <div className="flex justify-between text-[10px] font-bold text-slate-500 mb-1">
                        <span>Outlet Allocation Progress</span>
                        <span>{batch.allocatedQty || 0} / {batch.preparedQty} {batch.unit} ({pct}%)</span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-[#7D0A14] to-amber-500 rounded-full transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <select
                      value={batch.status}
                      onChange={(e) => handleBatchStatusChange(batch.id, e.target.value)}
                      className="px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs font-bold bg-white text-slate-800 cursor-pointer"
                    >
                      {BATCH_STATUSES.map((st) => (
                        <option key={st} value={st}>{st}</option>
                      ))}
                    </select>

                    {remaining > 0 && allBranches.length > 0 && (
                      <button
                        type="button"
                        onClick={() => handleSendToAllBranches(batch)}
                        className="px-3.5 py-1.5 rounded-xl bg-amber-100 hover:bg-amber-200 border border-amber-300 text-[#3D040A] text-xs font-black flex items-center gap-1.5 cursor-pointer transition-all"
                        title="Split and send remaining quantity from Main Central Kitchen to all 3 branches"
                      >
                        <ArrowRight className="w-3.5 h-3.5 text-[#7D0A14]" />
                        <span>Send to All Branches</span>
                      </button>
                    )}

                    <button
                      type="button"
                      disabled={remaining <= 0}
                      onClick={() => {
                        setAllocateBatch(batch);
                        setAllocForm({
                          branchId: allBranches[0]?.id || 'shop1',
                          qty: String(Math.min(20, remaining)),
                          driver: 'Sumadhura Own Vehicle #01',
                          expectedArrival: 'Within 30 mins'
                        });
                      }}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all ${
                        remaining > 0
                          ? 'bg-[#7D0A14] hover:bg-[#60060E] text-white cursor-pointer shadow-xs'
                          : 'bg-emerald-100 text-emerald-800 cursor-default'
                      }`}
                    >
                      <Truck className="w-3.5 h-3.5" />
                      <span>{remaining > 0 ? 'Allocate to Outlet' : 'Fully Allocated'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeleteBatch(batch.id)}
                      className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 cursor-pointer"
                      title="Delete Batch"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ============================================================= */}
      {/* TAB 2: OUTLET ALLOCATION & DISPATCH                           */}
      {/* ============================================================= */}
      {activeSubTab === 'allocation' && (
        <div className="bg-white rounded-3xl border border-[#EDE1D1] p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-black text-slate-900">Outlet Allocation Ledger</h3>
              <p className="text-xs text-slate-500">Live dispatch log from Central Kitchen to Branch 1, Branch 2 &amp; Branch 3</p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 uppercase text-[10px] font-black">
                  <th className="py-3 px-3">Alloc ID</th>
                  <th className="py-3 px-3">Prepared Item</th>
                  <th className="py-3 px-3">Target Outlet</th>
                  <th className="py-3 px-3">Qty</th>
                  <th className="py-3 px-3">Fleet / Dispatch &amp; On-Time SLA</th>
                  <th className="py-3 px-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredAllocations.map((a) => (
                  <tr key={a.id} className="hover:bg-[#FAF5EC]/40">
                    <td className="py-3 px-3 font-mono font-black text-[#7D0A14]">{a.id}</td>
                    <td className="py-3 px-3 font-bold text-slate-900">
                      {a.itemName}
                      <div className="text-[10px] text-slate-400 font-mono">Batch: {a.batchId}</div>
                    </td>
                    <td className="py-3 px-3 font-bold text-slate-800">{a.branchName}</td>
                    <td className="py-3 px-3 font-black text-[#7D0A14]">{a.qty} {a.unit}</td>
                    <td className="py-3 px-3 text-slate-600">
                      <div className="font-semibold">{a.driver}</div>
                      <div className="text-[10px] text-slate-500 flex items-center gap-1.5 mt-0.5">
                        <span>Sent: {a.dispatchedAt}</span>
                        <span>•</span>
                        <span>ETA: {a.expectedArrival || '30 mins'}</span>
                        <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 font-black border border-emerald-200">
                          ✓ {a.slaStatus || 'On-Time'}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-3">
                      <select
                        value={a.status}
                        onChange={(e) => handleAllocationStatus(a.id, e.target.value)}
                        className={`px-2.5 py-1 rounded-xl text-[11px] font-black border cursor-pointer ${
                          a.status === 'Received by Outlet'
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : 'bg-amber-50 text-amber-800 border-amber-200'
                        }`}
                      >
                        <option>Allocated</option>
                        <option>In Transit</option>
                        <option>Received by Outlet</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ============================================================= */}
      {/* TAB 2.5: BRANCH-TO-BRANCH FOOD TRANSFERS (SURPLUS BALANCING) */}
      {/* ============================================================= */}
      {activeSubTab === 'transfers' && (
        <div className="bg-white rounded-3xl border border-[#EDE1D1] p-5 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-black text-slate-900">
                Inter-Branch Food Transfers (Surplus ➔ Shortage)
              </h3>
              <p className="text-xs text-slate-500">
                When one branch runs out of food during customer rush, another branch with surplus curry/food sends it immediately
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsTransferModalOpen(true)}
              className="px-4 py-2 rounded-xl bg-[#7D0A14] hover:bg-[#60060E] text-white text-xs font-black flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <Plus className="w-3.5 h-3.5 text-amber-300" />
              <span>Send Food Between Branches</span>
            </button>
          </div>

          <div className="space-y-3">
            {filteredTransfers.map((trf) => (
              <div
                key={trf.id}
                className="p-4 rounded-2xl border border-[#EDE1D1] bg-[#FAF5EC]/50 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-black text-[#7D0A14] bg-rose-50 px-2 py-0.5 rounded-md border border-rose-200">
                      {trf.id}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300 text-[11px] font-black">
                      {trf.fromBranchName} ➔ {trf.toBranchName}
                    </span>
                    <span className="text-[11px] font-bold text-slate-500">
                      Sent at {trf.createdAt} • ETA: {trf.eta}
                    </span>
                  </div>

                  <div className="text-sm font-black text-slate-900">
                    {trf.itemName} — <span className="text-[#7D0A14]">{trf.qty} {trf.unit}</span>
                  </div>
                  <div className="text-xs text-slate-600">
                    {trf.reason} • Rider: <strong>{trf.driver}</strong>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <select
                    value={trf.status}
                    onChange={(e) => handleTransferStatus(trf.id, e.target.value)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-black border cursor-pointer ${
                      trf.status === 'Received at Branch'
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : 'bg-amber-50 text-amber-800 border-amber-200'
                    }`}
                  >
                    <option value="Requested">Requested</option>
                    <option value="In Transit">In Transit</option>
                    <option value="Received at Branch">Reached at Branch</option>
                  </select>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ============================================================= */}
      {/* TAB 3: BRANCHES & OUTLETS OVERVIEW                            */}
      {/* ============================================================= */}
      {activeSubTab === 'branches' && (
        <div className="bg-white rounded-3xl border border-[#EDE1D1] p-5 shadow-xs space-y-4">
          <div>
            <h3 className="text-base font-black text-slate-900">Connected Branches &amp; Outlets</h3>
            <p className="text-xs text-slate-500">
              View live Central Kitchen allocation volume, pending indents, and dispatch directly to any branch
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {shopsList.map((shop) => {
              const branchAllocs = allocations.filter((a) => a.branchId === shop.id);
              const totalKg = branchAllocs.reduce((sum, a) => sum + Number(a.qty || 0), 0);
              const branchPendingIndents = indents.filter(
                (i) => i.branchId === shop.id && i.status === 'Pending'
              ).length;

              return (
                <div
                  key={shop.id}
                  className="p-4 rounded-2xl border border-[#EDE1D1] bg-[#FAF5EC]/50 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] font-black px-2 py-0.5 rounded-md bg-white border border-slate-200 text-[#7D0A14]">
                        {shop.branchCode || shop.id.toUpperCase()}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-black">
                        ● Active Outlet
                      </span>
                    </div>

                    <div>
                      <h4 className="text-sm font-black text-slate-900">
                        {shop.shortName || shop.name}
                      </h4>
                      <p className="text-[11px] text-slate-500 line-clamp-2 mt-0.5">
                        {shop.address}
                      </p>
                    </div>

                    <div className="text-[11px] text-slate-700 font-semibold space-y-0.5 pt-1">
                      <div>👤 Manager: <strong>{shop.manager || 'Branch Lead'}</strong></div>
                      <div>📞 {shop.phone}</div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <div className="p-2 rounded-xl bg-white border border-slate-200 text-center">
                        <div className="text-[10px] text-slate-500 font-bold">Allocated Today</div>
                        <div className="text-sm font-black text-[#7D0A14]">{totalKg} kg</div>
                      </div>
                      <div className="p-2 rounded-xl bg-white border border-slate-200 text-center">
                        <div className="text-[10px] text-slate-500 font-bold">Pending Indents</div>
                        <div className="text-sm font-black text-blue-700">{branchPendingIndents}</div>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedBranchId(shop.id);
                        setActiveSubTab('allocation');
                      }}
                      className="py-2 px-2.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 text-[11px] font-bold cursor-pointer"
                    >
                      View Dispatches ({branchAllocs.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const readyBatch = batches.find(
                          (b) => Number(b.preparedQty) - Number(b.allocatedQty || 0) > 0
                        );
                        if (!readyBatch) {
                          showToast?.('All current batches are fully allocated. Create a new batch first.', 'info');
                          setActiveSubTab('preparation');
                          return;
                        }
                        const rem = Number(readyBatch.preparedQty) - Number(readyBatch.allocatedQty || 0);
                        setAllocateBatch(readyBatch);
                        setAllocForm({
                          branchId: shop.id,
                          qty: String(Math.min(15, rem)),
                          driver: 'Ramesh K. (Van #02)'
                        });
                      }}
                      className="py-2 px-2.5 rounded-xl bg-[#7D0A14] hover:bg-[#60060E] text-white text-[11px] font-black cursor-pointer"
                    >
                      + Allocate Food
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ============================================================= */}
      {/* TAB 3.5: CENTRAL KITCHEN PREPARED FOOD INVENTORY + 3 BRANCHES */}
      {/* ============================================================= */}
      {activeSubTab === 'inventory' && (
        <div className="space-y-5">
          {/* 1. Central Kitchen Prepared Food Entry Form */}
          <div className="bg-white rounded-3xl border border-[#EDE1D1] p-5 shadow-xs space-y-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-md bg-amber-100 text-[#3D040A] text-[10px] font-black border border-amber-300">
                  ⭐ MAIN CENTRAL KITCHEN HUB
                </span>
                <span className="text-xs font-bold text-slate-500">
                  {kitchenFoodInventory.length} Prepared Food Items
                </span>
              </div>
              <h3 className="text-base font-black text-slate-900 mt-1">
                Central Kitchen Prepared Food Inventory
              </h3>
              <p className="text-xs text-slate-500">
                Enter the food items that Central Kitchen prepares and press <strong>+ Add</strong> — this list automatically shows in all 3 branches&apos; inventory.
              </p>
            </div>

            {/* Add Prepared Food Item Bar with Live Auto-Image Preview */}
            <form
              onSubmit={handleAddKitchenFoodItem}
              className="p-4 rounded-2xl bg-[#FAF5EC] border border-[#EDE1D1] grid grid-cols-1 sm:grid-cols-12 gap-3 items-end text-xs"
            >
              <div className="sm:col-span-4">
                <label className="font-bold text-slate-700 block mb-1">Prepared Food Item *</label>
                <div className="flex items-center gap-2">
                  <img
                    src={getDefaultFoodImage(newFoodItemForm.name, newFoodItemForm.category)}
                    alt="Food preview"
                    className="w-10 h-10 rounded-xl object-cover border border-[#EDE1D1] shrink-0 bg-white shadow-2xs"
                    title="Auto-selected food image"
                  />
                  <input
                    type="text"
                    required
                    value={newFoodItemForm.name}
                    onChange={(e) => setNewFoodItemForm({ ...newFoodItemForm, name: e.target.value })}
                    placeholder="e.g. Chicken Curry, Mutton Biryani, Sambar"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-semibold bg-white focus:outline-none focus:ring-2 focus:ring-[#7D0A14]/25"
                  />
                </div>
              </div>

              <div className="sm:col-span-3">
                <label className="font-bold text-slate-700 block mb-1">Category</label>
                <select
                  value={newFoodItemForm.category}
                  onChange={(e) => setNewFoodItemForm({ ...newFoodItemForm, category: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 font-semibold bg-white"
                >
                  <option>Main Course</option>
                  <option>Biryani &amp; Pulao</option>
                  <option>Curries &amp; Gravies</option>
                  <option>Morning Tiffin</option>
                  <option>Snacks &amp; Chaat</option>
                  <option>Sweets &amp; Desserts</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="font-bold text-slate-700 block mb-1">Quantity *</label>
                <input
                  type="number"
                  min="1"
                  required
                  value={newFoodItemForm.qty}
                  onChange={(e) => setNewFoodItemForm({ ...newFoodItemForm, qty: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 font-black text-[#7D0A14] bg-white"
                />
              </div>

              <div className="sm:col-span-1">
                <label className="font-bold text-slate-700 block mb-1">Unit</label>
                <select
                  value={newFoodItemForm.unit}
                  onChange={(e) => setNewFoodItemForm({ ...newFoodItemForm, unit: e.target.value })}
                  className="w-full px-2 py-2 rounded-xl border border-slate-200 font-semibold bg-white"
                >
                  <option value="kg">kg</option>
                  <option value="grams">g</option>
                  <option value="Litres">L</option>
                  <option value="Trays">Trays</option>
                  <option value="Pots">Pots</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <button
                  type="submit"
                  className="w-full py-2.5 px-4 rounded-xl bg-[#7D0A14] hover:bg-[#60060E] text-white font-black flex items-center justify-center gap-1.5 cursor-pointer shadow-sm active:scale-95"
                >
                  <Plus className="w-4 h-4 text-amber-300" />
                  <span>Add</span>
                </button>
              </div>
            </form>

            {/* Not Reached Items Alert (Reflected live from Branches) */}
            {(() => {
              const notReachedList = [];
              kitchenFoodInventory.forEach((item) => {
                shopsList.forEach((shop) => {
                  if (item.branchDeliveryStatus?.[shop.id] === 'not_reached') {
                    notReachedList.push({
                      key: `${item.id}-${shop.id}`,
                      branchName: shop.shortName || shop.name,
                      itemName: item.name,
                      qty: item.branchStocks?.[shop.id] ?? item.qty,
                      unit: item.unit,
                    });
                  }
                });
              });
              if (notReachedList.length === 0) return null;
              return (
                <div className="p-3.5 rounded-2xl bg-amber-50/90 border border-amber-300 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-xs font-black text-amber-900">
                      ⚠️ Not Reached Items Reported by Branches ({notReachedList.length})
                    </div>
                    <span className="text-[10px] font-bold text-amber-700">
                      Live from Branches
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {notReachedList.map((entry) => (
                      <span
                        key={entry.key}
                        className="px-2.5 py-1 rounded-xl bg-white border border-amber-300 text-[11px] font-bold text-slate-800 shadow-2xs"
                      >
                        <strong className="text-[#7D0A14]">📍 {entry.branchName}:</strong>{' '}
                        {entry.itemName} ({entry.qty} {entry.unit}) —{' '}
                        <span className="text-amber-700 font-black">Not Reached</span>
                      </span>
                    ))}
                  </div>
                </div>
              );
            })()}

            {/* Central Kitchen Prepared Food List */}
            {kitchenFoodInventory.length === 0 ? (
              <div className="py-10 text-center border-2 border-dashed border-slate-200 rounded-2xl bg-[#FAF5EC]/30 space-y-1.5">
                <Utensils className="w-8 h-8 text-slate-300 mx-auto" />
                <div className="text-sm font-black text-slate-700">No Prepared Food Items Added Yet</div>
                <p className="text-xs text-slate-500">
                  Enter a dish above and click <strong>+ Add</strong> — it will appear here and in all 3 branches&apos; inventory.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500 uppercase text-[10px] font-black">
                      <th className="py-2.5 px-3">Food Item</th>
                      <th className="py-2.5 px-3">Category</th>
                      <th className="py-2.5 px-3">Central Kitchen Stock</th>
                      <th className="py-2.5 px-3">Synced Branches</th>
                      <th className="py-2.5 px-3 text-center">Delivery</th>
                      <th className="py-2.5 px-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {kitchenFoodInventory.map((item) => {
                      const imgUrl = item.image || getDefaultFoodImage(item.name, item.category);
                      return (
                      <tr key={item.id} className="hover:bg-[#FAF5EC]/40">
                        <td className="py-2.5 px-3 font-black text-slate-900">
                          <div className="flex items-center gap-2.5">
                            <img
                              src={imgUrl}
                              alt={item.name}
                              className="w-10 h-10 rounded-xl object-cover border border-[#EDE1D1] shrink-0 shadow-2xs"
                            />
                            <div>
                              <div>{item.name}</div>
                              <div className="text-[10px] text-slate-400 font-normal">Added at {item.addedAt}</div>
                            </div>
                          </div>
                        </td>
                        <td className="py-2.5 px-3">
                          <span className="px-2 py-0.5 rounded-md bg-amber-50 text-[#7D0A14] border border-amber-200 text-[10px] font-bold">
                            {item.category}
                          </span>
                        </td>
                        <td className="py-2.5 px-3">
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleAdjustKitchenFoodQty(item.id, -5)}
                              className="w-6 h-6 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 font-black cursor-pointer"
                            >
                              -
                            </button>
                            <span className="font-black text-[#7D0A14] min-w-[60px] text-center">
                              {item.qty} {item.unit}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleAdjustKitchenFoodQty(item.id, 5)}
                              className="w-6 h-6 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 font-black cursor-pointer"
                            >
                              +
                            </button>
                          </div>
                        </td>
                        <td className="py-2.5 px-3">
                          <div className="space-y-1">
                            <span className="inline-block px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-black">
                              ✓ Shown in All {shopsList.length} Branches
                            </span>
                            {(() => {
                              const notReachedBranches = shopsList.filter(
                                (s) => item.branchDeliveryStatus?.[s.id] === 'not_reached'
                              );
                              if (notReachedBranches.length === 0) return null;
                              return (
                                <div className="text-[10px] font-bold text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-2 py-0.5 w-fit">
                                  ⚠️ Not Reached: {notReachedBranches.map((s) => s.shortName || s.name).join(', ')}
                                </div>
                              );
                            })()}
                          </div>
                        </td>
                        <td className="py-2.5 px-3 text-center">
                          {(() => {
                            const targetBranches =
                              selectedBranchId === 'all'
                                ? shopsList
                                : shopsList.filter((s) => s.id === selectedBranchId);
                            const allReached =
                              targetBranches.length > 0 &&
                              targetBranches.every((s) => item.branchDeliveryStatus?.[s.id] === 'reached');
                            return (
                              <div className="inline-flex items-center gap-1 rounded-xl bg-[#FAF5EC] p-1 border border-[#EDE1D1]">
                                <button
                                  type="button"
                                  onClick={() => handleSetKitchenDeliveryStatus(item.id, 'reached')}
                                  className={`px-2 py-1 rounded-lg text-[10px] font-black cursor-pointer transition-all ${
                                    allReached
                                      ? 'bg-emerald-600 text-white shadow-2xs'
                                      : 'text-slate-600 hover:bg-white'
                                  }`}
                                >
                                  Reached
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleSetKitchenDeliveryStatus(item.id, 'not_reached')}
                                  className={`px-2 py-1 rounded-lg text-[10px] font-black cursor-pointer transition-all ${
                                    !allReached
                                      ? 'bg-amber-500 text-white shadow-2xs'
                                      : 'text-slate-600 hover:bg-white'
                                  }`}
                                >
                                  Not Reached
                                </button>
                              </div>
                            );
                          })()}
                        </td>
                        <td className="py-2.5 px-3 text-right">
                          <button
                            type="button"
                            onClick={() => handleDeleteKitchenFoodItem(item.id)}
                            className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 cursor-pointer align-middle"
                            title="Remove"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* 2. All Branches Food Items (Main Branch Only) */}
          {isMainBranch && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {shopsList
                .filter((s) => selectedBranchId === 'all' || s.id === selectedBranchId)
                .map((shop) => (
                  <div
                    key={shop.id}
                    className="bg-white rounded-3xl border border-[#EDE1D1] p-4 shadow-xs space-y-3"
                  >
                    <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                      <div>
                        <div className="text-xs font-black text-[#7D0A14]">
                          📍 {shop.shortName || shop.name}
                        </div>
                        <div className="text-[10px] text-slate-500">
                          {shop.branchCode} • Central Kitchen Food List
                        </div>
                      </div>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-black">
                        {kitchenFoodInventory.length} Items
                      </span>
                    </div>

                    {kitchenFoodInventory.length === 0 ? (
                      <div className="py-6 text-center text-[11px] text-slate-400 font-semibold">
                        Add food items in Central Kitchen Inventory above to display here.
                      </div>
                    ) : (
                      <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                        {kitchenFoodInventory.map((item) => {
                          const branchAllocated = item.branchStocks?.[shop.id] ?? 0;
                          const deliveryStatus = item.branchDeliveryStatus?.[shop.id];
                          const imgUrl = item.image || getDefaultFoodImage(item.name, item.category);
                          return (
                            <div
                              key={item.id}
                              className="p-2.5 rounded-xl border border-[#EDE1D1] bg-[#FAF5EC]/60 flex items-center justify-between gap-2.5 text-xs"
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <img
                                  src={imgUrl}
                                  alt={item.name}
                                  className="w-9 h-9 rounded-lg object-cover border border-[#EDE1D1] shrink-0"
                                />
                                <div className="min-w-0">
                                  <div className="font-bold text-slate-900 truncate">{item.name}</div>
                                  <div className="text-[10px] text-slate-500">
                                    {branchAllocated} {item.unit} • {item.category}
                                  </div>
                                </div>
                              </div>
                              {deliveryStatus && (
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[9px] font-black shrink-0 border ${
                                    deliveryStatus === 'reached'
                                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                      : 'bg-amber-50 text-amber-700 border-amber-200'
                                  }`}
                                >
                                  {deliveryStatus === 'reached' ? 'Reached' : 'Not Reached'}
                                </span>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                ))}
            </div>
          )}

          {/* 3. Active Branch-to-Branch Food Transfers (Shown directly on same view) */}
          {filteredTransfers.length > 0 && (
            <div className="bg-white rounded-3xl border border-[#EDE1D1] p-5 shadow-xs space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-black text-slate-900">
                      Branch-to-Branch Food Transfers ({filteredTransfers.length})
                    </h3>
                    <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-800 border border-blue-200 text-[10px] font-black">
                      Requested: {filteredTransfers.filter((t) => t.status === 'Requested').length}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-black">
                      Reached: {filteredTransfers.filter((t) => t.status === 'Received at Branch').length}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">
                    Live branch requests, dispatches &amp; reached confirmations
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setTransfers([]);
                      showToast?.('Cleared all transfer records', 'info');
                    }}
                    className="px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs font-black flex items-center gap-1.5 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete All</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsTransferModalOpen(true)}
                    className="px-3.5 py-2 rounded-xl bg-[#7D0A14] hover:bg-[#60060E] text-white text-xs font-black flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5 text-amber-300" />
                    <span>New Transfer</span>
                  </button>
                </div>
              </div>

              <div className="space-y-2.5">
                {filteredTransfers.map((trf) => {
                  const trfImg = trf.image || getDefaultFoodImage(trf.itemName, trf.category || 'Main Course');
                  return (
                    <div
                      key={trf.id}
                      className="p-3.5 rounded-2xl border border-[#EDE1D1] bg-[#FAF5EC]/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={trfImg}
                          alt={trf.itemName}
                          className="w-11 h-11 rounded-xl object-cover border border-[#EDE1D1] shrink-0"
                        />
                        <div className="space-y-0.5">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-mono text-[10px] font-black text-[#7D0A14] bg-rose-50 px-2 py-0.5 rounded-md border border-rose-200">
                              {trf.id}
                            </span>
                            <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300 text-[10px] font-black">
                              {trf.fromBranchName} ➔ {trf.toBranchName}
                            </span>
                            {(trf.requestedByBranch || trf.status === 'Requested') && (
                              <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-800 border border-blue-200 text-[10px] font-black">
                                Requested by {trf.requestedByBranchName || trf.toBranchName} ➔ From {trf.fromBranchName}
                              </span>
                            )}
                            <span className="text-[10px] font-bold text-slate-500">
                              {trf.deliveryPartner || 'Rapido Parcel'} {trf.deliveryCost > 0 ? `(₹${trf.deliveryCost})` : '(Own Fleet)'}
                            </span>
                          </div>
                          <div className="text-xs sm:text-sm font-black text-slate-900">
                            {trf.itemName} — <span className="text-[#7D0A14]">{trf.qty} {trf.unit}</span>
                          </div>
                          <div className="text-[11px] text-slate-500">
                            {trf.driver} • ETA: {trf.eta} • {trf.createdAt}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <select
                          value={trf.status}
                          onChange={(e) => handleTransferStatus(trf.id, e.target.value)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-black border cursor-pointer ${
                            trf.status === 'Received at Branch'
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                              : 'bg-amber-50 text-amber-800 border-amber-200'
                          }`}
                        >
                          <option value="Requested">Requested</option>
                          <option value="In Transit">In Transit</option>
                          <option value="Received at Branch">Reached at Branch</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => {
                            setTransfers(transfers.filter((t) => t.id !== trf.id));
                            showToast?.('Transfer record removed', 'info');
                          }}
                          className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 cursor-pointer"
                          title="Delete Transfer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ============================================================= */}
      {/* TAB 4: BRANCH KITCHEN INDENTS                                 */}
      {/* ============================================================= */}
      {activeSubTab === 'indents' && (
        <div className="bg-white rounded-3xl border border-[#EDE1D1] p-5 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-black text-slate-900">Incoming Branch Kitchen Indents</h3>
              <p className="text-xs text-slate-500">Manually log store requests or approve them to queue a Central Kitchen batch</p>
            </div>
            <button
              type="button"
              onClick={() => setIsNewIndentOpen(true)}
              className="px-4 py-2 rounded-xl bg-[#7D0A14] hover:bg-[#60060E] text-white text-xs font-black flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <Plus className="w-3.5 h-3.5 text-amber-300" />
              <span>Log Branch Indent</span>
            </button>
          </div>

          {filteredIndents.length === 0 ? (
            <div className="py-12 text-center border-2 border-dashed border-slate-200 rounded-2xl bg-[#FAF5EC]/40 space-y-2">
              <Store className="w-9 h-9 text-slate-300 mx-auto" />
              <div className="text-sm font-black text-slate-700">No Branch Indents Logged</div>
              <p className="text-xs text-slate-500">Click <strong>+ Log Branch Indent</strong> to manually enter a branch food request.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredIndents.map((ind) => (
              <div key={ind.id} className="p-4 rounded-2xl border border-[#EDE1D1] bg-[#FAF5EC]/50 flex flex-col justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-black text-[#7D0A14]">{ind.id}</span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                      ind.priority === 'Urgent' ? 'bg-rose-100 text-rose-800' : 'bg-blue-100 text-blue-800'
                    }`}>
                      {ind.priority}
                    </span>
                  </div>
                  <div className="text-sm font-black text-slate-900">{ind.itemName}</div>
                  <div className="text-xs text-slate-600 font-semibold">
                    🏪 {ind.branchName} • 📦 {ind.qty} {ind.unit} • ⏰ {ind.neededBy}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-200">
                  <span className="text-xs font-bold text-slate-600">Status: {ind.status}</span>
                  {ind.status === 'Pending' && (
                    <button
                      type="button"
                      onClick={() => handleApproveIndent(ind)}
                      className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black cursor-pointer"
                    >
                      Approve &amp; Start Prep
                    </button>
                  )}
                </div>
              </div>
            ))}
            </div>
          )}
        </div>
      )}

      {/* ============================================================= */}
      {/* MODAL: NEW PREPARATION BATCH                                  */}
      {/* ============================================================= */}
      {isNewBatchOpen && (
        <div
          className="fixed inset-0 z-[110] bg-black/70 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setIsNewBatchOpen(false)}
        >
          <div
            className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-black text-slate-900">New Central Kitchen Preparation Batch</h3>
              <button
                type="button"
                onClick={() => setIsNewBatchOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateBatch} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Dish / Food Item *</label>
                <input
                  type="text"
                  required
                  value={newBatchForm.itemName}
                  onChange={(e) => setNewBatchForm({ ...newBatchForm, itemName: e.target.value })}
                  placeholder="e.g. Hyderabadi Mutton Dum Biryani / Fresh Chicken Cut"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 font-semibold bg-[#FAF5EC]"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Prepared Qty *</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={newBatchForm.preparedQty}
                    onChange={(e) => setNewBatchForm({ ...newBatchForm, preparedQty: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-black bg-[#FAF5EC]"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Unit</label>
                  <select
                    value={newBatchForm.unit}
                    onChange={(e) => setNewBatchForm({ ...newBatchForm, unit: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-semibold bg-[#FAF5EC]"
                  >
                    <option value="kg">kg</option>
                    <option value="grams">grams</option>
                    <option value="Litres">Litres</option>
                    <option value="Trays">Trays</option>
                    <option value="Boxes">Boxes</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Kitchen Shift</label>
                  <select
                    value={newBatchForm.shift}
                    onChange={(e) => setNewBatchForm({ ...newBatchForm, shift: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-semibold bg-[#FAF5EC]"
                  >
                    <option>Morning (5:00 AM)</option>
                    <option>Afternoon (11:00 AM)</option>
                    <option>Evening (4:00 PM)</option>
                    <option>Night (7:00 PM)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Head Chef / Station</label>
                  <input
                    type="text"
                    value={newBatchForm.chef}
                    onChange={(e) => setNewBatchForm({ ...newBatchForm, chef: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-semibold bg-[#FAF5EC]"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Status</label>
                  <select
                    value={newBatchForm.status}
                    onChange={(e) => setNewBatchForm({ ...newBatchForm, status: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-semibold bg-[#FAF5EC]"
                  >
                    {BATCH_STATUSES.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsNewBatchOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#7D0A14] text-white font-black cursor-pointer hover:bg-[#60060E]"
                >
                  Create Batch
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================= */}
      {/* MODAL: ALLOCATE BATCH TO OUTLET                               */}
      {/* ============================================================= */}
      {allocateBatch && (
        <div
          className="fixed inset-0 z-[110] bg-black/70 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setAllocateBatch(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-black text-slate-900">Allocate to Outlet</h3>
              <button
                type="button"
                onClick={() => setAllocateBatch(null)}
                className="w-7 h-7 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmitAllocation} className="space-y-3 text-xs">
              <div className="p-3 rounded-xl bg-[#FAF5EC] border border-[#EDE1D1]">
                <div className="font-black text-slate-900">{allocateBatch.itemName}</div>
                <div className="text-slate-600 mt-0.5">
                  Available to allocate:{' '}
                  <strong className="text-[#7D0A14]">
                    {Number(allocateBatch.preparedQty) - Number(allocateBatch.allocatedQty || 0)} {allocateBatch.unit}
                  </strong>
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Select Target Branch / Outlet *</label>
                <select
                  value={allocForm.branchId}
                  onChange={(e) => setAllocForm({ ...allocForm, branchId: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 font-bold bg-[#FAF5EC]"
                >
                  {shopsList.map((shop) => (
                    <option key={shop.id} value={shop.id}>
                      📍 {shop.shortName || shop.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Quantity ({allocateBatch.unit}) *
                  </label>
                  <input
                    type="number"
                    min="1"
                    max={Number(allocateBatch.preparedQty) - Number(allocateBatch.allocatedQty || 0)}
                    required
                    value={allocForm.qty}
                    onChange={(e) => setAllocForm({ ...allocForm, qty: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-black text-[#7D0A14] bg-[#FAF5EC]"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Dispatch Van / Rider</label>
                  <input
                    type="text"
                    value={allocForm.driver}
                    onChange={(e) => setAllocForm({ ...allocForm, driver: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-semibold bg-[#FAF5EC]"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Target Branch Arrival (On-Time SLA)</label>
                <input
                  type="text"
                  value={allocForm.expectedArrival}
                  onChange={(e) => setAllocForm({ ...allocForm, expectedArrival: e.target.value })}
                  placeholder="e.g. 11:45 AM / Within 30 mins"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 font-semibold bg-[#FAF5EC]"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-[#7D0A14] hover:bg-[#60060E] text-white font-black cursor-pointer flex items-center justify-center gap-2"
              >
                <Truck className="w-4 h-4 text-amber-300" />
                <span>Confirm &amp; Dispatch to Outlet</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================= */}
      {/* MODAL: BRANCH-TO-BRANCH FOOD TRANSFER                         */}
      {/* ============================================================= */}
      {isTransferModalOpen && (
        <div
          className="fixed inset-0 z-[110] bg-black/70 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setIsTransferModalOpen(false)}
        >
          <div
            className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-black text-slate-900">
                  Branch-to-Branch Food Transfer
                </h3>
                <p className="text-[11px] text-slate-500">
                  Send surplus curry/food from a low-crowd branch to a high-demand branch
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsTransferModalOpen(false)}
                className="w-7 h-7 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateTransfer} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">From Branch (Surplus) *</label>
                  <select
                    value={transferForm.fromBranchId}
                    onChange={(e) => setTransferForm({ ...transferForm, fromBranchId: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-bold bg-[#FAF5EC]"
                  >
                    {shopsList.map((shop) => (
                      <option key={shop.id} value={shop.id}>
                        {shop.shortName || shop.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">To Branch (Needs Food) *</label>
                  <select
                    value={transferForm.toBranchId}
                    onChange={(e) => setTransferForm({ ...transferForm, toBranchId: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-bold bg-[#FAF5EC]"
                  >
                    {shopsList.map((shop) => (
                      <option key={shop.id} value={shop.id}>
                        {shop.shortName || shop.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <div className="flex items-center justify-between mb-1">
                    <label className="font-bold text-slate-700">Food / Curry Item *</label>
                    {kitchenFoodInventory.length > 0 && isCustomTransferItem && (
                      <button
                        type="button"
                        onClick={() => setIsCustomTransferItem(false)}
                        className="text-[11px] font-bold text-[#7D0A14] hover:underline cursor-pointer"
                      >
                        ← Choose from list
                      </button>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <img
                      src={getDefaultFoodImage(transferForm.itemName, transferForm.category || 'Main Course')}
                      alt="Food preview"
                      className="w-10 h-10 rounded-xl object-cover border border-[#EDE1D1] shrink-0 bg-white shadow-2xs"
                      title="Auto-selected food image"
                    />
                    {kitchenFoodInventory.length > 0 && !isCustomTransferItem ? (
                      <select
                        required
                        value={transferForm.itemName}
                        onChange={(e) => {
                          const val = e.target.value;
                          if (val === '__custom__') {
                            setIsCustomTransferItem(true);
                            setTransferForm({ ...transferForm, itemName: '' });
                            return;
                          }
                          const matched = kitchenFoodInventory.find((fi) => fi.name === val);
                          setTransferForm({
                            ...transferForm,
                            itemName: val,
                            category: matched?.category || transferForm.category || 'Main Course',
                            unit: matched?.unit || transferForm.unit || 'kg',
                            qty: transferForm.qty || '5'
                          });
                        }}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 font-bold bg-[#FAF5EC] text-slate-900 cursor-pointer"
                      >
                        <option value="">-- Select Food Item --</option>
                        {kitchenFoodInventory.map((fi) => {
                          const avail = fi.branchStocks?.[transferForm.fromBranchId] ?? 0;
                          return (
                            <option key={fi.id} value={fi.name}>
                              {fi.name} ({avail} {fi.unit} at source branch)
                            </option>
                          );
                        })}
                        <option value="__custom__">+ Type Custom Food Item...</option>
                      </select>
                    ) : (
                      <input
                        type="text"
                        required
                        value={transferForm.itemName}
                        onChange={(e) => setTransferForm({ ...transferForm, itemName: e.target.value })}
                        placeholder="e.g. Chicken Curry Pot, Hyderabadi Biryani"
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-200 font-semibold bg-[#FAF5EC]"
                      />
                    )}
                  </div>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Category</label>
                  <select
                    value={transferForm.category || 'Main Course'}
                    onChange={(e) => setTransferForm({ ...transferForm, category: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 font-semibold bg-[#FAF5EC]"
                  >
                    <option>Main Course</option>
                    <option>Biryani &amp; Pulao</option>
                    <option>Curries &amp; Gravies</option>
                    <option>Morning Tiffin</option>
                    <option>Snacks &amp; Chaat</option>
                    <option>Sweets &amp; Desserts</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Quantity *</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={transferForm.qty}
                    onChange={(e) => setTransferForm({ ...transferForm, qty: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-black text-[#7D0A14] bg-[#FAF5EC]"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Unit</label>
                  <select
                    value={transferForm.unit}
                    onChange={(e) => setTransferForm({ ...transferForm, unit: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-semibold bg-[#FAF5EC]"
                  >
                    <option value="kg">kg</option>
                    <option value="Litres">Litres</option>
                    <option value="Trays">Trays</option>
                    <option value="Pots">Pots</option>
                    <option value="Boxes">Boxes</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Urgent ETA</label>
                  <input
                    type="text"
                    value={transferForm.eta}
                    onChange={(e) => setTransferForm({ ...transferForm, eta: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-semibold bg-[#FAF5EC]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Delivery Service (3rd Party / Own)</label>
                  <select
                    value={transferForm.deliveryPartner}
                    onChange={(e) => {
                      const val = e.target.value;
                      const autoCost =
                        val === 'Sumadhura Own Vehicle'
                          ? '0'
                          : val === 'Porter'
                          ? '220'
                          : val === 'Dunzo / Borzo'
                          ? '150'
                          : '120';
                      const autoDriver =
                        val === 'Sumadhura Own Vehicle'
                          ? 'Sumadhura Own Van #01'
                          : `${val} Rider`;
                      setTransferForm({
                        ...transferForm,
                        deliveryPartner: val,
                        deliveryCost: autoCost,
                        driver: autoDriver
                      });
                    }}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-bold bg-[#FAF5EC]"
                  >
                    <option value="Rapido Parcel">🛵 Rapido Parcel</option>
                    <option value="Porter">🚚 Porter Mini / Bike</option>
                    <option value="Dunzo / Borzo">📦 Dunzo / Borzo</option>
                    <option value="Sumadhura Own Vehicle">🚐 Sumadhura Own Vehicle</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Trip Cost (₹) → Purchase Log</label>
                  <input
                    type="number"
                    min="0"
                    value={transferForm.deliveryCost}
                    onChange={(e) => setTransferForm({ ...transferForm, deliveryCost: e.target.value })}
                    placeholder="e.g. 120"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-black text-[#7D0A14] bg-[#FAF5EC]"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Rider &amp; Reason</label>
                <input
                  type="text"
                  value={transferForm.driver}
                  onChange={(e) => setTransferForm({ ...transferForm, driver: e.target.value })}
                  placeholder="Rider name / vehicle"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 font-semibold bg-[#FAF5EC] mb-2"
                />
                <input
                  type="text"
                  value={transferForm.reason}
                  onChange={(e) => setTransferForm({ ...transferForm, reason: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 font-medium bg-[#FAF5EC]"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-[#7D0A14] hover:bg-[#60060E] text-white font-black cursor-pointer flex items-center justify-center gap-2"
              >
                <ArrowRight className="w-4 h-4 text-amber-300" />
                <span>Send Food to Branch Now</span>
              </button>
            </form>
          </div>
        </div>
      )}
      {/* ============================================================= */}
      {/* MODAL: LOG BRANCH INDENT (MANUAL ENTRY)                       */}
      {/* ============================================================= */}
      {isNewIndentOpen && (
        <div
          className="fixed inset-0 z-[110] bg-black/70 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setIsNewIndentOpen(false)}
        >
          <div
            className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-black text-slate-900">Log Branch Kitchen Indent</h3>
              <button
                type="button"
                onClick={() => setIsNewIndentOpen(false)}
                className="w-7 h-7 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateIndent} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Requesting Branch *</label>
                <select
                  value={newIndentForm.branchId}
                  onChange={(e) => setNewIndentForm({ ...newIndentForm, branchId: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 font-bold bg-[#FAF5EC]"
                >
                  {shopsList.map((shop) => (
                    <option key={shop.id} value={shop.id}>
                      {shop.shortName || shop.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Food / Item Needed *</label>
                <input
                  type="text"
                  required
                  value={newIndentForm.itemName}
                  onChange={(e) => setNewIndentForm({ ...newIndentForm, itemName: e.target.value })}
                  placeholder="e.g. Chicken Curry / Paneer Masala"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 font-semibold bg-[#FAF5EC]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Quantity *</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={newIndentForm.qty}
                    onChange={(e) => setNewIndentForm({ ...newIndentForm, qty: e.target.value })}
                    placeholder="e.g. 20"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-black bg-[#FAF5EC]"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Unit</label>
                  <select
                    value={newIndentForm.unit}
                    onChange={(e) => setNewIndentForm({ ...newIndentForm, unit: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-semibold bg-[#FAF5EC]"
                  >
                    <option value="kg">kg</option>
                    <option value="grams">grams</option>
                    <option value="Litres">Litres</option>
                    <option value="Trays">Trays</option>
                    <option value="Boxes">Boxes</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Needed By</label>
                  <input
                    type="text"
                    value={newIndentForm.neededBy}
                    onChange={(e) => setNewIndentForm({ ...newIndentForm, neededBy: e.target.value })}
                    placeholder="e.g. Today 12:00 PM"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-semibold bg-[#FAF5EC]"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Priority</label>
                  <select
                    value={newIndentForm.priority}
                    onChange={(e) => setNewIndentForm({ ...newIndentForm, priority: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-semibold bg-[#FAF5EC]"
                  >
                    <option value="Normal">Normal</option>
                    <option value="Urgent">Urgent</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-[#7D0A14] hover:bg-[#60060E] text-white font-black cursor-pointer"
              >
                Save Branch Indent
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
