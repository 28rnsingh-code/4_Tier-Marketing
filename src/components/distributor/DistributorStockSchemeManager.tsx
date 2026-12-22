import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { useApp } from '../../context/AppContext';
import { Product, Scheme } from '../../types';
import {
  Package,
  Gift,
  Plus,
  Send,
  Users,
  CheckCircle2,
  AlertCircle,
  X,
  RotateCcw,
  Boxes,
  Truck,
  TrendingUp,
  Clock
} from 'lucide-react';

interface DistributorStockSchemeManagerProps {
  distributorId: string;
}

export const DistributorStockSchemeManager: React.FC<DistributorStockSchemeManagerProps> = ({ distributorId }) => {
  const {
    products,
    schemes,
    users,
    stocksAllocatedToExecutives,
    schemesAllocatedToExecutives,
    stockDispatchesToDistributors,
    schemeDispatchesToDistributors,
    allocateStockToExecutive,
    allocateSchemeToExecutive,
    showToast
  } = useApp();

  const [activeTab, setActiveTab] = useState<'warehouse_stock' | 'stock' | 'scheme'>('warehouse_stock');
  const [isStockModalOpen, setIsStockModalOpen] = useState(false);
  const [isSchemeModalOpen, setIsSchemeModalOpen] = useState(false);

  // Form states
  const [selectedExecId, setSelectedExecId] = useState('');
  const [selectedProdId, setSelectedProdId] = useState('');
  const [qtyIssued, setQtyIssued] = useState(50);

  const [selectedSchemeExecId, setSelectedSchemeExecId] = useState('');
  const [selectedSchemeId, setSelectedSchemeId] = useState('');
  const [schemeUnits, setSchemeUnits] = useState(20);

  const execs = users.filter(u => u.role === 'sales_executive' && u.distributorId === distributorId);
  const myStocks = stocksAllocatedToExecutives.filter(s => s.distributorId === distributorId);
  const mySchemes = schemesAllocatedToExecutives.filter(s => s.distributorId === distributorId);
  const myInboundStock = stockDispatchesToDistributors.filter(d => d.distributorId === distributorId);
  const myInboundSchemes = schemeDispatchesToDistributors.filter(s => s.distributorId === distributorId);

  const openStockModalForProduct = (prod?: Product) => {
    setSelectedExecId(execs[0]?.id || '');
    setSelectedProdId(prod?.id || products[0]?.id || '');
    setQtyIssued(50);
    setIsStockModalOpen(true);
  };

  const openSchemeModalForScheme = (sch?: Scheme) => {
    setSelectedSchemeExecId(execs[0]?.id || '');
    setSelectedSchemeId(sch?.id || schemes[0]?.id || '');
    setSchemeUnits(20);
    setIsSchemeModalOpen(true);
  };

  const handleStockSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const exec = execs.find(ex => ex.id === selectedExecId) || execs[0];
    const prod = products.find(p => p.id === selectedProdId) || products[0];
    if (!exec || !prod) {
      showToast('Add a Sales Executive and Product SKU before issuing stock.');
      return;
    }

    allocateStockToExecutive({
      distributorId,
      executiveId: exec.id,
      executiveName: exec.name,
      productId: prod.id,
      productName: prod.name,
      quantityIssued: Number(qtyIssued),
      quantitySold: 0,
      quantityReturned: 0,
      currentStockInHand: Number(qtyIssued),
      dateIssued: new Date().toISOString().split('T')[0],
      status: 'active'
    });

    setIsStockModalOpen(false);
  };

  const handleSchemeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const exec = execs.find(ex => ex.id === selectedSchemeExecId) || execs[0];
    const sch = schemes.find(s => s.id === selectedSchemeId) || schemes[0];
    if (!exec || !sch) {
      showToast('Add a Sales Executive and Scheme before allocating promotional units.');
      return;
    }

    allocateSchemeToExecutive({
      distributorId,
      executiveId: exec.id,
      schemeId: sch.id,
      schemeName: sch.name,
      quantityUnits: Number(schemeUnits),
      distributedUnits: 0,
      remainingUnits: Number(schemeUnits),
      date: new Date().toISOString().split('T')[0]
    });

    setIsSchemeModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header bar */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Boxes className="w-5 h-5 text-amber-600" />
            <h2 className="text-base font-bold text-slate-900">
              Distributor Warehouse Stock & Route Dispatches
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage local warehouse inventory, issue route merchandise to field reps, and monitor real-time bag/carton stock.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => openStockModalForProduct()}
            className="px-4 py-2 bg-[#6D28D9] hover:bg-[#5B21B6] text-white rounded-xl text-xs font-semibold shadow-md shadow-purple-600/20 flex items-center gap-1.5 transition"
          >
            <Package className="w-4 h-4" />
            <span>Issue Route Stock to Exec</span>
          </button>

          <button
            onClick={() => openSchemeModalForScheme()}
            className="px-4 py-2 bg-[#FAF6F0] hover:bg-[#F3ECE1] text-[#6D28D9] border border-[#DDD6FE] rounded-xl text-xs font-semibold flex items-center gap-1.5 transition"
          >
            <Gift className="w-4 h-4" />
            <span>Allocate Scheme to Exec</span>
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
          <span>Distributor Warehouse Stock ({products.length} SKUs)</span>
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
          <span>Executive Stock in Hand ({myStocks.length})</span>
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
          <span>Schemes in Hand ({mySchemes.length})</span>
        </button>
      </div>

      {/* TAB 1: DISTRIBUTOR WAREHOUSE STOCK STATUS */}
      {activeTab === 'warehouse_stock' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Distributor Warehouse Physical Stock Inventory
                </h3>
                <p className="text-xs text-slate-500">
                  Total SKU quantities received from State Admin Hub and ready for local retail distribution
                </p>
              </div>
              <span className="text-xs font-mono font-bold text-amber-900 bg-amber-50 px-2.5 py-1 rounded-xl">
                Warehouse Units: {products.reduce((s, p) => s + (p.distributorWarehouseStock || 0), 0)} pcs
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {products.map(prod => (
                <div
                  key={prod.id}
                  className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-white hover:border-amber-300 transition space-y-3"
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
                    <span className="text-xs font-mono font-bold text-slate-900">
                      ₹{prod.distributorPrice} DP
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200/60 text-xs">
                    <div>
                      <span className="text-[10px] text-slate-500 block">Warehouse Stock:</span>
                      <span className="text-base font-black font-mono text-amber-900">
                        {(prod.distributorWarehouseStock || 0).toLocaleString('en-IN')} pcs
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 block">Field Reps Stock:</span>
                      <span className="text-xs font-mono font-bold text-emerald-700">
                        {(prod.fieldRepStock || 0).toLocaleString('en-IN')} pcs
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={() => openStockModalForProduct(prod)}
                    className="w-full py-2 rounded-xl bg-amber-50 hover:bg-amber-600 text-amber-800 hover:text-white text-xs font-bold transition flex items-center justify-center gap-1 border border-amber-200 hover:border-transparent"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Issue Stock to Field Rep</span>
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Schemes Overview */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Promotional Incentives & Free Scheme Stock
                </h3>
                <p className="text-xs text-slate-500">
                  Promotional goods allocated to this distributor for retailer loyalty campaigns
                </p>
              </div>
              <span className="text-xs font-mono font-bold text-purple-900 bg-purple-50 px-2.5 py-1 rounded-xl">
                {schemes.length} Schemes Available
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
                      Target: <strong className="text-slate-900">{sch.targetQty} units</strong>
                    </span>
                    <button
                      onClick={() => openSchemeModalForScheme(sch)}
                      className="px-3 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold transition flex items-center gap-1 shadow-sm"
                    >
                      <Gift className="w-3 h-3" />
                      <span>Issue to Sales Rep</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: STOCKS ALLOCATED TO EXECS */}
      {activeTab === 'stock' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase font-semibold border-b border-slate-100">
                <tr>
                  <th className="py-3 px-4">Sales Executive</th>
                  <th className="py-3 px-4">Product Name</th>
                  <th className="py-3 px-4">Quantity Issued</th>
                  <th className="py-3 px-4">Quantity Sold</th>
                  <th className="py-3 px-4">Returned</th>
                  <th className="py-3 px-4">Stock in Hand</th>
                  <th className="py-3 px-4">Date Issued</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {myStocks.map(item => (
                  <tr key={item.id} className="hover:bg-slate-50/80 transition">
                    <td className="py-3.5 px-4 font-semibold text-slate-900">{item.executiveName}</td>
                    <td className="py-3.5 px-4 font-medium">{item.productName}</td>
                    <td className="py-3.5 px-4 font-bold text-slate-800">{item.quantityIssued} units</td>
                    <td className="py-3.5 px-4 text-emerald-600 font-bold">{item.quantitySold} units</td>
                    <td className="py-3.5 px-4 text-slate-500">{item.quantityReturned} units</td>
                    <td className="py-3.5 px-4 font-mono font-bold text-amber-700 bg-amber-50/50">
                      {item.currentStockInHand} units
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-500">{item.dateIssued}</td>
                    <td className="py-3.5 px-4">
                      <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700">
                        {item.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: SCHEMES ALLOCATED TO EXECS */}
      {activeTab === 'scheme' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase font-semibold border-b border-slate-100">
                <tr>
                  <th className="py-3 px-4">Sales Executive</th>
                  <th className="py-3 px-4">Scheme Title</th>
                  <th className="py-3 px-4">Allocated Promo Units</th>
                  <th className="py-3 px-4">Distributed to Retailers</th>
                  <th className="py-3 px-4">Remaining Units</th>
                  <th className="py-3 px-4">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {mySchemes.map(sch => (
                  <tr key={sch.id} className="hover:bg-slate-50/80 transition">
                    <td className="py-3.5 px-4 font-semibold text-slate-900">{sch.schemeName}</td>
                    <td className="py-3.5 px-4">{sch.schemeName}</td>
                    <td className="py-3.5 px-4 font-bold text-purple-900">{sch.quantityUnits} units</td>
                    <td className="py-3.5 px-4 text-emerald-600 font-semibold">{sch.distributedUnits} units</td>
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-900 bg-purple-50/50">
                      {sch.remainingUnits} units
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-500">{sch.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal: Issue Stock */}
      {isStockModalOpen && createPortal(
        <div
          onClick={(e) => { if (e.target === e.currentTarget) setIsStockModalOpen(false); }}
          className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-5 pb-20 sm:pb-5 bg-transparent overflow-y-auto animate-fade-in"
        >
          <div className="bg-white rounded-3xl shadow-2xl border-2 border-slate-300 max-w-md w-full overflow-hidden my-auto relative">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <h3 className="text-sm font-bold text-slate-900">Issue Route Stock to Sales Executive</h3>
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
                  Select Sales Executive
                </label>
                <select
                  value={selectedExecId}
                  onChange={e => setSelectedExecId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-500 bg-white"
                  required
                >
                  {execs.map(ex => (
                    <option key={ex.id} value={ex.id}>
                      {ex.name} ({ex.assignedArea})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Select Product
                </label>
                <select
                  value={selectedProdId}
                  onChange={e => setSelectedProdId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-500 bg-white"
                  required
                >
                  {products.map(p => (
                    <option key={p.id} value={p.id}>
                      {p.name} (Distr Stock: {p.distributorWarehouseStock || 0} pcs)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Quantity to Handover (Units)
                </label>
                <input
                  type="number"
                  min="5"
                  step="5"
                  value={qtyIssued}
                  onChange={e => setQtyIssued(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono font-bold"
                  required
                />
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
                  className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-semibold shadow-md shadow-amber-600/20"
                >
                  Issue Stock to Executive
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}

      {/* Modal: Allocate Scheme */}
      {isSchemeModalOpen && createPortal(
        <div
          onClick={(e) => { if (e.target === e.currentTarget) setIsSchemeModalOpen(false); }}
          className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-5 pb-20 sm:pb-5 bg-transparent overflow-y-auto animate-fade-in"
        >
          <div className="bg-white rounded-3xl shadow-2xl border-2 border-slate-300 max-w-md w-full overflow-hidden my-auto relative">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <h3 className="text-sm font-bold text-slate-900">Allocate Scheme to Sales Executive</h3>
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
                  Select Sales Executive
                </label>
                <select
                  value={selectedSchemeExecId}
                  onChange={e => setSelectedSchemeExecId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-purple-500 bg-white"
                  required
                >
                  {execs.map(ex => (
                    <option key={ex.id} value={ex.id}>
                      {ex.name} ({ex.assignedArea})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Select Scheme
                </label>
                <select
                  value={selectedSchemeId}
                  onChange={e => setSelectedSchemeId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-purple-500 bg-white"
                  required
                >
                  {schemes.map(s => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.rewardDescription})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Allocated Reward Units (Pens, Soaps, etc.)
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
                  className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-semibold shadow-md shadow-purple-600/20"
                >
                  Allocate Scheme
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
