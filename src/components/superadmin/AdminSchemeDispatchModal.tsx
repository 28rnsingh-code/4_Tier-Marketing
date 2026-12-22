import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, Gift, Boxes, CheckCircle2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { User, Scheme } from '../../types';

interface AdminSchemeDispatchModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetAdmin?: User | null;
}

export const AdminSchemeDispatchModal: React.FC<AdminSchemeDispatchModalProps> = ({
  isOpen,
  onClose,
  targetAdmin
}) => {
  const { users, schemes, dispatchSchemeToAdmin } = useApp();

  const stateAdmins = users.filter(u => u.role === 'admin');

  const [selectedAdminId, setSelectedAdminId] = useState(targetAdmin?.id || (stateAdmins[0]?.id || ''));
  const [selectedSchemeId, setSelectedSchemeId] = useState(schemes[0]?.id || '');
  const [schemeName, setSchemeName] = useState(schemes[0]?.name || '');
  const [productName, setProductName] = useState(schemes[0]?.rewardDescription || '');
  const [largeBaggageCount, setLargeBaggageCount] = useState(0);
  const [baggageType, setBaggageType] = useState<'Carton' | 'Bora' | 'Crate'>('Carton');
  const [baggageCount, setBaggageCount] = useState(0);
  const [unitsPerBaggage, setUnitsPerBaggage] = useState(0);
  const [pricePerCarton, setPricePerCarton] = useState(0);
  const [pricePerProduct, setPricePerProduct] = useState(0);
  const [allocatedBudget, setAllocatedBudget] = useState(0);
  const [allocatedDate, setAllocatedDate] = useState(new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (targetAdmin) {
      setSelectedAdminId(targetAdmin.id);
    } else if (stateAdmins.length > 0 && !selectedAdminId) {
      setSelectedAdminId(stateAdmins[0].id);
    }
  }, [targetAdmin, stateAdmins]);

  const handleSchemeSelect = (schId: string) => {
    setSelectedSchemeId(schId);
    const found = schemes.find(s => s.id === schId);
    if (found) {
      setSchemeName(found.name);
      setProductName(found.rewardDescription);
      setPricePerProduct(found.costPerUnit || 15);
      setPricePerCarton((found.costPerUnit || 15) * unitsPerBaggage);
      setAllocatedBudget(baggageCount * (found.costPerUnit || 15) * unitsPerBaggage);
    }
  };

  if (!isOpen) return null;

  const currentAdmin = stateAdmins.find(a => a.id === selectedAdminId) || targetAdmin || stateAdmins[0];
  const totalUnits = baggageCount * unitsPerBaggage;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentAdmin) return;

    dispatchSchemeToAdmin({
      adminId: currentAdmin.id,
      adminName: currentAdmin.name,
      state: currentAdmin.state || 'State Territory Hub',
      schemeName,
      productName,
      largeBaggageCount: Number(largeBaggageCount),
      baggageType,
      baggageCount: Number(baggageCount),
      unitsPerBaggage: Number(unitsPerBaggage),
      pricePerCarton: Number(pricePerCarton),
      pricePerProduct: Number(pricePerProduct),
      totalUnits,
      allocatedBudget: Number(allocatedBudget) || (baggageCount * pricePerCarton),
      allocatedDate,
      status: 'allocated',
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
              <Gift className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#111111]">
                Dispatch Promotional Scheme Baggage to Super Distributor
              </h3>
              <p className="text-[11px] text-[#52525B]">
                Allocate free incentive stock, promotional carton/bora merchandise, and scheme value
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
          {/* Admin & Scheme Name */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="text-[11px] font-bold text-slate-700 block mb-1">
                Target State Admin / C&F Hub <span className="text-rose-500">*</span>
              </label>
              <select
                value={selectedAdminId}
                onChange={e => setSelectedAdminId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 font-semibold focus:outline-none focus:border-indigo-500"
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
                Select Scheme Template <span className="text-rose-500">*</span>
              </label>
              <select
                value={selectedSchemeId}
                onChange={e => handleSchemeSelect(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 font-semibold focus:outline-none focus:border-indigo-500"
              >
                {schemes.map(s => (
                  <option key={s.id} value={s.id}>
                    {s.name} (Stock: {s.warehouseStock || 0} units)
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="text-[11px] font-bold text-slate-700 block mb-1">
                Scheme Campaign Title <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={schemeName}
                onChange={e => setSchemeName(e.target.value)}
                placeholder="e.g. Retailer Counter Pen Scheme"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 font-semibold focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-700 block mb-1">
                Promotional Reward Merchandise Description
              </label>
              <input
                type="text"
                value={productName}
                onChange={e => setProductName(e.target.value)}
                placeholder="e.g. 1 Executive Ballpoint Pen"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 font-semibold focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          {/* Baggage Breakdown */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
            <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
              <Boxes className="w-3.5 h-3.5 text-indigo-600" />
              <span>Promotional Material Packaging Breakdown</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-[11px] font-bold text-slate-700 block mb-1">
                  Large Crates / Master Cartons
                </label>
                <input
                  type="number"
                  required
                  value={largeBaggageCount}
                  onChange={e => setLargeBaggageCount(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-900 font-mono font-bold focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-700 block mb-1">
                  Baggage Package Style
                </label>
                <select
                  value={baggageType}
                  onChange={e => setBaggageType(e.target.value as 'Carton' | 'Bora' | 'Crate')}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-900 font-semibold focus:outline-none focus:border-indigo-500"
                >
                  <option value="Carton">Carton Box</option>
                  <option value="Bora">Bora / Gunny Bag</option>
                  <option value="Crate">Merchandise Crate</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-700 block mb-1">
                  Number of Baggage (Count)
                </label>
                <input
                  type="number"
                  required
                  value={baggageCount}
                  onChange={e => {
                    const count = Number(e.target.value);
                    setBaggageCount(count);
                    setAllocatedBudget(count * pricePerCarton);
                  }}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-900 font-mono font-bold focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              <div>
                <label className="text-[11px] font-bold text-slate-700 block mb-1">
                  Promo Units Per Baggage
                </label>
                <input
                  type="number"
                  required
                  value={unitsPerBaggage}
                  onChange={e => setUnitsPerBaggage(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-900 font-mono font-bold focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-700 block mb-1">
                  Cost Per Baggage (₹)
                </label>
                <input
                  type="number"
                  value={pricePerCarton}
                  onChange={e => {
                    const cartonPrice = Number(e.target.value);
                    setPricePerCarton(cartonPrice);
                    setAllocatedBudget(baggageCount * cartonPrice);
                    if (unitsPerBaggage > 0) {
                      setPricePerProduct(Number((cartonPrice / unitsPerBaggage).toFixed(2)));
                    }
                  }}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-900 font-mono font-bold focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-700 block mb-1">
                  Allocated Scheme Budget (₹)
                </label>
                <input
                  type="number"
                  value={allocatedBudget}
                  onChange={e => setAllocatedBudget(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-900 font-mono font-bold focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>
          </div>

          {/* Summary Box */}
          <div className="p-4 rounded-2xl bg-indigo-50 border border-indigo-200 text-indigo-950 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-indigo-700 shrink-0" />
              <div>
                <div className="font-bold text-xs">Total Promotional Merchandise:</div>
                <div className="text-[11px] text-indigo-800">
                  {baggageCount} {baggageType}s × {unitsPerBaggage} pcs = <strong className="font-mono">{totalUnits.toLocaleString('en-IN')} Promo Items</strong>
                </div>
              </div>
            </div>

            <div className="text-right">
              <div className="text-[11px] font-semibold text-indigo-800">Budgeted Cost:</div>
              <div className="text-base font-black font-mono text-indigo-900">
                ₹{allocatedBudget.toLocaleString('en-IN')}
              </div>
            </div>
          </div>

          {/* Allocation Date & Notes */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="text-[11px] font-bold text-slate-700 block mb-1">
                Allocation Date
              </label>
              <input
                type="date"
                value={allocatedDate}
                onChange={e => setAllocatedDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 font-mono font-semibold focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-700 block mb-1">
                Scheme Allocation Directives
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={e => setNotes(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 focus:outline-none focus:border-indigo-500"
              />
            </div>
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
              className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold shadow-md shadow-indigo-600/30 flex items-center gap-1.5 transition"
            >
              <Gift className="w-4 h-4" />
              <span>Authorize & Allocate Scheme</span>
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
};
