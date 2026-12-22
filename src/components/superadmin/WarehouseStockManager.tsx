import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { useApp } from '../../context/AppContext';
import { Product, Scheme } from '../../types';
import {
  Boxes,
  Package,
  Gift,
  Plus,
  Truck,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Calculator,
  RefreshCw,
  Edit2,
  Trash2,
  Save,
  Search,
  Sparkles,
  Layers,
  ArrowRight,
  Info,
  Sliders
} from 'lucide-react';

interface WarehouseStockManagerProps {
  onOpenStockDispatch: (product?: Product) => void;
  onOpenSchemeDispatch: (scheme?: Scheme) => void;
}

export const WarehouseStockManager: React.FC<WarehouseStockManagerProps> = ({
  onOpenStockDispatch,
  onOpenSchemeDispatch
}) => {
  const {
    products,
    schemes,
    addProduct,
    updateProduct,
    deleteProduct,
    updateProductWarehouseStock,
    addScheme,
    updateScheme,
    deleteScheme,
    updateSchemeWarehouseStock,
    showToast
  } = useApp();

  const [activeSubTab, setActiveSubTab] = useState<'products' | 'schemes' | 'formula_engine'>('products');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  // Editing Product / Scheme inline or modal
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [editingProductStock, setEditingProductStock] = useState<number>(0);
  const [isAddProductModalOpen, setIsAddProductModalOpen] = useState(false);
  const [isAddSchemeModalOpen, setIsAddSchemeModalOpen] = useState(false);

  // New Product Form State
  const [newProdForm, setNewProdForm] = useState<Partial<Product>>({
    name: '',
    sku: '',
    category: 'Spices & Seasonings',
    mrp: 120,
    distributorPrice: 85,
    retailerPrice: 95,
    costPrice: 65,
    cartonCapacity: 48,
    warehouseStock: 1500,
    reorderLevel: 300,
    isFastMoving: true
  });

  // New Scheme Form State
  const [newSchemeForm, setNewSchemeForm] = useState<Partial<Scheme>>({
    name: '',
    type: 'free_product',
    targetQty: 25,
    rewardDescription: '',
    costPerUnit: 20,
    warehouseStock: 800,
    startDate: new Date().toISOString().split('T')[0],
    endDate: '2026-12-31',
    isActive: true
  });

  // Formula Simulator Controls
  const [leadTimeDays, setLeadTimeDays] = useState<number>(7);
  const [safetyBufferPct, setSafetyBufferPct] = useState<number>(20);
  const [avgDailyDepletionPerSku, setAvgDailyDepletionPerSku] = useState<number>(45);

  // Categories
  const categories = ['all', ...Array.from(new Set(products.map(p => p.category)))];

  // Filtered Products
  const filteredProducts = products.filter(p => {
    const matchesSearch =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.category.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || p.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // Filtered Schemes
  const filteredSchemes = schemes.filter(s =>
    s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.rewardDescription.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Aggregated Pipeline Totals
  const totalCentralWarehouseUnits = products.reduce((sum, p) => sum + (p.warehouseStock || 0), 0);
  const totalCentralWarehouseValue = products.reduce(
    (sum, p) => sum + (p.warehouseStock || 0) * (p.costPrice || 0),
    0
  );

  const totalStateAdminWarehouseUnits = products.reduce(
    (sum, p) => sum + (p.stateAdminWarehouseStock || 0),
    0
  );
  const totalStateAdminWarehouseValue = products.reduce(
    (sum, p) => sum + (p.stateAdminWarehouseStock || 0) * (p.costPrice || 0),
    0
  );

  const totalDistributorWarehouseUnits = products.reduce(
    (sum, p) => sum + (p.distributorWarehouseStock || 0),
    0
  );
  const totalDistributorWarehouseValue = products.reduce(
    (sum, p) => sum + (p.distributorWarehouseStock || 0) * (p.costPrice || 0),
    0
  );

  const totalFieldRepStockUnits = products.reduce((sum, p) => sum + (p.fieldRepStock || 0), 0);

  const totalPipelineUnits =
    totalCentralWarehouseUnits +
    totalStateAdminWarehouseUnits +
    totalDistributorWarehouseUnits +
    totalFieldRepStockUnits;

  const totalPipelineValue = products.reduce(
    (sum, p) =>
      sum +
      ((p.warehouseStock || 0) +
        (p.stateAdminWarehouseStock || 0) +
        (p.distributorWarehouseStock || 0) +
        (p.fieldRepStock || 0)) *
        (p.costPrice || 0),
    0
  );

  const totalSchemeWarehouseUnits = schemes.reduce((sum, s) => sum + (s.warehouseStock || 0), 0);
  const totalSchemeWarehouseBudget = schemes.reduce(
    (sum, s) => sum + (s.warehouseStock || 0) * (s.costPerUnit || 0),
    0
  );

  // Handlers for Product
  const handleSaveInlineStock = (id: string) => {
    updateProductWarehouseStock(id, editingProductStock);
    setEditingProductId(null);
  };

  const handleQuickAddStock = (product: Product, addAmount: number) => {
    const newStock = (product.warehouseStock || 0) + addAmount;
    updateProductWarehouseStock(product.id, newStock);
    showToast(`Added +${addAmount} units to ${product.name}! New stock: ${newStock}`);
  };

  const handleAddProductSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProdForm.name) return;
    addProduct(newProdForm);
    setIsAddProductModalOpen(false);
    setNewProdForm({
      name: '',
      sku: '',
      category: 'Spices & Seasonings',
      mrp: 120,
      distributorPrice: 85,
      retailerPrice: 95,
      costPrice: 65,
      cartonCapacity: 48,
      warehouseStock: 1500,
      reorderLevel: 300,
      isFastMoving: true
    });
  };

  const handleAddSchemeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSchemeForm.name) return;
    addScheme(newSchemeForm);
    setIsAddSchemeModalOpen(false);
    setNewSchemeForm({
      name: '',
      type: 'free_product',
      targetQty: 25,
      rewardDescription: '',
      costPerUnit: 20,
      warehouseStock: 800,
      startDate: new Date().toISOString().split('T')[0],
      endDate: '2026-12-31',
      isActive: true
    });
  };

  return (
    <div className="space-y-6">
      {/* SECTION HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white border border-[#E5DDD0] p-6 rounded-3xl shadow-sm">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-[#F5F3FF] border border-[#DDD6FE] flex items-center justify-center">
              <Boxes className="w-4 h-4 text-[#6D28D9]" />
            </div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#6D28D9]">
              Central Inventory & Master Warehouse System
            </span>
          </div>
          <h2 className="text-xl font-black text-[#111111]">Inbuilt Warehouse Stock Calculation & Pipeline Control</h2>
          <p className="text-xs text-[#71717A] max-w-2xl">
            Real-time stock computation across Factory Central Depots, State C&F Hubs, Distributor Warehouses, and Field Sales Reps with automated safety thresholds.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => setIsAddProductModalOpen(true)}
            className="px-4 py-2.5 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-xs font-bold shadow-md shadow-purple-600/20 flex items-center gap-1.5 transition"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Product SKU</span>
          </button>

          <button
            onClick={() => setIsAddSchemeModalOpen(true)}
            className="px-4 py-2.5 rounded-xl bg-[#FAF6F0] hover:bg-[#F3ECE1] text-[#6D28D9] border border-[#DDD6FE] text-xs font-bold flex items-center gap-1.5 transition"
          >
            <Gift className="w-4 h-4" />
            <span>Create Promotional Scheme</span>
          </button>
        </div>
      </div>

      {/* TOP INVENTORY KPI METRIC CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1: Central Factory Warehouse */}
        <div className="bg-white rounded-3xl p-5 border border-purple-200/80 shadow-sm relative overflow-hidden group hover:border-purple-300 transition">
          <div className="absolute top-0 right-0 w-24 h-24 bg-purple-50 rounded-full -mr-8 -mt-8 opacity-50 group-hover:scale-110 transition" />
          <div className="flex items-center justify-between text-xs text-purple-700 font-bold mb-2">
            <span className="flex items-center gap-1.5">
              <Package className="w-4 h-4 text-purple-600" />
              Central Factory Warehouse Stock
            </span>
            <span className="px-2 py-0.5 rounded-full bg-purple-100 text-purple-800 text-[10px]">Tier 1</span>
          </div>
          <div className="text-2xl font-black font-mono text-slate-900">
            {totalCentralWarehouseUnits.toLocaleString('en-IN')}{' '}
            <span className="text-xs font-semibold text-slate-500">units</span>
          </div>
          <div className="text-xs text-purple-900 font-mono font-bold mt-1">
            Valuation: ₹{totalCentralWarehouseValue.toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] text-slate-500 mt-2 flex items-center gap-1">
            <span>Formula:</span>
            <span className="font-mono text-slate-700">Initial + Production − State Dispatches</span>
          </div>
        </div>

        {/* Metric 2: State Admin C&F Hubs */}
        <div className="bg-white rounded-3xl p-5 border border-indigo-200/80 shadow-sm relative overflow-hidden group hover:border-indigo-300 transition">
          <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-50 rounded-full -mr-8 -mt-8 opacity-50 group-hover:scale-110 transition" />
          <div className="flex items-center justify-between text-xs text-indigo-700 font-bold mb-2">
            <span className="flex items-center gap-1.5">
              <Truck className="w-4 h-4 text-indigo-600" />
              State C&F Depots Stock
            </span>
            <span className="px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800 text-[10px]">Tier 2</span>
          </div>
          <div className="text-2xl font-black font-mono text-slate-900">
            {totalStateAdminWarehouseUnits.toLocaleString('en-IN')}{' '}
            <span className="text-xs font-semibold text-slate-500">units</span>
          </div>
          <div className="text-xs text-indigo-900 font-mono font-bold mt-1">
            Valuation: ₹{totalStateAdminWarehouseValue.toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] text-slate-500 mt-2 flex items-center gap-1">
            <span>Formula:</span>
            <span className="font-mono text-slate-700">Admin Received − Distr Dispatches</span>
          </div>
        </div>

        {/* Metric 3: Distributor Warehouses */}
        <div className="bg-white rounded-3xl p-5 border border-blue-200/80 shadow-sm relative overflow-hidden group hover:border-blue-300 transition">
          <div className="absolute top-0 right-0 w-24 h-24 bg-blue-50 rounded-full -mr-8 -mt-8 opacity-50 group-hover:scale-110 transition" />
          <div className="flex items-center justify-between text-xs text-blue-700 font-bold mb-2">
            <span className="flex items-center gap-1.5">
              <Boxes className="w-4 h-4 text-blue-600" />
              Distributor Warehouses Stock
            </span>
            <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 text-[10px]">Tier 3</span>
          </div>
          <div className="text-2xl font-black font-mono text-slate-900">
            {totalDistributorWarehouseUnits.toLocaleString('en-IN')}{' '}
            <span className="text-xs font-semibold text-slate-500">units</span>
          </div>
          <div className="text-xs text-blue-900 font-mono font-bold mt-1">
            Valuation: ₹{totalDistributorWarehouseValue.toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] text-slate-500 mt-2 flex items-center gap-1">
            <span>Formula:</span>
            <span className="font-mono text-slate-700">Distr Inflow − Exec Issued</span>
          </div>
        </div>

        {/* Metric 4: Total National Pipeline */}
        <div className="bg-white rounded-3xl p-5 border border-emerald-200/80 shadow-sm relative overflow-hidden group hover:border-emerald-300 transition">
          <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-50 rounded-full -mr-8 -mt-8 opacity-50 group-hover:scale-110 transition" />
          <div className="flex items-center justify-between text-xs text-emerald-700 font-bold mb-2">
            <span className="flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 text-emerald-600" />
              Total National Pipeline
            </span>
            <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px]">All Tiers</span>
          </div>
          <div className="text-2xl font-black font-mono text-slate-900">
            {totalPipelineUnits.toLocaleString('en-IN')}{' '}
            <span className="text-xs font-semibold text-slate-500">units</span>
          </div>
          <div className="text-xs text-emerald-900 font-mono font-bold mt-1">
            Total Value: ₹{totalPipelineValue.toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] text-slate-500 mt-2 flex items-center gap-1">
            <span>Schemes:</span>
            <span className="font-mono font-bold text-slate-800">
              {totalSchemeWarehouseUnits.toLocaleString('en-IN')} units (₹{totalSchemeWarehouseBudget.toLocaleString('en-IN')})
            </span>
          </div>
        </div>
      </div>

      {/* SUB-TABS NAVIGATION & SEARCH BAR */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
          <button
            onClick={() => setActiveSubTab('products')}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition ${
              activeSubTab === 'products'
                ? 'bg-white text-purple-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Package className="w-3.5 h-3.5" />
            <span>Product SKUs & Warehouse Stock ({products.length})</span>
          </button>

          <button
            onClick={() => setActiveSubTab('schemes')}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition ${
              activeSubTab === 'schemes'
                ? 'bg-white text-indigo-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Gift className="w-3.5 h-3.5" />
            <span>Promotional Schemes Inventory ({schemes.length})</span>
          </button>

          <button
            onClick={() => setActiveSubTab('formula_engine')}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition ${
              activeSubTab === 'formula_engine'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Calculator className="w-3.5 h-3.5 text-purple-600" />
            <span>AI Warehouse Formula Engine</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          {activeSubTab === 'products' && (
            <select
              value={selectedCategory}
              onChange={e => setSelectedCategory(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs bg-slate-50 font-semibold text-slate-700"
            >
              {categories.map(c => (
                <option key={c} value={c}>
                  {c === 'all' ? 'All Categories' : c}
                </option>
              ))}
            </select>
          )}

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search products or schemes..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 text-xs w-48 sm:w-60 focus:outline-none focus:ring-2 focus:ring-purple-500 bg-slate-50"
            />
          </div>
        </div>
      </div>

      {/* SUB-TAB 1: PRODUCT SKUs & INVENTORY CONTROL */}
      {activeSubTab === 'products' && (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Master Products Inventory & Warehouse Stock Allocation
              </h3>
              <p className="text-xs text-slate-500">
                Directly adjust Central Factory stock, view multi-tier distribution pipeline, and trigger instant dispatches.
              </p>
            </div>
            <span className="text-xs font-semibold text-slate-500">
              Showing {filteredProducts.length} of {products.length} products
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase font-semibold border-b border-slate-100">
                <tr>
                  <th className="py-3 px-4">SKU & Name</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Pricing (Cost/MRP)</th>
                  <th className="py-3 px-4">Carton Capacity</th>
                  <th className="py-3 px-4">
                    <span className="text-purple-700 font-bold">Central Warehouse Stock</span>
                  </th>
                  <th className="py-3 px-4">State C&F Stock</th>
                  <th className="py-3 px-4">Distributor Stock</th>
                  <th className="py-3 px-4">Field Reps</th>
                  <th className="py-3 px-4 font-bold text-slate-900">Total Pipeline</th>
                  <th className="py-3 px-4">Stock Health</th>
                  <th className="py-3 px-4 text-right">Quick Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {filteredProducts.map(prod => {
                  const isEditing = editingProductId === prod.id;
                  const totalProdPipeline =
                    (prod.warehouseStock || 0) +
                    (prod.stateAdminWarehouseStock || 0) +
                    (prod.distributorWarehouseStock || 0) +
                    (prod.fieldRepStock || 0);

                  const isLowStock = (prod.warehouseStock || 0) <= (prod.reorderLevel || 200);

                  return (
                    <tr key={prod.id} className="hover:bg-slate-50/80 transition">
                      {/* SKU & Name */}
                      <td className="py-3.5 px-4 font-semibold text-slate-900">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-lg bg-purple-50 text-purple-700 font-bold flex items-center justify-center text-[10px]">
                            {prod.name.slice(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <div className="font-bold text-slate-900">{prod.name}</div>
                            <span className="text-[10px] font-mono text-purple-700 bg-purple-50 px-1.5 py-0.5 rounded">
                              {prod.sku}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Category */}
                      <td className="py-3.5 px-4">
                        <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-semibold">
                          {prod.category}
                        </span>
                      </td>

                      {/* Pricing */}
                      <td className="py-3.5 px-4 font-mono">
                        <div>
                          <span className="text-slate-900 font-bold">₹{prod.costPrice}</span>{' '}
                          <span className="text-[10px] text-slate-400">cost</span>
                        </div>
                        <div className="text-[10px] text-slate-500">
                          MRP: <span className="font-bold">₹{prod.mrp}</span> | Distr: ₹{prod.distributorPrice}
                        </div>
                      </td>

                      {/* Carton */}
                      <td className="py-3.5 px-4 font-mono font-bold text-slate-700">
                        {prod.cartonCapacity} pcs/ctn
                      </td>

                      {/* Central Warehouse Stock (Editable) */}
                      <td className="py-3.5 px-4 bg-purple-50/40">
                        {isEditing ? (
                          <div className="flex items-center gap-1.5">
                            <input
                              type="number"
                              value={editingProductStock}
                              onChange={e => setEditingProductStock(Number(e.target.value))}
                              className="w-20 px-2 py-1 rounded border border-purple-400 text-xs font-mono font-bold focus:outline-none"
                              min="0"
                            />
                            <button
                              onClick={() => handleSaveInlineStock(prod.id)}
                              className="p-1 rounded bg-purple-600 hover:bg-purple-700 text-white"
                              title="Save Stock"
                            >
                              <Save className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <div className="space-y-1">
                            <div className="flex items-center gap-1.5">
                              <span className="font-mono font-bold text-sm text-purple-950">
                                {(prod.warehouseStock || 0).toLocaleString('en-IN')} pcs
                              </span>
                              <button
                                onClick={() => {
                                  setEditingProductId(prod.id);
                                  setEditingProductStock(prod.warehouseStock || 0);
                                }}
                                className="text-slate-400 hover:text-purple-600 transition"
                                title="Edit Stock"
                              >
                                <Edit2 className="w-3 h-3" />
                              </button>
                            </div>
                            {/* Quick Add Buttons */}
                            <div className="flex items-center gap-1">
                              <button
                                onClick={() => handleQuickAddStock(prod, 100)}
                                className="px-1.5 py-0.5 rounded bg-purple-100 hover:bg-purple-200 text-purple-800 text-[9px] font-bold"
                              >
                                +100
                              </button>
                              <button
                                onClick={() => handleQuickAddStock(prod, 500)}
                                className="px-1.5 py-0.5 rounded bg-purple-100 hover:bg-purple-200 text-purple-800 text-[9px] font-bold"
                              >
                                +500
                              </button>
                            </div>
                          </div>
                        )}
                      </td>

                      {/* State C&F */}
                      <td className="py-3.5 px-4 font-mono text-indigo-900 font-semibold">
                        {(prod.stateAdminWarehouseStock || 0).toLocaleString('en-IN')} pcs
                      </td>

                      {/* Distributor */}
                      <td className="py-3.5 px-4 font-mono text-blue-900 font-semibold">
                        {(prod.distributorWarehouseStock || 0).toLocaleString('en-IN')} pcs
                      </td>

                      {/* Field Rep */}
                      <td className="py-3.5 px-4 font-mono text-emerald-900 font-semibold">
                        {(prod.fieldRepStock || 0).toLocaleString('en-IN')} pcs
                      </td>

                      {/* Total Pipeline */}
                      <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                        {totalProdPipeline.toLocaleString('en-IN')} pcs
                        <div className="text-[10px] text-slate-500 font-normal">
                          ₹{(totalProdPipeline * prod.costPrice).toLocaleString('en-IN')}
                        </div>
                      </td>

                      {/* Stock Health */}
                      <td className="py-3.5 px-4">
                        {isLowStock ? (
                          <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 text-[10px] font-bold flex items-center gap-1 w-max">
                            <AlertTriangle className="w-3 h-3" />
                            <span>Reorder Trigger</span>
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold flex items-center gap-1 w-max">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Healthy Stock</span>
                          </span>
                        )}
                      </td>

                      {/* Quick Actions */}
                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => onOpenStockDispatch(prod)}
                          className="px-3 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold transition shadow-sm inline-flex items-center gap-1"
                        >
                          <Truck className="w-3.5 h-3.5" />
                          <span>Dispatch to Admin</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SUB-TAB 2: PROMOTIONAL SCHEMES INVENTORY */}
      {activeSubTab === 'schemes' && (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Promotional Schemes & Retailer Incentive Merchandise Stock
              </h3>
              <p className="text-xs text-slate-500">
                Track warehouse stock for promotional items (pens, soaps, free bags, display units) and allocate budget limits.
              </p>
            </div>
            <button
              onClick={() => setIsAddSchemeModalOpen(true)}
              className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-1.5 transition"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add New Scheme</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase font-semibold border-b border-slate-100">
                <tr>
                  <th className="py-3 px-4">Scheme Title</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Target Qualifying Qty</th>
                  <th className="py-3 px-4">Reward Merchandise Description</th>
                  <th className="py-3 px-4">Unit Cost (₹)</th>
                  <th className="py-3 px-4">
                    <span className="text-indigo-700 font-bold">Warehouse Stock Units</span>
                  </th>
                  <th className="py-3 px-4">Total Stock Budget</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {filteredSchemes.map(sch => (
                  <tr key={sch.id} className="hover:bg-slate-50/80 transition">
                    <td className="py-3.5 px-4 font-bold text-slate-900">
                      <div className="flex items-center gap-2">
                        <Gift className="w-4 h-4 text-indigo-600" />
                        <span>{sch.name}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 capitalize">
                      <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-800 text-[10px] font-bold">
                        {sch.type.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-800">
                      {sch.targetQty} units order
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 max-w-xs">{sch.rewardDescription}</td>
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-900">₹{sch.costPerUnit}</td>
                    <td className="py-3.5 px-4 font-mono font-bold text-indigo-900 bg-indigo-50/40">
                      <div className="flex items-center gap-1.5">
                        <span>{(sch.warehouseStock || 0).toLocaleString('en-IN')} units</span>
                        <button
                          onClick={() => {
                            const newStock = Number(
                              prompt('Enter new warehouse stock for scheme:', String(sch.warehouseStock || 0))
                            );
                            if (!isNaN(newStock) && newStock >= 0) {
                              updateSchemeWarehouseStock(sch.id, newStock);
                            }
                          }}
                          className="text-slate-400 hover:text-indigo-600"
                          title="Edit Stock"
                        >
                          <Edit2 className="w-3 h-3" />
                        </button>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                      ₹{((sch.warehouseStock || 0) * (sch.costPerUnit || 0)).toLocaleString('en-IN')}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                        Active Scheme
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => onOpenSchemeDispatch(sch)}
                        className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition shadow-sm inline-flex items-center gap-1"
                      >
                        <Gift className="w-3.5 h-3.5" />
                        <span>Allocate to Admin</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SUB-TAB 3: AI INBUILT WAREHOUSE STOCK FORMULA ENGINE */}
      {activeSubTab === 'formula_engine' && (
        <div className="space-y-6">
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <Calculator className="w-5 h-5 text-purple-600" />
                  <h3 className="text-base font-bold text-slate-900">
                    AI Warehouse Stock Calculation & Inventory Depletion Formulas
                  </h3>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  Mathematical model for factory balance, national pipeline inventory, Days of Inventory (DOI), and automated safety triggers.
                </p>
              </div>
              <span className="px-3 py-1 bg-purple-100 text-purple-800 rounded-xl text-xs font-bold">
                Super Admin Master Spec
              </span>
            </div>

            {/* Formula Simulator Sliders */}
            <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-4">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
                <Sliders className="w-4 h-4 text-purple-600" />
                <span>Interactive Inventory Variables Simulator</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Procurement / Transit Lead Time: <span className="font-bold text-slate-900">{leadTimeDays} Days</span>
                  </label>
                  <input
                    type="range"
                    min="2"
                    max="30"
                    value={leadTimeDays}
                    onChange={e => setLeadTimeDays(Number(e.target.value))}
                    className="w-full accent-purple-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Safety Stock Buffer: <span className="font-bold text-slate-900">{safetyBufferPct}%</span>
                  </label>
                  <input
                    type="range"
                    min="5"
                    max="50"
                    value={safetyBufferPct}
                    onChange={e => setSafetyBufferPct(Number(e.target.value))}
                    className="w-full accent-purple-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Avg Daily Market Depletion Rate: <span className="font-bold text-slate-900">{avgDailyDepletionPerSku} units/day</span>
                  </label>
                  <input
                    type="range"
                    min="10"
                    max="200"
                    step="5"
                    value={avgDailyDepletionPerSku}
                    onChange={e => setAvgDailyDepletionPerSku(Number(e.target.value))}
                    className="w-full accent-purple-600"
                  />
                </div>
              </div>
            </div>

            {/* Formula Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Formula Card 1 */}
              <div className="p-5 rounded-2xl border border-purple-200 bg-purple-50/50 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase text-purple-800">Formula 1: Central Factory Warehouse Available Stock</span>
                  <span className="text-[10px] font-mono bg-purple-200 text-purple-900 px-2 py-0.5 rounded font-bold">W_central</span>
                </div>
                <div className="p-3 bg-white rounded-xl border border-purple-100 font-mono text-xs text-purple-950 font-bold">
                  W_central = Total Production - Σ(Dispatched to State Admins)
                </div>
                <p className="text-xs text-slate-600">
                  Calculates net units physical in central factory storage ready for outbound freight dispatch.
                </p>
                <div className="text-xs font-mono font-bold text-purple-900 flex justify-between border-t border-purple-200/60 pt-2">
                  <span>Current Calculated Factory Stock:</span>
                  <span>{totalCentralWarehouseUnits.toLocaleString('en-IN')} units (₹{totalCentralWarehouseValue.toLocaleString('en-IN')})</span>
                </div>
              </div>

              {/* Formula Card 2 */}
              <div className="p-5 rounded-2xl border border-indigo-200 bg-indigo-50/50 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase text-indigo-800">Formula 2: Total National Pipeline Inventory</span>
                  <span className="text-[10px] font-mono bg-indigo-200 text-indigo-900 px-2 py-0.5 rounded font-bold">S_pipeline</span>
                </div>
                <div className="p-3 bg-white rounded-xl border border-indigo-100 font-mono text-xs text-indigo-950 font-bold">
                  S_pipeline = W_central + W_state_c&f + W_distributor + S_field_reps
                </div>
                <p className="text-xs text-slate-600">
                  Total enterprise capital tied in goods across all 4 tiers of distribution.
                </p>
                <div className="text-xs font-mono font-bold text-indigo-900 flex justify-between border-t border-indigo-200/60 pt-2">
                  <span>Current Total National Pipeline:</span>
                  <span>{totalPipelineUnits.toLocaleString('en-IN')} units (₹{totalPipelineValue.toLocaleString('en-IN')})</span>
                </div>
              </div>

              {/* Formula Card 3 */}
              <div className="p-5 rounded-2xl border border-emerald-200 bg-emerald-50/50 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase text-emerald-800">Formula 3: Days of Inventory (DOI) / Run-Rate</span>
                  <span className="text-[10px] font-mono bg-emerald-200 text-emerald-900 px-2 py-0.5 rounded font-bold">DOI</span>
                </div>
                <div className="p-3 bg-white rounded-xl border border-emerald-100 font-mono text-xs text-emerald-950 font-bold">
                  DOI = W_central / (Daily Outflow Burn Rate)
                </div>
                <p className="text-xs text-slate-600">
                  Estimates how many days the current central factory stock will sustain market demand at current burn rate.
                </p>
                <div className="text-xs font-mono font-bold text-emerald-900 flex justify-between border-t border-emerald-200/60 pt-2">
                  <span>Simulated Days of Inventory:</span>
                  <span>
                    {products.length > 0 && avgDailyDepletionPerSku > 0
                      ? Math.round(totalCentralWarehouseUnits / (avgDailyDepletionPerSku * products.length))
                      : 0}{' '}
                    Days Coverage
                  </span>
                </div>
              </div>

              {/* Formula Card 4 */}
              <div className="p-5 rounded-2xl border border-amber-200 bg-amber-50/50 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase text-amber-800">Formula 4: Automated Safety Reorder Point</span>
                  <span className="text-[10px] font-mono bg-amber-200 text-amber-900 px-2 py-0.5 rounded font-bold">ROP</span>
                </div>
                <div className="p-3 bg-white rounded-xl border border-amber-100 font-mono text-xs text-amber-950 font-bold">
                  ROP = (Avg Daily Demand × Lead Time) × (1 + Safety Buffer %)
                </div>
                <p className="text-xs text-slate-600">
                  When stock falls below this number, the system automatically flashes a red Reorder Trigger.
                </p>
                <div className="text-xs font-mono font-bold text-amber-900 flex justify-between border-t border-amber-200/60 pt-2">
                  <span>Calculated Reorder Level per SKU:</span>
                  <span>{Math.round(avgDailyDepletionPerSku * leadTimeDays * (1 + safetyBufferPct / 100))} units</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: ADD PRODUCT SKU */}
      {isAddProductModalOpen && createPortal(
        <div
          onClick={(e) => { if (e.target === e.currentTarget) setIsAddProductModalOpen(false); }}
          className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-transparent animate-fade-in"
        >
          <div className="bg-white rounded-3xl shadow-2xl border-2 border-[#DDD6FE] max-w-lg w-full overflow-hidden">
            <div className="px-6 py-4 border-b border-[#EFE8DC] flex items-center justify-between bg-[#FAF6F0]">
              <div className="flex items-center gap-2">
                <Package className="w-5 h-5 text-[#6D28D9]" />
                <h3 className="text-sm font-bold text-[#111111]">Add New FMCG Product SKU</h3>
              </div>
              <button
                onClick={() => setIsAddProductModalOpen(false)}
                className="text-[#71717A] hover:text-[#111111]"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddProductSubmit} className="p-6 space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Product Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Royal Shahi Garam Masala"
                    value={newProdForm.name}
                    onChange={e => setNewProdForm({ ...newProdForm, name: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">SKU Code</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. GM-100G-ROYAL"
                    value={newProdForm.sku}
                    onChange={e => setNewProdForm({ ...newProdForm, sku: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Category</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Spices & Seasonings"
                    value={newProdForm.category}
                    onChange={e => setNewProdForm({ ...newProdForm, category: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Carton Capacity (pcs/ctn)</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={newProdForm.cartonCapacity}
                    onChange={e => setNewProdForm({ ...newProdForm, cartonCapacity: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Cost Price (₹)</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={newProdForm.costPrice}
                    onChange={e => setNewProdForm({ ...newProdForm, costPrice: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Distributor Price (₹)</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={newProdForm.distributorPrice}
                    onChange={e =>
                      setNewProdForm({ ...newProdForm, distributorPrice: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">MRP (₹)</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={newProdForm.mrp}
                    onChange={e => setNewProdForm({ ...newProdForm, mrp: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3 bg-purple-50 rounded-xl border border-purple-200">
                  <label className="block font-bold text-purple-900 mb-1">Initial Central Warehouse Stock</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={newProdForm.warehouseStock}
                    onChange={e =>
                      setNewProdForm({ ...newProdForm, warehouseStock: Number(e.target.value) })
                    }
                    className="w-full px-3 py-1.5 rounded-lg border border-purple-300 font-mono font-bold text-slate-900 bg-white"
                  />
                </div>

                <div className="p-3 bg-amber-50 rounded-xl border border-amber-200">
                  <label className="block font-bold text-amber-900 mb-1">Reorder Safety Level</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={newProdForm.reorderLevel}
                    onChange={e =>
                      setNewProdForm({ ...newProdForm, reorderLevel: Number(e.target.value) })
                    }
                    className="w-full px-3 py-1.5 rounded-lg border border-amber-300 font-mono font-bold text-slate-900 bg-white"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-[#EFE8DC]">
                <button
                  type="button"
                  onClick={() => setIsAddProductModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-[#52525B] hover:bg-[#FAF6F0]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white font-bold shadow-md shadow-purple-500/20"
                >
                  Create Product SKU
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}

      {/* MODAL: ADD PROMOTIONAL SCHEME */}
      {isAddSchemeModalOpen && createPortal(
        <div
          onClick={(e) => { if (e.target === e.currentTarget) setIsAddSchemeModalOpen(false); }}
          className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-transparent animate-fade-in"
        >
          <div className="bg-white rounded-3xl shadow-2xl border-2 border-[#DDD6FE] max-w-lg w-full overflow-hidden">
            <div className="px-6 py-4 border-b border-[#EFE8DC] flex items-center justify-between bg-[#FAF6F0]">
              <div className="flex items-center gap-2">
                <Gift className="w-5 h-5 text-[#6D28D9]" />
                <h3 className="text-sm font-bold text-[#111111]">Add Promotional Retailer Scheme</h3>
              </div>
              <button
                onClick={() => setIsAddSchemeModalOpen(false)}
                className="text-[#71717A] hover:text-[#111111]"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddSchemeSubmit} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Scheme Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Retailer Counter Pen Scheme"
                  value={newSchemeForm.name}
                  onChange={e => setNewSchemeForm({ ...newSchemeForm, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Scheme Type</label>
                  <select
                    value={newSchemeForm.type}
                    onChange={e =>
                      setNewSchemeForm({ ...newSchemeForm, type: e.target.value as any })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white"
                  >
                    <option value="free_product">Free Product / Merchandising</option>
                    <option value="cash_discount">Cash Discount Voucher</option>
                    <option value="percentage_off">Percentage Off</option>
                    <option value="slabs">Tiered Slabs</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Target Qualifying Qty (Units)</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={newSchemeForm.targetQty}
                    onChange={e =>
                      setNewSchemeForm({ ...newSchemeForm, targetQty: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Reward Merchandise Description</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 1 Executive Ballpoint Pen on 20 Units"
                  value={newSchemeForm.rewardDescription}
                  onChange={e =>
                    setNewSchemeForm({ ...newSchemeForm, rewardDescription: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Unit Cost to Factory (₹)</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={newSchemeForm.costPerUnit}
                    onChange={e =>
                      setNewSchemeForm({ ...newSchemeForm, costPerUnit: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono"
                  />
                </div>

                <div className="p-3 bg-indigo-50 rounded-xl border border-indigo-200">
                  <label className="block font-bold text-indigo-900 mb-1">Warehouse Stock Units</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={newSchemeForm.warehouseStock}
                    onChange={e =>
                      setNewSchemeForm({ ...newSchemeForm, warehouseStock: Number(e.target.value) })
                    }
                    className="w-full px-3 py-1.5 rounded-lg border border-indigo-300 font-mono font-bold text-slate-900 bg-white"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-[#EFE8DC]">
                <button
                  type="button"
                  onClick={() => setIsAddSchemeModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-[#52525B] hover:bg-[#FAF6F0]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white font-bold shadow-md shadow-purple-500/20"
                >
                  Save Scheme & Stock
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
