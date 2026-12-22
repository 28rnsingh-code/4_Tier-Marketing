import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  FileText,
  Download,
  Printer,
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
  DollarSign,
  Calendar,
  Building2,
  Users,
  Award,
  Filter,
  CheckCircle2
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend
} from 'recharts';

export const AdminReportsAndAccounts: React.FC = () => {
  const {
    users,
    dsrReports,
    accountLedgers,
    salaryDisbursements,
    stockDispatchesToDistributors
  } = useApp();

  const [selectedMonth, setSelectedMonth] = useState('2026-08');
  const [reportType, setReportType] = useState<'sales_performance' | 'distributor_ledger' | 'executive_summary'>('sales_performance');
  const [isExportSuccess, setIsExportSuccess] = useState(false);

  const distributors = users.filter(u => u.role === 'distributor');
  const salesExecutives = users.filter(u => u.role === 'sales_executive');

  // Distributor monthly sales averages
  const distributorAverages = distributors.map(d => {
    const dOrders = dsrReports.filter(r => r.distributorId === d.id);
    const totalRevenue = dOrders.reduce((sum, r) => sum + r.grandTotal, 0);
    const avgPerOrder = dOrders.length > 0 ? totalRevenue / dOrders.length : 0;
    const monthlyAverage = totalRevenue; // In current month window

    return {
      id: d.id,
      name: d.name.split('(')[0],
      territory: d.assignedArea,
      orderCount: dOrders.length,
      totalRevenue,
      avgPerOrder: Math.round(avgPerOrder),
      monthlyAverage: Math.round(monthlyAverage)
    };
  });

  // Sales Executive performance & averages
  const executiveAverages = salesExecutives.map(e => {
    const eOrders = dsrReports.filter(r => r.executiveId === e.id);
    const totalSales = eOrders.reduce((sum, r) => sum + r.grandTotal, 0);
    const totalCashCollected = eOrders.reduce((sum, r) => sum + r.cashCollected, 0);
    const totalBalance = eOrders.reduce((sum, r) => sum + r.balanceDue, 0);

    return {
      id: e.id,
      name: e.name,
      area: e.assignedArea,
      orderCount: eOrders.length,
      totalSales,
      totalCashCollected,
      totalBalance,
      avgOrderSize: eOrders.length > 0 ? Math.round(totalSales / eOrders.length) : 0
    };
  }).sort((a, b) => b.totalSales - a.totalSales);

  // Financial Inflow / Outflow in Admin scope
  const incomingTotal = accountLedgers.filter(l => l.type === 'incoming').reduce((sum, l) => sum + l.amount, 0);
  const outgoingTotal = accountLedgers.filter(l => l.type === 'outgoing').reduce((sum, l) => sum + l.amount, 0);
  const netAdminBalance = incomingTotal - outgoingTotal;

  // Chart Data for Performance comparison
  const performanceChartData = distributorAverages.map(d => ({
    name: d.name.slice(0, 15),
    'Monthly Sales Total (₹)': d.totalRevenue,
    'Average Order Size (₹)': d.avgPerOrder
  }));

  // CSV Export Handler
  const handleExportCSV = () => {
    let csvContent = 'data:text/csv;charset=utf-8,';

    if (reportType === 'sales_performance') {
      csvContent += 'Distributor,Territory,Orders Count,Total Revenue (INR),Avg Order Value (INR)\n';
      distributorAverages.forEach(row => {
        csvContent += `"${row.name}","${row.territory}",${row.orderCount},${row.totalRevenue},${row.avgPerOrder}\n`;
      });
    } else {
      csvContent += 'Executive Name,Area,Orders Count,Total Sales (INR),Cash Collected (INR),Credit Balance Due (INR)\n';
      executiveAverages.forEach(row => {
        csvContent += `"${row.name}","${row.area}",${row.orderCount},${row.totalSales},${row.totalCashCollected},${row.totalBalance}\n`;
      });
    }

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `DistriSync_${reportType}_${selectedMonth}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setIsExportSuccess(true);
    setTimeout(() => setIsExportSuccess(false), 3000);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Account Management & Executive Performance Analytics
          </h2>
          <p className="text-xs text-slate-500">
            Calculate distributor averages, track incoming/outgoing balances, audit salesman targets, and generate reports.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl text-xs">
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
            <input
              type="month"
              value={selectedMonth}
              onChange={e => setSelectedMonth(e.target.value)}
              className="bg-transparent text-xs font-semibold text-slate-800 focus:outline-none"
            />
          </div>

          <button
            onClick={handleExportCSV}
            className="px-3.5 py-1.5 bg-[#6D28D9] hover:bg-[#5B21B6] text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-md shadow-purple-600/20 transition"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>

          <button
            onClick={handlePrint}
            className="px-3.5 py-1.5 bg-[#FAF6F0] hover:bg-[#F3ECE1] text-[#6D28D9] border border-[#DDD6FE] rounded-xl text-xs font-semibold flex items-center gap-1.5 transition"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Report</span>
          </button>
        </div>
      </div>

      {isExportSuccess && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs flex items-center gap-2 animate-fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>Report downloaded successfully in CSV format.</span>
        </div>
      )}

      {/* Financial Accounts Inflow/Outflow Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-xs uppercase font-bold text-emerald-600 flex items-center gap-1">
              <ArrowDownRight className="w-4 h-4" /> Incoming Payments
            </div>
            <div className="text-2xl font-bold font-mono text-slate-900 mt-1">
              ₹{incomingTotal.toLocaleString('en-IN')}
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">Distributor remittances received</div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
            ₹
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-xs uppercase font-bold text-rose-600 flex items-center gap-1">
              <ArrowUpRight className="w-4 h-4" /> Outgoing Dispatches & Costs
            </div>
            <div className="text-2xl font-bold font-mono text-slate-900 mt-1">
              ₹{outgoingTotal.toLocaleString('en-IN')}
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">Stock supplies & freight logistics</div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center font-bold">
            ₹
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-xs uppercase font-bold text-blue-600 flex items-center gap-1">
              <DollarSign className="w-4 h-4" /> Net Operational Cash Balance
            </div>
            <div className="text-2xl font-bold font-mono text-blue-700 mt-1">
              ₹{netAdminBalance.toLocaleString('en-IN')}
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">Positive net liquidity balance</div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
            ₹
          </div>
        </div>
      </div>

      {/* Distributor Monthly Sales Averages & Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Table of Distributor Averages */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <Building2 className="w-4 h-4 text-amber-600" />
              <h3 className="text-sm font-bold text-slate-900">Distributor Monthly Sales Averages</h3>
            </div>
            <span className="text-xs text-slate-500 font-medium">Month: {selectedMonth}</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase font-semibold">
                <tr>
                  <th className="py-2.5 px-3">Distributor</th>
                  <th className="py-2.5 px-3">Orders</th>
                  <th className="py-2.5 px-3">Total Sales</th>
                  <th className="py-2.5 px-3">Average Order Size</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {distributorAverages.map(d => (
                  <tr key={d.id} className="hover:bg-slate-50">
                    <td className="py-2.5 px-3 font-semibold text-slate-900">
                      {d.name}
                      <div className="text-[10px] text-slate-400">{d.territory}</div>
                    </td>
                    <td className="py-2.5 px-3 font-bold">{d.orderCount}</td>
                    <td className="py-2.5 px-3 font-mono font-bold text-emerald-700">
                      ₹{d.totalRevenue.toLocaleString('en-IN')}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-slate-800">
                      ₹{d.avgPerOrder.toLocaleString('en-IN')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Visual Chart */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">Performance Visualization</h3>
            <span className="text-xs text-slate-400">Total vs Avg Order</span>
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={performanceChartData}>
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tickFormatter={v => `₹${(v / 1000).toFixed(0)}k`} tick={{ fontSize: 11 }} />
                <Tooltip formatter={(v: any) => [`₹${Number(v).toLocaleString('en-IN')}`, '']} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="Monthly Sales Total (₹)" fill="#3b82f6" radius={[6, 6, 0, 0]} />
                <Bar dataKey="Average Order Size (₹)" fill="#10b981" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Sales Executives Leaderboard & Average Matrix */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <Award className="w-4 h-4 text-emerald-600" />
            <h3 className="text-sm font-bold text-slate-900">Sales Executive Performance & Cash Reconciliation</h3>
          </div>
          <span className="text-xs text-slate-500 font-medium">Sorted by Total Billed Sales</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase font-semibold">
              <tr>
                <th className="py-3 px-4">Rank & Name</th>
                <th className="py-3 px-4">Sales Point Territory</th>
                <th className="py-3 px-4">Billed Orders</th>
                <th className="py-3 px-4">Total Sales Volume</th>
                <th className="py-3 px-4">Cash / Digital Collected</th>
                <th className="py-3 px-4">Credit Balance Due</th>
                <th className="py-3 px-4">Avg Order Value</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {executiveAverages.map((exec, index) => (
                <tr key={exec.id} className="hover:bg-slate-50 transition">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <span
                        className={`w-5 h-5 rounded-full flex items-center justify-center font-bold text-[10px] ${
                          index === 0
                            ? 'bg-amber-100 text-amber-800'
                            : index === 1
                            ? 'bg-slate-200 text-slate-700'
                            : index === 2
                            ? 'bg-amber-50 text-amber-700'
                            : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {index + 1}
                      </span>
                      <span className="font-bold text-slate-900">{exec.name}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4">{exec.area}</td>
                  <td className="py-3 px-4 font-semibold">{exec.orderCount} orders</td>
                  <td className="py-3 px-4 font-mono font-bold text-slate-900">
                    ₹{exec.totalSales.toLocaleString('en-IN')}
                  </td>
                  <td className="py-3 px-4 font-mono text-emerald-700 font-semibold">
                    ₹{exec.totalCashCollected.toLocaleString('en-IN')}
                  </td>
                  <td className="py-3 px-4 font-mono text-rose-600 font-semibold">
                    {exec.totalBalance > 0 ? `₹${exec.totalBalance.toLocaleString('en-IN')}` : '₹0'}
                  </td>
                  <td className="py-3 px-4 font-mono text-slate-800">
                    ₹{exec.avgOrderSize.toLocaleString('en-IN')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
