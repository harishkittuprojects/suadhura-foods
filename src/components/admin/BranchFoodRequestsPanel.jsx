import React, { useState } from 'react';
import { Send } from 'lucide-react';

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
  const [requestQtys, setRequestQtys] = useState({});
  const [requestTargets, setRequestTargets] = useState({});

  if (!currentShop || ckPreparedInventory.length === 0) return null;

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
    try {
      localStorage.setItem('sumadhura_ck_transfers_manual', JSON.stringify(updated));
    } catch {
      // Ignore storage quota errors
    }
    broadcastSync('CK_TRANSFERS_UPDATED', 'sumadhura_ck_transfers_updated', updated);
  };

  const handleToggleBranchStatus = (ckItem) => {
    const isBranchOn = ckItem.branchStatus?.[currentShop.id] !== false;
    const updated = ckPreparedInventory.map((it) =>
      it.id === ckItem.id
        ? {
            ...it,
            branchStatus: {
              ...(it.branchStatus || {}),
              [currentShop.id]: !isBranchOn,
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

  return (
    <div className="pt-4 space-y-4">
      {ckPreparedInventory.length > 0 && (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-black text-[#7D0A14] uppercase tracking-wider">
              Central Kitchen Prepared Food Inventory ({ckPreparedInventory.length})
            </h4>
            <span className="text-[11px] text-emerald-700 font-bold">
              Auto-Synced with Main Branch
            </span>
          </div>
          <div className="overflow-x-auto rounded-2xl border border-amber-200 bg-amber-50/20">
            <table className="w-full min-w-[600px] text-left text-xs">
              <thead>
                <tr className="bg-[#FAF5EC] text-slate-700 font-extrabold border-b border-[#EDE1D1]">
                  <th className="p-3 rounded-l-xl">Prepared Food Item</th>
                  <th className="p-3">Category</th>
                  <th className="p-3">Branch Allocation</th>
                  <th className="p-3">Central Kitchen Pool</th>
                  <th className="p-3 text-center">Status (ON/OFF)</th>
                  <th className="p-3 text-center">Delivery</th>
                  <th className="p-3 rounded-r-xl text-right">Branch-to-Branch Request</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {ckPreparedInventory.map((ckItem) => {
                  const isBranchOn = ckItem.branchStatus?.[currentShop.id] !== false;
                  const deliveryStatus = ckItem.branchDeliveryStatus?.[currentShop.id] || 'not_reached';
                  return (
                    <tr
                      key={ckItem.id}
                      className={`hover:bg-[#FAF5EC]/40 ${!isBranchOn ? 'opacity-60' : ''}`}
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
                        <div className="inline-flex items-center gap-1.5">
                          <span
                            className={`text-[10px] font-black uppercase ${
                              isBranchOn ? 'text-emerald-700' : 'text-slate-400'
                            }`}
                          >
                            {isBranchOn ? 'ON' : 'OFF'}
                          </span>
                          <button
                            type="button"
                            role="switch"
                            aria-checked={isBranchOn}
                            onClick={() => handleToggleBranchStatus(ckItem)}
                            className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                              isBranchOn ? 'bg-emerald-500' : 'bg-slate-300'
                            }`}
                          >
                            <span
                              className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                                isBranchOn ? 'translate-x-4' : 'translate-x-0'
                              }`}
                            />
                          </button>
                        </div>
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
                      <td className="p-3 text-right">
                        <div className="inline-flex flex-wrap items-center gap-1.5 justify-end">
                          <select
                            value={requestTargets[ckItem.id] || defaultTargetId}
                            onChange={(e) =>
                              setRequestTargets((prev) => ({
                                ...prev,
                                [ckItem.id]: e.target.value,
                              }))
                            }
                            className="max-w-[140px] px-2 py-1 rounded-lg border border-[#EDE1D1] bg-white text-[11px] font-bold text-slate-800 cursor-pointer"
                            aria-label={`Request ${ckItem.name} from branch`}
                          >
                            {requestTargetOptions.map((opt) => (
                              <option key={opt.id} value={opt.id}>
                                From: {opt.name}
                              </option>
                            ))}
                          </select>
                          <input
                            type="number"
                            min="1"
                            value={requestQtys[ckItem.id] ?? 5}
                            onChange={(e) =>
                              setRequestQtys((prev) => ({
                                ...prev,
                                [ckItem.id]: e.target.value,
                              }))
                            }
                            className="w-12 px-1.5 py-1 rounded-lg border border-[#EDE1D1] bg-white text-center text-xs font-bold text-slate-800"
                            aria-label={`Request quantity for ${ckItem.name}`}
                          />
                          <button
                            type="button"
                            onClick={() => handleRequestFromBranch(ckItem)}
                            className="px-2.5 py-1.5 rounded-lg bg-[#7D0A14] hover:bg-[#60060E] text-white text-[11px] font-black inline-flex items-center gap-1 cursor-pointer transition-all active:scale-95"
                          >
                            <Send className="w-3 h-3" />
                            <span>Request</span>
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
    </div>
  );
};
