import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, Package, Truck, Boxes, DollarSign, CheckCircle2, Shield } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AdminStockDispatch, User, Product } from '../../types';

interface AdminStockDispatchModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetAdmin?: User | null;
}

export const AdminStockDispatchModal: React.FC<AdminStockDispatchModalProps> = ({
  isOpen,
  onClose,
  targetAdmin
}) => {
  const { users, products, dispatchStockToAdmin } = useApp();

  const stateAdmins = users.filter(u => u.role === 'admin');

  const [selectedAdminId, setSelectedAdminId] = useState(targetAdmin?.id || (stateAdmins[0]?.id || ''));
  const [selectedProductId, setSelectedProductId] = useState(products[0]?.id || '');
  const [productName, setProductName] = useState(products[0]?.name || '');
  const [largeBaggageCount, setLargeBaggageCount] = useState(0);
  const [baggageType, setBaggageType] = useState<'Carton' | 'Bora' | 'Crate'>('Carton');
  const [baggageCount, setBaggageCount] = useState(0);
  const [unitsPerBaggage, setUnitsPerBaggage] = useState(products[0]?.cartonCapacity || 0);
  const [pricePerCarton, setPricePerCarton] = useState(0);
  const [pricePerProduct, setPricePerProduct] = useState(products[0]?.costPrice || 0);
  const [transportLR, setTransportLR] = useState('');
  const [dispatchedDate, setDispatchedDate] = useState(new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (targetAdmin) {
      setSelectedAdminId(targetAdmin.id);
    } else if (stateAdmins.length > 0 && !selectedAdminId) {
      setSelectedAdminId(stateAdmins[0].id);
    }
  }, [targetAdmin, stateAdmins]);

  const handleProductSelect = (prodId: string) => {
    setSelectedProductId(prodId);
    const found = products.find(p => p.id === prodId);
    if (found) {
      setProductName(found.name);
      setUnitsPerBaggage(found.cartonCapacity || 48);
      setPricePerProduct(found.costPrice || 65);
      setPricePerCarton((found.cartonCapacity || 48) * (found.costPrice || 65));
    }
  };

  if (!isOpen) return null;

  const currentAdmin = stateAdmins.find(a => a.id === selectedAdminId) || targetAdmin || stateAdmins[0];

  // Auto Calculations
  const totalUnits = baggageCount * unitsPerBaggage;
  const totalCostValue = baggageCount * pricePerCarton;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentAdmin) return;

    dispatchStockToAdmin({
      adminId: currentAdmin.id,
      adminName: currentAdmin.name,
      state: currentAdmin.state || 'State Territory Hub',
      productName,
      largeBaggageCount: Number(largeBaggageCount),
      baggageType,
      baggageCount: Number(baggageCount),
      unitsPerBaggage: Number(unitsPerBaggage),
      pricePerCarton: Number(pricePerCarton),
      pricePerProduct: Number(pricePerProduct),
      totalUnits,
      totalCostValue,
      transportLR,
      dispatchedDate,
      status: 'dispatched',
      notes
    });

    onClose();
  };

  return createPortal(
    <div
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-5 pb-20 sm:pb-5 bg-transparent overflow-y-auto animate-fade-in"
    >
      <div className="bg-white rounded-3xl border-2 border-[#D8CFEA] shadow-[0_24px_70px_-12px_rgba(109,40,217,0.28)] w-full max-w-2xl overflow-hidden my-auto relative">
        {/* Header */}
        <div className="px-6 py-4 bg-[#FAF6F0] border-b border-[#E5DDD0] text-[#111111] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#6D28D9] text-white flex items-center justify-center">
              <Package className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#111111]">
                Dispatch Factory Stock to Super Distributor
              </h3>
              <p className="text-[11px] text-[#52525B]">
                Specify large baggage, carton/bora breakdown, units per bag & wholesale pricing
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-white border border-[#E5DDD0] text-[#52525B] hover:text-[#111111] hover:bg-[#EFE8DC] transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto text-xs">
          {/* Admin & Product selection */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="text-[11px] font-bold text-slate-700 block mb-1">
                Recipient State Admin / C&F Hub <span className="text-rose-500">*</span>
              </label>
              <select
                value={selectedAdminId}
                onChange={e => setSelectedAdminId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 font-semibold focus:outline-none focus:border-purple-500"
              >
                {stateAdmins.map(admin => (
                  <option key={admin.id} value={admin.id}>
                    {admin.name} — {admin.state || 'State Hub'}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-700 block mb-1">
                Select Product SKU <span className="text-rose-500">*</span>
              </label>
              <select
                value={selectedProductId}
                onChange={e => handleProductSelect(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 font-semibold focus:outline-none focus:border-purple-500"
              >
                {products.map(p => (
                  <option key={p.id} value={p.id}>
                    {p.name} (Factory Stock: {p.warehouseStock || 0} pcs)
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="text-[11px] font-bold text-slate-700 block mb-1">
              Custom Product / Brand Name (or as selected above)
            </label>
            <input
              type="text"
              required
              value={productName}
              onChange={e => setProductName(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 font-semibold focus:outline-none focus:border-purple-500"
            />
          </div>

          {/* Baggage & Carton Breakdown */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
            <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
              <Boxes className="w-3.5 h-3.5 text-purple-600" />
              <span>Baggage & Packaging Breakdown (Carton / Bora / Crates)</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-[11px] font-bold text-slate-700 block mb-1">
                  Number of Large Baggage
                </label>
                <input
                  type="number"
                  required
                  value={largeBaggageCount}
                  onChange={e => setLargeBaggageCount(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-900 font-mono font-bold focus:outline-none focus:border-purple-500"
                />
                <span className="text-[10px] text-slate-400">Master Wooden Crates / Pallets</span>
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-700 block mb-1">
                  Baggage Package Type
                </label>
                <select
                  value={baggageType}
                  onChange={e => setBaggageType(e.target.value as 'Carton' | 'Bora' | 'Crate')}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-900 font-semibold focus:outline-none focus:border-purple-500"
                >
                  <option value="Carton">Carton Box</option>
                  <option value="Bora">Bora / Gunny Bag</option>
                  <option value="Crate">Industrial Crate</option>
                </select>
                <span className="text-[10px] text-slate-400">Unit packaging style</span>
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-700 block mb-1">
                  Number of Baggage (Count)
                </label>
                <input
                  type="number"
                  required
                  value={baggageCount}
                  onChange={e => setBaggageCount(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-900 font-mono font-bold focus:outline-none focus:border-purple-500"
                />
                <span className="text-[10px] text-slate-400">Individual boxes/bags</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              <div>
                <label className="text-[11px] font-bold text-slate-700 block mb-1">
                  Units Per Baggage
                </label>
                <input
                  type="number"
                  required
                  value={unitsPerBaggage}
                  onChange={e => setUnitsPerBaggage(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-900 font-mono font-bold focus:outline-none focus:border-purple-500"
                />
                <span className="text-[10px] text-slate-400">Pieces inside 1 bag/box</span>
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-700 block mb-1">
                  Price Per Carton / Bag (₹)
                </label>
                <input
                  type="number"
                  required
                  value={pricePerCarton}
                  onChange={e => {
                    const cartonPrice = Number(e.target.value);
                    setPricePerCarton(cartonPrice);
                    if (unitsPerBaggage > 0) {
                      setPricePerProduct(Number((cartonPrice / unitsPerBaggage).toFixed(2)));
                    }
                  }}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-900 font-mono font-bold focus:outline-none focus:border-purple-500"
                />
                <span className="text-[10px] text-slate-400">Cost value per container</span>
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-700 block mb-1">
                  Derived Price Per Unit (₹)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={pricePerProduct}
                  onChange={e => setPricePerProduct(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-900 font-mono font-bold focus:outline-none focus:border-purple-500"
                />
                <span className="text-[10px] text-slate-400">Unit base price</span>
              </div>
            </div>
          </div>

          {/* Automatic Calculation Summary */}
          <div className="p-4 rounded-2xl bg-purple-50 border border-purple-200 text-purple-950 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-purple-700 shrink-0" />
              <div>
                <div className="font-bold text-xs">Calculated Total Shipment Volume:</div>
                <div className="text-[11px] text-purple-800">
                  {baggageCount} {baggageType}s × {unitsPerBaggage} pcs = <strong className="font-mono">{totalUnits.toLocaleString('en-IN')} Units</strong>
                </div>
              </div>
            </div>

            <div className="text-right">
              <div className="text-[11px] font-semibold text-purple-800">Total Dispatch Valuation:</div>
              <div className="text-base font-black font-mono text-purple-900">
                ₹{totalCostValue.toLocaleString('en-IN')}
              </div>
            </div>
          </div>

          {/* Transport & Notes */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="text-[11px] font-bold text-slate-700 block mb-1">
                Transport / Freight Lorry Receipt (LR) #
              </label>
              <input
                type="text"
                value={transportLR}
                onChange={e => setTransportLR(e.target.value)}
                placeholder="e.g. VRL-TR-998822"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 font-mono font-semibold focus:outline-none focus:border-purple-500"
              />
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-700 block mb-1">
                Dispatch Date
              </label>
              <input
                type="date"
                value={dispatchedDate}
                onChange={e => setDispatchedDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 font-mono font-semibold focus:outline-none focus:border-purple-500"
              />
            </div>
          </div>

          <div>
            <label className="text-[11px] font-bold text-slate-700 block mb-1">
              Dispatch Authorization Notes / Instructions
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={e => setNotes(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 focus:outline-none focus:border-purple-500"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-semibold transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold shadow-md shadow-purple-600/30 flex items-center gap-1.5 transition"
            >
              <Truck className="w-4 h-4" />
              <span>Authorize & Dispatch Stock</span>
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
};
