import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { User, SalesPointArea } from '../../types';
import {
  ArrowLeft,
  UserCheck,
  Building2,
  Users,
  MapPin,
  Phone,
  MessageSquare,
  CreditCard,
  DollarSign,
  Calendar,
  Package,
  Gift,
  CheckCircle2,
  TrendingUp,
  AlertCircle,
  FileText,
  Clock,
  ExternalLink,
  ChevronRight,
  ArrowRight
} from 'lucide-react';
import { SalesPointDetailModal } from '../distributor/SalesPointDetailModal';

interface AdminDetailDrilldownProps {
  admin: User;
  onBack: () => void;
  onOpenStockDispatch: () => void;
  onOpenSchemeDispatch: () => void;
  onEditAdmin: () => void;
}

export const AdminDetailDrilldown: React.FC<AdminDetailDrilldownProps> = ({
  admin,
  onBack,
  onOpenStockDispatch,
  onOpenSchemeDispatch,
  onEditAdmin
}) => {
  const {
    users,
    salesPoints,
    adminStockDispatches,
    adminSchemeDispatches,
    stockDispatchesToDistributors,
    dsrReports,
    attendanceRecords,
    salaryStructures,
    salaryDisbursements,
    updateAdminAttendance
  } = useApp();

  const [selectedDistributorId, setSelectedDistributorId] = useState<string | null>(null);
  const [selectedSalesPointForDrilldown, setSelectedSalesPointForDrilldown] = useState<SalesPointArea | null>(null);

  // Distributors under this admin (or all active distributors if state matches or by default)
  const allDistributors = users.filter(u => u.role === 'distributor');
  const salesExecutives = users.filter(u => u.role === 'sales_executive');

  const adminStocks = adminStockDispatches.filter(d => d.adminId === admin.id);
  const adminSchemes = adminSchemeDispatches.filter(s => s.adminId === admin.id);

  const totalAdminStockValue = adminStocks.reduce((sum, s) => sum + s.totalCostValue, 0);
  const totalAdminSchemeValue = adminSchemes.reduce((sum, s) => sum + s.allocatedBudget, 0);

  const handleWhatsApp = (number?: string, name?: string) => {
    if (!number) return;
    const cleanNum = number.replace(/[^0-9]/g, '');
    const text = encodeURIComponent(`Hello ${name || 'Team'}, greeting from Super Admin Master Command Office.`);
    window.open(`https://api.whatsapp.com/send?phone=${cleanNum}&text=${text}`, '_blank');
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Top Breadcrumb & Back Action */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to State Admins Directory</span>
          </button>
          <span className="text-slate-300">/</span>
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
            <span className="px-2 py-0.5 rounded bg-blue-100 text-blue-800">{admin.state || 'State Admin'}</span>
            <span>{admin.name}</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onEditAdmin}
            className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition"
          >
            Edit Admin Profile
          </button>
          <button
            onClick={onOpenStockDispatch}
            className="px-3.5 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold flex items-center gap-1.5 transition shadow-sm"
          >
            <Package className="w-3.5 h-3.5" />
            <span>Send Stock to Admin</span>
          </button>
          <button
            onClick={onOpenSchemeDispatch}
            className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-1.5 transition shadow-sm"
          >
            <Gift className="w-3.5 h-3.5" />
            <span>Send Scheme to Admin</span>
          </button>
        </div>
      </div>

      {/* State Admin Profile & Financial Summary Card */}
      <div className="bg-white text-[#111111] rounded-3xl p-6 sm:p-8 border border-[#E5DDD0] shadow-sm relative overflow-hidden">
        <div className="relative z-10 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#EFE8DC] pb-6">
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 rounded-2xl bg-[#6D28D9] text-white flex items-center justify-center font-bold text-xl shrink-0">
                <UserCheck className="w-7 h-7" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-2xl font-extrabold text-[#111111]">{admin.name}</h2>
                  <span className="px-2.5 py-0.5 rounded-lg text-xs font-bold bg-[#F5F3FF] text-[#6D28D9] border border-[#DDD6FE]">
                    Super Distributor Head
                  </span>
                  <span className="px-2.5 py-0.5 rounded-lg text-xs font-bold bg-[#FAF6F0] text-[#52525B] border border-[#E5DDD0]">
                    {admin.state || 'Assigned State Hub'}
                  </span>
                </div>
                <p className="text-xs text-[#52525B] mt-1">
                  Official Email: <span className="font-mono text-[#111111] font-semibold">{admin.email}</span> · Appointment Date:{' '}
                  <span className="font-bold text-[#6D28D9]">{admin.appointmentDate || '2024-01-15'}</span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => handleWhatsApp(admin.whatsappNo || admin.phone, admin.name)}
                className="px-3.5 py-2 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>WhatsApp Partner</span>
              </button>
              <a
                href={`tel:${admin.phone}`}
                className="px-3.5 py-2 rounded-xl bg-[#FAF6F0] hover:bg-[#F5F3FF] border border-[#E5DDD0] text-[#111111] text-xs font-bold flex items-center gap-1.5 transition"
              >
                <Phone className="w-3.5 h-3.5 text-[#6D28D9]" />
                <span>{admin.phone}</span>
              </a>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 rounded-2xl bg-[#FAF6F0] border border-[#E5DDD0] space-y-1">
              <span className="text-[10px] uppercase font-bold text-[#71717A] block">
                Company Investment vs Credited
              </span>
              <div className="text-lg font-bold font-mono text-[#6D28D9]">
                ₹{(admin.amountInvested || 0).toLocaleString('en-IN')}{' '}
                <span className="text-xs font-normal text-[#71717A]">Invested</span>
              </div>
              <div className="text-sm font-bold font-mono text-[#111111]">
                ₹{(admin.amountCredited || 0).toLocaleString('en-IN')}{' '}
                <span className="text-xs font-normal text-[#71717A]">Credited</span>
              </div>
              <div className="text-[10px] text-[#52525B] pt-1 border-t border-[#E5DDD0]">
                Net Balance: ₹{((admin.amountInvested || 0) - (admin.amountCredited || 0)).toLocaleString('en-IN')}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[#FAF6F0] border border-[#E5DDD0] space-y-1">
              <span className="text-[10px] uppercase font-bold text-[#71717A] block">
                Super Distributor Salary
              </span>
              <div className="text-2xl font-bold font-mono text-[#111111]">
                ₹{(admin.salaryMonthly || 65000).toLocaleString('en-IN')}
              </div>
              <div className="flex items-center gap-1.5 text-xs">
                <span className="px-2 py-0.5 rounded-lg bg-[#F5F3FF] text-[#6D28D9] border border-[#DDD6FE] font-bold text-[10px]">
                  Status: {admin.salaryStatus?.toUpperCase() || 'PAID'}
                </span>
              </div>
              <div className="text-[10px] text-[#71717A]">
                Disbursed: ₹{(admin.salaryGiven || admin.salaryMonthly || 65000).toLocaleString('en-IN')}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[#FAF6F0] border border-[#E5DDD0] space-y-1">
              <span className="text-[10px] uppercase font-bold text-[#71717A] block">
                Attendance & Duty Log
              </span>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase px-2.5 py-0.5 rounded-lg bg-[#F5F3FF] text-[#6D28D9] border border-[#DDD6FE]">
                  {admin.attendanceStatus || 'PRESENT'}
                </span>
                <span className="text-xs font-mono font-bold text-[#111111]">
                  {admin.attendanceDaysPresent || 25} / {admin.attendanceTotalDays || 26} Days
                </span>
              </div>
              <div className="flex items-center gap-1.5 pt-2">
                <button
                  onClick={() => updateAdminAttendance(admin.id, 'present')}
                  className="px-2.5 py-1 rounded-lg text-[10px] bg-[#6D28D9] hover:bg-[#5B21B6] text-white font-bold cursor-pointer"
                >
                  Mark Present
                </button>
                <button
                  onClick={() => updateAdminAttendance(admin.id, 'absent')}
                  className="px-2.5 py-1 rounded-lg text-[10px] bg-white border border-[#E5DDD0] hover:bg-[#EFE8DC] text-[#52525B] font-bold cursor-pointer"
                >
                  Mark Absent
                </button>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[#FAF6F0] border border-[#E5DDD0] space-y-1">
              <span className="text-[10px] uppercase font-bold text-[#71717A] block">
                Partner KYC & Identity
              </span>
              <div className="text-xs space-y-1">
                <div className="text-[#52525B]">
                  Aadhaar: <span className="font-mono text-[#111111] font-bold">{admin.aadhaarNo || '4589-2311-9874'}</span>
                </div>
                <div className="text-[#52525B]">
                  PAN: <span className="font-mono text-[#111111] font-bold uppercase">{admin.panNo || 'BKGPS9912K'}</span>
                </div>
                <div className="text-[#52525B]">
                  WhatsApp: <span className="font-mono text-[#6D28D9] font-bold">{admin.whatsappNo || admin.phone}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 1: DISTRIBUTORS BIFURCATION UNDER THIS STATE ADMIN */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <Building2 className="w-5 h-5 text-amber-600" />
              <h3 className="text-base font-bold text-slate-900">
                Distributors Network Under {admin.name} ({admin.state || 'State Territory'})
              </h3>
            </div>
            <p className="text-xs text-slate-500">
              Select any distributor below to inspect their field sales executives, attendance, salaries, and live DSR sales.
            </p>
          </div>
          <span className="text-xs font-bold px-3 py-1 bg-amber-100 text-amber-900 rounded-full">
            {allDistributors.length} Operational Distributors
          </span>
        </div>

        {/* Distributor Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {allDistributors.map(dist => {
            const execsUnder = salesExecutives.filter(e => e.distributorId === dist.id);
            const coveredPoints = salesPoints.filter(sp => sp.distributorId === dist.id);
            const distDSRs = dsrReports.filter(d => d.distributorId === dist.id);
            const distSalesTotal = distDSRs.reduce((sum, d) => sum + d.grandTotal, 0);
            const isSelected = selectedDistributorId === dist.id;

            return (
              <div
                key={dist.id}
                onClick={() => setSelectedDistributorId(isSelected ? null : dist.id)}
                className={`p-5 rounded-2xl border transition cursor-pointer space-y-3 ${
                  isSelected
                    ? 'border-purple-600 bg-purple-50/40 ring-2 ring-purple-500/20 shadow-md'
                    : 'border-slate-200 bg-slate-50/60 hover:border-blue-300 hover:bg-white'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 font-bold flex items-center justify-center">
                      <Building2 className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">{dist.name}</h4>
                      <span className="text-[11px] font-semibold text-slate-500">{dist.assignedArea}</span>
                    </div>
                  </div>
                  <span className="text-xs font-mono font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-lg">
                    Sales: ₹{distSalesTotal.toLocaleString('en-IN')}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs pt-1 border-t border-slate-200/60">
                  <div className="text-slate-600">
                    <span className="text-slate-400 block text-[10px]">Contact & WhatsApp</span>
                    <span className="font-mono font-semibold text-slate-800">{dist.phone}</span>
                  </div>
                  <div className="text-slate-600">
                    <span className="text-slate-400 block text-[10px]">Sales Execs Active</span>
                    <span className="font-bold text-blue-700">{execsUnder.length} Field Executives</span>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-200/60 text-xs">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                    Sales Points Assigned To You (Click to Inspect Hub):
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {coveredPoints.length === 0 ? (
                      <span className="text-[11px] text-slate-400 italic">No sales points assigned</span>
                    ) : (
                      coveredPoints.map(p => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedSalesPointForDrilldown(p);
                          }}
                          className="px-2.5 py-1 bg-amber-50 text-amber-900 hover:bg-amber-100 hover:border-amber-400 rounded-lg text-xs font-bold border border-amber-200 flex items-center gap-1 transition shadow-xs"
                          title={`Click to open ${p.name} hub`}
                        >
                          <MapPin className="w-3 h-3 text-amber-600" />
                          <span>{p.name}</span>
                          <ArrowRight className="w-2.5 h-2.5 text-amber-500" />
                        </button>
                      ))
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-200/60">
                  <span className="text-slate-500 text-[11px]">
                    Network Hub: <strong>{dist.assignedArea}</strong>
                  </span>
                  <span className="text-xs font-bold text-purple-700 flex items-center gap-1">
                    <span>{isSelected ? 'Collapse Details' : 'View Executives & Sales'}</span>
                    <ChevronRight className={`w-3.5 h-3.5 transition ${isSelected ? 'rotate-90' : ''}`} />
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Selected Distributor Deep Drilldown (Executives, Attendance, Salaries & DSRs) */}
        {selectedDistributorId && (
          <div className="p-6 rounded-3xl bg-[#FAF6F0] text-[#111111] space-y-6 animate-fade-in border border-[#DDD6FE]">
            {(() => {
              const selectedDist = allDistributors.find(d => d.id === selectedDistributorId);
              if (!selectedDist) return null;

              const execsUnder = salesExecutives.filter(e => e.distributorId === selectedDist.id);
              const coveredPoints = salesPoints.filter(sp => sp.distributorId === selectedDist.id);
              const distDSRs = dsrReports.filter(d => d.distributorId === selectedDist.id);
              const totalSales = distDSRs.reduce((sum, d) => sum + d.grandTotal, 0);

              return (
                <div className="space-y-6">
                  {/* Drilldown Header */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E5DDD0] pb-4">
                    <div>
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg bg-[#F5F3FF] border border-[#DDD6FE] text-[#6D28D9] text-[11px] font-bold mb-1">
                        <Building2 className="w-3.5 h-3.5" />
                        <span>Distributor Detailed View</span>
                      </div>
                      <h3 className="text-xl font-bold text-[#111111]">{selectedDist.name}</h3>
                      <p className="text-xs text-[#52525B]">
                        Territory: {selectedDist.assignedArea} · Phone: {selectedDist.phone} · Total Orders: {distDSRs.length}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleWhatsApp(selectedDist.phone, selectedDist.name)}
                        className="px-3 py-1.5 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-xs font-bold flex items-center gap-1 transition cursor-pointer"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        <span>WhatsApp Distributor</span>
                      </button>
                      <button
                        onClick={() => setSelectedDistributorId(null)}
                        className="px-3 py-1.5 rounded-xl bg-white hover:bg-[#EFE8DC] border border-[#E5DDD0] text-[#52525B] text-xs font-bold transition cursor-pointer"
                      >
                        Close View
                      </button>
                    </div>
                  </div>

                  {/* Field Sales Executives Breakdown */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold uppercase tracking-wider text-[#71717A]">
                        Sales Executives Under {selectedDist.name} ({execsUnder.length} Reps)
                      </span>
                      <span className="font-mono font-bold text-[#6D28D9]">
                        Accumulated Team Sales: ₹{totalSales.toLocaleString('en-IN')}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {execsUnder.map(exec => {
                        const salaryStruct = salaryStructures.find(s => s.executiveId === exec.id);
                        const execDSRs = dsrReports.filter(d => d.executiveId === exec.id);
                        const execSales = execDSRs.reduce((sum, d) => sum + d.grandTotal, 0);

                        return (
                          <div
                            key={exec.id}
                            className="p-4 rounded-2xl bg-white border border-[#E5DDD0] space-y-3 text-xs"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex items-center gap-2.5">
                                <div className="w-8 h-8 rounded-full bg-[#F5F3FF] border border-[#DDD6FE] text-[#6D28D9] font-bold flex items-center justify-center">
                                  {exec.name[0]}
                                </div>
                                <div>
                                  <div className="font-bold text-[#111111] text-sm">{exec.name}</div>
                                  <div className="text-[11px] text-[#71717A] font-mono">
                                    Phone: {exec.phone}
                                  </div>
                                </div>
                              </div>
                              <span className="px-2 py-0.5 rounded-md bg-[#F5F3FF] text-[#6D28D9] font-bold text-[10px]">
                                {exec.attendanceStatus?.toUpperCase() || 'PRESENT'}
                              </span>
                            </div>

                            <div className="grid grid-cols-3 gap-2 bg-[#FAF6F0] p-2.5 rounded-xl border border-[#EFE8DC] text-[11px]">
                              <div>
                                <span className="text-[#71717A] block text-[10px]">Monthly Salary</span>
                                <span className="font-mono font-bold text-[#111111]">
                                  ₹{(salaryStruct?.baseSalaryMonthly || exec.salaryMonthly || 18000).toLocaleString('en-IN')}
                                </span>
                              </div>
                              <div>
                                <span className="text-[#71717A] block text-[10px]">Attendance</span>
                                <span className="font-mono font-bold text-[#111111]">
                                  {exec.attendanceDaysPresent || 24}/{exec.attendanceTotalDays || 26} Days
                                </span>
                              </div>
                              <div>
                                <span className="text-[#71717A] block text-[10px]">Field Sales</span>
                                <span className="font-mono font-bold text-[#6D28D9]">
                                  ₹{execSales.toLocaleString('en-IN')}
                                </span>
                              </div>
                            </div>

                            {/* Actions & WhatsApp */}
                            <div className="flex items-center justify-between pt-1 text-[11px]">
                              <span className="text-slate-400">
                                Assigned Route: <strong>{exec.assignedArea || 'Market Route'}</strong>
                              </span>
                              <button
                                onClick={() => handleWhatsApp(exec.whatsappNo || exec.phone, exec.name)}
                                className="text-emerald-400 hover:text-emerald-300 font-bold flex items-center gap-1"
                              >
                                <MessageSquare className="w-3 h-3" />
                                <span>WhatsApp Exec</span>
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>
        )}
      </div>

      {/* SECTION 2: STOCKS & SCHEMES DISPATCHED TO THIS ADMIN */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Stock Dispatches to this Admin */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Package className="w-5 h-5 text-purple-600" />
              <h3 className="text-sm font-bold text-slate-900">
                Stock Dispatches to {admin.name} ({adminStocks.length})
              </h3>
            </div>
            <span className="text-xs font-mono font-bold text-purple-900">
              Total: ₹{totalAdminStockValue.toLocaleString('en-IN')}
            </span>
          </div>

          {adminStocks.length === 0 ? (
            <div className="p-8 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200 text-slate-400 text-xs">
              No stock dispatched yet. Click "Send Stock to Admin" above to record dispatches.
            </div>
          ) : (
            <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
              {adminStocks.map(stock => (
                <div key={stock.id} className="p-4 rounded-2xl bg-purple-50/40 border border-purple-100 text-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-purple-700">{stock.dispatchNo}</span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-100 text-purple-800">
                      {stock.status.toUpperCase()}
                    </span>
                  </div>
                  <div className="font-bold text-slate-900">{stock.productName}</div>
                  <div className="grid grid-cols-3 gap-2 text-[11px] text-slate-600 bg-white p-2 rounded-xl border border-purple-100">
                    <div>
                      <span className="text-slate-400 block text-[10px]">Packaging</span>
                      <strong>{stock.baggageCount} {stock.baggageType}s</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">Total Units</span>
                      <strong>{stock.totalUnits} items</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">Total Value</span>
                      <strong className="text-purple-700 font-mono">₹{stock.totalCostValue.toLocaleString('en-IN')}</strong>
                    </div>
                  </div>
                  <div className="text-[10px] text-slate-400 flex justify-between pt-1">
                    <span>LR: {stock.transportLR || 'Direct Transport'}</span>
                    <span>Date: {stock.dispatchedDate}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Scheme Dispatches to this Admin */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Gift className="w-5 h-5 text-indigo-600" />
              <h3 className="text-sm font-bold text-slate-900">
                Schemes Dispatched to {admin.name} ({adminSchemes.length})
              </h3>
            </div>
            <span className="text-xs font-mono font-bold text-indigo-900">
              Total: ₹{totalAdminSchemeValue.toLocaleString('en-IN')}
            </span>
          </div>

          {adminSchemes.length === 0 ? (
            <div className="p-8 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200 text-slate-400 text-xs">
              No schemes dispatched yet. Click "Send Scheme to Admin" above to allocate promo schemes.
            </div>
          ) : (
            <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
              {adminSchemes.map(sch => (
                <div key={sch.id} className="p-4 rounded-2xl bg-indigo-50/40 border border-indigo-100 text-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-indigo-700">{sch.dispatchNo}</span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800">
                      {sch.status.toUpperCase()}
                    </span>
                  </div>
                  <div className="font-bold text-slate-900">{sch.schemeName}</div>
                  <div className="text-[11px] text-slate-600">{sch.productName}</div>
                  <div className="grid grid-cols-3 gap-2 text-[11px] text-slate-600 bg-white p-2 rounded-xl border border-indigo-100">
                    <div>
                      <span className="text-slate-400 block text-[10px]">Baggage</span>
                      <strong>{sch.baggageCount} {sch.baggageType}s</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">Scheme Units</span>
                      <strong>{sch.totalUnits} units</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">Valuation</span>
                      <strong className="text-indigo-700 font-mono">₹{sch.allocatedBudget.toLocaleString('en-IN')}</strong>
                    </div>
                  </div>
                  <div className="text-[10px] text-slate-400 flex justify-between pt-1">
                    <span>Memo: {sch.notes || 'Promotional Stock'}</span>
                    <span>Date: {sch.allocatedDate}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Sales Point Drilldown Modal */}
      {selectedSalesPointForDrilldown && (
        <SalesPointDetailModal
          salesPoint={selectedSalesPointForDrilldown}
          isOpen={!!selectedSalesPointForDrilldown}
          onClose={() => setSelectedSalesPointForDrilldown(null)}
          isReadOnlyParentView={true}
        />
      )}
    </div>
  );
};
