import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { useApp } from '../../context/AppContext';
import { SalaryStructure, SalaryDisbursement } from '../../types';
import {
  DollarSign,
  Calendar,
  Clock,
  CheckCircle2,
  Edit2,
  FileText,
  Printer,
  X,
  Plus,
  Send
} from 'lucide-react';

interface DistributorSalaryManagerProps {
  distributorId: string;
}

export const DistributorSalaryManager: React.FC<DistributorSalaryManagerProps> = ({ distributorId }) => {
  const {
    users,
    salaryStructures,
    salaryDisbursements,
    setSalaryStructure,
    updateSalaryDisbursementStatus,
    generateMonthlySalaryDisbursements
  } = useApp();

  const [selectedMonth, setSelectedMonth] = useState('2026-08');
  const [editingStructure, setEditingStructure] = useState<SalaryStructure | null>(null);
  const [selectedSlip, setSelectedSlip] = useState<SalaryDisbursement | null>(null);

  // Form states for editing salary structure
  const [basePay, setBasePay] = useState(24000);
  const [da, setDa] = useState(350);
  const [ta, setTa] = useState(4500);
  const [target, setTarget] = useState(120000);
  const [comm, setComm] = useState(3.5);
  const [pf, setPf] = useState(1800);
  const [tax, setTax] = useState(600);

  const execs = users.filter(u => u.role === 'sales_executive' && u.distributorId === distributorId);
  const myDisbursements = salaryDisbursements.filter(d => d.distributorId === distributorId);

  const handleOpenEdit = (execId: string) => {
    const existing = salaryStructures.find(s => s.executiveId === execId) || {
      id: `sal-${execId}`,
      executiveId: execId,
      distributorId,
      baseSalaryMonthly: 24000,
      dailyAllowance: 350,
      travelAllowanceMonthly: 4500,
      salesTargetMonthly: 120000,
      commissionPercentage: 3.5,
      pfDeductionMonthly: 1800,
      taxDeductionMonthly: 600,
      effectiveFrom: '2026-01-01'
    };

    setEditingStructure(existing);
    setBasePay(existing.baseSalaryMonthly);
    setDa(existing.dailyAllowance);
    setTa(existing.travelAllowanceMonthly);
    setTarget(existing.salesTargetMonthly);
    setComm(existing.commissionPercentage);
    setPf(existing.pfDeductionMonthly);
    setTax(existing.taxDeductionMonthly);
  };

  const handleSaveStructure = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStructure) return;

    setSalaryStructure({
      ...editingStructure,
      baseSalaryMonthly: Number(basePay),
      dailyAllowance: Number(da),
      travelAllowanceMonthly: Number(ta),
      salesTargetMonthly: Number(target),
      commissionPercentage: Number(comm),
      pfDeductionMonthly: Number(pf),
      taxDeductionMonthly: Number(tax)
    });

    setEditingStructure(null);
  };

  const handleDisburse = (id: string) => {
    const ref = `NEFT-DIST-${Date.now().toString().slice(-6)}`;
    updateSalaryDisbursementStatus(id, 'credited', new Date().toISOString().split('T')[0], ref);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white rounded-2xl p-5 border border-[#E5DDD0] shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-[#111111]">
            Sales Executive Salary Structures & Disbursement Scheduler
          </h2>
          <p className="text-xs text-[#71717A]">
            Configure monthly base pay, daily allowances (DA/TA), sales target incentives, and disburse salaries on time.
          </p>
        </div>

        <button
          onClick={() => generateMonthlySalaryDisbursements('2026-08', 2026)}
          className="px-4 py-2 bg-[#6D28D9] hover:bg-[#5B21B6] text-white rounded-xl text-xs font-semibold shadow-md shadow-purple-600/20 flex items-center gap-1.5 transition whitespace-nowrap self-start sm:self-auto"
        >
          <Calendar className="w-4 h-4" />
          <span>Calculate Monthly Payroll</span>
        </button>
      </div>

      {/* Salary Structures Config Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <DollarSign className="w-4 h-4 text-amber-600" />
            <h3 className="text-sm font-bold text-slate-900">
              Salary Rules Configured by Distributor ({execs.length} Executives)
            </h3>
          </div>
          <span className="text-xs text-slate-400">Rules apply to monthly payroll runs</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase font-semibold">
              <tr>
                <th className="py-2.5 px-3">Sales Executive</th>
                <th className="py-2.5 px-3">Monthly Base Salary</th>
                <th className="py-2.5 px-3">Daily DA (Field)</th>
                <th className="py-2.5 px-3">Monthly Travel TA</th>
                <th className="py-2.5 px-3">Monthly Sales Target</th>
                <th className="py-2.5 px-3">Incentive %</th>
                <th className="py-2.5 px-3">Deductions (PF/Tax)</th>
                <th className="py-2.5 px-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {execs.map(exec => {
                const struct = salaryStructures.find(s => s.executiveId === exec.id);

                return (
                  <tr key={exec.id} className="hover:bg-slate-50">
                    <td className="py-3 px-3 font-semibold text-slate-900">
                      {exec.name}
                      <div className="text-[10px] text-slate-400 font-mono">{exec.assignedArea}</div>
                    </td>
                    <td className="py-3 px-3 font-mono font-bold text-slate-900">
                      ₹{struct?.baseSalaryMonthly.toLocaleString('en-IN') || '22,000'}
                    </td>
                    <td className="py-3 px-3 font-mono">
                      ₹{struct?.dailyAllowance || 350}/day
                    </td>
                    <td className="py-3 px-3 font-mono">
                      ₹{struct?.travelAllowanceMonthly.toLocaleString('en-IN') || '4,000'}
                    </td>
                    <td className="py-3 px-3 font-mono font-bold text-blue-700">
                      ₹{struct?.salesTargetMonthly.toLocaleString('en-IN') || '1,00,000'}
                    </td>
                    <td className="py-3 px-3 font-bold text-emerald-700">
                      {struct?.commissionPercentage || 3.5}%
                    </td>
                    <td className="py-3 px-3 font-mono text-slate-500">
                      ₹{((struct?.pfDeductionMonthly || 1800) + (struct?.taxDeductionMonthly || 500)).toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 px-3">
                      <button
                        onClick={() => handleOpenEdit(exec.id)}
                        className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-[11px] font-semibold flex items-center gap-1 transition"
                      >
                        <Edit2 className="w-3 h-3" /> Edit Rules
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Salary Disbursements & Distribution Timeline */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-emerald-600" />
            <h3 className="text-sm font-bold text-slate-900">
              Salary Credit Distribution & Payment Slip Records
            </h3>
          </div>
          <span className="text-xs text-slate-500 font-medium">Total: {myDisbursements.length} pay runs</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase font-semibold">
              <tr>
                <th className="py-3 px-3">Slip #</th>
                <th className="py-3 px-3">Executive</th>
                <th className="py-3 px-3">Month</th>
                <th className="py-3 px-3">Working/Present</th>
                <th className="py-3 px-3">Gross Earnings</th>
                <th className="py-3 px-3">Deductions</th>
                <th className="py-3 px-3">Net Payable</th>
                <th className="py-3 px-3">Credit Status & Date</th>
                <th className="py-3 px-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {myDisbursements.map(disb => (
                <tr key={disb.id} className="hover:bg-slate-50 transition">
                  <td className="py-3 px-3 font-mono font-bold text-blue-600">{disb.slipNumber}</td>
                  <td className="py-3 px-3 font-semibold text-slate-900">{disb.executiveName}</td>
                  <td className="py-3 px-3 font-mono">{disb.month}</td>
                  <td className="py-3 px-3">
                    {disb.presentDays} / {disb.workingDays} days
                  </td>
                  <td className="py-3 px-3 font-mono font-bold text-slate-900">
                    ₹{disb.grossSalary.toLocaleString('en-IN')}
                  </td>
                  <td className="py-3 px-3 font-mono text-rose-600">
                    -₹{disb.totalDeductions.toLocaleString('en-IN')}
                  </td>
                  <td className="py-3 px-3 font-mono font-bold text-emerald-700">
                    ₹{disb.netPayable.toLocaleString('en-IN')}
                  </td>
                  <td className="py-3 px-3">
                    <div className="space-y-0.5">
                      <span
                        className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full inline-block ${
                          disb.creditStatus === 'credited'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {disb.creditStatus}
                      </span>
                      <div className="text-[10px] text-slate-400 font-mono">
                        {disb.creditDate || 'Scheduled 5th'}
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-3">
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => setSelectedSlip(disb)}
                        className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded text-[11px] font-semibold flex items-center gap-1"
                        title="View Pay Slip"
                      >
                        <FileText className="w-3 h-3" /> Slip
                      </button>

                      {disb.creditStatus === 'pending' && (
                        <button
                          onClick={() => handleDisburse(disb.id)}
                          className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-[11px] font-semibold flex items-center gap-1"
                        >
                          <Send className="w-3 h-3" /> Disburse
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pay Slip Modal */}
      {selectedSlip && createPortal(
        <div
          onClick={(e) => { if (e.target === e.currentTarget) setSelectedSlip(null); }}
          className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-transparent animate-fade-in"
        >
          <div className="bg-white rounded-3xl shadow-2xl border-2 border-[#DDD6FE] max-w-lg w-full overflow-hidden">
            <div className="px-6 py-4 border-b border-[#EFE8DC] flex items-center justify-between bg-[#FAF6F0]">
              <div>
                <h3 className="text-sm font-bold text-[#111111]">DistriSync Official Salary Pay Slip</h3>
                <p className="text-[11px] text-[#71717A] font-mono">{selectedSlip.slipNumber}</p>
              </div>
              <button
                onClick={() => setSelectedSlip(null)}
                className="p-1 rounded-lg hover:bg-[#F3ECE1] text-[#71717A] hover:text-[#111111]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs text-slate-700">
              <div className="flex justify-between border-b border-slate-100 pb-3">
                <div>
                  <div className="font-bold text-sm text-slate-900">{selectedSlip.executiveName}</div>
                  <div className="text-slate-500">Sales Executive | Month: {selectedSlip.month}</div>
                </div>
                <div className="text-right">
                  <span
                    className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${
                      selectedSlip.creditStatus === 'credited'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {selectedSlip.creditStatus}
                  </span>
                  <div className="text-[10px] text-slate-400 font-mono mt-1">
                    Ref: {selectedSlip.paymentReference || 'Pending Batch'}
                  </div>
                </div>
              </div>

              {/* Earnings Breakdown */}
              <div className="space-y-1.5">
                <div className="text-[10px] uppercase font-bold text-slate-400 mb-1">Gross Earnings</div>
                <div className="flex justify-between py-1 border-b border-slate-50">
                  <span>Base Monthly Salary:</span>
                  <span className="font-mono font-bold">₹{selectedSlip.baseSalary.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-50">
                  <span>Daily Allowance (DA for {selectedSlip.presentDays} days):</span>
                  <span className="font-mono font-bold">₹{selectedSlip.totalDailyAllowance.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-50">
                  <span>Travel Allowance (TA):</span>
                  <span className="font-mono font-bold">₹{selectedSlip.travelAllowance.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-50 text-emerald-700 font-semibold">
                  <span>Sales Performance Incentive:</span>
                  <span className="font-mono font-bold">₹{selectedSlip.incentiveAmount.toLocaleString('en-IN')}</span>
                </div>
              </div>

              {/* Deductions */}
              <div className="space-y-1.5 pt-2 border-t border-slate-100">
                <div className="text-[10px] uppercase font-bold text-slate-400 mb-1">Statutory Deductions</div>
                <div className="flex justify-between py-1 text-rose-600">
                  <span>PF & Tax Withholdings:</span>
                  <span className="font-mono font-bold">-₹{selectedSlip.totalDeductions.toLocaleString('en-IN')}</span>
                </div>
              </div>

              {/* Net Payable */}
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex justify-between items-center text-sm font-bold text-emerald-950">
                <span>Net Credited Amount:</span>
                <span className="text-base font-mono text-emerald-700">
                  ₹{selectedSlip.netPayable.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            <div className="px-6 py-3 border-t border-[#EFE8DC] bg-[#FAF6F0] flex justify-between items-center">
              <button
                onClick={() => window.print()}
                className="px-3 py-1.5 bg-[#6D28D9] hover:bg-[#5B21B6] text-white rounded-lg text-xs font-semibold flex items-center gap-1 transition"
              >
                <Printer className="w-3 h-3" /> Print Slip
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

      {/* Edit Structure Modal */}
      {editingStructure && createPortal(
        <div
          onClick={(e) => { if (e.target === e.currentTarget) setEditingStructure(null); }}
          className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-transparent animate-fade-in"
        >
          <div className="bg-white rounded-3xl shadow-2xl border-2 border-[#DDD6FE] max-w-md w-full overflow-hidden">
            <div className="px-6 py-4 border-b border-[#EFE8DC] flex items-center justify-between bg-[#FAF6F0]">
              <h3 className="text-sm font-bold text-[#111111]">Configure Executive Salary Package</h3>
              <button
                onClick={() => setEditingStructure(null)}
                className="p-1 rounded-lg hover:bg-[#F3ECE1] text-[#71717A] hover:text-[#111111]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveStructure} className="p-6 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Base Monthly (₹)</label>
                  <input
                    type="number"
                    value={basePay}
                    onChange={e => setBasePay(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono"
                    required
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Daily DA (₹/day)</label>
                  <input
                    type="number"
                    value={da}
                    onChange={e => setDa(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Travel TA (₹/mo)</label>
                  <input
                    type="number"
                    value={ta}
                    onChange={e => setTa(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono"
                    required
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Target (₹/mo)</label>
                  <input
                    type="number"
                    value={target}
                    onChange={e => setTarget(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Commission %</label>
                  <input
                    type="number"
                    step="0.1"
                    value={comm}
                    onChange={e => setComm(Number(e.target.value))}
                    className="w-full px-2.5 py-2 rounded-xl border border-slate-300 font-mono"
                    required
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">PF (₹)</label>
                  <input
                    type="number"
                    value={pf}
                    onChange={e => setPf(Number(e.target.value))}
                    className="w-full px-2.5 py-2 rounded-xl border border-slate-300 font-mono"
                    required
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Tax (₹)</label>
                  <input
                    type="number"
                    value={tax}
                    onChange={e => setTax(Number(e.target.value))}
                    className="w-full px-2.5 py-2 rounded-xl border border-slate-300 font-mono"
                    required
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-[#EFE8DC]">
                <button
                  type="button"
                  onClick={() => setEditingStructure(null)}
                  className="px-4 py-2 rounded-xl text-[#52525B] hover:bg-[#FAF6F0]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white font-semibold shadow-md"
                >
                  Save Salary Rules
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
