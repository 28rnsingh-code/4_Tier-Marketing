import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { useApp } from '../../context/AppContext';
import { Product, Scheme } from '../../types';
import {
  Package,
  Gift,
  Plus,
  Send,
  Building2,
  CheckCircle2,
  AlertTriangle,
  Clock,
  X,
  FileCheck,
  Boxes,
  Truck,
  Sparkles,
  ArrowRight,
  TrendingUp
} from 'lucide-react';

export const StockSchemeDispatch: React.FC = () => {
  const {
    currentUser,
    products,
    schemes,
    users,
    stockDispatchesToDistributors,
    schemeDispatchesToDistributors,
    dispatchStockToDistributor,
    dispatchSchemeToDistributor,
    updateStockDispatchStatus,
    showToast
  } = useApp();

  const [activeTab, setActiveTab] = useState<'warehouse_stock' | 'stock' | 'scheme'>('warehouse_stock');
  const [isStockModalOpen, setIsStockModalOpen] = useState(false);
  const [isSchemeModalOpen, setIsSchemeModalOpen] = useState(false);

  // Stock Form
  const [selectedDistributorId, setSelectedDistributorId] = useState('');
  const [selectedProductId, setSelectedProductId] = useState('');
  const [quantity, setQuantity] = useState(100);

  // Scheme Form
  const [selectedSchemeDistributorId, setSelectedSchemeDistributorId] = useState('');
  const [selectedSchemeId, setSelectedSchemeId] = useState('');
  const [schemeUnits, setSchemeUnits] = useState(50);

  const distributors = users.filter(u => u.role === 'distributor');

  const openStockModalForProduct = (prod?: Product) => {
    setSelectedDistributorId(distributors[0]?.id || '');
    setSelectedProductId(prod?.id || products[0]?.id || '');
    setQuantity(100);
    setIsStockModalOpen(true);
  };

  const openSchemeModalForScheme = (sch?: Scheme) => {
    setSelectedSchemeDistributorId(distributors[0]?.id || '');
    setSelectedSchemeId(sch?.id || schemes[0]?.id || '');
    setSchemeUnits(50);
    setIsSchemeModalOpen(true);
  };

  const handleStockSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const dist = distributors.find(d => d.id === selectedDistributorId) || distributors[0];
    const prod = products.find(p => p.id === selectedProductId) || products[0];
    if (!dist || !prod) {
      showToast('Add a Regional Distributor and Product SKU before dispatching stock.');
      return;
    }

    dispatchStockToDistributor({
      adminId: currentUser.id,
      distributorId: dist.id,
      distributorName: dist.name,
      productId: prod.id,
      productName: prod.name,
      quantity: Number(quantity),
      unitCost: prod.costPrice,
      totalValue: Number(quantity) * prod.costPrice,
      dispatchedDate: new Date().toISOString().split('T')[0],
      status: 'in_transit'
    });

    setIsStockModalOpen(false);
  };

  const handleSchemeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const dist = distributors.find(d => d.id === selectedSchemeDistributorId) || distributors[0];
    const sch = schemes.find(s => s.id === selectedSchemeId) || schemes[0];
    if (!dist || !sch) {
      showToast('Add a Regional Distributor and Scheme before allocating promotional units.');
      return;
    }

    dispatchSchemeToDistributor({
      adminId: currentUser.id,
      distributorId: dist.id,
      distributorName: dist.name,
      schemeId: sch.id,
      schemeName: sch.name,
      allocatedUnits: Number(schemeUnits),
      allocatedBudget: Number(schemeUnits) * sch.costPerUnit,
      date: new Date().toISOString().split('T')[0],
      status: 'active'
    });

    setIsSchemeModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <Boxes className="w-5 h-5 text-blue-600" />
            <h2 className="text-base font-bold text-slate-900">
              State C&F Warehouse Stock & Distributor Dispatches
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage State C&F physical warehouse stock, authorize shipments to local distributors, and allocate merchandising schemes.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => openStockModalForProduct()}
            className="px-4 py-2 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-xs font-semibold shadow-md shadow-purple-500/20 flex items-center gap-1.5 transition"
          >
            <Send className="w-4 h-4" />
            <span>Dispatch New Stock</span>
          </button>

          <button
            onClick={() => openSchemeModalForScheme()}
            className="px-4 py-2 rounded-xl bg-[#FAF6F0] hover:bg-[#F3ECE1] text-[#6D28D9] border border-[#DDD6FE] text-xs font-semibold flex items-center gap-1.5 transition"
          >
            <Gift className="w-4 h-4" />
            <span>Allocate Scheme</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-[#EFE8DC] pb-2 flex-wrap">
        <button
          onClick={() => setActiveTab('warehouse_stock')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
            activeTab === 'warehouse_stock'
              ? 'bg-[#6D28D9] text-white shadow-md shadow-purple-600/20'
              : 'bg-white text-[#52525B] hover:bg-[#FAF6F0] border border-[#E5DDD0]'
          }`}
        >
          <Boxes className="w-4 h-4" />
          <span>State C&F Warehouse Stock Status ({products.length} SKUs)</span>
        </button>

        <button
          onClick={() => setActiveTab('stock')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
            activeTab === 'stock'
              ? 'bg-[#6D28D9] text-white shadow-md shadow-purple-600/20'
              : 'bg-white text-[#52525B] hover:bg-[#FAF6F0] border border-[#E5DDD0]'
          }`}
        >
          <Package className="w-4 h-4" />
          <span>Stock Dispatches History ({stockDispatchesToDistributors.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('scheme')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
            activeTab === 'scheme'
              ? 'bg-[#6D28D9] text-white shadow-md shadow-purple-600/20'
              : 'bg-white text-[#52525B] hover:bg-[#FAF6F0] border border-[#E5DDD0]'
          }`}
        >
          <Gift className="w-4 h-4" />
          <span>Running Scheme Dispatches ({schemeDispatchesToDistributors.length})</span>
        </button>
      </div>

      {/* TAB 1: STATE C&F WAREHOUSE STOCK STATUS */}
      {activeTab === 'warehouse_stock' && (
        <div className="space-y-6">
          {/* Products Stock Grid */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  State C&F Depot Stock by Product SKU
                </h3>
                <p className="text-xs text-slate-500">
                  Current physical inventory in state depot ready for distributor fulfillment
                </p>
              </div>
              <span className="text-xs font-mono font-bold text-blue-900 bg-blue-50 px-2.5 py-1 rounded-xl">
                Total Available: {products.reduce((s, p) => s + (p.stateAdminWarehouseStock || 0), 0)} pcs
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {products.map(prod => (
                <div
                  key={prod.id}
                  className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-white hover:border-blue-300 transition space-y-3"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="font-bold text-slate-900 text-sm">{prod.name}</div>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span className="text-[10px] font-mono text-purple-700 bg-purple-50 px-1.5 py-0.5 rounded">
                          {prod.sku}
                        </span>
                        <span className="text-[10px] text-slate-500">{prod.category}</span>
                      </div>
                    </div>
                    <span className="text-xs font-mono font-bold text-slate-900">₹{prod.mrp} MRP</span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200/60 text-xs">
                    <div>
                      <span className="text-[10px] text-slate-500 block">State Warehouse Stock:</span>
                      <span className="text-base font-black font-mono text-blue-900">
                        {(prod.stateAdminWarehouseStock || 0).toLocaleString('en-IN')} pcs
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 block">Carton Capacity:</span>
                      <span className="text-xs font-mono font-bold text-slate-700">
                        {prod.cartonCapacity} pcs/box
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={() => openStockModalForProduct(prod)}
                    className="w-full py-2 rounded-xl bg-blue-50 hover:bg-blue-600 text-blue-700 hover:text-white text-xs font-bold transition flex items-center justify-center gap-1 border border-blue-200 hover:border-transparent"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Dispatch to Distributor</span>
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Schemes Stock Grid */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Promotional Incentive Schemes Available for Allocation
                </h3>
                <p className="text-xs text-slate-500">
                  Active merchandising incentives (pens, soaps, free goods) allocated to distributors
                </p>
              </div>
              <span className="text-xs font-mono font-bold text-purple-900 bg-purple-50 px-2.5 py-1 rounded-xl">
                {schemes.length} Active Schemes
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {schemes.map(sch => (
                <div
                  key={sch.id}
                  className="p-4 rounded-xl border border-purple-100 bg-purple-50/40 hover:bg-purple-50/80 transition space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Gift className="w-4 h-4 text-purple-600" />
                      <span className="font-bold text-slate-900 text-sm">{sch.name}</span>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-purple-200 text-purple-900 text-[10px] font-bold">
                      {sch.type.replace('_', ' ')}
                    </span>
                  </div>

                  <p className="text-xs text-slate-600">{sch.rewardDescription}</p>

                  <div className="flex items-center justify-between text-xs pt-2 border-t border-purple-200/60">
                    <span className="font-semibold text-slate-600">
                      Qualifying Order: <strong className="text-slate-900">{sch.targetQty} units</strong>
                    </span>
                    <button
                      onClick={() => openSchemeModalForScheme(sch)}
                      className="px-3 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold transition flex items-center gap-1 shadow-sm"
                    >
                      <Gift className="w-3 h-3" />
                      <span>Allocate to Distr</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: STOCK DISPATCHES */}
      {activeTab === 'stock' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase font-semibold border-b border-slate-100">
                <tr>
                  <th className="py-3 px-4">Dispatch No</th>
                  <th className="py-3 px-4">Distributor</th>
                  <th className="py-3 px-4">Product Name</th>
                  <th className="py-3 px-4">Quantity Sent</th>
                  <th className="py-3 px-4">Received Qty</th>
                  <th className="py-3 px-4">Total Value</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Status & Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {stockDispatchesToDistributors.map(item => {
                  const hasDiscrepancy = item.receivedQuantity !== undefined && item.receivedQuantity < item.quantity;

                  return (
                    <tr key={item.id} className="hover:bg-slate-50/80 transition">
                      <td className="py-3.5 px-4 font-mono font-bold text-blue-600">{item.dispatchNo}</td>
                      <td className="py-3.5 px-4 font-semibold text-slate-900">{item.distributorName}</td>
                      <td className="py-3.5 px-4 font-medium">{item.productName}</td>
                      <td className="py-3.5 px-4 font-bold text-slate-800">{item.quantity} units</td>
                      <td className="py-3.5 px-4 font-mono">
                        {item.receivedQuantity !== undefined ? (
                          <span className={hasDiscrepancy ? 'font-bold text-rose-600' : 'text-slate-800'}>
                            {item.receivedQuantity} units
                          </span>
                        ) : (
                          <span className="text-slate-400 italic">In transit</span>
                        )}
                        {item.mismatchReason && (
                          <div className="text-[10px] text-rose-600 truncate max-w-[140px]" title={item.mismatchReason}>
                            ⚠️ {item.mismatchReason}
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                        ₹{item.totalValue.toLocaleString('en-IN')}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-slate-500">{item.dispatchedDate}</td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <span
                            className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${
                              item.status === 'received'
                                ? 'bg-emerald-100 text-emerald-700'
                                : item.status === 'partially_received'
                                ? 'bg-rose-100 text-rose-700'
                                : 'bg-amber-100 text-amber-700'
                            }`}
                          >
                            {item.status.replace('_', ' ')}
                          </span>

                          {item.status === 'in_transit' && (
                            <button
                              onClick={() => updateStockDispatchStatus(item.id, 'received', item.quantity)}
                              className="px-2 py-0.5 rounded text-[11px] bg-blue-50 text-blue-700 font-semibold hover:bg-blue-100 border border-blue-200"
                            >
                              Confirm Receipt
                            </button>
                          )}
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

      {/* TAB 3: SCHEME DISPATCHES */}
      {activeTab === 'scheme' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase font-semibold border-b border-slate-100">
                <tr>
                  <th className="py-3 px-4">Scheme Allocation #</th>
                  <th className="py-3 px-4">Distributor</th>
                  <th className="py-3 px-4">Scheme Title</th>
                  <th className="py-3 px-4">Allocated Promo Units</th>
                  <th className="py-3 px-4">Budget Value</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {schemeDispatchesToDistributors.map(sch => (
                  <tr key={sch.id} className="hover:bg-slate-50/80 transition">
                    <td className="py-3.5 px-4 font-mono font-bold text-purple-600">{sch.dispatchNo}</td>
                    <td className="py-3.5 px-4 font-semibold text-slate-900">{sch.distributorName}</td>
                    <td className="py-3.5 px-4">{sch.schemeName}</td>
                    <td className="py-3.5 px-4 font-bold text-purple-900">{sch.allocatedUnits} units</td>
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                      ₹{sch.allocatedBudget.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-500">{sch.date}</td>
                    <td className="py-3.5 px-4">
                      <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700">
                        {sch.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Stock Dispatch Modal */}
      {isStockModalOpen && createPortal(
        <div
          onClick={(e) => { if (e.target === e.currentTarget) setIsStockModalOpen(false); }}
          className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-5 pb-20 sm:pb-5 bg-transparent overflow-y-auto animate-fade-in"
        >
          <div className="bg-white rounded-3xl shadow-2xl border-2 border-slate-300 max-w-md w-full overflow-hidden my-auto relative">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <h3 className="text-sm font-bold text-slate-900">Dispatch Product Stock to Distributor</h3>
              <button
                onClick={() => setIsStockModalOpen(false)}
                className="p-1 rounded-lg hover:bg-slate-200 text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleStockSubmit} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Select Target Distributor
                </label>
                <select
                  value={selectedDistributorId}
                  onChange={e => setSelectedDistributorId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                  required
                >
                  {distributors.map(d => (
                    <option key={d.id} value={d.id}>
                      {d.name} ({d.assignedArea})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Select Product to Dispatch
                </label>
                <select
                  value={selectedProductId}
                  onChange={e => setSelectedProductId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                  required
                >
                  {products.map(p => (
                    <option key={p.id} value={p.id}>
                      {p.name} (Warehouse Stock: {p.stateAdminWarehouseStock || 0} pcs | Cost: ₹{p.costPrice})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Quantity (Units/Cases)
                </label>
                <input
                  type="number"
                  min="10"
                  step="10"
                  value={quantity}
                  onChange={e => setQuantity(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono font-bold"
                  required
                />
              </div>

              <div className="p-3 bg-blue-50 rounded-xl border border-blue-100 text-blue-900">
                <div className="flex justify-between font-semibold">
                  <span>Estimated Total Dispatch Value:</span>
                  <span className="font-bold font-mono">
                    ₹{(
                      quantity *
                      (products.find(p => p.id === selectedProductId)?.costPrice || 60)
                    ).toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsStockModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold shadow-md shadow-blue-500/20"
                >
                  Authorize Shipment
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}

      {/* Scheme Dispatch Modal */}
      {isSchemeModalOpen && createPortal(
        <div
          onClick={(e) => { if (e.target === e.currentTarget) setIsSchemeModalOpen(false); }}
          className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-5 pb-20 sm:pb-5 bg-transparent overflow-y-auto animate-fade-in"
        >
          <div className="bg-white rounded-3xl shadow-2xl border-2 border-slate-300 max-w-md w-full overflow-hidden my-auto relative">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <h3 className="text-sm font-bold text-slate-900">Allocate Scheme to Distributor</h3>
              <button
                onClick={() => setIsSchemeModalOpen(false)}
                className="p-1 rounded-lg hover:bg-slate-200 text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSchemeSubmit} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Select Target Distributor
                </label>
                <select
                  value={selectedSchemeDistributorId}
                  onChange={e => setSelectedSchemeDistributorId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-purple-500 bg-white"
                  required
                >
                  {distributors.map(d => (
                    <option key={d.id} value={d.id}>
                      {d.name} ({d.assignedArea})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Select Scheme to Allocate
                </label>
                <select
                  value={selectedSchemeId}
                  onChange={e => setSelectedSchemeId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-purple-500 bg-white"
                  required
                >
                  {schemes.map(s => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.type.replace('_', ' ')})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Promotional Units / Vouchers Allocated
                </label>
                <input
                  type="number"
                  min="5"
                  step="5"
                  value={schemeUnits}
                  onChange={e => setSchemeUnits(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono font-bold"
                  required
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsSchemeModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-semibold shadow-md shadow-purple-500/20"
                >
                  Dispatch Scheme
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};
