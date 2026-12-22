import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { useBusinessKeyValidation } from '../../hooks/useBusinessKeyValidation';
import { UserRole } from '../../types';
import { DEFAULT_ENTERPRISE_KEY, getRoleDisplayLabel } from '../../utils/businessKey';
import {
  ArrowRight,
  KeyRound,
  Building2,
  ShieldCheck,
  Copy,
  Check,
  Network,
  CheckCircle2,
  AlertCircle,
  Layers,
  Calculator,
  UserPlus
} from 'lucide-react';
import {
  CFSuperAdminVectorIcon,
  AdminOpsVectorIcon,
  DistributorHubVectorIcon,
  SalesExecutiveVectorIcon
} from '../common/RoleVectorBadges';

interface HomePageProps {
  onOpenAuthModal?: (tab: 'register_key' | 'new_enterprise' | 'signin') => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onOpenAuthModal }) => {
  const {
    users,
    products,
    dsrReports,
    enterprises,
    activeEnterprise,
    activeBusinessKey,
    openPanelDirectly,
    setActivePage,
    showToast
  } = useApp();

  const [copiedKey, setCopiedKey] = useState(false);
  const [quickVerifyKey, setQuickVerifyKey] = useState(activeBusinessKey || DEFAULT_ENTERPRISE_KEY);
  const [quickVerifyRole, setQuickVerifyRole] = useState<UserRole>('distributor');

  const keyCheck = useBusinessKeyValidation(quickVerifyKey, quickVerifyRole);

  const superAdmins = users.filter(u => u.role === 'super_admin');
  const stateAdmins = users.filter(u => u.role === 'admin');
  const distributors = users.filter(u => u.role === 'distributor');
  const executives = users.filter(u => u.role === 'sales_executive');

  const handleCopyKey = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(activeBusinessKey);
    }
    setCopiedKey(true);
    showToast(`Copied Business Connectivity Key: ${activeBusinessKey}`);
    setTimeout(() => setCopiedKey(false), 2000);
  };

  const tierCards = [
    {
      tier: 'Tier 1',
      role: 'super_admin' as UserRole,
      title: 'Carry & Forward (C&F) Master',
      subtitle: 'Enterprise Owner & Key Governance',
      count: `${superAdmins.length} Master Node`,
      icon: <CFSuperAdminVectorIcon size={44} />,
      propagation: 'Generates Enterprise Business Key & appoints Tier 2 Super Distributors.',
      capabilities: [
        'Enterprise Business Key generation & rotation',
        'Factory stock, promotional schemes & P&L formula engine',
        'Top-down invitation & provisioning for Super Distributors'
      ]
    },
    {
      tier: 'Tier 2',
      role: 'admin' as UserRole,
      title: 'Super Distributor Operations',
      subtitle: 'State & Zonal C&F Administration',
      count: `${stateAdmins.length} Active Hubs`,
      icon: <AdminOpsVectorIcon size={44} />,
      propagation: 'Connects via Business Key & propagates access to Tier 3 Regional Distributors.',
      capabilities: [
        'Receives C&F dispatches & monitors physical variance alerts',
        'Dedicated panel to invite or provision Regional Distributors',
        'State-wide ledger tracking & distributor performance audits'
      ]
    },
    {
      tier: 'Tier 3',
      role: 'distributor' as UserRole,
      title: 'Regional Distributor Portal',
      subtitle: 'District Warehouse & Sales Points',
      count: `${distributors.length} Linked Hubs`,
      icon: <DistributorHubVectorIcon size={44} />,
      propagation: 'Connects under Super Distributor & onboards Tier 4 Field Sales Executives.',
      capabilities: [
        'Territory sales point mapping & daily van stock handover',
        'Dedicated panel to invite & assign Field Sales Executives',
        'Attendance monitoring, salary disbursement & retail DSR feed'
      ]
    },
    {
      tier: 'Tier 4',
      role: 'sales_executive' as UserRole,
      title: 'Sales Executive Field App',
      subtitle: 'Retail Execution & GPS Attendance',
      count: `${executives.length} Field Reps`,
      icon: <SalesExecutiveVectorIcon size={44} />,
      propagation: 'Validates Business Key & Distributor linkage to submit live retail orders.',
      capabilities: [
        'GPS check-in attendance & geo-tagged market shelf photos',
        'Daily Sales Report (DSR) order booking with active schemes',
        'Personal van stock balance & monthly salary slip tracking'
      ]
    }
  ];

  return (
    <div className="space-y-10 pb-12 animate-fade-in">
      {/* Editorial Hero Section — Clean White & Cream with Purple Accent */}
      <section className="bg-white border border-[#E5DDD0] rounded-3xl p-6 sm:p-10 shadow-sm">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#6D28D9]">
              <Network className="w-4 h-4" />
              <span>4-Tier Marketing & Sales Distribution System</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-[#111111] leading-[1.12] tracking-tight">
              One Business Key. Four Connected Tiers. Zero Data Leakage.
            </h1>

            <p className="text-sm sm:text-base text-[#52525B] leading-relaxed max-w-2xl">
              From Factory C&F to Super Distributors, Regional Distributors, and Field Sales Executives—every tier registers with a verified cryptographic Business Connectivity Key and propagates access cleanly from top to bottom.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                onClick={() =>
                  onOpenAuthModal ? onOpenAuthModal('new_enterprise') : openPanelDirectly('super_admin')
                }
                className="px-5 py-3 bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer flex items-center gap-2 shadow-sm"
              >
                <KeyRound className="w-4 h-4" />
                Generate Enterprise Business Key
              </button>

              <button
                onClick={() =>
                  onOpenAuthModal ? onOpenAuthModal('register_key') : openPanelDirectly('distributor')
                }
                className="px-5 py-3 bg-[#FAF6F0] hover:bg-[#F3ECE1] border border-[#DDD6FE] text-[#111111] text-sm font-semibold rounded-xl transition-colors cursor-pointer flex items-center gap-2"
              >
                <UserPlus className="w-4 h-4 text-[#6D28D9]" />
                Register Lower Role with Key
              </button>

              <button
                onClick={() => setActivePage('quote')}
                className="px-4 py-3 bg-white hover:bg-[#FAF6F0] border border-[#E5DDD0] text-[#52525B] hover:text-[#111111] text-sm font-semibold rounded-xl transition-colors cursor-pointer flex items-center gap-2"
              >
                <Calculator className="w-4 h-4 text-[#6D28D9]" />
                Get a Quote
              </button>
            </div>
          </div>

          {/* Right Card: Live Business Connectivity Key Validator Preview */}
          <div className="lg:col-span-5 bg-[#FAF6F0] border border-[#E5DDD0] rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#6D28D9]">
                  Active Enterprise Key
                </p>
                <p className="text-sm font-bold text-[#111111]">
                  {activeEnterprise?.enterpriseName || 'DistriSync FMCG Enterprise'}
                </p>
              </div>
              <button
                onClick={handleCopyKey}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-[#F5F3FF] border border-[#DDD6FE] text-[#6D28D9] text-xs font-semibold rounded-lg transition-colors cursor-pointer"
              >
                {copiedKey ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedKey ? 'Copied' : 'Copy'}
              </button>
            </div>

            <div className="bg-white border border-[#DDD6FE] rounded-xl px-4 py-3 font-mono text-base font-bold tracking-wider text-[#5B21B6] text-center">
              {activeBusinessKey}
            </div>

            <div className="pt-2 border-t border-[#E5DDD0] space-y-3">
              <p className="text-xs font-bold text-[#111111]">
                Instant Key Connectivity Check
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  value={quickVerifyKey}
                  onChange={e => setQuickVerifyKey(e.target.value.toUpperCase())}
                  placeholder="DS-XXX-XXXX-XXXX-XX"
                  className="px-3 py-2 bg-white border border-[#E5DDD0] focus:border-[#6D28D9] rounded-xl font-mono text-xs font-semibold text-[#111111] focus:outline-none"
                />
                <select
                  value={quickVerifyRole}
                  onChange={e => setQuickVerifyRole(e.target.value as UserRole)}
                  className="px-3 py-2 bg-white border border-[#E5DDD0] focus:border-[#6D28D9] rounded-xl text-xs font-semibold text-[#111111] focus:outline-none"
                >
                  <option value="super_admin">Tier 1: C&F Master</option>
                  <option value="admin">Tier 2: Super Distributor</option>
                  <option value="distributor">Tier 3: Regional Distributor</option>
                  <option value="sales_executive">Tier 4: Sales Executive</option>
                </select>
              </div>

              <div
                className={`p-3 rounded-xl border text-xs flex items-start gap-2 ${
                  keyCheck.isValid
                    ? 'bg-[#F5F3FF] border-[#C4B5FD] text-[#111111]'
                    : 'bg-white border-[#E5DDD0] text-[#52525B]'
                }`}
              >
                {keyCheck.isValid ? (
                  <CheckCircle2 className="w-4 h-4 text-[#6D28D9] shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-[#71717A] shrink-0 mt-0.5" />
                )}
                <div className="min-w-0">
                  <p className="font-bold text-[#111111]">
                    {keyCheck.isValid
                      ? `Verified · ${getRoleDisplayLabel(quickVerifyRole)}`
                      : 'Key Not Verified'}
                  </p>
                  <p className="text-[11px] text-[#52525B] mt-0.5">
                    {keyCheck.isValid
                      ? keyCheck.hierarchySummary
                      : keyCheck.errorMessage}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Clean Single-Row Metrics Strip */}
        <div className="mt-8 pt-6 border-t border-[#EFE8DC] grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <p className="text-xs font-semibold text-[#71717A]">Active Enterprise Workspaces</p>
            <p className="text-2xl font-extrabold font-mono text-[#111111] mt-0.5">
              {enterprises.length}
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold text-[#71717A]">Key-Linked Network Accounts</p>
            <p className="text-2xl font-extrabold font-mono text-[#6D28D9] mt-0.5">
              {users.length}
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold text-[#71717A]">Catalog SKUs & Schemes</p>
            <p className="text-2xl font-extrabold font-mono text-[#111111] mt-0.5">
              {products.length}
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold text-[#71717A]">Verified Field DSR Orders</p>
            <p className="text-2xl font-extrabold font-mono text-[#111111] mt-0.5">
              {dsrReports.length}
            </p>
          </div>
        </div>
      </section>

      {/* 4-Tier Architecture & Direct Portal Launchers */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#6D28D9]">
              Top-Down Operational Hierarchy
            </p>
            <h2 className="text-2xl font-extrabold text-[#111111] tracking-tight mt-0.5">
              Launch Any of the 4 Connected Role Panels
            </h2>
          </div>
          <p className="text-xs text-[#71717A] max-w-md">
            Each upper tier includes a dedicated Role Propagation panel to invite, assign, and manage the next lower tier under the same Business Key.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {tierCards.map(card => (
            <div
              key={card.role}
              className="bg-white border border-[#E5DDD0] hover:border-[#C4B5FD] rounded-2xl p-6 transition-all shadow-sm flex flex-col justify-between gap-5"
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3.5">
                    {card.icon}
                    <div>
                      <div className="flex items-center gap-2 text-xs font-bold text-[#6D28D9]">
                        <span>{card.tier}</span>
                        <span className="text-[#D4D4D8]">·</span>
                        <span className="font-mono text-[#52525B]">{card.count}</span>
                      </div>
                      <h3 className="text-lg font-bold text-[#111111] mt-0.5">{card.title}</h3>
                      <p className="text-xs text-[#71717A]">{card.subtitle}</p>
                    </div>
                  </div>
                </div>

                <div className="bg-[#FAF6F0] border border-[#EFE8DC] rounded-xl p-3 text-xs text-[#52525B] flex items-start gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#6D28D9] shrink-0 mt-0.5" />
                  <span>{card.propagation}</span>
                </div>

                <ul className="space-y-1.5 text-xs text-[#52525B]">
                  {card.capabilities.map((cap, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#6D28D9] shrink-0 mt-0.5" />
                      <span>{cap}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-4 border-t border-[#EFE8DC] flex items-center justify-between gap-3">
                <button
                  onClick={() => openPanelDirectly(card.role)}
                  className="flex-1 py-2.5 px-4 bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-xs font-semibold rounded-xl transition-colors cursor-pointer flex items-center justify-center gap-2"
                >
                  <Layers className="w-3.5 h-3.5" />
                  Open {card.tier} Panel
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                {card.role !== 'sales_executive' && (
                  <button
                    onClick={() => openPanelDirectly(card.role, 'network_invites')}
                    className="py-2.5 px-3.5 bg-[#FAF6F0] hover:bg-[#F5F3FF] border border-[#E5DDD0] hover:border-[#C4B5FD] text-[#111111] text-xs font-semibold rounded-xl transition-colors cursor-pointer"
                  >
                    Manage Invites
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* How Business Key Connectivity Works (3 Simple Steps) */}
      <section className="bg-white border border-[#E5DDD0] rounded-3xl p-6 sm:p-8 shadow-sm">
        <div className="mb-6">
          <p className="text-xs font-bold uppercase tracking-wider text-[#6D28D9]">
            Security & Hierarchical Isolation
          </p>
          <h2 className="text-xl font-extrabold text-[#111111] mt-0.5">
            How Enterprise Key Propagation Works
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              step: '01',
              title: 'Enterprise Generates Unique Key',
              desc: 'When an enterprise signs up at the C&F tier, a cryptographic Business Connectivity Key is created to isolate its stock, ledgers, and hierarchy.'
            },
            {
              step: '02',
              title: 'Top-Down Role Invites & Provisioning',
              desc: 'C&F invites Super Distributors, Super Distributors invite Regional Distributors, and Distributors invite Sales Executives under that exact key.'
            },
            {
              step: '03',
              title: 'Validated Registration & Live Sync',
              desc: 'Every account must pass Business Key validation during signup, automatically binding parent-child permissions and live stock/DSR data flow.'
            }
          ].map(item => (
            <div key={item.step} className="bg-[#FAF6F0] border border-[#EFE8DC] rounded-2xl p-5 space-y-2">
              <span className="font-mono text-xs font-bold text-[#6D28D9] bg-white border border-[#DDD6FE] px-2.5 py-1 rounded-lg inline-block">
                Step {item.step}
              </span>
              <h3 className="text-sm font-bold text-[#111111] pt-1">{item.title}</h3>
              <p className="text-xs text-[#52525B] leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
