import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { useApp } from '../../context/AppContext';
import { DistributorSalaryManager } from './DistributorSalaryManager';
import { DistributorStockSchemeManager } from './DistributorStockSchemeManager';
import { RolePropagationPanel } from '../common/RolePropagationPanel';
import {
  Building2,
  Users,
  MapPin,
  Package,
  Gift,
  DollarSign,
  Calendar,
  Clock,
  Camera,
  Plus,
  Edit2,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  FileText,
  X,
  TrendingUp,
  ArrowRight,
  ChevronRight,
  KeyRound
} from 'lucide-react';
import { AttendanceRecord, User, SalesPointArea } from '../../types';
import { GlobalBottomSaveBar } from '../common/GlobalBottomSaveBar';
import { DistributorHubVectorIcon } from '../common/RoleVectorBadges';
import { SalesPointDetailModal } from './SalesPointDetailModal';

interface DistributorDashboardProps {
  onOpenMismatchModal: () => void;
}

export const DistributorDashboard: React.FC<DistributorDashboardProps> = ({ onOpenMismatchModal }) => {
  const {
    currentUser,
    users,
    salesPoints,
    attendanceRecords,
    stocksAllocatedToExecutives,
    schemesAllocatedToExecutives,
    dsrReports,
    mismatchAlerts,
    addSalesExecutive,
    deleteSalesExecutive,
    targetDashboardTab,
    setTargetDashboardTab,
    activeBusinessKey
  } = useApp();

  const [activeTab, setActiveTab] = useState<'overview' | 'network_invites' | 'sales_points' | 'executives' | 'attendance' | 'stocks_schemes' | 'salary'>('overview');

  React.useEffect(() => {
    if (targetDashboardTab && ['overview', 'network_invites', 'sales_points', 'executives', 'attendance', 'stocks_schemes', 'salary'].includes(targetDashboardTab)) {
      setActiveTab(targetDashboardTab as any);
      setTargetDashboardTab(null);
    }
  }, [targetDashboardTab, setTargetDashboardTab]);
  const [isAddExecModalOpen, setIsAddExecModalOpen] = useState(false);
  const [selectedPhotoModal, setSelectedPhotoModal] = useState<AttendanceRecord | null>(null);
  const [selectedSalesPointForDrilldown, setSelectedSalesPointForDrilldown] = useState<SalesPointArea | null>(null);

  // Add Exec Form
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [selectedSalesPointId, setSelectedSalesPointId] = useState('');

  const distributorId = currentUser?.id || '';
  const mySalesPoints = salesPoints.filter(sp => sp.distributorId === distributorId);
  const myExecutives = users.filter(u => u.role === 'sales_executive' && u.distributorId === distributorId);
  const myDSRs = dsrReports.filter(d => d.distributorId === distributorId);
  const totalSalesRevenue = myDSRs.reduce((sum, d) => sum + d.grandTotal, 0);

  const handleAddExec = (e: React.FormEvent) => {
    e.preventDefault();
    const sp = salesPoints.find(p => p.id === selectedSalesPointId) || mySalesPoints[0];

    addSalesExecutive(
      {
        name,
        email,
        phone,
        distributorId,
        salesPointId: sp ? sp.id : undefined,
        assignedArea: sp ? sp.name : 'Central Market'
      },
      {
        baseSalaryMonthly: 24000,
        dailyAllowance: 350,
        salesTargetMonthly: 120000
      }
    );

    setIsAddExecModalOpen(false);
    setName('');
    setEmail('');
    setPhone('');
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5DDD0] pb-4">
        <div className="flex items-center gap-3">
          <DistributorHubVectorIcon size={42} />
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-extrabold text-[#111111]">
                Regional Distributor Hub Portal
              </h1>
              <span className="font-mono text-[11px] font-bold px-2.5 py-0.5 rounded-lg bg-[#F5F3FF] text-[#6D28D9] border border-[#DDD6FE]">
                Key: {activeBusinessKey}
              </span>
            </div>
            <p className="text-xs text-[#52525B] mt-0.5">
              {currentUser?.name} · Zone: {currentUser?.assignedArea || 'North & Central Zone'}
            </p>
          </div>
        </div>

        {/* Tab Controls */}
        <div className="flex items-center gap-1 bg-white border border-[#E5DDD0] p-1 rounded-2xl flex-wrap">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-3 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === 'overview'
                ? 'bg-[#6D28D9] text-white'
                : 'text-[#52525B] hover:text-[#111111] hover:bg-[#FAF6F0]'
            }`}
          >
            Overview
          </button>
          <button
            onClick={() => setActiveTab('network_invites')}
            className={`px-3 py-2 rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'network_invites'
                ? 'bg-[#6D28D9] text-white'
                : 'text-[#6D28D9] bg-[#F5F3FF] hover:bg-[#EDE9FE]'
            }`}
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>Team & Invites</span>
          </button>
          <button
            onClick={() => setActiveTab('sales_points')}
            className={`px-3 py-2 rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'sales_points'
                ? 'bg-[#6D28D9] text-white'
                : 'text-[#52525B] hover:text-[#111111] hover:bg-[#FAF6F0]'
            }`}
          >
            <MapPin className="w-3.5 h-3.5" />
            <span>Sales Points ({mySalesPoints.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('stocks_schemes')}
            className={`px-3 py-2 rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'stocks_schemes'
                ? 'bg-[#6D28D9] text-white'
                : 'text-[#52525B] hover:text-[#111111] hover:bg-[#FAF6F0]'
            }`}
          >
            <Package className="w-3.5 h-3.5" />
            <span>Stocks & Schemes</span>
          </button>
          <button
            onClick={() => setActiveTab('salary')}
            className={`px-3 py-2 rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'salary'
                ? 'bg-[#6D28D9] text-white'
                : 'text-[#52525B] hover:text-[#111111] hover:bg-[#FAF6F0]'
            }`}
          >
            <DollarSign className="w-3.5 h-3.5" />
            <span>Salary & Payroll</span>
          </button>
          <button
            onClick={() => setActiveTab('executives')}
            className={`px-3 py-2 rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'executives'
                ? 'bg-[#6D28D9] text-white'
                : 'text-[#52525B] hover:text-[#111111] hover:bg-[#FAF6F0]'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Executives ({myExecutives.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('attendance')}
            className={`px-3 py-2 rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'attendance'
                ? 'bg-[#6D28D9] text-white'
                : 'text-[#52525B] hover:text-[#111111] hover:bg-[#FAF6F0]'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Live Attendance</span>
          </button>
        </div>
      </div>

      {/* OVERVIEW TAB */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Key KPI Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-2xl p-5 border border-[#E5DDD0] shadow-sm">
              <div className="flex items-center justify-between text-xs text-[#71717A] mb-1">
                <span className="font-semibold uppercase tracking-wider">Territory Sales</span>
                <span className="p-1.5 bg-[#F5F3FF] text-[#6D28D9] rounded-lg">
                  <TrendingUp className="w-4 h-4" />
                </span>
              </div>
              <div className="text-2xl font-bold text-[#111111] font-mono">
                ₹{totalSalesRevenue.toLocaleString('en-IN')}
              </div>
              <div className="text-[11px] text-[#71717A] mt-1">{myDSRs.length} retailer orders fulfilled</div>
            </div>

            <div className="bg-white rounded-2xl p-5 border border-[#E5DDD0] shadow-sm">
              <div className="flex items-center justify-between text-xs text-[#71717A] mb-1">
                <span className="font-semibold uppercase tracking-wider">Sales Point Areas</span>
                <span className="p-1.5 bg-[#F5F3FF] text-[#6D28D9] rounded-lg">
                  <MapPin className="w-4 h-4" />
                </span>
              </div>
              <div className="text-2xl font-bold text-[#111111] font-mono">
                {mySalesPoints.length} Covered
              </div>
              <div className="text-[11px] text-[#71717A] mt-1">
                {mySalesPoints.reduce((s, p) => s + p.retailerCount, 0)} registered retailer outlets
              </div>
            </div>

            <div className="bg-white rounded-2xl p-5 border border-[#E5DDD0] shadow-sm">
              <div className="flex items-center justify-between text-xs text-[#71717A] mb-1">
                <span className="font-semibold uppercase tracking-wider">Sales Executives</span>
                <span className="p-1.5 bg-[#F5F3FF] text-[#6D28D9] rounded-lg">
                  <Users className="w-4 h-4" />
                </span>
              </div>
              <div className="text-2xl font-bold text-[#111111] font-mono">
                {myExecutives.length} Field Reps
              </div>
              <div className="text-[11px] text-[#6D28D9] font-semibold mt-1">Active on market routes</div>
            </div>

            <div className="bg-white rounded-2xl p-5 border border-[#E5DDD0] shadow-sm">
              <div className="flex items-center justify-between text-xs text-[#71717A] mb-1">
                <span className="font-semibold uppercase tracking-wider">Stock Batches</span>
                <span className="p-1.5 bg-[#F5F3FF] text-[#6D28D9] rounded-lg">
                  <Package className="w-4 h-4" />
                </span>
              </div>
              <div className="text-2xl font-bold text-[#111111] font-mono">
                {stocksAllocatedToExecutives.filter(s => s.distributorId === distributorId).length} Active
              </div>
              <div className="text-[11px] text-[#71717A] mt-1">Allocated for daily supply</div>
            </div>
          </div>

          {/* Sales Points Covered Cards */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Sales Point Areas Assigned to You</h3>
                <p className="text-xs text-slate-500">Retail nodes, merchant densities, and field executives assigned</p>
              </div>
              <button
                onClick={() => {
                  setSelectedSalesPointId(mySalesPoints[0]?.id || '');
                  setIsAddExecModalOpen(true);
                }}
                className="px-3.5 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-md shadow-amber-600/20"
              >
                <Plus className="w-3.5 h-3.5" /> Add Sales Executive
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {mySalesPoints.map(sp => {
                const execsAtPoint = myExecutives.filter(
                  e => e.salesPointId === sp.id || sp.assignedExecutiveIds.includes(e.id)
                );

                return (
                  <div key={sp.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
                        <MapPin className="w-4 h-4 text-amber-600" /> {sp.name}
                      </span>
                      <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-amber-100 text-amber-900 font-bold">
                        {sp.code}
                      </span>
                    </div>

                    <div className="text-slate-600">
                      City / Suburb: <span className="font-semibold text-slate-800">{sp.city}</span>
                    </div>

                    <div className="p-2.5 rounded-lg bg-white border border-slate-200 space-y-1">
                      <div className="flex justify-between text-[11px]">
                        <span className="text-slate-500">Retail Outlets:</span>
                        <span className="font-bold text-slate-900">{sp.retailerCount} stores</span>
                      </div>
                      <div className="flex justify-between text-[11px]">
                        <span className="text-slate-500">Assigned Executives:</span>
                        <span className="font-bold text-blue-700">{execsAtPoint.length} reps</span>
                      </div>
                    </div>

                    <div className="text-[11px] text-slate-500">
                      Reps:{' '}
                      {execsAtPoint.length > 0 ? (
                        execsAtPoint.map(e => e.name).join(', ')
                      ) : (
                        <span className="italic text-slate-400">None assigned</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* SALES POINTS TAB */}
      {activeTab === 'sales_points' && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">Distributor Sales Point Territory Hub</h2>
              <p className="text-xs text-slate-500">Detailed list of commercial routes covered under your dealership.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {mySalesPoints.map(sp => {
              const execsAtPoint = myExecutives.filter(
                e => e.salesPointId === sp.id || sp.assignedExecutiveIds.includes(e.id)
              );

              return (
                <div
                  key={sp.id}
                  onClick={() => setSelectedSalesPointForDrilldown(sp)}
                  className="bg-white p-5 rounded-2xl border-2 border-slate-200 hover:border-amber-500 shadow-sm hover:shadow-xl hover:scale-[1.01] transition-all cursor-pointer space-y-3 group"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-amber-600 text-white flex items-center justify-center font-bold shadow-md group-hover:scale-105 transition">
                        <MapPin className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-900 text-sm group-hover:text-amber-700 transition">
                          {sp.name}
                        </h3>
                        <span className="text-[11px] text-slate-500">{sp.city} • Territory Route</span>
                      </div>
                    </div>
                    <span className="font-mono text-xs font-bold text-amber-800 bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-200">
                      {sp.code}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs pt-2 border-t border-slate-100">
                    <div className="p-3 bg-slate-50 rounded-xl group-hover:bg-amber-50/50 transition">
                      <span className="text-[10px] text-slate-400 uppercase font-bold block">Retail Counter Network</span>
                      <span className="text-base font-bold text-slate-900 font-mono mt-0.5 block">
                        {sp.retailerCount} Outlets
                      </span>
                    </div>
                    <div className="p-3 bg-slate-50 rounded-xl group-hover:bg-amber-50/50 transition">
                      <span className="text-[10px] text-slate-400 uppercase font-bold block">Field Reps Assigned</span>
                      <span className="text-base font-bold text-blue-700 font-mono mt-0.5 block">
                        {execsAtPoint.length} Executives
                      </span>
                    </div>
                  </div>

                  <div className="pt-2 text-xs">
                    <span className="font-semibold text-slate-700 block mb-1">Executives on this point:</span>
                    <div className="flex flex-wrap gap-1.5">
                      {execsAtPoint.length === 0 ? (
                        <span className="text-[11px] text-slate-400 italic">No field reps mapped yet</span>
                      ) : (
                        execsAtPoint.map(e => (
                          <span key={e.id} className="px-2.5 py-1 bg-slate-100 text-slate-800 rounded-lg text-[11px] border border-slate-200 font-medium">
                            {e.name} ({e.phone})
                          </span>
                        ))
                      )}
                    </div>
                  </div>

                  {/* Click CTA Bar */}
                  <div className="pt-3 mt-1 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="text-[11px] text-amber-700 font-bold group-hover:underline flex items-center gap-1.5">
                      <span>Click to enter {sp.name} hub & view stocks</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition" />
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-amber-500 text-slate-950 font-black text-[10px]">
                      Enter Hub →
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* EXECUTIVES TAB */}
      {activeTab === 'executives' && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Sales Executives Working Under Distributor
              </h2>
              <p className="text-xs text-slate-500">
                Add, manage, and assign field representatives to specific sales point routes.
              </p>
            </div>

            <button
              onClick={() => {
                setSelectedSalesPointId(mySalesPoints[0]?.id || '');
                setIsAddExecModalOpen(true);
              }}
              className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-md self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" />
              <span>Add Sales Executive</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {myExecutives.map(exec => {
              const sp = salesPoints.find(p => p.id === exec.salesPointId);
              const execDSRs = dsrReports.filter(d => d.executiveId === exec.id);
              const totalSales = execDSRs.reduce((s, d) => s + d.grandTotal, 0);

              return (
                <div key={exec.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">{exec.name}</h3>
                      <div className="text-[11px] text-slate-500 font-mono">{exec.email}</div>
                      <div className="text-[11px] text-slate-500 font-mono">{exec.phone}</div>
                    </div>
                    <button
                      onClick={() => {
                        if (window.confirm(`Delete executive ${exec.name}?`)) {
                          deleteSalesExecutive(exec.id);
                        }
                      }}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                      title="Remove Rep"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="p-3 bg-amber-50/60 rounded-xl text-xs border border-amber-100">
                    <span className="text-amber-800 text-[10px] font-bold uppercase block">
                      Assigned Sales Point Area
                    </span>
                    <span className="font-bold text-amber-950 mt-0.5 block">
                      {sp ? sp.name : exec.assignedArea || 'Not set'}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs pt-1">
                    <div className="p-2 bg-slate-50 rounded-lg text-center">
                      <div className="text-[10px] text-slate-400 uppercase font-bold">Total Sales</div>
                      <div className="font-bold font-mono text-emerald-700 mt-0.5">
                        ₹{totalSales.toLocaleString('en-IN')}
                      </div>
                    </div>
                    <div className="p-2 bg-slate-50 rounded-lg text-center">
                      <div className="text-[10px] text-slate-400 uppercase font-bold">Billed Orders</div>
                      <div className="font-bold text-slate-900 mt-0.5">{execDSRs.length} Orders</div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ATTENDANCE TAB */}
      {activeTab === 'attendance' && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">Executive Field Attendance & Check-in Feed</h2>
              <p className="text-xs text-slate-500">Live selfies from retail market, timestamp, and geofence coordinates.</p>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 uppercase font-semibold border-b border-slate-100">
                  <tr>
                    <th className="py-3 px-4">Executive</th>
                    <th className="py-3 px-4">Date & Time</th>
                    <th className="py-3 px-4">Sales Point Market</th>
                    <th className="py-3 px-4">GPS Location</th>
                    <th className="py-3 px-4">Market Photo</th>
                    <th className="py-3 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {attendanceRecords
                    .filter(a => myExecutives.some(e => e.id === a.executiveId))
                    .map(att => (
                      <tr key={att.id} className="hover:bg-slate-50 transition">
                        <td className="py-3 px-4 font-bold text-slate-900">{att.executiveName}</td>
                        <td className="py-3 px-4 font-mono">
                          {att.date} at {att.checkInTime}
                        </td>
                        <td className="py-3 px-4 font-semibold text-blue-700">{att.salesPoint}</td>
                        <td className="py-3 px-4 font-mono text-[11px] text-slate-500">
                          {att.gpsLocation.address.slice(0, 30)}...
                        </td>
                        <td className="py-3 px-4">
                          {att.selfieUrl ? (
                            <button
                              onClick={() => setSelectedPhotoModal(att)}
                              className="flex items-center gap-1.5 text-blue-600 hover:underline font-semibold"
                            >
                              <img
                                src={att.selfieUrl}
                                alt="Selfie"
                                className="w-8 h-8 rounded-lg object-cover border border-slate-200"
                              />
                              <span>View Selfie</span>
                            </button>
                          ) : (
                            <span className="text-slate-400 italic">No photo</span>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                            {att.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TEAM & INVITES TAB (Tier 3 -> Tier 4 Propagation) */}
      {activeTab === 'network_invites' && (
        <RolePropagationPanel managerRole="distributor" />
      )}

      {/* STOCKS & SCHEMES TAB */}
      {activeTab === 'stocks_schemes' && (
        <DistributorStockSchemeManager distributorId={distributorId} />
      )}

      {/* SALARY TAB */}
      {activeTab === 'salary' && (
        <DistributorSalaryManager distributorId={distributorId} />
      )}

      {/* Add Executive Modal (Portaled, Zero Dark Overlay) */}
      {isAddExecModalOpen &&
        createPortal(
          <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-transparent pointer-events-none animate-fade-in">
            <div className="pointer-events-auto bg-white rounded-2xl shadow-[0_24px_70px_-12px_rgba(109,40,217,0.28)] border-2 border-[#D8CFEA] max-w-md w-full overflow-hidden">
              <div className="px-6 py-4 border-b border-[#E5DDD0] flex items-center justify-between bg-[#FAF6F0]">
                <h3 className="text-sm font-bold text-[#111111]">Add Sales Executive to Sales Point Area</h3>
                <button
                  onClick={() => setIsAddExecModalOpen(false)}
                  className="p-1 rounded-lg hover:bg-[#EFE8DC] text-[#52525B] hover:text-[#111111] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleAddExec} className="p-6 space-y-3.5 text-xs">
                <div>
                  <label className="block font-semibold text-[#52525B] mb-1">Executive Full Name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder="e.g. Field Executive 08"
                    className="w-full px-3 py-2 rounded-xl bg-[#FAF6F0] border border-[#E5DDD0] focus:border-[#6D28D9] focus:bg-white text-[#111111] focus:outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block font-semibold text-[#52525B] mb-1">Email ID</label>
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="e.g. exec08@sales.io"
                    className="w-full px-3 py-2 rounded-xl bg-[#FAF6F0] border border-[#E5DDD0] focus:border-[#6D28D9] focus:bg-white text-[#111111] focus:outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block font-semibold text-[#52525B] mb-1">Phone Number</label>
                  <input
                    type="text"
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                    placeholder="+91 98000 12345"
                    className="w-full px-3 py-2 rounded-xl bg-[#FAF6F0] border border-[#E5DDD0] focus:border-[#6D28D9] focus:bg-white text-[#111111] focus:outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block font-semibold text-[#52525B] mb-1">Assign to Sales Point Area</label>
                  <select
                    value={selectedSalesPointId}
                    onChange={e => setSelectedSalesPointId(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#FAF6F0] border border-[#E5DDD0] focus:border-[#6D28D9] text-[#111111] focus:outline-none"
                    required
                  >
                    {mySalesPoints.map(sp => (
                      <option key={sp.id} value={sp.id}>
                        {sp.name} ({sp.city})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t border-[#EFE8DC]">
                  <button
                    type="button"
                    onClick={() => setIsAddExecModalOpen(false)}
                    className="px-4 py-2 rounded-xl text-[#52525B] hover:bg-[#FAF6F0] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white font-semibold cursor-pointer"
                  >
                    Create & Assign Rep
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body
        )}

      {/* Selfie Modal (Portaled, Zero Dark Overlay) */}
      {selectedPhotoModal &&
        createPortal(
          <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-transparent pointer-events-none animate-fade-in">
            <div className="pointer-events-auto bg-white rounded-2xl shadow-[0_24px_70px_-12px_rgba(109,40,217,0.28)] border-2 border-[#D8CFEA] max-w-sm w-full overflow-hidden">
              <div className="px-5 py-3 border-b border-[#E5DDD0] flex items-center justify-between bg-[#FAF6F0]">
                <h3 className="text-sm font-bold text-[#111111]">{selectedPhotoModal.executiveName} Check-in</h3>
                <button
                  onClick={() => setSelectedPhotoModal(null)}
                  className="p-1 rounded-lg hover:bg-[#EFE8DC] text-[#52525B] hover:text-[#111111] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-4 space-y-3">
                <img
                  src={selectedPhotoModal.selfieUrl}
                  alt="Selfie"
                  className="w-full h-64 object-cover rounded-xl border border-[#E5DDD0]"
                />
                <div className="text-xs text-[#52525B] space-y-1">
                  <div>
                    <strong className="text-[#111111]">Time:</strong> {selectedPhotoModal.date} {selectedPhotoModal.checkInTime}
                  </div>
                  <div>
                    <strong className="text-[#111111]">Market:</strong> {selectedPhotoModal.salesPoint}
                  </div>
                  <div>
                    <strong className="text-[#111111]">GPS:</strong> {selectedPhotoModal.gpsLocation.address}
                  </div>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
      {/* Sales Point Territory Deep Drilldown Modal */}
      {selectedSalesPointForDrilldown && (
        <SalesPointDetailModal
          salesPoint={selectedSalesPointForDrilldown}
          isOpen={!!selectedSalesPointForDrilldown}
          onClose={() => setSelectedSalesPointForDrilldown(null)}
        />
      )}

      {/* Global Bottom Sticky Save Bar */}
      <GlobalBottomSaveBar sectionTitle="Distributor Hub Records & Stock Allocations" />
    </div>
  );
};
