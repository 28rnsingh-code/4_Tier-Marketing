import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { DistributorManager } from './DistributorManager';
import { SalesExecutiveManager } from './SalesExecutiveManager';
import { StockSchemeDispatch } from './StockSchemeDispatch';
import { AdminReportsAndAccounts } from './AdminReportsAndAccounts';
import { GlobalBottomSaveBar } from '../common/GlobalBottomSaveBar';
import { RolePropagationPanel } from '../common/RolePropagationPanel';
import {
  Building2,
  Users,
  Package,
  FileText,
  AlertTriangle,
  MapPin,
  TrendingUp,
  KeyRound
} from 'lucide-react';
import { AdminOpsVectorIcon } from '../common/RoleVectorBadges';

interface AdminDashboardProps {
  onOpenMismatchModal: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onOpenMismatchModal }) => {
  const {
    users,
    salesPoints,
    dsrReports,
    mismatchAlerts,
    targetDashboardTab,
    setTargetDashboardTab,
    activeBusinessKey
  } = useApp();

  const [activeTab, setActiveTab] = useState<
    'overview' | 'network_invites' | 'distributors' | 'executives' | 'stocks_schemes' | 'accounts_reports'
  >('overview');

  React.useEffect(() => {
    if (
      targetDashboardTab &&
      ['overview', 'network_invites', 'distributors', 'executives', 'stocks_schemes', 'accounts_reports'].includes(
        targetDashboardTab
      )
    ) {
      setActiveTab(targetDashboardTab as any);
      setTargetDashboardTab(null);
    }
  }, [targetDashboardTab, setTargetDashboardTab]);

  const distributors = users.filter(u => u.role === 'distributor');
  const salesExecutives = users.filter(u => u.role === 'sales_executive');
  const unresolvedAlerts = mismatchAlerts.filter(a => a.status === 'unresolved');
  const totalSalesLogged = dsrReports.reduce((sum, d) => sum + d.grandTotal, 0);

  return (
    <div className="space-y-6">
      {/* Top Header Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5DDD0] pb-4">
        <div className="flex items-center gap-3">
          <AdminOpsVectorIcon size={42} />
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-extrabold text-[#111111]">Super Distributor Operations Panel</h1>
              <span className="font-mono text-[11px] font-bold px-2.5 py-0.5 rounded-lg bg-[#F5F3FF] text-[#6D28D9] border border-[#DDD6FE]">
                Key: {activeBusinessKey}
              </span>
            </div>
            <p className="text-xs text-[#52525B] mt-0.5">
              Tier 2 State Operations · Propagate access to Regional Distributors, dispatch stock & audit variances
            </p>
          </div>
        </div>

        {/* Tab Buttons */}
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
            <span>Network & Invites</span>
          </button>

          <button
            onClick={() => setActiveTab('distributors')}
            className={`px-3 py-2 rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'distributors'
                ? 'bg-[#6D28D9] text-white'
                : 'text-[#52525B] hover:text-[#111111] hover:bg-[#FAF6F0]'
            }`}
          >
            <Building2 className="w-3.5 h-3.5" />
            <span>Distributors ({distributors.length})</span>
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
            <span>Sales Execs ({salesExecutives.length})</span>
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
            onClick={() => setActiveTab('accounts_reports')}
            className={`px-3 py-2 rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'accounts_reports'
                ? 'bg-[#6D28D9] text-white'
                : 'text-[#52525B] hover:text-[#111111] hover:bg-[#FAF6F0]'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Accounts & Reports</span>
          </button>
        </div>
      </div>

      {/* Mismatch Alert Highlight Banner (Cream + Purple) */}
      {unresolvedAlerts.length > 0 && (
        <div className="p-4 rounded-2xl bg-white border border-[#DDD6FE] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs shadow-sm">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-[#F5F3FF] text-[#6D28D9] border border-[#DDD6FE]">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <span className="font-bold text-[#111111] block">
                {unresolvedAlerts.length} Active Discrepancy & Mismatch Alerts Detected
              </span>
              <p className="text-[#52525B] mt-0.5">
                Variance between Distributor dispatch receipts and Sales Executive physical stock or cash collection.
              </p>
            </div>
          </div>
          <button
            onClick={onOpenMismatchModal}
            className="px-4 py-2 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white font-semibold transition-colors whitespace-nowrap self-start sm:self-auto cursor-pointer"
          >
            Inspect & Resolve Variances
          </button>
        </div>
      )}

      {/* TAB CONTENT */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Top KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-2xl p-5 border border-[#E5DDD0] shadow-sm">
              <div className="flex items-center justify-between text-xs text-[#71717A] mb-1">
                <span className="font-semibold uppercase tracking-wider">Total Sales Logged</span>
                <span className="p-1.5 bg-[#F5F3FF] text-[#6D28D9] rounded-lg">
                  <TrendingUp className="w-4 h-4" />
                </span>
              </div>
              <div className="text-2xl font-bold text-[#111111] font-mono">
                ₹{totalSalesLogged.toLocaleString('en-IN')}
              </div>
              <div className="text-[11px] text-[#71717A] mt-1">Across all registered distributors</div>
            </div>

            <div className="bg-white rounded-2xl p-5 border border-[#E5DDD0] shadow-sm">
              <div className="flex items-center justify-between text-xs text-[#71717A] mb-1">
                <span className="font-semibold uppercase tracking-wider">Active Distributors</span>
                <span className="p-1.5 bg-[#F5F3FF] text-[#6D28D9] rounded-lg">
                  <Building2 className="w-4 h-4" />
                </span>
              </div>
              <div className="text-2xl font-bold text-[#111111] font-mono">
                {distributors.length} Partners
              </div>
              <div className="text-[11px] text-[#71717A] mt-1">Covering {salesPoints.length} Sales Points</div>
            </div>

            <div className="bg-white rounded-2xl p-5 border border-[#E5DDD0] shadow-sm">
              <div className="flex items-center justify-between text-xs text-[#71717A] mb-1">
                <span className="font-semibold uppercase tracking-wider">Sales Executives</span>
                <span className="p-1.5 bg-[#F5F3FF] text-[#6D28D9] rounded-lg">
                  <Users className="w-4 h-4" />
                </span>
              </div>
              <div className="text-2xl font-bold text-[#111111] font-mono">
                {salesExecutives.length} Reps
              </div>
              <div className="text-[11px] text-[#6D28D9] font-semibold mt-1">100% active route coverage</div>
            </div>

            <div className="bg-white rounded-2xl p-5 border border-[#E5DDD0] shadow-sm">
              <div className="flex items-center justify-between text-xs text-[#71717A] mb-1">
                <span className="font-semibold uppercase tracking-wider">Mismatch Alerts</span>
                <span className="p-1.5 bg-[#F5F3FF] text-[#6D28D9] rounded-lg">
                  <AlertTriangle className="w-4 h-4" />
                </span>
              </div>
              <div className="text-2xl font-bold font-mono text-[#6D28D9]">
                {unresolvedAlerts.length} Issues
              </div>
              <div className="text-[11px] text-[#71717A] mt-1">
                {mismatchAlerts.filter(a => a.status === 'resolved').length} resolved this cycle
              </div>
            </div>
          </div>

          {/* Quick Hub Navigation Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <button
              onClick={() => setActiveTab('network_invites')}
              className="p-5 rounded-2xl bg-white border border-[#C4B5FD] text-left hover:bg-[#F5F3FF]/50 transition-colors group space-y-2 cursor-pointer shadow-sm"
            >
              <div className="w-9 h-9 rounded-xl bg-[#6D28D9] text-white flex items-center justify-center">
                <KeyRound className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-[#111111]">Invite Regional Distributors</h3>
              <p className="text-xs text-[#52525B]">
                Issue Business Key invite codes or directly provision Tier 3 Distributors under your hub.
              </p>
            </button>

            <button
              onClick={() => setActiveTab('distributors')}
              className="p-5 rounded-2xl bg-white border border-[#E5DDD0] text-left hover:border-[#C4B5FD] transition-colors group space-y-2 cursor-pointer shadow-sm"
            >
              <div className="w-9 h-9 rounded-xl bg-[#F5F3FF] text-[#6D28D9] flex items-center justify-center">
                <Building2 className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-[#111111]">Manage Distributors</h3>
              <p className="text-xs text-[#52525B]">
                Add, edit, or map regional distributors to territory sales point hubs.
              </p>
            </button>

            <button
              onClick={() => setActiveTab('stocks_schemes')}
              className="p-5 rounded-2xl bg-white border border-[#E5DDD0] text-left hover:border-[#C4B5FD] transition-colors group space-y-2 cursor-pointer shadow-sm"
            >
              <div className="w-9 h-9 rounded-xl bg-[#F5F3FF] text-[#6D28D9] flex items-center justify-center">
                <Package className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-[#111111]">Stock & Scheme Dispatches</h3>
              <p className="text-xs text-[#52525B]">
                Dispatch products and running schemes with quantity allocation to distributors.
              </p>
            </button>

            <button
              onClick={() => setActiveTab('accounts_reports')}
              className="p-5 rounded-2xl bg-white border border-[#E5DDD0] text-left hover:border-[#C4B5FD] transition-colors group space-y-2 cursor-pointer shadow-sm"
            >
              <div className="w-9 h-9 rounded-xl bg-[#F5F3FF] text-[#6D28D9] flex items-center justify-center">
                <FileText className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-[#111111]">Reports & Accounts</h3>
              <p className="text-xs text-[#52525B]">
                Distributor monthly sales averages, incoming/outgoing ledgers, and exports.
              </p>
            </button>
          </div>

          {/* Quick Territory Bifurcation Overview */}
          <div className="bg-white rounded-2xl border border-[#E5DDD0] shadow-sm p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#111111]">
                Territory Coverage & Sales Points Mapped to Distributors
              </h3>
              <span className="text-xs text-[#71717A]">{salesPoints.length} Total Sales Points</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {salesPoints.map(sp => {
                const dist = distributors.find(d => d.id === sp.distributorId);
                const assignedExecs = salesExecutives.filter(
                  e => e.salesPointId === sp.id || sp.assignedExecutiveIds.includes(e.id)
                );

                return (
                  <div
                    key={sp.id}
                    className="p-4 rounded-xl border border-[#E5DDD0] bg-[#FAF6F0] space-y-2 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5 font-bold text-[#111111]">
                        <MapPin className="w-3.5 h-3.5 text-[#6D28D9]" />
                        <span>{sp.name}</span>
                      </div>
                      <span className="font-mono text-[10px] bg-white border border-[#DDD6FE] px-1.5 py-0.5 rounded text-[#6D28D9] font-bold">
                        {sp.code}
                      </span>
                    </div>

                    <div className="text-[11px] text-[#52525B]">
                      Distributor:{' '}
                      <span className="font-semibold text-[#111111]">
                        {dist ? dist.name.split('(')[0] : 'Unassigned'}
                      </span>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-[#E5DDD0] text-[11px]">
                      <span className="text-[#71717A]">{sp.retailerCount} Retail Stores</span>
                      <span className="font-bold text-[#6D28D9]">
                        {assignedExecs.length} Executives Assigned
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'network_invites' && <RolePropagationPanel managerRole="admin" />}
      {activeTab === 'distributors' && <DistributorManager />}
      {activeTab === 'executives' && <SalesExecutiveManager />}
      {activeTab === 'stocks_schemes' && <StockSchemeDispatch />}
      {activeTab === 'accounts_reports' && <AdminReportsAndAccounts />}

      <GlobalBottomSaveBar sectionTitle="Super Distributor Operations Database" />
    </div>
  );
};
