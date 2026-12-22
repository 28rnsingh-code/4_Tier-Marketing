import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { UserRole } from '../../types';
import {
  Shield,
  UserCheck,
  Building2,
  Briefcase,
  AlertTriangle,
  LogOut,
  ChevronDown,
  RotateCcw,
  KeyRound,
  CheckCircle2,
  Home,
  Layers,
  Calculator,
  Menu,
  X,
  Database,
  Smartphone,
  Copy,
  Check
} from 'lucide-react';
import {
  RoleVectorBadge,
  CFSuperAdminVectorIcon,
  AdminOpsVectorIcon,
  DistributorHubVectorIcon,
  SalesExecutiveVectorIcon
} from './RoleVectorBadges';

interface HeaderProps {
  onOpenLogin?: () => void;
  onOpenLoginModal?: () => void;
  onOpenMismatchModal: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenLogin,
  onOpenLoginModal,
  onOpenMismatchModal
}) => {
  const handleOpenLogin = onOpenLogin || onOpenLoginModal || (() => {});
  const {
    activePage,
    setActivePage,
    currentUser,
    switchUserRole,
    openPanelDirectly,
    users,
    mismatchAlerts,
    logout,
    resetToDefaultData,
    saveAllDataToDatabase,
    activeBusinessKey,
    activeEnterprise,
    toast,
    showToast
  } = useApp();

  const [isPanelsDropdownOpen, setIsPanelsDropdownOpen] = useState(false);
  const [isRoleDropdownOpen, setIsRoleDropdownOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [copiedKey, setCopiedKey] = useState(false);

  const panelsRef = useRef<HTMLDivElement>(null);
  const roleRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (panelsRef.current && !panelsRef.current.contains(target)) {
        setIsPanelsDropdownOpen(false);
      }
      if (roleRef.current && !roleRef.current.contains(target)) {
        setIsRoleDropdownOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(target)) {
        setIsProfileMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    document.body.style.overflow = isMobileMenuOpen ? 'hidden' : 'unset';
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isMobileMenuOpen]);

  const unresolvedAlerts = mismatchAlerts.filter(a => a.status === 'unresolved');
  const stateAdmins = users.filter(u => u.role === 'admin');
  const distributors = users.filter(u => u.role === 'distributor');
  const salesExecutives = users.filter(u => u.role === 'sales_executive');

  const getRoleMeta = (role: UserRole) => {
    switch (role) {
      case 'super_admin':
        return { label: 'Carry & Forward (C&F)', shortLabel: 'C&F Master', icon: Shield };
      case 'admin':
        return { label: 'Super Distributor Panel', shortLabel: 'Super Dist', icon: UserCheck };
      case 'distributor':
        return { label: 'Regional Distributor Hub', shortLabel: 'Distributor', icon: Building2 };
      case 'sales_executive':
      default:
        return { label: 'Sales Executive App', shortLabel: 'Sales Exec', icon: Briefcase };
    }
  };

  const roleMeta = getRoleMeta(currentUser.role);
  const isPortalsActive = activePage === 'app';

  const handleNavClick = (page: typeof activePage) => {
    setActivePage(page);
    setIsMobileMenuOpen(false);
    setIsPanelsDropdownOpen(false);
    setIsRoleDropdownOpen(false);
    setIsProfileMenuOpen(false);
  };

  const handleRoleSelect = (role: UserRole, specificUserId?: string) => {
    switchUserRole(role, specificUserId);
    setIsRoleDropdownOpen(false);
    setIsMobileMenuOpen(false);
  };

  const handleCopyActiveKey = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (navigator.clipboard) {
      navigator.clipboard.writeText(activeBusinessKey);
    }
    setCopiedKey(true);
    showToast(`Copied Business Key: ${activeBusinessKey}`);
    setTimeout(() => setCopiedKey(false), 1800);
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E5DDD0] text-[#111111] w-full">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5 flex items-center justify-between gap-2 lg:gap-4">
          {/* Brand Identity */}
          <div className="flex items-center gap-3 md:gap-6 min-w-0 shrink-0">
            <button
              onClick={() => handleNavClick('home')}
              className="flex items-center gap-2.5 text-left group focus:outline-none cursor-pointer"
              aria-label="DistriSync Home"
            >
              <div className="w-9 h-9 rounded-xl bg-[#6D28D9] flex items-center justify-center font-extrabold text-sm text-white shadow-sm shrink-0">
                DS
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="font-extrabold text-sm sm:text-base tracking-tight text-[#111111] group-hover:text-[#6D28D9] transition-colors truncate">
                    DistriSync
                  </span>
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-[#F5F3FF] text-[#6D28D9] border border-[#DDD6FE] hidden sm:inline-block">
                    4-Tier
                  </span>
                </div>
                <p className="text-[11px] text-[#71717A] font-medium hidden xl:block truncate">
                  {activeEnterprise?.enterpriseName || '4-Tier Marketing & Sales Distribution'}
                </p>
              </div>
            </button>

            {/* Desktop Primary Navigation */}
            <nav className="hidden lg:flex items-center gap-1">
              <button
                onClick={() => handleNavClick('home')}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                  activePage === 'home'
                    ? 'bg-[#6D28D9] text-white'
                    : 'text-[#52525B] hover:text-[#111111] hover:bg-[#FAF6F0]'
                }`}
              >
                <Home className="w-3.5 h-3.5" />
                <span>Home</span>
              </button>

              <div className="relative" ref={panelsRef}>
                <button
                  onClick={() => setIsPanelsDropdownOpen(!isPanelsDropdownOpen)}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                    isPortalsActive
                      ? 'bg-[#F5F3FF] text-[#6D28D9] border border-[#DDD6FE]'
                      : 'text-[#52525B] hover:text-[#111111] hover:bg-[#FAF6F0]'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>4-Tier Panels</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform ${
                      isPanelsDropdownOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {isPanelsDropdownOpen && (
                  <div className="absolute left-0 mt-2 w-80 bg-white border border-[#E5DDD0] rounded-2xl shadow-xl p-2 z-50 animate-fade-in">
                    <div className="px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-[#71717A] border-b border-[#EFE8DC]">
                      4-Tier Distribution Hierarchy
                    </div>

                    <div className="py-1.5 space-y-1">
                      {(
                        [
                          {
                            role: 'super_admin',
                            title: 'Tier 1: Carry & Forward (C&F)',
                            desc: 'Business Key vault, Master P&L & Factory stock',
                            icon: <CFSuperAdminVectorIcon size={28} />
                          },
                          {
                            role: 'admin',
                            title: 'Tier 2: Super Distributor',
                            desc: 'State operations, stock dispatch & audits',
                            icon: <AdminOpsVectorIcon size={28} />
                          },
                          {
                            role: 'distributor',
                            title: 'Tier 3: Regional Distributor',
                            desc: 'Territory sales points, van stock & payroll',
                            icon: <DistributorHubVectorIcon size={28} />
                          },
                          {
                            role: 'sales_executive',
                            title: 'Tier 4: Sales Executive App',
                            desc: 'GPS attendance, market photos & DSR orders',
                            icon: <SalesExecutiveVectorIcon size={28} />
                          }
                        ] as const
                      ).map(item => {
                        const active = currentUser.role === item.role && activePage === 'app';
                        return (
                          <button
                            key={item.role}
                            onClick={() => {
                              setIsPanelsDropdownOpen(false);
                              openPanelDirectly(item.role);
                            }}
                            className={`w-full text-left px-3 py-2.5 rounded-xl text-xs flex items-center justify-between transition-colors cursor-pointer ${
                              active
                                ? 'bg-[#F5F3FF] border border-[#DDD6FE] text-[#111111]'
                                : 'hover:bg-[#FAF6F0] text-[#111111]'
                            }`}
                          >
                            <div className="flex items-center gap-2.5">
                              {item.icon}
                              <div>
                                <div className="font-bold text-[#111111]">{item.title}</div>
                                <div className="text-[11px] text-[#71717A]">{item.desc}</div>
                              </div>
                            </div>
                            {active && <CheckCircle2 className="w-4 h-4 text-[#6D28D9] shrink-0" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              <button
                onClick={() => handleNavClick('quote')}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                  activePage === 'quote'
                    ? 'bg-[#6D28D9] text-white'
                    : 'text-[#52525B] hover:text-[#111111] hover:bg-[#FAF6F0]'
                }`}
              >
                <Calculator className="w-3.5 h-3.5" />
                <span>Get a Quote</span>
              </button>
            </nav>
          </div>

          {/* Right Utilities: Business Key Action + Role Switcher + Alerts + Profile */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Active Business Key Chip / Auth Hub Trigger */}
            <div className="hidden md:flex items-center bg-[#FAF6F0] border border-[#E5DDD0] rounded-xl overflow-hidden">
              <button
                onClick={handleOpenLogin}
                className="flex items-center gap-1.5 px-3 py-1.5 hover:bg-[#F5F3FF] transition-colors cursor-pointer"
                title="Register with Business Key or Generate New Enterprise Key"
              >
                <KeyRound className="w-3.5 h-3.5 text-[#6D28D9]" />
                <span className="font-mono text-[11px] font-bold text-[#111111]">
                  {activeBusinessKey}
                </span>
              </button>
              <button
                onClick={handleCopyActiveKey}
                className="px-2 py-1.5 border-l border-[#E5DDD0] hover:bg-[#F5F3FF] text-[#6D28D9] transition-colors cursor-pointer"
                title="Copy Business Connectivity Key"
              >
                {copiedKey ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>

            {/* Role Switcher */}
            <div className="relative" ref={roleRef}>
              <button
                id="role-switcher-button"
                onClick={() => setIsRoleDropdownOpen(!isRoleDropdownOpen)}
                className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-white hover:bg-[#FAF6F0] border border-[#E5DDD0] text-xs font-semibold text-[#111111] transition-colors cursor-pointer"
                title="Switch Active Tier / Profile"
              >
                <RoleVectorBadge role={currentUser.role} size={20} />
                <span className="hidden sm:inline font-semibold max-w-[115px] truncate">
                  {currentUser.name}
                </span>
                <span className="sm:hidden text-[11px] font-bold max-w-[70px] truncate">
                  {roleMeta.shortLabel}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-[#71717A] shrink-0" />
              </button>

              {isRoleDropdownOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white border border-[#E5DDD0] rounded-2xl shadow-xl p-2 z-50 text-[#111111] animate-fade-in">
                  <div className="px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-[#71717A] border-b border-[#EFE8DC] flex items-center justify-between">
                    <span>Switch Active Role</span>
                    <span className="font-mono text-[#6D28D9] text-[10px]">{activeBusinessKey}</span>
                  </div>

                  <div className="py-1.5 space-y-1 max-h-[60vh] overflow-y-auto">
                    <button
                      onClick={() => handleRoleSelect('super_admin')}
                      className="w-full text-left px-3 py-2 rounded-xl hover:bg-[#FAF6F0] text-xs flex items-center justify-between transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5">
                        <CFSuperAdminVectorIcon size={24} />
                        <div>
                          <div className="font-bold text-[#111111]">Carry & Forward (C&F)</div>
                          <div className="text-[11px] text-[#71717A]">Tier 1 Master Command</div>
                        </div>
                      </div>
                      {currentUser.role === 'super_admin' && (
                        <CheckCircle2 className="w-4 h-4 text-[#6D28D9] shrink-0" />
                      )}
                    </button>

                    <div className="pt-2 pb-1 px-3 text-[10px] uppercase font-bold text-[#71717A]">
                      Super Distributors ({stateAdmins.length})
                    </div>
                    {stateAdmins.length === 0 ? (
                      <button
                        onClick={() => handleRoleSelect('admin')}
                        className="w-full text-left px-3 py-1.5 rounded-lg hover:bg-[#FAF6F0] text-xs flex items-center justify-between transition-colors cursor-pointer"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <AdminOpsVectorIcon size={20} />
                          <div className="min-w-0">
                            <div className="text-[#52525B] truncate font-medium">No Super Distributors added yet</div>
                            <div className="text-[10px] text-[#71717A]">Open Tier 2 panel</div>
                          </div>
                        </div>
                        {currentUser.role === 'admin' && (
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#6D28D9] shrink-0" />
                        )}
                      </button>
                    ) : (
                      stateAdmins.map(a => (
                        <button
                          key={a.id}
                          onClick={() => handleRoleSelect('admin', a.id)}
                          className="w-full text-left px-3 py-1.5 rounded-lg hover:bg-[#FAF6F0] text-xs flex items-center justify-between transition-colors cursor-pointer"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <AdminOpsVectorIcon size={20} />
                            <div className="min-w-0">
                              <div className="text-[#111111] truncate font-semibold">{a.name}</div>
                              <div className="text-[10px] text-[#71717A] truncate">{a.state || 'State Hub'}</div>
                            </div>
                          </div>
                          {currentUser.id === a.id && (
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#6D28D9] shrink-0" />
                          )}
                        </button>
                      ))
                    )}

                    <div className="pt-2 pb-1 px-3 text-[10px] uppercase font-bold text-[#71717A]">
                      Regional Distributors ({distributors.length})
                    </div>
                    {distributors.length === 0 ? (
                      <button
                        onClick={() => handleRoleSelect('distributor')}
                        className="w-full text-left px-3 py-1.5 rounded-lg hover:bg-[#FAF6F0] text-xs flex items-center justify-between transition-colors cursor-pointer"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <DistributorHubVectorIcon size={20} />
                          <div className="min-w-0">
                            <div className="text-[#52525B] truncate font-medium">No Distributors added yet</div>
                            <div className="text-[10px] text-[#71717A]">Open Tier 3 panel</div>
                          </div>
                        </div>
                        {currentUser.role === 'distributor' && (
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#6D28D9] shrink-0" />
                        )}
                      </button>
                    ) : (
                      distributors.map(d => (
                        <button
                          key={d.id}
                          onClick={() => handleRoleSelect('distributor', d.id)}
                          className="w-full text-left px-3 py-1.5 rounded-lg hover:bg-[#FAF6F0] text-xs flex items-center justify-between transition-colors cursor-pointer"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <DistributorHubVectorIcon size={20} />
                            <div className="min-w-0">
                              <div className="text-[#111111] truncate font-semibold">{d.name}</div>
                              <div className="text-[10px] text-[#71717A] truncate">{d.assignedArea}</div>
                            </div>
                          </div>
                          {currentUser.id === d.id && (
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#6D28D9] shrink-0" />
                          )}
                        </button>
                      ))
                    )}

                    <div className="pt-2 pb-1 px-3 text-[10px] uppercase font-bold text-[#71717A]">
                      Sales Executives ({salesExecutives.length})
                    </div>
                    {salesExecutives.length === 0 ? (
                      <button
                        onClick={() => handleRoleSelect('sales_executive')}
                        className="w-full text-left px-3 py-1.5 rounded-lg hover:bg-[#FAF6F0] text-xs flex items-center justify-between transition-colors cursor-pointer"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <SalesExecutiveVectorIcon size={20} />
                          <div className="min-w-0">
                            <div className="text-[#52525B] truncate font-medium">No Sales Executives added yet</div>
                            <div className="text-[10px] text-[#71717A]">Open Tier 4 panel</div>
                          </div>
                        </div>
                        {currentUser.role === 'sales_executive' && (
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#6D28D9] shrink-0" />
                        )}
                      </button>
                    ) : (
                      salesExecutives.map(e => (
                        <button
                          key={e.id}
                          onClick={() => handleRoleSelect('sales_executive', e.id)}
                          className="w-full text-left px-3 py-1.5 rounded-lg hover:bg-[#FAF6F0] text-xs flex items-center justify-between transition-colors cursor-pointer"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <SalesExecutiveVectorIcon size={20} />
                            <div className="min-w-0">
                              <div className="text-[#111111] truncate font-semibold">{e.name}</div>
                              <div className="text-[10px] text-[#71717A] truncate">{e.assignedArea}</div>
                            </div>
                          </div>
                          {currentUser.id === e.id && (
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#6D28D9] shrink-0" />
                          )}
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Alerts Button */}
            <button
              id="mismatch-alerts-header-btn"
              onClick={onOpenMismatchModal}
              className="relative p-2 rounded-xl bg-[#FAF6F0] hover:bg-[#F5F3FF] text-[#111111] border border-[#E5DDD0] transition-colors shrink-0 cursor-pointer"
              title="Mismatch & Discrepancy Alerts"
              aria-label="Mismatch alerts"
            >
              <AlertTriangle
                className={`w-4 h-4 ${
                  unresolvedAlerts.length > 0 ? 'text-[#6D28D9]' : 'text-[#71717A]'
                }`}
              />
              {unresolvedAlerts.length > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-bold bg-[#6D28D9] text-white flex items-center justify-center">
                  {unresolvedAlerts.length}
                </span>
              )}
            </button>

            {/* Profile & Key Settings Dropdown */}
            <div className="relative hidden lg:block" ref={profileRef}>
              <button
                id="user-profile-menu-button"
                onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                className="px-3 py-2 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                title="Business Key Registration & Settings"
              >
                <KeyRound className="w-3.5 h-3.5" />
                <span>Key Hub</span>
              </button>

              {isProfileMenuOpen && (
                <div className="absolute right-0 mt-2 w-64 bg-white border border-[#E5DDD0] rounded-2xl shadow-xl p-2 z-50 text-[#111111] animate-fade-in">
                  <div className="px-3 py-2 border-b border-[#EFE8DC]">
                    <p className="text-xs font-bold text-[#111111] truncate">{currentUser.name}</p>
                    <p className="text-[11px] text-[#71717A] truncate">{currentUser.email}</p>
                    <p className="mt-1 font-mono text-[10px] font-semibold text-[#6D28D9]">
                      {activeBusinessKey}
                    </p>
                  </div>

                  <div className="py-1 space-y-1">
                    <button
                      onClick={() => {
                        handleOpenLogin();
                        setIsProfileMenuOpen(false);
                      }}
                      className="w-full text-left px-3 py-2 rounded-xl hover:bg-[#F5F3FF] text-xs font-semibold text-[#6D28D9] flex items-center gap-2 cursor-pointer"
                    >
                      <KeyRound className="w-3.5 h-3.5" />
                      <span>Register / Generate Business Key</span>
                    </button>

                    <button
                      onClick={() => {
                        saveAllDataToDatabase();
                        setIsProfileMenuOpen(false);
                      }}
                      className="w-full text-left px-3 py-2 rounded-xl hover:bg-[#FAF6F0] text-xs text-[#111111] flex items-center gap-2 cursor-pointer"
                    >
                      <Database className="w-3.5 h-3.5 text-[#6D28D9]" />
                      <span>Save All Data to Storage</span>
                    </button>

                    <button
                      onClick={() => {
                        resetToDefaultData();
                        setIsProfileMenuOpen(false);
                      }}
                      className="w-full text-left px-3 py-2 rounded-xl hover:bg-[#FAF6F0] text-xs text-[#52525B] flex items-center gap-2 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5 text-[#71717A]" />
                      <span>Clear Workspace Data</span>
                    </button>

                    <button
                      onClick={() => {
                        logout();
                        setIsProfileMenuOpen(false);
                      }}
                      className="w-full text-left px-3 py-2 rounded-xl hover:bg-[#FAF6F0] text-xs text-[#52525B] flex items-center gap-2 border-t border-[#EFE8DC] mt-1 cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Return to Home Portal</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Mobile Menu Button */}
            <button
              id="mobile-hamburger-btn"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden flex items-center justify-center p-2 rounded-xl border border-[#E5DDD0] bg-[#FAF6F0] text-[#111111] hover:bg-[#F5F3FF] transition-colors cursor-pointer"
              aria-label="Toggle Menu"
            >
              {isMobileMenuOpen ? <X className="w-5 h-5 text-[#6D28D9]" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer (White & Cream) */}
        {isMobileMenuOpen && (
          <div className="lg:hidden fixed inset-x-0 top-[57px] bottom-0 bg-[#FAF6F0] border-t border-[#E5DDD0] z-50 flex flex-col overflow-y-auto animate-fade-in pb-24">
            <div className="p-4 space-y-5 max-w-lg mx-auto w-full">
              <div className="p-4 rounded-2xl bg-white border border-[#E5DDD0] flex items-center justify-between">
                <div className="flex items-center gap-3 min-w-0">
                  <RoleVectorBadge role={currentUser.role} size={36} />
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-[#111111] truncate">{currentUser.name}</div>
                    <div className="text-xs text-[#6D28D9] font-mono font-semibold truncate">
                      {activeBusinessKey}
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    handleOpenLogin();
                  }}
                  className="px-3 py-1.5 bg-[#6D28D9] text-white text-xs font-semibold rounded-lg shrink-0"
                >
                  Key Hub
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <button
                  onClick={() => handleNavClick('home')}
                  className={`p-3 rounded-xl border text-center text-xs font-semibold ${
                    activePage === 'home'
                      ? 'bg-[#6D28D9] text-white border-[#6D28D9]'
                      : 'bg-white text-[#111111] border-[#E5DDD0]'
                  }`}
                >
                  Home
                </button>
                <button
                  onClick={() => handleNavClick('app')}
                  className={`p-3 rounded-xl border text-center text-xs font-semibold ${
                    activePage === 'app'
                      ? 'bg-[#6D28D9] text-white border-[#6D28D9]'
                      : 'bg-white text-[#111111] border-[#E5DDD0]'
                  }`}
                >
                  Active Panel
                </button>
                <button
                  onClick={() => handleNavClick('quote')}
                  className={`p-3 rounded-xl border text-center text-xs font-semibold ${
                    activePage === 'quote'
                      ? 'bg-[#6D28D9] text-white border-[#6D28D9]'
                      : 'bg-white text-[#111111] border-[#E5DDD0]'
                  }`}
                >
                  Get Quote
                </button>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-[#71717A] px-1">
                  4-Tier Hierarchy Panels
                </p>
                {(
                  [
                    { role: 'super_admin', label: 'Tier 1: Carry & Forward (C&F)', sub: 'Master Command & Key Vault' },
                    { role: 'admin', label: 'Tier 2: Super Distributor', sub: 'State Operations & Stock' },
                    { role: 'distributor', label: 'Tier 3: Regional Distributor', sub: 'Territory Hubs & Payroll' },
                    { role: 'sales_executive', label: 'Tier 4: Sales Executive App', sub: 'Field GPS & Retail DSR' }
                  ] as const
                ).map(item => (
                  <button
                    key={item.role}
                    onClick={() => handleRoleSelect(item.role)}
                    className={`w-full p-3 rounded-xl border text-left flex items-center justify-between ${
                      currentUser.role === item.role
                        ? 'bg-[#F5F3FF] border-[#7C3AED]'
                        : 'bg-white border-[#E5DDD0]'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <RoleVectorBadge role={item.role} size={28} />
                      <div>
                        <div className="text-xs font-bold text-[#111111]">{item.label}</div>
                        <div className="text-[11px] text-[#71717A]">{item.sub}</div>
                      </div>
                    </div>
                    {currentUser.role === item.role && (
                      <CheckCircle2 className="w-4 h-4 text-[#6D28D9]" />
                    )}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Toast Notification (Clean White & Purple) */}
      {toast && (
        <div className="fixed bottom-20 lg:bottom-6 right-4 sm:right-6 z-[9998] bg-white border-2 border-[#7C3AED] text-[#111111] px-4 py-3 rounded-xl shadow-lg flex items-center gap-2.5 max-w-sm animate-fade-in">
          <CheckCircle2 className="w-4 h-4 text-[#6D28D9] shrink-0" />
          <span className="text-xs font-semibold leading-snug">{toast}</span>
        </div>
      )}

      {/* Mobile Bottom Nav (Clean White & Purple) */}
      <nav
        aria-label="Mobile Navigation Bar"
        className="lg:hidden fixed bottom-0 inset-x-0 bg-white border-t border-[#E5DDD0] text-[#52525B] z-40 px-2 py-2 flex items-center justify-around"
      >
        <button
          onClick={() => handleNavClick('home')}
          className={`flex flex-col items-center py-1 px-2 text-[11px] font-semibold ${
            activePage === 'home' ? 'text-[#6D28D9]' : 'text-[#71717A]'
          }`}
        >
          <Home className="w-5 h-5 mb-0.5" />
          <span>Home</span>
        </button>

        <button
          onClick={() => handleNavClick('app')}
          className={`flex flex-col items-center py-1 px-2 text-[11px] font-semibold ${
            activePage === 'app' ? 'text-[#6D28D9]' : 'text-[#71717A]'
          }`}
        >
          <Layers className="w-5 h-5 mb-0.5" />
          <span>Panel</span>
        </button>

        <button
          onClick={handleOpenLogin}
          className="flex flex-col items-center py-1.5 px-3 rounded-xl bg-[#6D28D9] text-white text-[11px] font-semibold shadow-sm"
        >
          <KeyRound className="w-4 h-4 mb-0.5" />
          <span>Key Hub</span>
        </button>

        <button
          onClick={() => handleNavClick('quote')}
          className={`flex flex-col items-center py-1 px-2 text-[11px] font-semibold ${
            activePage === 'quote' ? 'text-[#6D28D9]' : 'text-[#71717A]'
          }`}
        >
          <Calculator className="w-5 h-5 mb-0.5" />
          <span>Quote</span>
        </button>

        <button
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className={`flex flex-col items-center py-1 px-2 text-[11px] font-semibold ${
            isMobileMenuOpen ? 'text-[#6D28D9]' : 'text-[#71717A]'
          }`}
        >
          <Smartphone className="w-5 h-5 mb-0.5" />
          <span>Tiers</span>
        </button>
      </nav>
    </>
  );
};
