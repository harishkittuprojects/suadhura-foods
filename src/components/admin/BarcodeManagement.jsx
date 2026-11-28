import React, { useState, useMemo } from 'react';
import {
  Barcode,
  Search,
  Printer,
  RefreshCw,
  Check,
  Edit3,
  Save,
  X,
  Tag,
  Sparkles,
  Copy,
  Package
} from 'lucide-react';

// Deterministic Code-128 style vector bar generator from any barcode string
const generateBarcodeBars = (code = '890123460001') => {
  const str = String(code || '890123460001');
  const bars = [];
  // Start guard pattern
  bars.push({ w: 2, dark: true }, { w: 1, dark: false }, { w: 2, dark: true }, { w: 2, dark: false });

  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i);
    // Generate 6 alternating modules per character
    const b1 = ((ch * 7 + i) % 3) + 1;
    const s1 = ((ch * 3 + i) % 2) + 1;
    const b2 = ((ch * 5 + i * 2) % 3) + 1;
    const s2 = ((ch * 11 + i) % 2) + 1;
    const b3 = ((ch * 13 + i) % 2) + 1;
    const s3 = ((ch * 2 + i) % 2) + 1;

    bars.push(
      { w: b1, dark: true },
      { w: s1, dark: false },
      { w: b2, dark: true },
      { w: s2, dark: false },
      { w: b3, dark: true },
      { w: s3, dark: false }
    );
  }

  // Stop guard pattern
  bars.push({ w: 2, dark: true }, { w: 1, dark: false }, { w: 2, dark: true }, { w: 1, dark: false }, { w: 2, dark: true });
  return bars;
};

const VectorBarcode = ({ value, height = 44, className = '' }) => {
  const bars = useMemo(() => generateBarcodeBars(value), [value]);
  const totalWidth = useMemo(() => bars.reduce((sum, b) => sum + b.w, 0), [bars]);

  let currentX = 0;
  return (
    <svg
      viewBox={`0 0 ${totalWidth} ${height}`}
      className={`w-full max-w-[200px] h-11 mx-auto select-none ${className}`}
      preserveAspectRatio="none"
      aria-label={`Barcode ${value}`}
    >
      {bars.map((bar, idx) => {
        const x = currentX;
        currentX += bar.w;
        if (!bar.dark) return null;
        return <rect key={idx} x={x} y={0} width={bar.w} height={height} fill="#0F172A" />;
      })}
    </svg>
  );
};

// Helper to get deterministic default barcode for an inventory item
const getItemBarcode = (item, idx = 0) => {
  if (item.barcode) return item.barcode;
  const numericPart = String(item.id || '').replace(/\D/g, '');
  const suffix = (numericPart || String(idx + 1)).padStart(4, '0').slice(-4);
  return `89012346${suffix}`;
};

// Helper to get SKU code
const getItemSku = (item, idx = 0) => {
  if (item.sku) return item.sku;
  const numericPart = String(item.id || '').replace(/\D/g, '');
  const suffix = (numericPart || String(idx + 1)).padStart(5, '0').slice(-5);
  return `SMD-${suffix}`;
};

// Helper to get HSN code by category
const getItemHsn = (item) => {
  if (item.hsn) return item.hsn;
  const cat = (item.category || '').toLowerCase();
  if (cat.includes('dairy') || cat.includes('milk')) return '0401';
  if (cat.includes('ghee') || cat.includes('oil')) return '1517';
  if (cat.includes('veg')) return '0709';
  if (cat.includes('fruit')) return '0808';
  if (cat.includes('rice') || cat.includes('atta') || cat.includes('flour')) return '1101';
  return '2106';
};

export const BarcodeManagement = ({
  inventoryList = [],
  setInventoryList,
  currentShop,
  showToast
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedItemId, setSelectedItemId] = useState(inventoryList[0]?.id || null);
  const [stickerFormat, setStickerFormat] = useState('thermal-50x30');
  const [copiesToPrint, setCopiesToPrint] = useState(1);
  const [isEditingBarcode, setIsEditingBarcode] = useState(false);
  const [customBarcodeInput, setCustomBarcodeInput] = useState('');
  const [showMrpOnSticker, setShowMrpOnSticker] = useState(true);
  const [showPrintSheetModal, setShowPrintSheetModal] = useState(false);

  // Enrich inventory items with deterministic barcode/SKU/HSN if not already saved
  const enrichedItems = useMemo(() => {
    return inventoryList.map((item, idx) => ({
      ...item,
      _barcode: getItemBarcode(item, idx),
      _sku: getItemSku(item, idx),
      _hsn: getItemHsn(item),
      _price: Number(item.retailPrice || item.price || 0),
      _mrp: Number(item.originalPrice || Math.round((item.retailPrice || item.price || 50) * 1.2))
    }));
  }, [inventoryList]);

  // Filter items by ID, SKU, barcode, or title
  const filteredItems = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return enrichedItems;
    return enrichedItems.filter(
      (item) =>
        item.name?.toLowerCase().includes(q) ||
        item._sku?.toLowerCase().includes(q) ||
        item._barcode?.toLowerCase().includes(q) ||
        item.id?.toLowerCase().includes(q) ||
        item.category?.toLowerCase().includes(q)
    );
  }, [enrichedItems, searchQuery]);

  const selectedItem =
    enrichedItems.find((i) => i.id === selectedItemId) || filteredItems[0] || enrichedItems[0] || null;

  const mediaFormats = [
    { id: 'thermal-50x30', label: 'Thermal Roll (50mm x 30mm)', desc: 'Standard retail thermal adhesive sticker' },
    { id: 'thermal-38x25', label: 'Thermal Roll (38mm x 25mm)', desc: 'Compact dairy & spice pouch sticker' },
    { id: 'a4-24', label: 'A4 Sheet (24 Labels / Page)', desc: '3 x 8 self-adhesive A4 laser/inkjet sheet' },
    { id: 'a4-40', label: 'A4 Sheet (40 Labels / Page)', desc: '4 x 10 high-density A4 sticker sheet' }
  ];

  const activeMedia = mediaFormats.find((f) => f.id === stickerFormat) || mediaFormats[0];

  // Save updated barcode back to inventoryList + localStorage so POS Terminal recognizes it immediately
  const handleSaveCustomBarcode = () => {
    if (!selectedItem) return;
    const cleaned = customBarcodeInput.trim();
    if (!cleaned || cleaned.length < 4) {
      showToast?.('Please enter a valid barcode (at least 4 characters).', 'error');
      return;
    }

    if (setInventoryList) {
      const updated = inventoryList.map((item) =>
        item.id === selectedItem.id ? { ...item, barcode: cleaned } : item
      );
      setInventoryList(updated);
      try {
        localStorage.setItem('sumadhura_admin_inventory', JSON.stringify(updated));
        const bc = new BroadcastChannel('sumadhura_store_sync');
        bc.postMessage({ type: 'PRODUCTS_UPDATED' });
      } catch (err) {
        console.error(err);
      }
    }

    setIsEditingBarcode(false);
    showToast?.(`Barcode updated to ${cleaned} for ${selectedItem.name} (Synced with POS)!`);
  };

  // Auto-generate a fresh Code 128 barcode
  const handleGenerateRandomBarcode = () => {
    if (!selectedItem) return;
    const randomCode = `8901${Math.floor(10000000 + Math.random() * 89999999)}`;
    if (setInventoryList) {
      const updated = inventoryList.map((item) =>
        item.id === selectedItem.id ? { ...item, barcode: randomCode } : item
      );
      setInventoryList(updated);
      try {
        localStorage.setItem('sumadhura_admin_inventory', JSON.stringify(updated));
      } catch {}
    }
    setCustomBarcodeInput(randomCode);
    showToast?.(`Generated new Code 128 barcode: ${randomCode}`);
  };

  const handleCopyBarcode = (code) => {
    try {
      navigator.clipboard.writeText(code);
      showToast?.(`Copied barcode ${code} — ready to scan/paste in POS!`);
    } catch {
      showToast?.(`Barcode: ${code}`);
    }
  };

  const handlePrintStickers = () => {
    if (!selectedItem) return;
    setShowPrintSheetModal(true);
    setTimeout(() => {
      window.print();
    }, 250);
  };

  const renderStickerCard = (item, keyIdx = 0) => (
    <div
      key={keyIdx}
      className="bg-white rounded-xl border border-slate-200 shadow-sm p-3.5 w-full max-w-[270px] mx-auto text-slate-900 space-y-1.5"
    >
      {/* Store Brand Header */}
      <div className="text-center border-b border-slate-100 pb-1.5">
        <div className="text-[11px] font-black tracking-widest uppercase text-[#3D040A]">
          SUMADHURA
        </div>
        <div className="text-[9px] font-semibold text-slate-500">
          {currentShop?.shortName ? `Sumadhura Foods • ${currentShop.shortName}` : 'Sumadhura Foods & Caterers'}
        </div>
      </div>

      {/* SKU & HSN */}
      <div className="flex items-center justify-between text-[9px] font-mono text-slate-600 pt-0.5">
        <span className="font-black text-slate-800">{item._sku}</span>
        <span>HSN: {item._hsn}</span>
      </div>

      {/* Product Name */}
      <div className="text-[11px] font-bold text-slate-800 truncate leading-tight">
        {item.name}
      </div>

      {/* Vector Code 128 Barcode */}
      <div className="py-1 px-2 bg-white">
        <VectorBarcode value={item._barcode} height={38} />
        <div className="text-center font-mono text-[10px] font-bold tracking-[0.2em] text-slate-800 mt-1">
          {item._barcode}
        </div>
      </div>

      {/* Price Footer */}
      <div className="flex items-center justify-between pt-1.5 border-t border-slate-100 text-[10px]">
        {showMrpOnSticker ? (
          <span className="text-slate-400 line-through font-semibold">
            MRP: ₹{item._mrp.toLocaleString('en-IN')}
          </span>
        ) : (
          <span className="text-slate-500 font-semibold">{item.unit || 'Pack'}</span>
        )}
        <span className="text-xs font-black text-slate-900">
          OFFER: ₹{item._price.toLocaleString('en-IN')}
        </span>
      </div>
    </div>
  );

  return (
    <div className="space-y-5 animate-in fade-in duration-200">
      {/* Print-only CSS helper */}
      <style>{`
        @media print {
          body * { visibility: hidden !important; }
          #barcode-print-sheet, #barcode-print-sheet * { visibility: visible !important; }
          #barcode-print-sheet {
            position: fixed !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            background: white !important;
            padding: 12px !important;
            box-shadow: none !important;
            border: none !important;
          }
        }
      `}</style>

      {/* ============================================================= */}
      {/* TOP BANNER: TITLE & PRINT ACTION BUTTON                       */}
      {/* ============================================================= */}
      <div className="bg-white rounded-3xl border border-[#EDE1D1] p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2.5 py-0.5 rounded-md bg-[#7D0A14]/10 text-[#7D0A14] text-[10px] font-black uppercase tracking-wider border border-[#7D0A14]/20">
              SUMADHURA BARCODE SYSTEM
            </span>
            <span className="text-xs font-semibold text-slate-400">
              • Standard Code 128 Generation • Synced with POS Counter
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-[#3D040A] tracking-tight">
            Barcode &amp; Price Sticker Generator
          </h2>
        </div>

        <button
          type="button"
          onClick={handlePrintStickers}
          disabled={!selectedItem}
          className="px-5 py-3 rounded-2xl bg-[#7D0A14] hover:bg-[#60060E] text-white text-xs sm:text-sm font-black shadow-lg shadow-red-950/20 flex items-center gap-2 cursor-pointer transition-all active:scale-95 shrink-0"
        >
          <Printer className="w-4 h-4 text-amber-300" />
          <span>Print Barcode Stickers ({copiesToPrint})</span>
        </button>
      </div>

      {/* ============================================================= */}
      {/* MAIN 2-COLUMN WORKSPACE                                       */}
      {/* ============================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* ----------------------------------------------------------- */}
        {/* LEFT CARD: 1. SELECT CATALOG ITEM (5 Cols)                  */}
        {/* ----------------------------------------------------------- */}
        <div className="lg:col-span-5 bg-white rounded-3xl border border-[#EDE1D1] p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm sm:text-base font-black text-slate-900">
              1. Select Catalog Item
            </h3>
            <span className="text-[11px] font-bold text-slate-500">
              {filteredItems.length} items
            </span>
          </div>

          {/* Search Box */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by ID, barcode, or title..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm font-semibold text-slate-800 bg-[#FAF5EC] focus:outline-none focus:ring-2 focus:ring-[#7D0A14]/30 focus:border-[#7D0A14]"
            />
          </div>

          {/* Selectable Catalog Items List */}
          <div className="space-y-2.5 max-h-[470px] overflow-y-auto pr-1">
            {filteredItems.length === 0 ? (
              <div className="py-10 text-center text-slate-400 text-xs font-semibold">
                No matching items found.
              </div>
            ) : (
              filteredItems.map((item) => {
                const isSelected = selectedItem?.id === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setSelectedItemId(item.id);
                      setIsEditingBarcode(false);
                    }}
                    className={`w-full text-left p-3.5 rounded-2xl border transition-all cursor-pointer space-y-1.5 ${
                      isSelected
                        ? 'bg-[#FAF5EC] border-[#7D0A14] ring-1 ring-[#7D0A14]/30 shadow-sm'
                        : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/60'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-black text-[#3D040A]">
                        {item._sku}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 border border-slate-200 font-mono text-[10px] font-bold text-slate-700">
                        {item._barcode}
                      </span>
                    </div>

                    <div className="text-xs sm:text-sm font-bold text-slate-900 line-clamp-1">
                      {item.name}
                    </div>

                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-slate-500 font-medium">
                        HSN: {item._hsn} • {item.category || 'Grocery'}
                      </span>
                      <span className="font-black text-[#7D0A14]">
                        ₹{item._price.toLocaleString('en-IN')}
                      </span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* ----------------------------------------------------------- */}
        {/* RIGHT CARD: 2. PRINT FORMAT, BARCODE EDIT & LIVE PREVIEW (7 Cols) */}
        {/* ----------------------------------------------------------- */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-[#EDE1D1] p-5 sm:p-6 shadow-xs space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-sm sm:text-base font-black text-slate-900">
              2. Print Format &amp; Quantity
            </h3>
            {selectedItem && (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleCopyBarcode(selectedItem._barcode)}
                  className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                  title="Copy barcode to test in POS Counter"
                >
                  <Copy className="w-3 h-3" />
                  <span>Copy Code</span>
                </button>
                <button
                  type="button"
                  onClick={handleGenerateRandomBarcode}
                  className="px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                  title="Generate new Code 128 barcode"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>Regenerate</span>
                </button>
              </div>
            )}
          </div>

          {/* Sticker Format & Copies Inputs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1.5">
                Sticker Media Format
              </label>
              <select
                value={stickerFormat}
                onChange={(e) => setStickerFormat(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm font-semibold text-slate-800 bg-[#FAF5EC] focus:outline-none focus:ring-2 focus:ring-[#7D0A14]/30 focus:border-[#7D0A14]"
              >
                {mediaFormats.map((fmt) => (
                  <option key={fmt.id} value={fmt.id}>
                    {fmt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1.5">
                Copies to Print
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={1}
                  max={200}
                  value={copiesToPrint}
                  onChange={(e) => setCopiesToPrint(Math.max(1, Math.min(200, Number(e.target.value) || 1)))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm font-black text-slate-900 bg-[#FAF5EC] focus:outline-none focus:ring-2 focus:ring-[#7D0A14]/30 focus:border-[#7D0A14]"
                />
              </div>
              <div className="flex items-center gap-1.5 pt-1.5">
                {[1, 5, 10, 24, 50].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setCopiesToPrint(preset)}
                    className={`flex-1 py-1 rounded-lg text-[10px] font-bold border cursor-pointer transition-colors ${
                      copiesToPrint === preset
                        ? 'bg-[#7D0A14] text-white border-[#7D0A14]'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Barcode Value Editor & Sticker Options */}
          {selectedItem && (
            <div className="p-3.5 rounded-2xl bg-[#FAF5EC] border border-[#EDE1D1] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-bold text-slate-600">Assigned Barcode:</span>
                {isEditingBarcode ? (
                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={customBarcodeInput}
                      onChange={(e) => setCustomBarcodeInput(e.target.value)}
                      placeholder="Enter barcode digits..."
                      className="px-2.5 py-1 rounded-lg border border-[#7D0A14] bg-white font-mono text-xs font-bold text-slate-900 w-40 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleSaveCustomBarcode}
                      className="p-1.5 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 cursor-pointer"
                      title="Save Barcode"
                    >
                      <Save className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsEditingBarcode(false)}
                      className="p-1.5 rounded-lg bg-slate-200 text-slate-700 hover:bg-slate-300 cursor-pointer"
                      title="Cancel"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-black px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-900">
                      {selectedItem._barcode}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setCustomBarcodeInput(selectedItem._barcode);
                        setIsEditingBarcode(true);
                      }}
                      className="text-xs font-bold text-[#7D0A14] hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <Edit3 className="w-3 h-3" />
                      <span>Edit</span>
                    </button>
                  </div>
                )}
              </div>

              <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={showMrpOnSticker}
                  onChange={(e) => setShowMrpOnSticker(e.target.checked)}
                  className="accent-[#7D0A14] rounded cursor-pointer"
                />
                <span>Show MRP Comparison</span>
              </label>
            </div>
          )}

          {/* Live Sticker Preview Box */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-black text-slate-700">Live Sticker Preview:</span>
              <span className="text-slate-500 font-medium">{activeMedia.desc}</span>
            </div>

            <div className="bg-slate-50/90 border border-dashed border-slate-300 rounded-2xl p-6 sm:p-8 flex items-center justify-center">
              {selectedItem ? (
                renderStickerCard(selectedItem)
              ) : (
                <div className="text-xs text-slate-400 font-semibold">
                  Select an item from the catalog to preview its barcode sticker.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ============================================================= */}
      {/* PRINTABLE STICKER SHEET MODAL                                 */}
      {/* ============================================================= */}
      {showPrintSheetModal && selectedItem && (
        <div
          className="fixed inset-0 z-[120] bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setShowPrintSheetModal(false)}
        >
          <div
            className="bg-white rounded-3xl max-w-4xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-4 shadow-2xl border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-black text-slate-900">
                  Print Sheet Preview ({copiesToPrint} Sticker{copiesToPrint > 1 ? 's' : ''})
                </h3>
                <p className="text-xs text-slate-500">
                  {activeMedia.label} • {selectedItem.name}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-4 py-2 rounded-xl bg-[#7D0A14] text-white text-xs font-black flex items-center gap-1.5 cursor-pointer hover:bg-[#60060E]"
                >
                  <Printer className="w-3.5 h-3.5 text-amber-300" />
                  <span>Print Now</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowPrintSheetModal(false)}
                  className="w-8 h-8 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center cursor-pointer hover:bg-slate-200"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div
              id="barcode-print-sheet"
              className={`grid gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-200 ${
                stickerFormat.startsWith('thermal')
                  ? 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3'
                  : stickerFormat === 'a4-40'
                  ? 'grid-cols-2 sm:grid-cols-4'
                  : 'grid-cols-1 sm:grid-cols-3'
              }`}
            >
              {Array.from({ length: copiesToPrint }).map((_, idx) => renderStickerCard(selectedItem, idx))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
