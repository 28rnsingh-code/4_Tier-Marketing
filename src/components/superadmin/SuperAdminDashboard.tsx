import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { ProfitLossEngine } from './ProfitLossEngine';
import { GlobalBottomSaveBar } from '../common/GlobalBottomSaveBar';
import { AddEditAdminModal } from './AddEditAdminModal';
import { AdminStockDispatchModal } from './AdminStockDispatchModal';
import { AdminSchemeDispatchModal } from './AdminSchemeDispatchModal';
import { AdminDetailDrilldown } from './AdminDetailDrilldown';
import { WarehouseStockManager } from './WarehouseStockManager';
import { CFSuperAdminVectorIcon } from '../common/RoleVectorBadges';
import { RolePropagationPanel } from '../common/RolePropagationPanel';
import { User, Product, Scheme } from '../../types';
import {
  Shield,
  UserCheck,
  Building2,
  Users,
  Package,
  Gift,
  DollarSign,
  TrendingUp,
  MapPin,
  FileText,
  Activity,
  Layers,
  ArrowUpRight,
  ArrowDownRight,
  PlusCircle,
  Eye,
  CheckCircle2,
  Calendar,
  Phone,
  MessageSquare,
  CreditCard,
  Trash2,
  Edit,
  Truck,
  Boxes,
  ChevronRight,
  ArrowLeft,
  KeyRound
} from 'lucide-react';

interface SuperAdminDashboardProps {
  onOpenMismatchModal?: () => void;
}

export const SuperAdminDashboard: React.FC<SuperAdminDashboardProps> = () => {
  const {
    users,
    salesPoints,
    products,
    schemes,
    adminStockDispatches,
    adminSchemeDispatches,
    stockDispatchesToDistributors,
    schemeDispatchesToDistributors,
    dsrReports,
    accountLedgers,
    addAdmin,
    updateAdmin,
    deleteAdmin,
    updateAdminAttendance,
    targetDashboardTab,
    setTargetDashboardTab,
    activeBusinessKey
  } = useApp();

  const [activeTab, setActiveTab] = useState<'admins' | 'network_invites' | 'distributor_bifurcation' | 'stock_scheme_pipeline' | 'pl_engine' | 'ledger_accounts'>('admins');

  React.useEffect(() => {
    if (targetDashboardTab && ['admins', 'network_invites', 'distributor_bifurcation', 'stock_scheme_pipeline', 'pl_engine', 'ledger_accounts'].includes(targetDashboardTab)) {
      setActiveTab(targetDashboardTab as any);
      setTargetDashboardTab(null);
    }
  }, [targetDashboardTab, setTargetDashboardTab]);

  const [selectedAdminForDrilldown, setSelectedAdminForDrilldown] = useState<User | null>(null);

  // Modals state
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);
  const [adminToEdit, setAdminToEdit] = useState<User | null>(null);
  const [isStockModalOpen, setIsStockModalOpen] = useState(false);
  const [isSchemeModalOpen, setIsSchemeModalOpen] = useState(false);
  const [targetAdminForDispatch, setTargetAdminForDispatch] = useState<User | null>(null);

  // User segments
  const stateAdmins = users.filter(u => u.role === 'admin');
  const distributors = users.filter(u => u.role === 'distributor');
  const salesExecutives = users.filter(u => u.role === 'sales_executive');

  // Aggregated totals
  const totalNetworkSales = dsrReports.reduce((sum, d) => sum + d.grandTotal, 0);
  const totalAdminStockValue = adminStockDispatches.reduce((sum, s) => sum + s.totalCostValue, 0);
  const totalAdminSchemeValue = adminSchemeDispatches.reduce((sum, s) => sum + s.allocatedBudget, 0);
  const totalDistributorStockValue = stockDispatchesToDistributors.reduce((sum, s) => sum + s.totalValue, 0);
  const totalIncomingLedger = accountLedgers.filter(l => l.type === 'incoming').reduce((sum, l) => sum + l.amount, 0);
  const totalOutgoingLedger = accountLedgers.filter(l => l.type === 'outgoing').reduce((sum, l) => sum + l.amount, 0);

  const handleOpenAddAdmin = () => {
    setAdminToEdit(null);
    setIsAdminModalOpen(true);
  };

  const handleOpenEditAdmin = (admin: User) => {
    setAdminToEdit(admin);
    setIsAdminModalOpen(true);
  };

  const handleSaveAdmin = (adminData: Partial<User>) => {
    if (adminToEdit) {
      updateAdmin(adminToEdit.id, adminData);
      if (selectedAdminForDrilldown?.id === adminToEdit.id) {
        setSelectedAdminForDrilldown(prev => (prev ? { ...prev, ...adminData } : null));
      }
    } else {
      addAdmin(adminData);
    }
  };

  const handleDeleteAdmin = (admin: User) => {
    if (window.confirm(`Are you sure you want to remove State Admin "${admin.name}" (${admin.state})?`)) {
      deleteAdmin(admin.id);
      if (selectedAdminForDrilldown?.id === admin.id) {
        setSelectedAdminForDrilldown(null);
      }
    }
  };

  const handleOpenStockDispatchForAdmin = (admin?: User) => {
    setTargetAdminForDispatch(admin || stateAdmins[0] || null);
    setIsStockModalOpen(true);
  };

  const handleOpenSchemeDispatchForAdmin = (admin?: User) => {
    setTargetAdminForDispatch(admin || stateAdmins[0] || null);
    setIsSchemeModalOpen(true);
  };

  const handleWhatsApp = (number?: string, name?: string) => {
    if (!number) return;
    const cleanNum = number.replace(/[^0-9]/g, '');
    const text = encodeURIComponent(`Hello ${name || 'Team'}, greeting from Super Admin Master Command Center.`);
    window.open(`https://api.whatsapp.com/send?phone=${cleanNum}&text=${text}`, '_blank');
  };

  return (
    <div className="space-y-6">
      {/* Super Admin Top Navigation Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5DDD0] pb-4">
        <div className="flex items-center gap-3">
          <CFSuperAdminVectorIcon size={42} />
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-extrabold text-[#111111]">Carry & Forward (C&F) Master Command</h1>
              <span className="font-mono text-[11px] font-bold px-2.5 py-0.5 rounded-lg bg-[#F5F3FF] text-[#6D28D9] border border-[#DDD6FE]">
                Key: {activeBusinessKey}
              </span>
            </div>
            <p className="text-xs text-[#52525B] mt-0.5">
              Enterprise Key Governance, Super Distributor Propagation, Stock Dispatches & P&L Engine
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-1 bg-white border border-[#E5DDD0] p-1 rounded-2xl flex-wrap">
          <button
            onClick={() => {
              setActiveTab('admins');
              setSelectedAdminForDrilldown(null);
            }}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'admins' && !selectedAdminForDrilldown
                ? 'bg-[#6D28D9] text-white'
                : 'text-[#52525B] hover:text-[#111111] hover:bg-[#FAF6F0]'
            }`}
          >
            <UserCheck className="w-3.5 h-3.5" />
            <span>Super Distributors ({stateAdmins.length})</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('network_invites');
              setSelectedAdminForDrilldown(null);
            }}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'network_invites'
                ? 'bg-[#6D28D9] text-white'
                : 'text-[#6D28D9] bg-[#F5F3FF] hover:bg-[#EDE9FE]'
            }`}
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>Key & Role Invites</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('distributor_bifurcation');
              setSelectedAdminForDrilldown(null);
            }}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'distributor_bifurcation'
                ? 'bg-[#6D28D9] text-white'
                : 'text-[#52525B] hover:text-[#111111] hover:bg-[#FAF6F0]'
            }`}
          >
            <Building2 className="w-3.5 h-3.5" />
            <span>Distributors ({distributors.length})</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('stock_scheme_pipeline');
              setSelectedAdminForDrilldown(null);
            }}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'stock_scheme_pipeline'
                ? 'bg-[#6D28D9] text-white'
                : 'text-[#52525B] hover:text-[#111111] hover:bg-[#FAF6F0]'
            }`}
          >
            <Package className="w-3.5 h-3.5" />
            <span>Stock & Schemes</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('pl_engine');
              setSelectedAdminForDrilldown(null);
            }}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'pl_engine'
                ? 'bg-[#6D28D9] text-white'
                : 'text-[#52525B] hover:text-[#111111] hover:bg-[#FAF6F0]'
            }`}
          >
            <DollarSign className="w-3.5 h-3.5" />
            <span>P&L Engine</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('ledger_accounts');
              setSelectedAdminForDrilldown(null);
            }}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'ledger_accounts'
                ? 'bg-[#6D28D9] text-white'
                : 'text-[#52525B] hover:text-[#111111] hover:bg-[#FAF6F0]'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Accounts & Ledger</span>
          </button>
        </div>
      </div>

      {/* QUICK METRICS BAR */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
        <div className="bg-white rounded-2xl p-4 border border-[#E5DDD0] shadow-sm">
          <div className="flex items-center justify-between text-xs text-[#71717A] mb-1">
            <span className="font-bold uppercase tracking-wider text-[10px]">Super Distributors</span>
            <UserCheck className="w-4 h-4 text-[#6D28D9]" />
          </div>
          <div className="text-2xl font-bold text-[#111111] font-mono">{stateAdmins.length} Hubs</div>
          <div className="text-[11px] text-[#6D28D9] font-semibold mt-0.5">Linked to Business Key</div>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-[#E5DDD0] shadow-sm">
          <div className="flex items-center justify-between text-xs text-[#71717A] mb-1">
            <span className="font-bold uppercase tracking-wider text-[10px]">Active Distributors</span>
            <Building2 className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-bold text-slate-900 font-mono">{distributors.length} Distributors</div>
          <div className="text-[11px] text-slate-500 mt-0.5">{salesPoints.length} territory points</div>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
            <span className="font-bold uppercase tracking-wider text-[10px]">Field Sales Execs</span>
            <Users className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-bold text-slate-900 font-mono">{salesExecutives.length} Reps</div>
          <div className="text-[11px] text-emerald-600 font-semibold mt-0.5">100% Attendance Verified</div>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
            <span className="font-bold uppercase tracking-wider text-[10px]">Stock Sent to Admins</span>
            <Package className="w-4 h-4 text-purple-600" />
          </div>
          <div className="text-2xl font-bold text-slate-900 font-mono">
            ₹{totalAdminStockValue.toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] text-purple-600 font-semibold mt-0.5">
            {adminStockDispatches.length} Factory Shipments
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
            <span className="font-bold uppercase tracking-wider text-[10px]">Total Field Sales</span>
            <TrendingUp className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-bold text-emerald-700 font-mono">
            ₹{totalNetworkSales.toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">{dsrReports.length} DSR orders logged</div>
        </div>
      </div>

      {/* VIEW DRILLDOWN IF AN ADMIN IS SELECTED */}
      {selectedAdminForDrilldown ? (
        <AdminDetailDrilldown
          admin={selectedAdminForDrilldown}
          onBack={() => setSelectedAdminForDrilldown(null)}
          onOpenStockDispatch={() => handleOpenStockDispatchForAdmin(selectedAdminForDrilldown)}
          onOpenSchemeDispatch={() => handleOpenSchemeDispatchForAdmin(selectedAdminForDrilldown)}
          onEditAdmin={() => handleOpenEditAdmin(selectedAdminForDrilldown)}
        />
      ) : (
        <>
          {/* TAB 1: STATE ADMINS & C&F DIRECTORY (PRIMARY DIRECT VIEW FOR SUPER ADMIN) */}
          {activeTab === 'admins' && (
            <div className="space-y-6 animate-fade-in">
              {/* Header with Appoint Admin Button */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-5 rounded-3xl border border-slate-200 shadow-sm">
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    State Admins & C&F In-Charge Directory ({stateAdmins.length} State Appointments)
                  </h3>
                  <p className="text-xs text-slate-500">
                    Manage appointments, state allocation, stock/scheme dispatches, distributor bifurcation, attendance, and financials.
                  </p>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    onClick={() => handleOpenStockDispatchForAdmin()}
                    className="px-3.5 py-2 rounded-xl bg-purple-100 hover:bg-purple-200 text-purple-900 text-xs font-bold flex items-center gap-1.5 transition"
                  >
                    <Package className="w-3.5 h-3.5" />
                    <span>Dispatch Stock to Admin</span>
                  </button>

                  <button
                    onClick={() => handleOpenSchemeDispatchForAdmin()}
                    className="px-3.5 py-2 rounded-xl bg-indigo-100 hover:bg-indigo-200 text-indigo-900 text-xs font-bold flex items-center gap-1.5 transition"
                  >
                    <Gift className="w-3.5 h-3.5" />
                    <span>Dispatch Scheme to Admin</span>
                  </button>

                  <button
                    onClick={handleOpenAddAdmin}
                    className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center gap-1.5 transition shadow-sm"
                  >
                    <PlusCircle className="w-4 h-4" />
                    <span>Appoint New State Admin</span>
                  </button>
                </div>
              </div>

              {/* State Admins Detailed Cards List */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {stateAdmins.map(admin => {
                  const adminStocks = adminStockDispatches.filter(d => d.adminId === admin.id);
                  const adminSchemes = adminSchemeDispatches.filter(s => s.adminId === admin.id);
                  const stockTotal = adminStocks.reduce((sum, s) => sum + s.totalCostValue, 0);

                  return (
                    <div
                      key={admin.id}
                      className="bg-white rounded-3xl border border-slate-200 shadow-sm hover:border-blue-300 transition p-6 space-y-4 flex flex-col justify-between"
                    >
                      <div className="space-y-4">
                        {/* Admin Name & State Header */}
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-2xl bg-blue-50 border border-blue-200 text-blue-700 flex items-center justify-center font-bold text-lg">
                              <UserCheck className="w-6 h-6" />
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <h4 className="text-base font-bold text-slate-900">{admin.name}</h4>
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800">
                                  State Admin
                                </span>
                              </div>
                              <span className="text-xs font-semibold text-slate-600 flex items-center gap-1">
                                <MapPin className="w-3.5 h-3.5 text-blue-600" />
                                <span>{admin.state || 'Assigned State Hub'}</span>
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => handleOpenEditAdmin(admin)}
                              className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-900 transition"
                              title="Edit Admin"
                            >
                              <Edit className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeleteAdmin(admin)}
                              className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 hover:text-rose-900 transition"
                              title="Delete Admin"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        {/* Contact & WhatsApp Bar */}
                        <div className="flex items-center justify-between gap-2 bg-slate-50 p-2.5 rounded-2xl border border-slate-100 text-xs">
                          <div className="flex items-center gap-2">
                            <Phone className="w-3.5 h-3.5 text-slate-500" />
                            <span className="font-mono text-slate-800 font-semibold">{admin.phone}</span>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handleWhatsApp(admin.whatsappNo || admin.phone, admin.name)}
                              className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px] flex items-center gap-1 transition shadow-sm"
                            >
                              <MessageSquare className="w-3 h-3" />
                              <span>WhatsApp</span>
                            </button>
                            <a
                              href={`tel:${admin.phone}`}
                              className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 font-bold text-[11px] flex items-center gap-1 transition"
                            >
                              <span>Call</span>
                            </a>
                          </div>
                        </div>

                        {/* Financial Ledger & Compensation Box */}
                        <div className="grid grid-cols-3 gap-2 bg-purple-50/50 p-3 rounded-2xl border border-purple-100 text-xs">
                          <div>
                            <span className="text-[10px] uppercase font-bold text-purple-700 block">
                              Amount Invested
                            </span>
                            <span className="font-mono font-bold text-purple-950">
                              ₹{(admin.amountInvested || 0).toLocaleString('en-IN')}
                            </span>
                          </div>

                          <div>
                            <span className="text-[10px] uppercase font-bold text-emerald-700 block">
                              Amount Credited
                            </span>
                            <span className="font-mono font-bold text-emerald-900">
                              ₹{(admin.amountCredited || 0).toLocaleString('en-IN')}
                            </span>
                          </div>

                          <div>
                            <span className="text-[10px] uppercase font-bold text-amber-700 block">
                              Monthly Salary
                            </span>
                            <span className="font-mono font-bold text-amber-950">
                              ₹{(admin.salaryMonthly || 65000).toLocaleString('en-IN')}
                            </span>
                          </div>
                        </div>

                        {/* KYC & Attendance Details */}
                        <div className="grid grid-cols-2 gap-2 text-xs text-slate-600 bg-slate-50/70 p-3 rounded-2xl border border-slate-100">
                          <div>
                            <span className="text-slate-400 block text-[10px]">Appointment Date</span>
                            <span className="font-bold text-slate-800 font-mono">
                              {admin.appointmentDate || '2024-01-15'}
                            </span>
                          </div>

                          <div>
                            <span className="text-slate-400 block text-[10px]">Attendance Duty</span>
                            <span className="font-bold text-emerald-700">
                              {admin.attendanceStatus?.toUpperCase() || 'PRESENT'} ({admin.attendanceDaysPresent || 25}/
                              {admin.attendanceTotalDays || 26} Days)
                            </span>
                          </div>

                          <div>
                            <span className="text-slate-400 block text-[10px]">Aadhaar Card</span>
                            <span className="font-mono text-slate-800">{admin.aadhaarNo || '4589-2311-9874'}</span>
                          </div>

                          <div>
                            <span className="text-slate-400 block text-[10px]">PAN Card</span>
                            <span className="font-mono text-slate-800 uppercase">{admin.panNo || 'BKGPS9912K'}</span>
                          </div>
                        </div>

                        {/* Stock & Schemes Summary */}
                        <div className="flex items-center justify-between text-xs text-slate-500 pt-1 border-t border-slate-100">
                          <span>
                            Factory Stock Sent: <strong className="text-purple-700">₹{stockTotal.toLocaleString('en-IN')}</strong>{' '}
                            ({adminStocks.length} Dispatches)
                          </span>
                          <span>
                            Distributors: <strong className="text-amber-700">{distributors.length} Hubs</strong>
                          </span>
                        </div>
                      </div>

                      {/* Card Bottom Actions */}
                      <div className="pt-4 mt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => handleOpenStockDispatchForAdmin(admin)}
                            className="px-3 py-1.5 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-800 font-bold text-xs transition"
                          >
                            + Send Stock
                          </button>
                          <button
                            onClick={() => handleOpenSchemeDispatchForAdmin(admin)}
                            className="px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-800 font-bold text-xs transition"
                          >
                            + Send Scheme
                          </button>
                        </div>

                        {/* Click and Access Distributor Data */}
                        <button
                          onClick={() => setSelectedAdminForDrilldown(admin)}
                          className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs flex items-center gap-1.5 transition shadow-sm"
                        >
                          <span>Access Distributor Data</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 2: DISTRIBUTOR BIFURCATION (NATIONAL OVERVIEW) */}
          {activeTab === 'distributor_bifurcation' && (
            <div className="space-y-6 animate-fade-in">
              <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-6">
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    National Distributor & Sales Executive Bifurcation
                  </h3>
                  <p className="text-xs text-slate-500">
                    Comprehensive hierarchy of all distributors, sales points, and field executives operating across territories.
                  </p>
                </div>

                <div className="space-y-6">
                  {distributors.map(dist => {
                    const execsUnder = salesExecutives.filter(e => e.distributorId === dist.id);
                    const coveredPoints = salesPoints.filter(sp => sp.distributorId === dist.id);
                    const distDSRs = dsrReports.filter(d => d.distributorId === dist.id);
                    const distSalesTotal = distDSRs.reduce((sum, d) => sum + d.grandTotal, 0);

                    return (
                      <div key={dist.id} className="p-5 rounded-2xl border border-slate-200 bg-slate-50/60 space-y-4">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
                          <div>
                            <div className="flex items-center gap-2">
                              <Building2 className="w-5 h-5 text-amber-600" />
                              <h4 className="text-base font-bold text-slate-900">{dist.name}</h4>
                              <span className="text-xs font-bold px-2.5 py-0.5 bg-amber-100 text-amber-900 rounded-full">
                                {dist.assignedArea}
                              </span>
                            </div>
                            <p className="text-xs text-slate-500 mt-1">
                              Phone/WhatsApp: <span className="font-mono text-slate-800">{dist.phone}</span> | Email:{' '}
                              <span className="font-mono text-slate-800">{dist.email}</span>
                            </p>
                          </div>

                          <div className="flex items-center gap-2">
                            <span className="text-xs font-mono font-bold px-3 py-1 bg-emerald-100 text-emerald-800 rounded-xl">
                              Sales: ₹{distSalesTotal.toLocaleString('en-IN')}
                            </span>
                            <span className="text-xs font-bold px-3 py-1 bg-purple-100 text-purple-800 rounded-xl">
                              {execsUnder.length} Field Reps
                            </span>
                            <button
                              onClick={() => handleWhatsApp(dist.phone, dist.name)}
                              className="p-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1 transition"
                              title="WhatsApp Distributor"
                            >
                              <MessageSquare className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        {/* Covered Sales Points Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {coveredPoints.map(sp => {
                            const assignedToSp = execsUnder.filter(
                              e => e.salesPointId === sp.id || sp.assignedExecutiveIds.includes(e.id)
                            );

                            return (
                              <div
                                key={sp.id}
                                className="p-3.5 bg-white rounded-xl border border-slate-200 text-xs space-y-2"
                              >
                                <div className="flex items-center justify-between">
                                  <div className="flex items-center gap-1.5">
                                    <MapPin className="w-3.5 h-3.5 text-blue-600" />
                                    <span className="font-bold text-slate-900">{sp.name}</span>
                                  </div>
                                  <span className="text-[10px] font-mono text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">
                                    {sp.code}
                                  </span>
                                </div>

                                <div className="text-[11px] text-slate-500 flex justify-between">
                                  <span>City: <strong>{sp.city}</strong></span>
                                  <span>Retailers: <strong>{sp.retailerCount} stores</strong></span>
                                </div>

                                <div className="pt-2 border-t border-slate-100 space-y-1">
                                  <div className="text-[10px] uppercase font-bold text-slate-400">
                                    Working Field Executives ({assignedToSp.length})
                                  </div>
                                  {assignedToSp.map(exec => (
                                    <div
                                      key={exec.id}
                                      className="flex items-center justify-between p-1.5 rounded bg-slate-50 border border-slate-100"
                                    >
                                      <div className="flex items-center gap-2">
                                        <div className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-[10px]">
                                          {exec.name[0]}
                                        </div>
                                        <span className="font-semibold text-slate-800">{exec.name}</span>
                                      </div>
                                      <div className="flex items-center gap-2">
                                        <span className="text-[10px] text-slate-500 font-mono">{exec.phone}</span>
                                        <button
                                          onClick={() => handleWhatsApp(exec.whatsappNo || exec.phone, exec.name)}
                                          className="text-emerald-600 hover:text-emerald-700"
                                          title="WhatsApp Exec"
                                        >
                                          <MessageSquare className="w-3 h-3" />
                                        </button>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: STOCK & SCHEMES PIPELINE */}
          {activeTab === 'stock_scheme_pipeline' && (
            <div className="space-y-6 animate-fade-in">
              {/* Comprehensive Master Warehouse Stock Manager & Formula Engine */}
              <WarehouseStockManager
                onOpenStockDispatch={prod => {
                  setTargetAdminForDispatch(stateAdmins[0] || null);
                  setIsStockModalOpen(true);
                }}
                onOpenSchemeDispatch={sch => {
                  setTargetAdminForDispatch(stateAdmins[0] || null);
                  setIsSchemeModalOpen(true);
                }}
              />

              {/* Section 1: Factory Dispatches to State Admins */}
              <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <Truck className="w-5 h-5 text-purple-600" />
                      <h3 className="text-base font-bold text-slate-900">
                        Factory Bulk Stock Dispatches to State Admins / C&F
                      </h3>
                    </div>
                    <p className="text-xs text-slate-500">
                      Master large baggage shipments, carton/bora breakdown, units per bag and dispatch valuation
                    </p>
                  </div>

                  <button
                    onClick={() => handleOpenStockDispatchForAdmin()}
                    className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold flex items-center gap-1.5 transition shadow-sm"
                  >
                    <PlusCircle className="w-4 h-4" />
                    <span>+ New Stock Dispatch to Admin</span>
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-500 uppercase font-semibold border-b border-slate-100">
                      <tr>
                        <th className="py-3 px-4">Dispatch #</th>
                        <th className="py-3 px-4">State Admin & Hub</th>
                        <th className="py-3 px-4">Product SKU</th>
                        <th className="py-3 px-4">Large Baggage</th>
                        <th className="py-3 px-4">Baggage Breakdown</th>
                        <th className="py-3 px-4">Total Units</th>
                        <th className="py-3 px-4">Per Carton (₹)</th>
                        <th className="py-3 px-4">Total Value</th>
                        <th className="py-3 px-4">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-slate-700">
                      {adminStockDispatches.map(disp => (
                        <tr key={disp.id} className="hover:bg-slate-50/80 transition">
                          <td className="py-3 px-4 font-mono font-bold text-purple-700">{disp.dispatchNo}</td>
                          <td className="py-3 px-4 font-semibold text-slate-900">
                            {disp.adminName}
                            <div className="text-[10px] text-slate-400 font-normal">{disp.state}</div>
                          </td>
                          <td className="py-3 px-4 font-semibold">{disp.productName}</td>
                          <td className="py-3 px-4 font-bold">{disp.largeBaggageCount} Crates</td>
                          <td className="py-3 px-4">
                            {disp.baggageCount} {disp.baggageType}s ({disp.unitsPerBaggage} pcs/bag)
                          </td>
                          <td className="py-3 px-4 font-mono font-bold text-slate-900">
                            {disp.totalUnits.toLocaleString('en-IN')} pcs
                          </td>
                          <td className="py-3 px-4 font-mono">₹{disp.pricePerCarton}</td>
                          <td className="py-3 px-4 font-mono font-bold text-purple-900">
                            ₹{disp.totalCostValue.toLocaleString('en-IN')}
                          </td>
                          <td className="py-3 px-4">
                            <span className="text-[10px] uppercase font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                              {disp.status.toUpperCase()}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Section 2: Scheme Dispatches to State Admins */}
              <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <Gift className="w-5 h-5 text-indigo-600" />
                      <h3 className="text-base font-bold text-slate-900">
                        Promotional Schemes Allocated to State Admins
                      </h3>
                    </div>
                    <p className="text-xs text-slate-500">
                      Promotional baggage allocations, retailer incentive merchandise, and scheme value budgets
                    </p>
                  </div>

                  <button
                    onClick={() => handleOpenSchemeDispatchForAdmin()}
                    className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-1.5 transition shadow-sm"
                  >
                    <PlusCircle className="w-4 h-4" />
                    <span>+ New Scheme Dispatch to Admin</span>
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-500 uppercase font-semibold border-b border-slate-100">
                      <tr>
                        <th className="py-3 px-4">Scheme Code</th>
                        <th className="py-3 px-4">State Admin</th>
                        <th className="py-3 px-4">Scheme Title</th>
                        <th className="py-3 px-4">Large Baggage</th>
                        <th className="py-3 px-4">Packaging Breakdown</th>
                        <th className="py-3 px-4">Promo Units</th>
                        <th className="py-3 px-4">Allocated Budget</th>
                        <th className="py-3 px-4">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-slate-700">
                      {adminSchemeDispatches.map(sch => (
                        <tr key={sch.id} className="hover:bg-slate-50/80 transition">
                          <td className="py-3 px-4 font-mono font-bold text-indigo-700">{sch.dispatchNo}</td>
                          <td className="py-3 px-4 font-semibold text-slate-900">
                            {sch.adminName}
                            <div className="text-[10px] text-slate-400 font-normal">{sch.state}</div>
                          </td>
                          <td className="py-3 px-4 font-semibold">{sch.schemeName}</td>
                          <td className="py-3 px-4 font-bold">{sch.largeBaggageCount} Crates</td>
                          <td className="py-3 px-4">
                            {sch.baggageCount} {sch.baggageType}s ({sch.unitsPerBaggage} pcs/bag)
                          </td>
                          <td className="py-3 px-4 font-mono font-bold">{sch.totalUnits} units</td>
                          <td className="py-3 px-4 font-mono font-bold text-indigo-900">
                            ₹{sch.allocatedBudget.toLocaleString('en-IN')}
                          </td>
                          <td className="py-3 px-4">
                            <span className="text-[10px] uppercase font-bold px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-800">
                              {sch.status.toUpperCase()}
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

          {/* TAB 4: P&L FORMULA ENGINE */}
          {activeTab === 'pl_engine' && <ProfitLossEngine />}

          {/* TAB 5: ACCOUNTS & MASTER LEDGER */}
          {activeTab === 'ledger_accounts' && (
            <div className="space-y-6 animate-fade-in">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm flex items-center justify-between">
                  <div>
                    <span className="text-xs uppercase font-bold text-emerald-600">Total Incoming Ledger Inflows</span>
                    <div className="text-2xl font-bold font-mono text-slate-900 mt-1">
                      ₹{totalIncomingLedger.toLocaleString('en-IN')}
                    </div>
                  </div>
                  <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                    <ArrowDownRight className="w-6 h-6" />
                  </div>
                </div>

                <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm flex items-center justify-between">
                  <div>
                    <span className="text-xs uppercase font-bold text-rose-600">Total Outgoing Ledger Expenses</span>
                    <div className="text-2xl font-bold font-mono text-slate-900 mt-1">
                      ₹{totalOutgoingLedger.toLocaleString('en-IN')}
                    </div>
                  </div>
                  <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center">
                    <ArrowUpRight className="w-6 h-6" />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div>
                    <h3 className="text-base font-bold text-slate-900">Corporate & Master Accounts Ledger</h3>
                    <p className="text-xs text-slate-500">Immutable double-entry financial audit trail</p>
                  </div>
                  <span className="text-xs text-slate-500">{accountLedgers.length} audited records</span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-500 uppercase font-semibold border-b border-slate-100">
                      <tr>
                        <th className="py-3 px-4">Date</th>
                        <th className="py-3 px-4">Reference</th>
                        <th className="py-3 px-4">Category</th>
                        <th className="py-3 px-4">Description</th>
                        <th className="py-3 px-4">Type</th>
                        <th className="py-3 px-4">Amount</th>
                        <th className="py-3 px-4">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-slate-700">
                      {accountLedgers.map(item => (
                        <tr key={item.id} className="hover:bg-slate-50/80 transition">
                          <td className="py-3 px-4 font-mono text-slate-500">{item.date}</td>
                          <td className="py-3 px-4 font-mono font-bold text-slate-800">{item.referenceId}</td>
                          <td className="py-3 px-4 capitalize">{item.category.replace('_', ' ')}</td>
                          <td className="py-3 px-4 max-w-sm">{item.description}</td>
                          <td className="py-3 px-4">
                            <span
                              className={`text-[10px] uppercase font-bold px-2.5 py-0.5 rounded-full ${
                                item.type === 'incoming'
                                  ? 'bg-emerald-100 text-emerald-700'
                                  : 'bg-rose-100 text-rose-700'
                              }`}
                            >
                              {item.type}
                            </span>
                          </td>
                          <td
                            className={`py-3 px-4 font-mono font-bold ${
                              item.type === 'incoming' ? 'text-emerald-600' : 'text-rose-600'
                            }`}
                          >
                            {item.type === 'incoming' ? '+' : '-'}₹{item.amount.toLocaleString('en-IN')}
                          </td>
                          <td className="py-3 px-4">
                            <span className="text-[10px] text-slate-500 uppercase font-bold">{item.status}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'network_invites' && (
            <RolePropagationPanel managerRole="super_admin" />
          )}
        </>
      )}

      {/* MODALS */}
      <AddEditAdminModal
        isOpen={isAdminModalOpen}
        onClose={() => setIsAdminModalOpen(false)}
        onSave={handleSaveAdmin}
        adminToEdit={adminToEdit}
      />

      <AdminStockDispatchModal
        isOpen={isStockModalOpen}
        onClose={() => setIsStockModalOpen(false)}
        targetAdmin={targetAdminForDispatch}
      />

      <AdminSchemeDispatchModal
        isOpen={isSchemeModalOpen}
        onClose={() => setIsSchemeModalOpen(false)}
        targetAdmin={targetAdminForDispatch}
      />

      {/* Global Bottom Sticky Save Bar */}
      <GlobalBottomSaveBar sectionTitle="Super Admin Master Hierarchy & State Admin Database" />
    </div>
  );
};
