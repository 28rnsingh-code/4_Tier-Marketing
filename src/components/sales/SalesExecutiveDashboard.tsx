import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useApp } from '../../context/AppContext';
import { SalesExecutiveAttendance } from './SalesExecutiveAttendance';
import { SalesExecutiveDSR } from './SalesExecutiveDSR';
import { SalesExecutiveStockScheme } from './SalesExecutiveStockScheme';
import { SalesExecutiveSalary } from './SalesExecutiveSalary';
import { GlobalBottomSaveBar } from '../common/GlobalBottomSaveBar';
import { SalesExecutiveVectorIcon } from '../common/RoleVectorBadges';
import {
  isEffectiveOnline,
  isSimulatedOfflineMode,
  setSimulatedOfflineMode,
  getQueueSummary,
  syncAllOfflineData,
  QueueSummary,
  QueuedAttendance,
  QueuedDsr,
  getQueuedAttendances,
  getQueuedDsrs,
  clearAllOfflineQueue
} from '../../utils/offlineSync';
import {
  Briefcase,
  Camera,
  FileText,
  Package,
  Gift,
  DollarSign,
  TrendingUp,
  MapPin,
  CheckCircle2,
  Clock,
  Store,
  Calendar,
  Sparkles,
  ShoppingBag,
  Wifi,
  WifiOff,
  RefreshCw,
  HardDrive,
  Database,
  ArrowUpRight,
  Layers,
  X,
  AlertCircle
} from 'lucide-react';

export const SalesExecutiveDashboard: React.FC = () => {
  const {
    currentUser,
    users,
    attendanceRecords,
    stocksAllocatedToExecutives,
    schemesAllocatedToExecutives,
    dsrReports,
    salaryStructures,
    targetDashboardTab,
    setTargetDashboardTab,
    markAttendance,
    submitDsrReport,
    showToast,
    activeBusinessKey
  } = useApp();

  const executiveId = currentUser?.id || '';
  const [activeTab, setActiveTab] = useState<'overview' | 'attendance' | 'dsr' | 'stock_scheme' | 'salary'>('overview');

  // Offline & Synchronization State
  const [queueSummary, setQueueSummary] = useState<QueueSummary>({
    attendanceCount: 0,
    dsrCount: 0,
    totalPending: 0,
    isOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
    isSimulatedOffline: isSimulatedOfflineMode()
  });
  const [isSyncing, setIsSyncing] = useState(false);
  const [isQueueModalOpen, setIsQueueModalOpen] = useState(false);
  const [queuedAttendances, setQueuedAttendances] = useState<QueuedAttendance[]>([]);
  const [queuedDsrs, setQueuedDsrs] = useState<QueuedDsr[]>([]);

  const refreshQueueStatus = async () => {
    const summary = await getQueueSummary();
    setQueueSummary(summary);
  };

  const loadQueueDetails = async () => {
    const [att, dsr] = await Promise.all([
      getQueuedAttendances(),
      getQueuedDsrs()
    ]);
    setQueuedAttendances(att);
    setQueuedDsrs(dsr);
  };

  // Perform full queue synchronization
  const triggerSync = async () => {
    if (!isEffectiveOnline()) {
      showToast('Cannot sync while in Offline Mode. Switch to Online first.');
      return;
    }
    setIsSyncing(true);
    try {
      const results = await syncAllOfflineData(markAttendance, submitDsrReport);
      await refreshQueueStatus();
      await loadQueueDetails();

      if (results.syncedAttendances > 0 || results.syncedDsrs > 0) {
        showToast(
          `Sync Complete! Synced ${results.syncedAttendances} attendance & ${results.syncedDsrs} orders to central ERP.`
        );
      } else {
        showToast('All field records are already up to date!');
      }
    } catch (err: any) {
      showToast(`Sync warning: ${err?.message || 'Check connection'}`);
    } finally {
      setIsSyncing(false);
    }
  };

  const handleToggleOfflineSimulation = (enable: boolean) => {
    setSimulatedOfflineMode(enable);
    refreshQueueStatus();
    if (!enable) {
      showToast('Network restored! Triggering automatic synchronization...');
      setTimeout(() => triggerSync(), 500);
    } else {
      showToast('Simulated Offline Mode Active. LocalForage caching enabled.');
    }
  };

  const handleClearQueue = async () => {
    if (window.confirm('Are you sure you want to clear all pending offline cached entries?')) {
      await clearAllOfflineQueue();
      await refreshQueueStatus();
      await loadQueueDetails();
      showToast('Offline cache cleared.');
    }
  };

  useEffect(() => {
    refreshQueueStatus();

    const handleOnline = () => {
      refreshQueueStatus();
      showToast('Connection restored! Synchronizing queued field transactions...');
      triggerSync();
    };

    const handleOffline = () => {
      refreshQueueStatus();
      showToast('Internet connection lost. Switching to LocalForage offline mode.');
    };

    const handleQueueChange = () => {
      refreshQueueStatus();
      loadQueueDetails();
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    window.addEventListener('distrisync_offline_queue_changed', handleQueueChange);
    window.addEventListener('distrisync_network_status_changed', refreshQueueStatus);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('distrisync_offline_queue_changed', handleQueueChange);
      window.removeEventListener('distrisync_network_status_changed', refreshQueueStatus);
    };
  }, []);

  React.useEffect(() => {
    if (targetDashboardTab && ['overview', 'attendance', 'dsr', 'stock_scheme', 'salary'].includes(targetDashboardTab)) {
      setActiveTab(targetDashboardTab as any);
      setTargetDashboardTab(null);
    }
  }, [targetDashboardTab, setTargetDashboardTab]);

  const todayStr = new Date().toISOString().split('T')[0];
  const myAttendance = attendanceRecords.filter(a => a.executiveId === executiveId);
  const todayRecord = myAttendance.find(a => a.date === todayStr);

  const myStocks = stocksAllocatedToExecutives.filter(s => s.executiveId === executiveId);
  const totalStockUnitsInHand = myStocks.reduce((sum, s) => sum + s.currentStockInHand, 0);

  const myDSRs = dsrReports.filter(d => d.executiveId === executiveId);
  const totalSalesRevenue = myDSRs.reduce((sum, d) => sum + d.grandTotal, 0);

  const myDistributor = users.find(u => u.id === currentUser?.distributorId);
  const salaryConfig = salaryStructures.find(s => s.executiveId === executiveId);

  const effectiveOnline = isEffectiveOnline();

  return (
    <div className="space-y-6">
      {/* Top Header with Role Vector Icon */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5DDD0] pb-4">
        <div className="flex items-center gap-3">
          <SalesExecutiveVectorIcon size={42} />
          <div>
            <h1 className="text-xl font-extrabold text-[#111111] flex flex-wrap items-center gap-2">
              <span>Sales Executive Field App</span>
              <span className="font-mono text-[11px] font-bold px-2.5 py-0.5 rounded-lg bg-[#F5F3FF] text-[#6D28D9] border border-[#DDD6FE]">
                Key: {activeBusinessKey}
              </span>
            </h1>
            <p className="text-xs text-[#52525B] mt-0.5">
              {currentUser?.name} · Route:{' '}
              <span className="font-semibold text-[#111111]">{currentUser?.assignedArea || 'Central Market Hub'}</span> ·
              Dist: <span className="font-semibold text-[#111111]">{myDistributor?.name.split('(')[0] || 'Linked Distributor'}</span>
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
            Route Overview
          </button>
          <button
            onClick={() => setActiveTab('attendance')}
            className={`px-3 py-2 rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'attendance'
                ? 'bg-[#6D28D9] text-white'
                : 'text-[#52525B] hover:text-[#111111] hover:bg-[#FAF6F0]'
            }`}
          >
            <Camera className="w-3.5 h-3.5" />
            <span>Attendance & Selfie</span>
          </button>
          <button
            onClick={() => setActiveTab('dsr')}
            className={`px-3 py-2 rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'dsr'
                ? 'bg-[#6D28D9] text-white'
                : 'text-[#52525B] hover:text-[#111111] hover:bg-[#FAF6F0]'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Daily Sales Report (DSR)</span>
          </button>
          <button
            onClick={() => setActiveTab('stock_scheme')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition flex items-center gap-1.5 ${
              activeTab === 'stock_scheme'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Package className="w-3.5 h-3.5" />
            <span>Stock & Schemes</span>
          </button>
          <button
            onClick={() => setActiveTab('salary')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition flex items-center gap-1.5 ${
              activeTab === 'salary'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <DollarSign className="w-3.5 h-3.5" />
            <span>Salary Breakdown</span>
          </button>
        </div>
      </div>

      {/* Realtime Connectivity & LocalForage Offline Sync Banner */}
      <div
        className={`p-3.5 sm:p-4 rounded-2xl border shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-3 transition-colors ${
          effectiveOnline
            ? 'bg-gradient-to-r from-emerald-50 via-teal-50 to-slate-50 border-emerald-200'
            : 'bg-gradient-to-r from-amber-50 via-orange-50 to-slate-50 border-amber-300'
        }`}
      >
        <div className="flex items-center gap-3">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
              effectiveOnline
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-500/20'
                : 'bg-amber-600 text-white shadow-md shadow-amber-500/20'
            }`}
          >
            {effectiveOnline ? (
              <Wifi className="w-5 h-5 animate-pulse" />
            ) : (
              <WifiOff className="w-5 h-5" />
            )}
          </div>

          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-bold text-slate-900">
                {effectiveOnline
                  ? 'Realtime Online Cloud Sync Active'
                  : queueSummary.isSimulatedOffline
                  ? 'Simulated Offline Field Mode (Testing)'
                  : 'No Internet Connection (Offline Mode)'}
              </span>
              <span
                className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                  effectiveOnline
                    ? 'bg-emerald-200 text-emerald-900'
                    : 'bg-amber-200 text-amber-900'
                }`}
              >
                {effectiveOnline ? 'LIVE CLOUD' : 'LOCALFORAGE ACTIVE'}
              </span>

              {queueSummary.totalPending > 0 && (
                <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-rose-600 text-white animate-pulse">
                  {queueSummary.totalPending} Pending Sync
                </span>
              )}
            </div>

            <p className="text-[11px] text-slate-600 mt-0.5">
              {effectiveOnline
                ? 'All field punches and DSR bills sync instantly to C&F and Admin servers.'
                : 'Orders, check-ins & photos are queued in browser IndexedDB via LocalForage and will auto-sync upon reconnection.'}
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 flex-wrap self-end md:self-auto">
          {/* Test Offline Simulation Toggle */}
          <button
            type="button"
            onClick={() => handleToggleOfflineSimulation(!queueSummary.isSimulatedOffline)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border flex items-center gap-1.5 transition ${
              queueSummary.isSimulatedOffline
                ? 'bg-amber-600 text-white border-amber-600 hover:bg-amber-700'
                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
            }`}
            title="Toggle simulated offline mode to test field order booking and attendance without internet"
          >
            {queueSummary.isSimulatedOffline ? (
              <>
                <Wifi className="w-3.5 h-3.5" />
                <span>Go Back Online</span>
              </>
            ) : (
              <>
                <WifiOff className="w-3.5 h-3.5 text-amber-600" />
                <span>Test Offline Mode</span>
              </>
            )}
          </button>

          {/* Inspect Queue Button */}
          {queueSummary.totalPending > 0 && (
            <button
              type="button"
              onClick={async () => {
                await loadQueueDetails();
                setIsQueueModalOpen(true);
              }}
              className="px-3 py-1.5 rounded-xl bg-[#FAF6F0] hover:bg-[#F3ECE1] text-[#6D28D9] border border-[#DDD6FE] text-xs font-semibold flex items-center gap-1.5 shadow-sm transition"
            >
              <HardDrive className="w-3.5 h-3.5 text-[#6D28D9]" />
              <span>Queue ({queueSummary.totalPending})</span>
            </button>
          )}

          {/* Sync Now Button */}
          <button
            type="button"
            onClick={triggerSync}
            disabled={isSyncing || !effectiveOnline}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition shadow-sm ${
              !effectiveOnline
                ? 'bg-[#F3ECE1] text-[#71717A] cursor-not-allowed'
                : 'bg-[#6D28D9] hover:bg-[#5B21B6] text-white shadow-purple-600/20'
            }`}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
            <span>{isSyncing ? 'Syncing...' : 'Sync Now'}</span>
          </button>
        </div>
      </div>

      {/* OVERVIEW TAB */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Quick Status Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Attendance Status */}
            <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                <span className="font-semibold uppercase tracking-wider">Today's Attendance</span>
                <span className={`p-1.5 rounded-lg ${todayRecord ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'}`}>
                  <Clock className="w-4 h-4" />
                </span>
              </div>
              <div className="text-xl font-bold text-slate-900 flex items-center gap-1.5 mt-1">
                {todayRecord ? (
                  <>
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" />
                    <span>Present ({todayRecord.checkInTime})</span>
                  </>
                ) : (
                  <>
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" />
                    <span>Not Checked In</span>
                  </>
                )}
              </div>
              <div className="text-[11px] text-slate-500 mt-1">
                {todayRecord ? 'Market selfie & GPS logged' : 'Punch attendance before starting route'}
              </div>
            </div>

            {/* Sales Volume */}
            <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                <span className="font-semibold uppercase tracking-wider">My Sales Booked</span>
                <span className="p-1.5 bg-blue-50 text-blue-600 rounded-lg">
                  <TrendingUp className="w-4 h-4" />
                </span>
              </div>
              <div className="text-2xl font-bold text-slate-900 font-mono">
                ₹{totalSalesRevenue.toLocaleString('en-IN')}
              </div>
              <div className="text-[11px] text-slate-500 mt-1">
                {myDSRs.length} Retailer orders billed
              </div>
            </div>

            {/* In-Hand Stock */}
            <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                <span className="font-semibold uppercase tracking-wider">Stock in Hand</span>
                <span className="p-1.5 bg-purple-50 text-purple-600 rounded-lg">
                  <Package className="w-4 h-4" />
                </span>
              </div>
              <div className="text-2xl font-bold font-mono text-purple-700">
                {totalStockUnitsInHand} Units
              </div>
              <div className="text-[11px] text-slate-500 mt-1">
                Across {myStocks.length} allocated product SKUs
              </div>
            </div>

            {/* Estimated Take-Home */}
            <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                <span className="font-semibold uppercase tracking-wider">Est. Monthly Salary</span>
                <span className="p-1.5 bg-emerald-50 text-emerald-600 rounded-lg">
                  <DollarSign className="w-4 h-4" />
                </span>
              </div>
              <div className="text-2xl font-bold font-mono text-emerald-700">
                ₹{((salaryConfig?.baseSalaryMonthly || 24000) + (myAttendance.length * (salaryConfig?.dailyAllowance || 350)) + (salaryConfig?.travelAllowanceMonthly || 4500) - 2400).toLocaleString('en-IN')}
              </div>
              <div className="text-[11px] text-slate-500 mt-1">Base + DA + TA + Incentive</div>
            </div>
          </div>

          {/* Quick Action Navigation Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <button
              onClick={() => setActiveTab('attendance')}
              className="p-5 rounded-2xl bg-white border border-slate-200 text-left hover:border-blue-400 hover:shadow-md transition group space-y-2"
            >
              <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center font-bold group-hover:scale-110 transition">
                <Camera className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-slate-900">Mark Attendance</h3>
              <p className="text-xs text-slate-500">
                Upload live selfie photo from market location with GPS geofence stamping (offline supported).
              </p>
            </button>

            <button
              onClick={() => setActiveTab('dsr')}
              className="p-5 rounded-2xl bg-white border border-slate-200 text-left hover:border-emerald-400 hover:shadow-md transition group space-y-2"
            >
              <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold group-hover:scale-110 transition">
                <FileText className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-slate-900">Submit DSR Report</h3>
              <p className="text-xs text-slate-500">
                Book merchant orders, apply trade schemes, deduct stock in hand, and queue offline.
              </p>
            </button>

            <button
              onClick={() => setActiveTab('stock_scheme')}
              className="p-5 rounded-2xl bg-white border border-slate-200 text-left hover:border-purple-400 hover:shadow-md transition group space-y-2"
            >
              <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center font-bold group-hover:scale-110 transition">
                <Package className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-slate-900">Stock & Schemes</h3>
              <p className="text-xs text-slate-500">
                Review goods issued by distributor and explore active retailer discount schemes.
              </p>
            </button>

            <button
              onClick={() => setActiveTab('salary')}
              className="p-5 rounded-2xl bg-white border border-slate-200 text-left hover:border-emerald-400 hover:shadow-md transition group space-y-2"
            >
              <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center font-bold group-hover:scale-110 transition">
                <DollarSign className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-slate-900">Salary & Pay Slips</h3>
              <p className="text-xs text-slate-500">
                Calculate monthly and yearly earnings with live allowances, target bonus and simulator.
              </p>
            </button>
          </div>

          {/* Today's Route Activity Summary */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Store className="w-4 h-4 text-emerald-600" />
                <span>Recent Retailer Orders Logged Today</span>
              </h3>
              <button
                onClick={() => setActiveTab('dsr')}
                className="text-xs text-blue-600 font-semibold hover:underline"
              >
                View Full DSR History
              </button>
            </div>

            {myDSRs.length === 0 ? (
              <div className="p-8 text-center bg-slate-50 rounded-xl text-slate-400 text-xs">
                No DSR reports logged yet today. Click "Submit DSR Report" to create your first retailer bill.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {myDSRs.slice(0, 3).map(dsr => (
                  <div key={dsr.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900">{dsr.shopName}</span>
                      <span className="font-mono text-[10px] text-blue-600 font-bold">{dsr.reportNumber}</span>
                    </div>

                    <div className="text-[11px] text-slate-500">{dsr.salesPointArea}</div>

                    <div className="flex items-center justify-between pt-2 border-t border-slate-200">
                      <span className="text-slate-500">{dsr.items.length} Items</span>
                      <span className="font-mono font-bold text-emerald-700">₹{dsr.grandTotal.toLocaleString('en-IN')}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* SUB-TABS */}
      {activeTab === 'attendance' && <SalesExecutiveAttendance executiveId={executiveId} />}
      {activeTab === 'dsr' && <SalesExecutiveDSR executiveId={executiveId} />}
      {activeTab === 'stock_scheme' && <SalesExecutiveStockScheme executiveId={executiveId} />}
      {activeTab === 'salary' && <SalesExecutiveSalary executiveId={executiveId} />}

      {/* LocalForage Offline Queue Inspection Modal (Portaled, Zero Dark Overlay) */}
      {isQueueModalOpen &&
        createPortal(
          <div className="fixed inset-0 z-[9999] bg-transparent pointer-events-none flex items-center justify-center p-4 animate-fade-in">
            <div className="pointer-events-auto bg-white rounded-2xl max-w-xl w-full border-2 border-[#D8CFEA] shadow-[0_24px_70px_-12px_rgba(109,40,217,0.28)] p-6 space-y-4 max-h-[85vh] flex flex-col">
              <div className="flex items-center justify-between border-b border-[#EFE8DC] pb-3">
                <div className="flex items-center gap-2">
                  <HardDrive className="w-5 h-5 text-[#6D28D9]" />
                  <h3 className="text-base font-bold text-[#111111]">
                    LocalForage Offline Storage Queue
                  </h3>
                </div>
                <button
                  onClick={() => setIsQueueModalOpen(false)}
                  className="p-1 rounded-lg text-[#52525B] hover:text-[#111111] hover:bg-[#FAF6F0] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex items-center justify-between text-xs bg-[#FAF6F0] border border-[#E5DDD0] p-3 rounded-xl">
                <div>
                  <span className="text-[#71717A]">Local Database:</span>{' '}
                  <span className="font-mono font-bold text-[#111111]">distrisync_erp / offline_queue</span>
                </div>
                <div className="font-semibold text-[#6D28D9]">
                  {queuedAttendances.length} Check-ins · {queuedDsrs.length} Orders
                </div>
              </div>

              <div className="overflow-y-auto space-y-3 flex-1 pr-1 text-xs">
                {queuedAttendances.length > 0 && (
                  <div>
                    <h4 className="font-bold text-[#111111] mb-2 flex items-center gap-1.5">
                      <Camera className="w-3.5 h-3.5 text-[#6D28D9]" />
                      <span>Queued Attendance Punches ({queuedAttendances.length})</span>
                    </h4>
                    <div className="space-y-2">
                      {queuedAttendances.map(a => (
                        <div key={a.tempId} className="p-3 rounded-xl border border-[#E5DDD0] bg-[#FAF6F0] flex items-center justify-between">
                          <div>
                            <div className="font-bold text-[#111111]">{a.salesPoint} ({a.date})</div>
                            <div className="text-[11px] text-[#52525B]">
                              Time: {a.checkInTime} · GPS: {a.gpsLocation?.address}
                            </div>
                          </div>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#F5F3FF] text-[#6D28D9] border border-[#DDD6FE]">
                            Pending Sync
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {queuedDsrs.length > 0 && (
                  <div>
                    <h4 className="font-bold text-[#111111] mb-2 flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5 text-[#6D28D9]" />
                      <span>Queued Daily Sales Reports ({queuedDsrs.length})</span>
                    </h4>
                    <div className="space-y-2">
                      {queuedDsrs.map(d => (
                        <div key={d.tempId} className="p-3 rounded-xl border border-[#E5DDD0] bg-[#FAF6F0] flex items-center justify-between">
                          <div>
                            <div className="font-bold text-[#111111]">{d.shopName} ({d.tempReportNumber})</div>
                            <div className="text-[11px] text-[#52525B]">
                              {d.items.length} items · Collected: ₹{d.cashCollected} · Balance: ₹{d.balanceDue}
                            </div>
                          </div>
                          <div className="text-right">
                            <span className="font-mono font-bold text-[#6D28D9]">₹{d.grandTotal}</span>
                            <div className="text-[10px] text-[#71717A] font-bold">Stored Locally</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {queuedAttendances.length === 0 && queuedDsrs.length === 0 && (
                  <div className="text-center py-8 text-[#71717A]">
                    No records waiting in the offline queue. All data is synchronized.
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-[#EFE8DC] flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={handleClearQueue}
                  className="px-3 py-1.5 rounded-xl border border-[#E5DDD0] text-[#52525B] hover:bg-[#FAF6F0] text-xs font-semibold cursor-pointer"
                >
                  Purge Offline Queue
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsQueueModalOpen(false);
                    triggerSync();
                  }}
                  disabled={!effectiveOnline || queueSummary.totalPending === 0}
                  className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                    !effectiveOnline || queueSummary.totalPending === 0
                      ? 'bg-[#E5DDD0] text-[#71717A] cursor-not-allowed'
                      : 'bg-[#6D28D9] hover:bg-[#5B21B6] text-white'
                  }`}
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Sync All Queued Records</span>
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* Global Bottom Sticky Save Bar */}
      <GlobalBottomSaveBar sectionTitle="Sales Executive Field Records & DSR Invoicing" />
    </div>
  );
};
