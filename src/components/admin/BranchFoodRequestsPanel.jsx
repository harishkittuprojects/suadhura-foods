import React, { useEffect, useState } from 'react';
import { ArrowRight, Plus, Trash2, X } from 'lucide-react';

const DEFAULT_FOOD_IMG =
  'https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=400&q=80';

const loadTransfers = () => {
  try {
    const saved = localStorage.getItem('sumadhura_ck_transfers_manual');
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
};

const broadcastSync = (type, eventName, detail) => {
  try {
    if (eventName) {
      window.dispatchEvent(new CustomEvent(eventName, { detail }));
    }
    const bc = new BroadcastChannel('sumadhura_sync_channel');
    bc.postMessage({ type });
    bc.close();
  } catch {
    // Ignore BroadcastChannel errors in unsupported contexts
  }
};

export const BranchFoodRequestsPanel = ({
  currentShop,
  shopsList = [],
  ckPreparedInventory,
  setCkPreparedInventory,
  showToast,
}) => {
  const [transfers, setTransfers] = useState(loadTransfers);
  const [requestQtys, setRequestQtys] = useState({});
  const [requestTargets, setRequestTargets] = useState({});
  const [isTransferModalOpen, setIsTransferModalOpen] = useState(false);
  const [transferForm, setTransferForm] = useState({
    fromBranchId: currentShop?.id || 'shop1',
    toBranchId: shopsList.find((s) => s.id !== currentShop?.id)?.id || 'central-kitchen',
    itemName: '',
    category: 'Main Course',
    qty: '5',
    unit: 'kg',
    eta: '20 mins (Urgent)',
    deliveryPartner: 'Rapido Parcel',
    deliveryCost: '120',
    driver: 'Rapido Rider',
    reason: 'Missing / finished item transfer between branches',
  });

  useEffect(() => {
    if (!currentShop?.id) return;
    setTransferForm((prev) => ({
      ...prev,
      fromBranchId: currentShop.id,
      toBranchId:
        prev.toBranchId && prev.toBranchId !== currentShop.id
          ? prev.toBranchId
          : shopsList.find((s) => s.id !== currentShop.id)?.id || 'central-kitchen',
    }));
  }, [currentShop?.id, isTransferModalOpen]);

  useEffect(() => {
    const refreshTransfers = () => setTransfers(loadTransfers());
    window.addEventListener('sumadhura_ck_transfers_updated', refreshTransfers);
    let bc;
    try {
      bc = new BroadcastChannel('sumadhura_sync_channel');
      bc.onmessage = (ev) => {
        if (ev?.data?.type === 'CK_TRANSFERS_UPDATED') refreshTransfers();
      };
    } catch {
      // Ignore
    }
    return () => {
      window.removeEventListener('sumadhura_ck_transfers_updated', refreshTransfers);
      if (bc) bc.close();
    };
  }, []);

  if (!currentShop) return null;

  const otherBranches = shopsList.filter((s) => s.id !== currentShop.id);
  const requestTargetOptions = [
    ...otherBranches.map((s) => ({
      id: s.id,
      name: s.shortName || s.name,
    })),
    { id: 'central-kitchen', name: 'Main Branch (Central Kitchen)' },
  ];
  const defaultTargetId = requestTargetOptions[0]?.id || 'central-kitchen';

  const persistTransfers = (updated) => {
    setTransfers(updated);
    try {
      localStorage.setItem('sumadhura_ck_transfers_manual', JSON.stringify(updated));
    } catch {
      // Ignore storage quota errors
    }
    broadcastSync('CK_TRANSFERS_UPDATED', 'sumadhura_ck_transfers_updated', updated);
  };

  const handleDeliveryStatusChange = (ckItem, status) => {
    const updated = ckPreparedInventory.map((it) =>
      it.id === ckItem.id
        ? {
            ...it,
            branchDeliveryStatus: {
              ...(it.branchDeliveryStatus || {}),
              [currentShop.id]: status,
            },
          }
        : it
    );
    setCkPreparedInventory(updated);
    try {
      localStorage.setItem('sumadhura_ck_prepared_inventory', JSON.stringify(updated));
    } catch {
      // Ignore
    }
    broadcastSync('CK_INVENTORY_UPDATED', 'sumadhura_ck_inventory_updated', updated);
    showToast?.(
      `Marked "${ckItem.name}" as ${status === 'reached' ? 'Reached' : 'Not Reached'} at ${currentShop.shortName || currentShop.name}`
    );
  };

  const handleRequestFromBranch = (ckItem) => {
    const qty = Math.max(1, Number(requestQtys[ckItem.id] ?? 5) || 5);
    const targetId = requestTargets[ckItem.id] || defaultTargetId;
    const targetBranch =
      requestTargetOptions.find((b) => b.id === targetId) || requestTargetOptions[0];
    const requesterName = currentShop.shortName || currentShop.name;
    const nowTime = new Date().toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
    });

    const newReq = {
      id: `REQ-${Date.now().toString().slice(-4)}`,
      fromBranchId: targetBranch.id,
      fromBranchName: targetBranch.name,
      toBranchId: currentShop.id,
      toBranchName: requesterName,
      requestedByBranchId: currentShop.id,
      requestedByBranchName: requesterName,
      itemName: ckItem.name,
      category: ckItem.category || 'Main Course',
      qty,
      unit: ckItem.unit || 'kg',
      deliveryPartner: 'Branch-to-Branch Transfer',
      deliveryCost: 0,
      driver: `Requested by ${requesterName}`,
      reason: `Requested by ${requesterName} from ${targetBranch.name}`,
      eta: '20 mins',
      createdAt: nowTime,
      requestedByBranch: true,
      status: 'Requested',
    };

    const currentList = loadTransfers();
    persistTransfers([newReq, ...currentList]);
    showToast?.(
      `Requested ${qty} ${ckItem.unit || 'kg'} of ${ckItem.name} from ${targetBranch.name} (shown in Main Branch)`
    );
  };

  const handleDispatchRequest = (trf) => {
    const currentList = loadTransfers();
    const updated = currentList.map((t) =>
      t.id === trf.id ? { ...t, status: 'In Transit' } : t
    );
    persistTransfers(updated);
    showToast?.(`Dispatched ${trf.itemName} to ${trf.toBranchName}`);
  };

  const handleMarkReached = (trf) => {
    const nowTime = new Date().toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
    });
    const currentList = loadTransfers();
    const updated = currentList.map((t) =>
      t.id === trf.id ? { ...t, status: 'Received at Branch', reachedAt: nowTime } : t
    );
    persistTransfers(updated);

    const updatedInv = ckPreparedInventory.map((it) => {
      if (it.name?.toLowerCase().trim() !== trf.itemName?.toLowerCase().trim()) {
        return it;
      }
      const prevStock = Number(it.branchStocks?.[currentShop.id] ?? 0);
      return {
        ...it,
        branchStocks: {
          ...(it.branchStocks || {}),
          [currentShop.id]: prevStock + Number(trf.qty || 0),
        },
      };
    });
    setCkPreparedInventory(updatedInv);
    try {
      localStorage.setItem('sumadhura_ck_prepared_inventory', JSON.stringify(updatedInv));
    } catch {
      // Ignore
    }
    broadcastSync('CK_INVENTORY_UPDATED', 'sumadhura_ck_inventory_updated', updatedInv);
    showToast?.(`Marked "${trf.itemName}" as Reached — synced to ${trf.fromBranchName} & Main Branch!`);
  };

  const handleCreateBranchTransfer = (e) => {
    e.preventDefault();
    if (!transferForm.itemName.trim()) {
      showToast?.('Please select a food/curry item to transfer.', 'error');
      return;
    }
    if (transferForm.fromBranchId === transferForm.toBranchId) {
      showToast?.('From Branch and To Branch must be different.', 'error');
      return;
    }

    const isFromMain = transferForm.fromBranchId === 'central-kitchen';
    const fromShop = isFromMain ? null : shopsList.find((s) => s.id === transferForm.fromBranchId);
    const isToMain = transferForm.toBranchId === 'central-kitchen';
    const toShop = isToMain ? null : shopsList.find((s) => s.id === transferForm.toBranchId);

    const created = {
      id: `TRF-${Date.now().toString().slice(-4)}`,
      fromBranchId: transferForm.fromBranchId,
      fromBranchName: isFromMain
        ? 'Main Branch (Central Kitchen)'
        : fromShop?.shortName || fromShop?.name || transferForm.fromBranchId,
      toBranchId: transferForm.toBranchId,
      toBranchName: isToMain
        ? 'Main Branch (Central Kitchen)'
        : toShop?.shortName || toShop?.name || transferForm.toBranchId,
      requestedByBranchId: transferForm.toBranchId,
      requestedByBranchName: isToMain
        ? 'Main Branch (Central Kitchen)'
        : toShop?.shortName || toShop?.name || transferForm.toBranchId,
      itemName: transferForm.itemName.trim(),
      category: transferForm.category || 'Main Course',
      image:
        ckPreparedInventory.find(
          (i) => i.name?.toLowerCase().trim() === transferForm.itemName.toLowerCase().trim()
        )?.image || DEFAULT_FOOD_IMG,
      qty: Number(transferForm.qty) || 5,
      unit: transferForm.unit || 'kg',
      reason: transferForm.reason || 'Branch-to-Branch transfer',
      deliveryPartner: transferForm.deliveryPartner || 'Rapido Parcel',
      deliveryCost: Number(transferForm.deliveryCost) || 0,
      driver: transferForm.driver || transferForm.deliveryPartner || 'Rapido Rider',
      eta: transferForm.eta || '20 mins (Urgent)',
      createdAt: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
      requestedByBranch: true,
      status: 'In Transit',
    };

    const currentList = loadTransfers();
    persistTransfers([created, ...currentList]);

    if (ckPreparedInventory.length > 0) {
      const updatedInv = ckPreparedInventory.map((fi) => {
        if (fi.name?.toLowerCase().trim() !== created.itemName.toLowerCase().trim()) return fi;
        const currentStocks = { ...(fi.branchStocks || {}) };
        let nextPoolQty = Number(fi.qty || 0);
        if (isFromMain) {
          nextPoolQty = Math.max(0, nextPoolQty - created.qty);
        } else {
          const fromCurrent = Number(currentStocks[created.fromBranchId] ?? 0);
          currentStocks[created.fromBranchId] = Math.max(0, fromCurrent - created.qty);
        }
        if (isToMain) {
          nextPoolQty += created.qty;
        } else {
          const toCurrent = Number(currentStocks[created.toBranchId] ?? 0);
          currentStocks[created.toBranchId] = toCurrent + created.qty;
        }
        return { ...fi, qty: nextPoolQty, branchStocks: currentStocks };
      });
      setCkPreparedInventory(updatedInv);
      try {
        localStorage.setItem('sumadhura_ck_prepared_inventory', JSON.stringify(updatedInv));
      } catch {
        // Ignore
      }
      broadcastSync('CK_INVENTORY_UPDATED', 'sumadhura_ck_inventory_updated', updatedInv);
    }

    setIsTransferModalOpen(false);
    setTransferForm((prev) => ({ ...prev, itemName: '', qty: '5' }));
    showToast?.(
      `Dispatched ${created.qty} ${created.unit} of ${created.itemName} (${created.fromBranchName} ➔ ${created.toBranchName})`
    );
  };

  const handleTransferStatus = (trfId, nextStatus) => {
    const currentList = loadTransfers();
    const updated = currentList.map((t) =>
      t.id === trfId ? { ...t, status: nextStatus } : t
    );
    persistTransfers(updated);
    showToast?.(
      `Transfer ${trfId} marked as ${
        nextStatus === 'Received at Branch' ? 'Reached at Branch' : nextStatus
      }`
    );
  };

  const handleDeleteTransfer = (trfId) => {
    const currentList = loadTransfers();
    persistTransfers(currentList.filter((t) => t.id !== trfId));
    showToast?.('Transfer record removed', 'info');
  };

  const handleDeleteAllBranchTransfers = () => {
    const currentList = loadTransfers();
    persistTransfers(
      currentList.filter((t) => t.toBranchId !== currentShop.id && t.fromBranchId !== currentShop.id)
    );
    showToast?.(`Cleared transfer records for ${currentShop.shortName || currentShop.name}`, 'info');
  };

  const myBranchTransfers = transfers.filter(
    (t) => t.toBranchId === currentShop.id || t.fromBranchId === currentShop.id
  );

  if (ckPreparedInventory.length === 0 && myBranchTransfers.length === 0) {
    return null;
  }

  return (
    <div className="pt-4 space-y-4">
      {ckPreparedInventory.length > 0 && (
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-xs font-black text-[#7D0A14] uppercase tracking-wider">
              Central Kitchen Prepared Food Inventory ({ckPreparedInventory.length})
            </h4>
            <div className="flex items-center gap-2.5">
              <span className="text-[11px] text-emerald-700 font-bold hidden sm:inline">
                Auto-Synced with Main Branch
              </span>
              <button
                type="button"
                onClick={() => setIsTransferModalOpen(true)}
                className="px-3.5 py-2 rounded-xl bg-amber-100 hover:bg-amber-200 border border-amber-300 text-[#3D040A] text-xs font-black flex items-center gap-1.5 cursor-pointer transition-all active:scale-95"
              >
                <ArrowRight className="w-3.5 h-3.5 text-[#7D0A14]" />
                <span>Branch-to-Branch</span>
              </button>
            </div>
          </div>
          <div className="overflow-x-auto rounded-2xl border border-amber-200 bg-amber-50/20">
            <table className="w-full min-w-[600px] text-left text-xs">
              <thead>
                <tr className="bg-[#FAF5EC] text-slate-700 font-extrabold border-b border-[#EDE1D1]">
                  <th className="p-3 rounded-l-xl">Prepared Food Item</th>
                  <th className="p-3">Category</th>
                  <th className="p-3">Branch Allocation</th>
                  <th className="p-3">Central Kitchen Pool</th>
                  <th className="p-3 rounded-r-xl text-center">Delivery</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {ckPreparedInventory.map((ckItem) => {
                  const deliveryStatus = ckItem.branchDeliveryStatus?.[currentShop.id] || 'not_reached';
                  return (
                    <tr
                      key={ckItem.id}
                      className="hover:bg-[#FAF5EC]/40"
                    >
                      <td className="p-3 font-bold text-slate-900">
                        <div className="flex items-center gap-2.5">
                          <img
                            src={ckItem.image || DEFAULT_FOOD_IMG}
                            alt={ckItem.name}
                            className="w-9 h-9 rounded-lg object-cover border border-[#EDE1D1] shrink-0"
                          />
                          <span>{ckItem.name}</span>
                        </div>
                      </td>
                      <td className="p-3">
                        <span className="px-2 py-0.5 rounded-md bg-white text-[#7D0A14] border border-amber-200 text-[10px] font-bold">
                          {ckItem.category}
                        </span>
                      </td>
                      <td className="p-3 font-black text-[#7D0A14]">
                        {ckItem.branchStocks?.[currentShop.id] ?? 0} {ckItem.unit}
                      </td>
                      <td className="p-3 font-bold text-emerald-700">
                        {ckItem.qty} {ckItem.unit}
                      </td>
                      <td className="p-3 text-center">
                        <div className="inline-flex items-center gap-1 rounded-xl bg-[#FAF5EC] p-1 border border-[#EDE1D1]">
                          <button
                            type="button"
                            onClick={() => handleDeliveryStatusChange(ckItem, 'reached')}
                            className={`px-2 py-1 rounded-lg text-[10px] font-black cursor-pointer transition-all ${
                              deliveryStatus === 'reached'
                                ? 'bg-emerald-600 text-white shadow-2xs'
                                : 'text-slate-600 hover:bg-white'
                            }`}
                          >
                            Reached
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeliveryStatusChange(ckItem, 'not_reached')}
                            className={`px-2 py-1 rounded-lg text-[10px] font-black cursor-pointer transition-all ${
                              deliveryStatus === 'not_reached'
                                ? 'bg-amber-500 text-white shadow-2xs'
                                : 'text-slate-600 hover:bg-white'
                            }`}
                          >
                            Not Reached
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {myBranchTransfers.length > 0 && (
        <div className="bg-white rounded-3xl border border-[#EDE1D1] p-4 sm:p-5 shadow-xs space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-base font-black text-slate-900">
                  Branch-to-Branch Food Transfers ({myBranchTransfers.length})
                </h3>
                <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-800 border border-blue-200 text-[10px] font-black">
                  Requested: {myBranchTransfers.filter((t) => t.status === 'Requested').length}
                </span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-black">
                  Reached: {myBranchTransfers.filter((t) => t.status === 'Received at Branch').length}
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Live branch requests, dispatches &amp; reached confirmations
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleDeleteAllBranchTransfers}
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
            {myBranchTransfers.map((trf) => {
              const matchedItem = ckPreparedInventory.find(
                (i) => i.name?.toLowerCase().trim() === trf.itemName?.toLowerCase().trim()
              );
              const trfImg = trf.image || matchedItem?.image || DEFAULT_FOOD_IMG;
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
                        {trf.requestedByBranch && (
                          <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-800 border border-blue-200 text-[10px] font-black">
                            Requested by {trf.requestedByBranchName || trf.toBranchName} ➔ From {trf.fromBranchName}
                          </span>
                        )}
                        <span className="text-[10px] font-bold text-slate-500">
                          {trf.deliveryPartner || 'Rapido Parcel'}{' '}
                          {trf.deliveryCost > 0 ? `(₹${trf.deliveryCost})` : '(Own Fleet)'}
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
                      onClick={() => handleDeleteTransfer(trf.id)}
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

      {/* Branch-to-Branch Food Transfer Modal */}
      {isTransferModalOpen && (
        <div
          className="fixed inset-0 z-[70] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setIsTransferModalOpen(false)}
        >
          <div
            className="bg-white rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl border border-[#EDE1D1] space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-lg font-black text-slate-900">Branch-to-Branch Food Transfer</h3>
                <p className="text-xs text-slate-500">
                  Send surplus curry/food from {currentShop?.shortName || 'this branch'} to another branch or Main Branch
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsTransferModalOpen(false)}
                className="p-1.5 rounded-full hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>

            <form onSubmit={handleCreateBranchTransfer} className="space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
                    <option value="central-kitchen">⭐ Main Branch (Central Kitchen)</option>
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
                    <option value="central-kitchen">⭐ Main Branch (Central Kitchen)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="font-bold text-slate-700 block mb-1">Food / Curry Item *</label>
                  <select
                    required
                    value={transferForm.itemName}
                    onChange={(e) => {
                      const matched = ckPreparedInventory.find((i) => i.name === e.target.value);
                      setTransferForm({
                        ...transferForm,
                        itemName: e.target.value,
                        category: matched?.category || transferForm.category,
                        unit: matched?.unit || transferForm.unit,
                      });
                    }}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-bold bg-[#FAF5EC]"
                  >
                    <option value="">-- Select Food Item --</option>
                    {ckPreparedInventory.map((item) => (
                      <option key={item.id} value={item.name}>
                        {item.name} ({item.branchStocks?.[transferForm.fromBranchId] ?? item.qty} {item.unit})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Category</label>
                  <input
                    type="text"
                    value={transferForm.category}
                    onChange={(e) => setTransferForm({ ...transferForm, category: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-bold bg-[#FAF5EC]"
                  />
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
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-bold bg-[#FAF5EC]"
                  >
                    <option value="kg">kg</option>
                    <option value="grams">grams</option>
                    <option value="Litres">Litres</option>
                    <option value="Trays">Trays</option>
                    <option value="Packs">Packs</option>
                    <option value="Plates">Plates</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Urgent ETA</label>
                  <input
                    type="text"
                    value={transferForm.eta}
                    onChange={(e) => setTransferForm({ ...transferForm, eta: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-bold bg-[#FAF5EC]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Delivery Service</label>
                  <select
                    value={transferForm.deliveryPartner}
                    onChange={(e) => setTransferForm({ ...transferForm, deliveryPartner: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-bold bg-[#FAF5EC]"
                  >
                    <option value="Rapido Parcel">🛵 Rapido Parcel</option>
                    <option value="Porter Mini Truck">🚚 Porter Mini Truck</option>
                    <option value="Sumadhura Own Vehicle">🚐 Sumadhura Own Vehicle</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Trip Cost (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={transferForm.deliveryCost}
                    onChange={(e) => setTransferForm({ ...transferForm, deliveryCost: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-black text-[#7D0A14] bg-[#FAF5EC]"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-[#7D0A14] hover:bg-[#60060E] text-white font-black text-xs flex items-center justify-center gap-2 shadow-lg cursor-pointer transition-all active:scale-95"
              >
                <ArrowRight className="w-4 h-4 text-amber-300" />
                <span>Send Food to Branch Now</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
