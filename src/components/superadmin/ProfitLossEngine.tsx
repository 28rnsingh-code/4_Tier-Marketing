import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { SaveFieldButton } from '../common/SaveFieldButton';
import {
  Calculator,
  TrendingUp,
  TrendingDown,
  DollarSign,
  PieChart as PieIcon,
  RefreshCw,
  Sparkles,
  Sliders,
  CheckCircle2,
  Info
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell
} from 'recharts';

export const ProfitLossEngine: React.FC = () => {
  const { plConfig, updatePlFormulaConfig, addAccountLedgerEntry } = useApp();

  // Local state for integer input boxes so user can type freely, test values, and calculate
  const [productBuyCost, setProductBuyCost] = useState<number>(plConfig.amountToBuyProducts);
  const [schemeBuyCost, setSchemeBuyCost] = useState<number>(plConfig.amountToBuySchemes);
  const [operationalCosts, setOperationalCosts] = useState<number>(plConfig.operationalExpenses);
  const [payrollCosts, setPayrollCosts] = useState<number>(plConfig.salesExecutivePayroll);
  const [miscCosts, setMiscCosts] = useState<number>(plConfig.miscellaneousCosts);

  const [distributorRevenue, setDistributorRevenue] = useState<number>(plConfig.incomingRevenueFromDistributors);
  const [directCollections, setDirectCollections] = useState<number>(plConfig.directCashCollections);
  const [otherIncome, setOtherIncome] = useState<number>(plConfig.otherIncomingIncome);
  const [taxRate, setTaxRate] = useState<number>(plConfig.taxRatePercent);

  const [formulaMode, setFormulaMode] = useState<'standard_ebitda' | 'gross_margin' | 'net_after_tax'>('net_after_tax');
  const [isSavedNotice, setIsSavedNotice] = useState(false);

  // Derived Calculations
  const totalCostOfGoods = Number(productBuyCost) || 0;
  const totalSchemeCost = Number(schemeBuyCost) || 0;
  const totalOverhead = (Number(operationalCosts) || 0) + (Number(miscCosts) || 0);
  const totalPayroll = Number(payrollCosts) || 0;

  // Total Outgoing
  const totalOutgoing = totalCostOfGoods + totalSchemeCost + totalOverhead + totalPayroll;

  // Total Incoming
  const totalIncoming = (Number(distributorRevenue) || 0) + (Number(directCollections) || 0) + (Number(otherIncome) || 0);

  // Gross Profit
  const grossProfit = totalIncoming - (totalCostOfGoods + totalSchemeCost);
  const grossMarginPct = totalIncoming > 0 ? ((grossProfit / totalIncoming) * 100).toFixed(1) : '0.0';

  // Operating Profit (EBITDA)
  const operatingProfit = totalIncoming - totalOutgoing;
  const operatingMarginPct = totalIncoming > 0 ? ((operatingProfit / totalIncoming) * 100).toFixed(1) : '0.0';

  // Tax and Net Profit
  const estimatedTax = operatingProfit > 0 ? Math.round((operatingProfit * taxRate) / 100) : 0;
  const netProfit = operatingProfit - estimatedTax;
  const netMarginPct = totalIncoming > 0 ? ((netProfit / totalIncoming) * 100).toFixed(1) : '0.0';

  const isProfitable = netProfit >= 0;

  // Handle Sync to Global State
  const handleApplyValues = () => {
    updatePlFormulaConfig({
      amountToBuyProducts: totalCostOfGoods,
      amountToBuySchemes: totalSchemeCost,
      operationalExpenses: Number(operationalCosts) || 0,
      salesExecutivePayroll: totalPayroll,
      miscellaneousCosts: Number(miscCosts) || 0,
      incomingRevenueFromDistributors: Number(distributorRevenue) || 0,
      directCashCollections: Number(directCollections) || 0,
      otherIncomingIncome: Number(otherIncome) || 0,
      taxRatePercent: Number(taxRate) || 0
    });

    setIsSavedNotice(true);
    setTimeout(() => setIsSavedNotice(false), 3000);
  };

  const handleResetToBaseline = () => {
    setProductBuyCost(480000);
    setSchemeBuyCost(72000);
    setOperationalCosts(65000);
    setPayrollCosts(185000);
    setMiscCosts(24000);
    setDistributorRevenue(1150000);
    setDirectCollections(92000);
    setOtherIncome(18000);
    setTaxRate(18);
  };

  const handleQuickLedgerSync = () => {
    addAccountLedgerEntry({
      entityType: 'super_admin',
      entityId: 'super-admin',
      referenceId: `PL-AUDIT-${Date.now().toString().slice(-4)}`,
      date: new Date().toISOString().split('T')[0],
      category: 'other_income',
      description: `P&L Formula Snapshot: Inflow ₹${totalIncoming.toLocaleString()} vs Outflow ₹${totalOutgoing.toLocaleString()} (Net: ₹${netProfit.toLocaleString()})`,
      type: isProfitable ? 'incoming' : 'outgoing',
      amount: Math.abs(netProfit),
      balanceAfter: 2500000 + netProfit,
      status: 'completed'
    });
    setIsSavedNotice(true);
    setTimeout(() => setIsSavedNotice(false), 3000);
  };

  // Chart Data
  const comparisonData = [
    {
      category: 'Inflow vs Outflow',
      'Total Incoming (Revenue)': totalIncoming,
      'Total Outgoing (Expenses)': totalOutgoing,
      'Net Profit / Loss': Math.max(0, netProfit)
    }
  ];

  const expenseBreakdown = [
    { name: 'Products Buying (COGS)', value: totalCostOfGoods, color: '#3b82f6' },
    { name: 'Schemes & Promo Collaterals', value: totalSchemeCost, color: '#8b5cf6' },
    { name: 'Sales Exec Payroll & DA/TA', value: totalPayroll, color: '#10b981' },
    { name: 'Operations & Logistics', value: Number(operationalCosts) || 0, color: '#f59e0b' },
    { name: 'Miscellaneous Overheads', value: Number(miscCosts) || 0, color: '#64748b' }
  ].filter(i => i.value > 0);

  return (
    <div className="space-y-6">
      {/* Top Banner with Summary */}
      <div className="bg-white border border-[#E5DDD0] rounded-2xl p-6 text-[#111111] shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <div className="p-2 rounded-lg bg-[#F5F3FF] text-[#6D28D9] border border-[#DDD6FE]">
                <Calculator className="w-5 h-5" />
              </div>
              <h2 className="text-xl font-bold tracking-tight text-[#111111]">
                Enterprise P&L Formula Engine
              </h2>
            </div>
            <p className="text-xs text-[#52525B] max-w-2xl">
              Dynamic real-time calculation box with customizable integer parameters for Product buying costs, Scheme procurement, Sales Executive payroll, and Incoming distributor revenues.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={handleResetToBaseline}
              className="px-3 py-2 rounded-xl bg-[#FAF6F0] hover:bg-[#EFE8DC] text-xs font-semibold text-[#52525B] border border-[#E5DDD0] flex items-center gap-1.5 transition cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Reset Defaults</span>
            </button>
            <button
              onClick={handleApplyValues}
              className="px-4 py-2 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-xs font-semibold text-white flex items-center gap-1.5 transition cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Save & Calculate Live P&L</span>
            </button>
            <button
              onClick={handleQuickLedgerSync}
              className="px-3 py-2 rounded-xl bg-[#F5F3FF] hover:bg-[#EDE9FE] border border-[#DDD6FE] text-xs font-semibold text-[#6D28D9] flex items-center gap-1.5 transition cursor-pointer"
            >
              <span>Sync to Corporate Ledger</span>
            </button>
          </div>
        </div>

        {isSavedNotice && (
          <div className="mt-3 p-2.5 rounded-xl bg-[#F5F3FF] border border-[#C4B5FD] text-[#5B21B6] text-xs flex items-center gap-2 animate-fade-in">
            <CheckCircle2 className="w-4 h-4 text-[#6D28D9]" />
            <span>P&L values synchronized to enterprise database and financial reports.</span>
          </div>
        )}
      </div>

      {/* KPI Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Incoming */}
        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
            <span className="font-semibold uppercase tracking-wider">Total Incoming Revenue</span>
            <div className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-slate-900 font-mono">
            ₹{totalIncoming.toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] text-emerald-600 mt-1 flex items-center gap-1">
            <span>Distributor billing + Cash collection + Other</span>
          </div>
        </div>

        {/* Total Outgoing */}
        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
            <span className="font-semibold uppercase tracking-wider">Total Outgoing Expenses</span>
            <div className="w-7 h-7 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center">
              <TrendingDown className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-slate-900 font-mono">
            ₹{totalOutgoing.toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] text-rose-600 mt-1">
            Stock + Schemes + Payroll + Logistics
          </div>
        </div>

        {/* Overall Profit / Loss */}
        <div
          className={`rounded-2xl p-4 border shadow-sm ${
            isProfitable
              ? 'bg-emerald-950/20 border-emerald-500/30 text-emerald-950'
              : 'bg-rose-950/20 border-rose-500/30 text-rose-950'
          }`}
        >
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="font-semibold uppercase tracking-wider">
              {isProfitable ? 'Net Enterprise Profit' : 'Net Enterprise Loss'}
            </span>
            <div
              className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                isProfitable ? 'bg-emerald-500 text-white' : 'bg-rose-500 text-white'
              }`}
            >
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div
            className={`text-2xl font-bold font-mono ${
              isProfitable ? 'text-emerald-700' : 'text-rose-700'
            }`}
          >
            {isProfitable ? '+' : '-'}₹{Math.abs(netProfit).toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] text-slate-600 mt-1">
            Net Margin: <span className="font-bold">{netMarginPct}%</span> (After {taxRate}% Tax)
          </div>
        </div>

        {/* Gross Margin */}
        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
            <span className="font-semibold uppercase tracking-wider">Gross Product Margin</span>
            <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <PieIcon className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-blue-700 font-mono">
            {grossMarginPct}%
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            Gross Profit: <span className="font-bold">₹{grossProfit.toLocaleString('en-IN')}</span>
          </div>
        </div>
      </div>

      {/* Integer Input Formula Calculation Boxes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Outgoing Costs Input Box */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
                <TrendingDown className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">Outgoing Costs (Integer Input Boxes)</h3>
                <p className="text-xs text-slate-500">Expenses for inventory, schemes, sales salaries & operations</p>
              </div>
            </div>
            <span className="text-xs font-bold font-mono px-2 py-1 bg-rose-50 text-rose-700 rounded-lg">
              Sum: ₹{totalOutgoing.toLocaleString('en-IN')}
            </span>
          </div>

          <div className="space-y-3 text-xs">
            {/* Amount to buy Products */}
            <div>
              <div className="flex justify-between items-center font-semibold text-slate-700 mb-1">
                <label htmlFor="input-buy-products">1. Amount To Buy Products (Raw Stock Procurement)</label>
                <div className="flex items-center gap-1.5">
                  <SaveFieldButton fieldName="Product Procurement Cost" onSave={handleApplyValues} />
                  <span className="text-slate-400 font-mono">₹</span>
                </div>
              </div>
              <input
                id="input-buy-products"
                type="number"
                min="0"
                step="1000"
                value={productBuyCost}
                onChange={e => setProductBuyCost(parseInt(e.target.value) || 0)}
                className="w-full text-xs font-mono font-bold px-3 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-rose-500 bg-slate-50/50"
                placeholder="Enter integer amount in INR"
              />
            </div>

            {/* Amount to buy Schemes */}
            <div>
              <div className="flex justify-between items-center font-semibold text-slate-700 mb-1">
                <label htmlFor="input-buy-schemes">2. Amount To Buy Schemes (Promotional Gifts & Free Stock)</label>
                <div className="flex items-center gap-1.5">
                  <SaveFieldButton fieldName="Scheme Budget" onSave={handleApplyValues} />
                  <span className="text-slate-400 font-mono">₹</span>
                </div>
              </div>
              <input
                id="input-buy-schemes"
                type="number"
                min="0"
                step="500"
                value={schemeBuyCost}
                onChange={e => setSchemeBuyCost(parseInt(e.target.value) || 0)}
                className="w-full text-xs font-mono font-bold px-3 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-rose-500 bg-slate-50/50"
                placeholder="Enter integer amount for scheme budget"
              />
            </div>

            {/* Sales Executive Payroll */}
            <div>
              <div className="flex justify-between font-semibold text-slate-700 mb-1">
                <label htmlFor="input-exec-payroll">3. Total Sales Executive Payroll (Base + DA + TA + Incentives)</label>
                <span className="text-slate-400 font-mono">₹</span>
              </div>
              <input
                id="input-exec-payroll"
                type="number"
                min="0"
                step="1000"
                value={payrollCosts}
                onChange={e => setPayrollCosts(parseInt(e.target.value) || 0)}
                className="w-full text-xs font-mono font-bold px-3 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-rose-500 bg-slate-50/50"
                placeholder="Enter integer amount for payroll"
              />
            </div>

            {/* Operational & Logistics */}
            <div>
              <div className="flex justify-between font-semibold text-slate-700 mb-1">
                <label htmlFor="input-ops-costs">4. Operational & Freight Logistics Expenses</label>
                <span className="text-slate-400 font-mono">₹</span>
              </div>
              <input
                id="input-ops-costs"
                type="number"
                min="0"
                step="500"
                value={operationalCosts}
                onChange={e => setOperationalCosts(parseInt(e.target.value) || 0)}
                className="w-full text-xs font-mono font-bold px-3 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-rose-500 bg-slate-50/50"
                placeholder="Enter integer amount for logistics"
              />
            </div>

            {/* Misc */}
            <div>
              <div className="flex justify-between font-semibold text-slate-700 mb-1">
                <label htmlFor="input-misc-costs">5. Miscellaneous Overheads / Buffer</label>
                <span className="text-slate-400 font-mono">₹</span>
              </div>
              <input
                id="input-misc-costs"
                type="number"
                min="0"
                step="500"
                value={miscCosts}
                onChange={e => setMiscCosts(parseInt(e.target.value) || 0)}
                className="w-full text-xs font-mono font-bold px-3 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-rose-500 bg-slate-50/50"
                placeholder="Enter integer amount for miscellaneous"
              />
            </div>
          </div>
        </div>

        {/* Incoming Revenue Input Box */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <TrendingUp className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">Incoming Revenue (Integer Input Boxes)</h3>
                <p className="text-xs text-slate-500">Distributor billings, field collections & ancillary revenues</p>
              </div>
            </div>
            <span className="text-xs font-bold font-mono px-2 py-1 bg-emerald-50 text-emerald-700 rounded-lg">
              Sum: ₹{totalIncoming.toLocaleString('en-IN')}
            </span>
          </div>

          <div className="space-y-3 text-xs">
            {/* Distributor Revenue */}
            <div>
              <div className="flex justify-between font-semibold text-slate-700 mb-1">
                <label htmlFor="input-dist-revenue">1. Revenue Received From Distributors</label>
                <span className="text-slate-400 font-mono">₹</span>
              </div>
              <input
                id="input-dist-revenue"
                type="number"
                min="0"
                step="5000"
                value={distributorRevenue}
                onChange={e => setDistributorRevenue(parseInt(e.target.value) || 0)}
                className="w-full text-xs font-mono font-bold px-3 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-slate-50/50"
                placeholder="Enter integer revenue from distributors"
              />
            </div>

            {/* Direct Collections */}
            <div>
              <div className="flex justify-between font-semibold text-slate-700 mb-1">
                <label htmlFor="input-direct-coll">2. Direct Retailer & Sales Exec Cash Collections</label>
                <span className="text-slate-400 font-mono">₹</span>
              </div>
              <input
                id="input-direct-coll"
                type="number"
                min="0"
                step="1000"
                value={directCollections}
                onChange={e => setDirectCollections(parseInt(e.target.value) || 0)}
                className="w-full text-xs font-mono font-bold px-3 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-slate-50/50"
                placeholder="Enter integer cash collections"
              />
            </div>

            {/* Other Incoming Income */}
            <div>
              <div className="flex justify-between font-semibold text-slate-700 mb-1">
                <label htmlFor="input-other-income">3. Other Incoming Income / Rebates / Interests</label>
                <span className="text-slate-400 font-mono">₹</span>
              </div>
              <input
                id="input-other-income"
                type="number"
                min="0"
                step="500"
                value={otherIncome}
                onChange={e => setOtherIncome(parseInt(e.target.value) || 0)}
                className="w-full text-xs font-mono font-bold px-3 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-slate-50/50"
                placeholder="Enter integer amount for other income"
              />
            </div>

            {/* Tax Rate % */}
            <div>
              <div className="flex justify-between font-semibold text-slate-700 mb-1">
                <label htmlFor="input-tax-rate">4. Corporate Tax / GST Rate (%)</label>
                <span className="text-slate-400 font-mono">%</span>
              </div>
              <div className="flex items-center gap-3">
                <input
                  id="input-tax-rate"
                  type="range"
                  min="0"
                  max="35"
                  value={taxRate}
                  onChange={e => setTaxRate(parseInt(e.target.value) || 0)}
                  className="flex-1 accent-indigo-600"
                />
                <span className="w-12 text-center text-xs font-bold font-mono px-2 py-1 bg-indigo-50 text-indigo-700 rounded-lg">
                  {taxRate}%
                </span>
              </div>
            </div>

            {/* Dynamic Formula Display Box */}
            <div className="mt-4 p-4 rounded-xl bg-[#FAF6F0] text-[#111111] text-xs border border-[#DDD6FE] space-y-1 font-mono">
              <div className="text-[10px] uppercase font-bold text-[#6D28D9] flex items-center gap-1">
                <Info className="w-3 h-3" /> Live Inbuilt Formula
              </div>
              <div className="text-[11px] text-[#52525B]">
                Net Profit = (Inflow ₹{totalIncoming.toLocaleString()}) - (Outflow ₹{totalOutgoing.toLocaleString()}) - Tax(₹{estimatedTax.toLocaleString()})
              </div>
              <div className="text-[#6D28D9] font-bold text-sm pt-1">
                = {isProfitable ? 'PROFIT' : 'LOSS'}: ₹{Math.abs(netProfit).toLocaleString('en-IN')}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Visual Charts: Inflow vs Outflow & Cost Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Comparison Bar Chart */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
          <h3 className="text-sm font-bold text-slate-900 mb-1">Financial Inflow vs Outflow Comparison</h3>
          <p className="text-xs text-slate-500 mb-4">Total revenue versus total operational cost allocation</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={comparisonData}>
                <XAxis dataKey="category" tick={{ fontSize: 11 }} />
                <YAxis tickFormatter={v => `₹${(v / 1000).toFixed(0)}k`} tick={{ fontSize: 11 }} />
                <Tooltip formatter={(value: any) => [`₹${Number(value).toLocaleString('en-IN')}`, '']} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="Total Incoming (Revenue)" fill="#10b981" radius={[6, 6, 0, 0]} />
                <Bar dataKey="Total Outgoing (Expenses)" fill="#f43f5e" radius={[6, 6, 0, 0]} />
                <Bar dataKey="Net Profit / Loss" fill="#6366f1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Expense Breakdown Pie Chart */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
          <h3 className="text-sm font-bold text-slate-900 mb-1">Expense Bifurcation & Outgoing Allocation</h3>
          <p className="text-xs text-slate-500 mb-4">Distribution of funds across procurement, schemes, and payroll</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={expenseBreakdown}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  innerRadius={45}
                  paddingAngle={3}
                  label={({ name, percent }) => `${(percent * 100).toFixed(0)}%`}
                >
                  {expenseBreakdown.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(value: any) => [`₹${Number(value).toLocaleString('en-IN')}`, 'Amount']} />
                <Legend wrapperStyle={{ fontSize: 10 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
