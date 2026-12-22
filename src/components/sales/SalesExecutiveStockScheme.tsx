import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Package,
  Gift,
  Search,
  Sparkles,
  ShoppingBag,
  TrendingUp,
  Tag,
  CheckCircle2,
  Calendar
} from 'lucide-react';

interface SalesExecutiveStockSchemeProps {
  executiveId: string;
}

export const SalesExecutiveStockScheme: React.FC<SalesExecutiveStockSchemeProps> = ({ executiveId }) => {
  const {
    products,
    schemes,
    stocksAllocatedToExecutives,
    schemesAllocatedToExecutives
  } = useApp();

  const [activeTab, setActiveTab] = useState<'my_stock' | 'schemes'>('my_stock');
  const [searchTerm, setSearchTerm] = useState('');

  const myStocks = stocksAllocatedToExecutives.filter(s => s.executiveId === executiveId);
  const mySchemes = schemesAllocatedToExecutives.filter(s => s.executiveId === executiveId);

  const filteredStocks = myStocks.filter(s =>
    s.productName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredSchemes = schemes.filter(s =>
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Route Inventory & Promotional Schemes Catalog
          </h2>
          <p className="text-xs text-slate-500">
            Check current stock in hand taken from distributor and discover running schemes for retailers.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              placeholder="Search products or schemes..."
              className="pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 text-xs bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500 w-52"
            />
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-slate-200 pb-2">
        <button
          onClick={() => setActiveTab('my_stock')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
            activeTab === 'my_stock'
              ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <Package className="w-4 h-4" />
          <span>My Bag Stock in Hand ({myStocks.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('schemes')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
            activeTab === 'schemes'
              ? 'bg-purple-600 text-white shadow-md shadow-purple-500/20'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <Gift className="w-4 h-4" />
          <span>Running Trade Schemes ({schemes.length})</span>
        </button>
      </div>

      {/* TAB 1: STOCK IN HAND */}
      {activeTab === 'my_stock' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredStocks.map(stk => {
            const prod = products.find(p => p.id === stk.productId);
            const percentageSold = stk.quantityIssued > 0 ? (stk.quantitySold / stk.quantityIssued) * 100 : 0;

            return (
              <div
                key={stk.id}
                className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4 hover:border-blue-300 transition"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center font-bold">
                      <Package className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 text-sm">{stk.productName}</h3>
                      <span className="text-[11px] text-slate-500 font-mono">
                        Selling MRP: ₹{prod?.mrp || 40} &bull; Retailer Rate: ₹{prod?.unitPrice || 35}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Stock In Hand Big Pill */}
                <div className="p-3 bg-blue-50/70 border border-blue-100 rounded-xl flex items-center justify-between">
                  <span className="text-xs text-blue-900 font-semibold">Current Stock in Hand:</span>
                  <span className="text-lg font-bold font-mono text-blue-700">
                    {stk.currentStockInHand} Units
                  </span>
                </div>

                {/* Progress bar of sales depletion */}
                <div className="space-y-1 text-xs">
                  <div className="flex justify-between text-[11px] text-slate-500">
                    <span>Issued: {stk.quantityIssued}</span>
                    <span>Sold: {stk.quantitySold}</span>
                    <span>Returned: {stk.quantityReturned}</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                      style={{ width: `${percentageSold}%` }}
                    />
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
                  <span>Issued on {stk.dateIssued}</span>
                  <span className="text-emerald-700 font-semibold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> Active Stock
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 2: RUNNING SCHEMES */}
      {activeTab === 'schemes' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredSchemes.map(sch => (
            <div
              key={sch.id}
              className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4 hover:border-purple-300 transition relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-20 h-20 bg-purple-500/10 rounded-bl-full pointer-events-none" />

              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <span className="p-2 rounded-xl bg-purple-50 text-purple-700">
                    <Gift className="w-4 h-4" />
                  </span>
                  <span className="text-[10px] uppercase font-bold text-purple-700 bg-purple-100 px-2 py-0.5 rounded-full">
                    {sch.type.replace('_', ' ')}
                  </span>
                </div>

                <h3 className="font-bold text-sm text-slate-900 leading-snug">{sch.name}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{sch.description}</p>
              </div>

              <div className="p-3 bg-purple-50/70 border border-purple-100 rounded-xl space-y-1 text-xs">
                <div className="flex justify-between text-purple-950 font-semibold">
                  <span>Merchant Benefit:</span>
                  <span className="font-bold">
                    {sch.type === 'buy_x_get_y' ? 'Free Product Units' : sch.type === 'discount_percentage' ? `${sch.value}% Off` : `₹${sch.value} Instant Cash`}
                  </span>
                </div>
                <div className="flex justify-between text-slate-500 text-[11px]">
                  <span>Eligible Products:</span>
                  <span>{sch.applicableProducts.length} Product SKUs</span>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                <span className="flex items-center gap-1 font-mono">
                  <Calendar className="w-3 h-3 text-slate-400" /> Valid till {sch.validUntil}
                </span>
                <span className="text-purple-700 font-bold">Auto-applied in DSR</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
