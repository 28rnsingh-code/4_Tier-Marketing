import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { useApp } from '../../context/AppContext';
import { SalaryDisbursement } from '../../types';
import {
  DollarSign,
  Calendar,
  Clock,
  TrendingUp,
  Award,
  FileText,
  Printer,
  X,
  Sparkles,
  Calculator,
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

interface SalesExecutiveSalaryProps {
  executiveId: string;
}

export const SalesExecutiveSalary: React.FC<SalesExecutiveSalaryProps> = ({ executiveId }) => {
  const {
    currentUser,
    salaryStructures,
    salaryDisbursements,
    attendanceRecords,
    dsrReports
  } = useApp();

  const [viewMode, setViewMode] = useState<'monthly' | 'yearly' | 'simulator'>('monthly');
  const [selectedSlip, setSelectedSlip] = useState<SalaryDisbursement | null>(null);

  // Simulation inputs
  const [simDaysPresent, setSimDaysPresent] = useState(25);
  const [simSalesAchieved, setSimSalesAchieved] = useState(135000);

  const struct = salaryStructures.find(s => s.executiveId === executiveId) || {
    id: `sal-${executiveId}`,
    executiveId,
    distributorId: currentUser?.distributorId || '',
    baseSalaryMonthly: 0,
    dailyAllowance: 0,
    travelAllowanceMonthly: 0,
    salesTargetMonthly: 0,
    commissionPercentage: 0,
    pfDeductionMonthly: 0,
    taxDeductionMonthly: 0,
    effectiveFrom: new Date().toISOString().split('T')[0]
  };

  const myDisbursements = salaryDisbursements.filter(d => d.executiveId === executiveId);
  const myDSRs = dsrReports.filter(d => d.executiveId === executiveId);
  const totalSalesLogged = myDSRs.reduce((sum, d) => sum + d.grandTotal, 0);

  // Days present this month
  const currentMonthDaysPresent = attendanceRecords.filter(
    a => a.executiveId === executiveId && a.status === 'present'
  ).length;

  // Monthly breakdown calculation
  const monthlyBase = struct.baseSalaryMonthly;
  const monthlyDA = currentMonthDaysPresent * struct.dailyAllowance;
  const monthlyTA = struct.travelAllowanceMonthly;
  const monthlyIncentive = totalSalesLogged >= struct.salesTargetMonthly
    ? (totalSalesLogged * struct.commissionPercentage) / 100
    : 0;
  const monthlyGross = monthlyBase + monthlyDA + monthlyTA + monthlyIncentive;
  const monthlyDeductions = struct.pfDeductionMonthly + struct.taxDeductionMonthly;
  const monthlyNet = Math.max(0, monthlyGross - monthlyDeductions);

  // Yearly estimation calculation (12 months annualized)
  const yearlyBase = monthlyBase * 12;
  const yearlyDA = struct.dailyAllowance * 280; // ~280 working days/year
  const yearlyTA = monthlyTA * 12;
  const yearlyTargetSales = struct.salesTargetMonthly * 12;
  const yearlyIncentives = (yearlyTargetSales * struct.commissionPercentage) / 100;
  const yearlyGross = yearlyBase + yearlyDA + yearlyTA + yearlyIncentives;
  const yearlyDeductions = monthlyDeductions * 12;
  const yearlyNet = yearlyGross - yearlyDeductions;

  // Simulator calculation
  const simDA = simDaysPresent * struct.dailyAllowance;
  const simIncentive = simSalesAchieved >= struct.salesTargetMonthly
    ? (simSalesAchieved * struct.commissionPercentage) / 100
    : 0;
  const simGross = monthlyBase + simDA + monthlyTA + simIncentive;
  const simNet = Math.max(0, simGross - monthlyDeductions);

  // Chart data for 12 months projection
  const monthsList = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const yearlyChartData = monthsList.map((m, idx) => {
    const isPastOrCurrent = idx <= 7;
    const factor = isPastOrCurrent ? 1 + (idx * 0.03) : 1.2;
    const net = Math.round(monthlyNet * factor);
    const inc = Math.round(monthlyIncentive * factor);

    return {
      month: m,
      'Base + DA/TA': Math.round((monthlyBase + monthlyDA + monthlyTA - monthlyDeductions)),
      'Sales Commission': inc,
      'Net Credited Salary': net
    };
  });

  return (
    <div className="space-y-6">
      {/* Top Banner & View Switcher */}
      <div className="bg-white rounded-2xl p-5 border border-[#E5DDD0] shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-[#111111]">
            Executive Salary & Incentive Calculation Portal
          </h2>
          <p className="text-xs text-[#71717A]">
            Real-time calculation of monthly wages, daily field allowances, sales performance commission & yearly CTC.
          </p>
        </div>

        <div className="flex items-center gap-1 bg-[#FAF6F0] border border-[#E5DDD0] p-1 rounded-xl">
          <button
            onClick={() => setViewMode('monthly')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              viewMode === 'monthly'
                ? 'bg-[#6D28D9] text-white shadow-sm'
                : 'text-[#52525B] hover:text-[#111111]'
            }`}
          >
            Monthly Salary
          </button>
          <button
            onClick={() => setViewMode('yearly')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              viewMode === 'yearly'
                ? 'bg-[#6D28D9] text-white shadow-sm'
                : 'text-[#52525B] hover:text-[#111111]'
            }`}
          >
            Yearly Package
          </button>
          <button
            onClick={() => setViewMode('simulator')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition flex items-center gap-1 ${
              viewMode === 'simulator'
                ? 'bg-[#6D28D9] text-white shadow-sm'
                : 'text-[#52525B] hover:text-[#111111]'
            }`}
          >
            <Calculator className="w-3 h-3" />
            <span>Earnings Simulator</span>
          </button>
        </div>
      </div>

      {/* VIEW 1: MONTHLY CALCULATION */}
      {viewMode === 'monthly' && (
        <div className="space-y-6">
          {/* Top Big Stat Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
              <div className="text-xs uppercase font-bold text-slate-400">Net Estimated Take-Home</div>
              <div className="text-2xl font-bold font-mono text-emerald-700 mt-1">
                ₹{monthlyNet.toLocaleString('en-IN')}
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">For {currentMonthDaysPresent} present days</div>
            </div>

            <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
              <div className="text-xs uppercase font-bold text-slate-400">Base Salary (Fixed)</div>
              <div className="text-2xl font-bold font-mono text-slate-900 mt-1">
                ₹{monthlyBase.toLocaleString('en-IN')}
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">Fixed monthly base pay</div>
            </div>

            <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
              <div className="text-xs uppercase font-bold text-slate-400">Field DA + Travel TA</div>
              <div className="text-2xl font-bold font-mono text-blue-700 mt-1">
                ₹{(monthlyDA + monthlyTA).toLocaleString('en-IN')}
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">₹{struct.dailyAllowance}/day DA + ₹{monthlyTA} TA</div>
            </div>

            <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
              <div className="text-xs uppercase font-bold text-slate-400">Target Incentive (3.5%)</div>
              <div className="text-2xl font-bold font-mono text-purple-700 mt-1">
                ₹{monthlyIncentive.toLocaleString('en-IN')}
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">Target: ₹{struct.salesTargetMonthly.toLocaleString('en-IN')}</div>
            </div>
          </div>

          {/* Detailed Itemized Calculation Card */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
            <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3">
              Itemized Monthly Salary Computation Formula
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-slate-700">
              {/* Earnings */}
              <div className="space-y-2.5">
                <div className="font-bold text-slate-900 uppercase text-[10px] tracking-wider text-emerald-800 bg-emerald-50 px-2 py-1 rounded w-max">
                  1. Gross Earnings Components
                </div>

                <div className="flex justify-between p-2 rounded-lg bg-slate-50">
                  <span>Base Monthly Salary:</span>
                  <span className="font-mono font-bold">₹{monthlyBase.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between p-2 rounded-lg bg-slate-50">
                  <span>Daily Allowance (DA: {currentMonthDaysPresent} days × ₹{struct.dailyAllowance}):</span>
                  <span className="font-mono font-bold">₹{monthlyDA.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between p-2 rounded-lg bg-slate-50">
                  <span>Travel & Fuel Allowance (TA):</span>
                  <span className="font-mono font-bold">₹{monthlyTA.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between p-2 rounded-lg bg-purple-50 text-purple-900 font-semibold">
                  <span>Performance Incentive ({struct.commissionPercentage}% on ₹{totalSalesLogged.toLocaleString('en-IN')} sales):</span>
                  <span className="font-mono font-bold">₹{monthlyIncentive.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between p-2.5 rounded-lg bg-slate-100 font-bold text-slate-900">
                  <span>Total Gross Earnings:</span>
                  <span className="font-mono">₹{monthlyGross.toLocaleString('en-IN')}</span>
                </div>
              </div>

              {/* Deductions & Net */}
              <div className="space-y-2.5">
                <div className="font-bold text-slate-900 uppercase text-[10px] tracking-wider text-rose-800 bg-rose-50 px-2 py-1 rounded w-max">
                  2. Mandatory Deductions
                </div>

                <div className="flex justify-between p-2 rounded-lg bg-slate-50 text-rose-700">
                  <span>Provident Fund (PF Withholding):</span>
                  <span className="font-mono font-bold">-₹{struct.pfDeductionMonthly.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between p-2 rounded-lg bg-slate-50 text-rose-700">
                  <span>Professional Tax / TDS:</span>
                  <span className="font-mono font-bold">-₹{struct.taxDeductionMonthly.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between p-2.5 rounded-lg bg-rose-50 text-rose-900 font-bold">
                  <span>Total Deductions:</span>
                  <span className="font-mono">-₹{monthlyDeductions.toLocaleString('en-IN')}</span>
                </div>

                <div className="p-4 rounded-xl bg-[#6D28D9] text-white shadow-md shadow-purple-600/20 space-y-1">
                  <div className="text-[11px] uppercase font-bold tracking-wider text-purple-100">
                    Net Take-Home Disbursed to Bank Account
                  </div>
                  <div className="text-2xl font-bold font-mono">
                    ₹{monthlyNet.toLocaleString('en-IN')}
                  </div>
                  <div className="text-[10px] text-purple-100">Credited automatically on the 5th of every month</div>
                </div>
              </div>
            </div>
          </div>

          {/* Past Pay Slips */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
            <h3 className="text-sm font-bold text-slate-900">Available Salary Pay Slips</h3>
            <div className="space-y-2">
              {myDisbursements.map(disb => (
                <div
                  key={disb.id}
                  className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <div className="font-bold text-slate-900 text-sm">Pay Slip: {disb.month}</div>
                    <div className="text-[11px] text-slate-500 font-mono">
                      Slip #{disb.slipNumber} &bull; {disb.presentDays} Days Present
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <div className="font-bold font-mono text-emerald-700 text-sm">
                        ₹{disb.netPayable.toLocaleString('en-IN')}
                      </div>
                      <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                        {disb.creditStatus} ({disb.creditDate || 'Credited'})
                      </span>
                    </div>

                    <button
                      onClick={() => setSelectedSlip(disb)}
                      className="px-3 py-1.5 bg-[#6D28D9] hover:bg-[#5B21B6] text-white rounded-lg font-semibold flex items-center gap-1 shadow-sm transition"
                    >
                      <FileText className="w-3.5 h-3.5" /> View Slip
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* VIEW 2: YEARLY CALCULATION & CTC */}
      {viewMode === 'yearly' && (
        <div className="space-y-6">
          {/* Yearly Big Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
              <div className="text-xs uppercase font-bold text-emerald-600">Annual CTC (Cost to Company)</div>
              <div className="text-3xl font-bold font-mono text-slate-900 mt-1">
                ₹{(yearlyGross).toLocaleString('en-IN')}
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">Total annual gross compensation</div>
            </div>

            <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
              <div className="text-xs uppercase font-bold text-blue-600">Net Annual In-Hand Salary</div>
              <div className="text-3xl font-bold font-mono text-blue-700 mt-1">
                ₹{yearlyNet.toLocaleString('en-IN')}
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">After statutory PF and tax deductions</div>
            </div>

            <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
              <div className="text-xs uppercase font-bold text-purple-600">Annual Sales Incentive Pool</div>
              <div className="text-3xl font-bold font-mono text-purple-700 mt-1">
                ₹{yearlyIncentives.toLocaleString('en-IN')}
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">Based on achieving 100% annual targets</div>
            </div>
          </div>

          {/* Yearly 12-Month Projection Chart */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">12-Month Projected Earnings Chart</h3>
              <span className="text-xs text-slate-500">Includes seasonality and sales bonus</span>
            </div>

            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={yearlyChartData}>
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                  <YAxis tickFormatter={v => `₹${(v / 1000).toFixed(0)}k`} tick={{ fontSize: 11 }} />
                  <Tooltip formatter={(v: any) => [`₹${Number(v).toLocaleString('en-IN')}`, '']} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Bar dataKey="Base + DA/TA" fill="#3b82f6" stackId="a" />
                  <Bar dataKey="Sales Commission" fill="#10b981" stackId="a" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* VIEW 3: SIMULATOR */}
      {viewMode === 'simulator' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Calculator className="w-4 h-4 text-purple-600" />
                <span>Interactive Take-Home Salary Calculator</span>
              </h3>
              <p className="text-xs text-slate-500">
                Adjust days worked in market and booked retailer sales volume to calculate instant take-home pay.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Sliders and Integer inputs */}
            <div className="space-y-4 text-xs">
              <div>
                <div className="flex justify-between font-semibold text-slate-700 mb-1">
                  <span>Days Present in Market:</span>
                  <span className="font-mono font-bold text-blue-700 text-sm">{simDaysPresent} Days</span>
                </div>
                <input
                  type="range"
                  min="5"
                  max="31"
                  value={simDaysPresent}
                  onChange={e => setSimDaysPresent(Number(e.target.value))}
                  className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
                <div className="flex justify-between text-[10px] text-slate-400 mt-0.5">
                  <span>5 Days</span>
                  <span>26 Standard</span>
                  <span>31 Max</span>
                </div>
              </div>

              <div>
                <div className="flex justify-between font-semibold text-slate-700 mb-1">
                  <span>Monthly Sales Target Booked (₹):</span>
                  <span className="font-mono font-bold text-emerald-700 text-sm">
                    ₹{simSalesAchieved.toLocaleString('en-IN')}
                  </span>
                </div>
                <input
                  type="range"
                  min="20000"
                  max="300000"
                  step="5000"
                  value={simSalesAchieved}
                  onChange={e => setSimSalesAchieved(Number(e.target.value))}
                  className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-600"
                />
                <div className="flex justify-between text-[10px] text-slate-400 mt-0.5">
                  <span>₹20k Min</span>
                  <span>₹120k Target</span>
                  <span>₹300k Super Star</span>
                </div>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl space-y-1.5 border border-slate-200">
                <div className="text-[11px] text-slate-500 font-semibold">Quick Summary of Computed Allowances:</div>
                <div className="flex justify-between text-[11px]">
                  <span>Daily Allowance Earned:</span>
                  <span className="font-mono font-bold">₹{simDA.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-[11px]">
                  <span>Sales Incentive Earned:</span>
                  <span className="font-mono font-bold text-purple-700">₹{simIncentive.toLocaleString('en-IN')}</span>
                </div>
              </div>
            </div>

            {/* Resulting Box */}
            <div className="p-6 rounded-2xl bg-[#FAF6F0] border-2 border-[#DDD6FE] text-[#111111] flex flex-col justify-between shadow-sm">
              <div>
                <span className="text-[10px] uppercase font-bold tracking-widest text-[#6D28D9]">
                  Simulated Monthly Net Pay
                </span>
                <div className="text-4xl font-bold font-mono text-[#111111] mt-1">
                  ₹{simNet.toLocaleString('en-IN')}
                </div>
                <div className="text-xs text-[#52525B] mt-1">
                  Gross Earnings: ₹{simGross.toLocaleString('en-IN')} &bull; Deductions: ₹{monthlyDeductions}
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-[#E5DDD0] flex items-center justify-between text-xs">
                <span className="text-[#52525B]">Sales Achievement Ratio:</span>
                <span className="font-bold text-[#6D28D9] font-mono">
                  {((simSalesAchieved / struct.salesTargetMonthly) * 100).toFixed(0)}% Target Achieved
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Pay Slip Modal */}
      {selectedSlip && createPortal(
        <div
          onClick={(e) => { if (e.target === e.currentTarget) setSelectedSlip(null); }}
          className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-transparent animate-fade-in"
        >
          <div className="bg-white rounded-3xl shadow-2xl border-2 border-[#DDD6FE] max-w-md w-full overflow-hidden">
            <div className="px-6 py-4 border-b border-[#EFE8DC] flex items-center justify-between bg-[#FAF6F0]">
              <h3 className="text-sm font-bold text-[#111111]">Salary Pay Slip & Receipt</h3>
              <button
                onClick={() => setSelectedSlip(null)}
                className="p-1 rounded-lg hover:bg-[#F3ECE1] text-[#71717A] hover:text-[#111111]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-3 text-xs text-[#52525B]">
              <div className="flex justify-between border-b border-[#EFE8DC] pb-2">
                <div>
                  <div className="font-bold text-sm text-[#111111]">{selectedSlip.executiveName}</div>
                  <div className="text-[#71717A]">Month: {selectedSlip.month}</div>
                </div>
                <div className="text-right">
                  <div className="font-mono text-[#6D28D9] font-bold text-sm">
                    ₹{selectedSlip.netPayable.toLocaleString('en-IN')}
                  </div>
                  <span className="text-[10px] text-[#71717A] font-mono">{selectedSlip.slipNumber}</span>
                </div>
              </div>

              <div className="space-y-1 py-2">
                <div className="flex justify-between">
                  <span>Base Pay:</span>
                  <span className="font-mono text-[#111111]">₹{selectedSlip.baseSalary.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between">
                  <span>DA ({selectedSlip.presentDays} days):</span>
                  <span className="font-mono text-[#111111]">₹{selectedSlip.totalDailyAllowance.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between">
                  <span>TA (Travel):</span>
                  <span className="font-mono text-[#111111]">₹{selectedSlip.travelAllowance.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-[#6D28D9] font-semibold">
                  <span>Incentive:</span>
                  <span className="font-mono">₹{selectedSlip.incentiveAmount.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-rose-600">
                  <span>Deductions (PF/Tax):</span>
                  <span className="font-mono">-₹{selectedSlip.totalDeductions.toLocaleString('en-IN')}</span>
                </div>
              </div>

              <div className="p-3 bg-[#F5F3FF] rounded-xl border border-[#DDD6FE] flex justify-between items-center font-bold text-[#111111]">
                <span>Total Credited:</span>
                <span className="text-base font-mono text-[#6D28D9]">₹{selectedSlip.netPayable.toLocaleString('en-IN')}</span>
              </div>
            </div>

            <div className="px-6 py-3 bg-[#FAF6F0] border-t border-[#EFE8DC] flex justify-between">
              <button
                onClick={() => window.print()}
                className="px-3 py-1.5 bg-[#6D28D9] hover:bg-[#5B21B6] text-white rounded-lg font-semibold text-xs flex items-center gap-1 transition"
              >
                <Printer className="w-3 h-3" /> Print
              </button>
              <button
                onClick={() => setSelectedSlip(null)}
                className="px-3 py-1.5 bg-white border border-[#E5DDD0] text-[#52525B] hover:text-[#111111] rounded-lg text-xs font-semibold transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};
