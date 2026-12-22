import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useApp } from '../../context/AppContext';
import { useBusinessKeyValidation } from '../../hooks/useBusinessKeyValidation';
import { UserRole } from '../../types';
import { DEFAULT_ENTERPRISE_KEY, getRoleDisplayLabel } from '../../utils/businessKey';
import {
  X,
  KeyRound,
  Building2,
  UserPlus,
  LogIn,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  Copy,
  Check,
  Sparkles,
  ArrowRight
} from 'lucide-react';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: 'register_key' | 'new_enterprise' | 'signin';
}

export const LoginModal: React.FC<LoginModalProps> = ({
  isOpen,
  onClose,
  initialTab = 'register_key'
}) => {
  const {
    users,
    login,
    switchUserRole,
    createEnterpriseWithKey,
    registerUserWithBusinessKey,
    showToast
  } = useApp();

  const [activeTab, setActiveTab] = useState<'register_key' | 'new_enterprise' | 'signin'>(initialTab);

  // Tab 1: Register with mandatory Business Connectivity Key
  const [regKey, setRegKey] = useState(DEFAULT_ENTERPRISE_KEY);
  const [regInviteCode, setRegInviteCode] = useState('');
  const [regRole, setRegRole] = useState<UserRole>('distributor');
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regTerritory, setRegTerritory] = useState('');
  const [regParentId, setRegParentId] = useState('');
  const [regFeedback, setRegFeedback] = useState<{ type: 'error' | 'success'; text: string } | null>(null);

  // Live validation hook enforcing Business Connectivity Key across all roles
  const keyValidation = useBusinessKeyValidation(regKey, regRole, regInviteCode);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab, isOpen]);

  // Auto-select parent if invite matched or single parent available
  useEffect(() => {
    if (keyValidation.matchedInvitation) {
      setRegParentId(keyValidation.matchedInvitation.parentUserId);
      if (!regName) setRegName(keyValidation.matchedInvitation.inviteeName);
      if (!regEmail) setRegEmail(keyValidation.matchedInvitation.inviteeEmail);
      if (!regPhone) setRegPhone(keyValidation.matchedInvitation.inviteePhone);
      if (!regTerritory && (keyValidation.matchedInvitation.assignedArea || keyValidation.matchedInvitation.state)) {
        setRegTerritory(keyValidation.matchedInvitation.assignedArea || keyValidation.matchedInvitation.state || '');
      }
    } else if (keyValidation.availableParents.length > 0 && !keyValidation.availableParents.some(p => p.id === regParentId)) {
      setRegParentId(keyValidation.availableParents[0].id);
    }
  }, [keyValidation.matchedInvitation, keyValidation.availableParents]);

  // Tab 2: New Enterprise Signup (Business Key Generator)
  const [entName, setEntName] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [ownerEmail, setOwnerEmail] = useState('');
  const [ownerPhone, setOwnerPhone] = useState('');
  const [hqState, setHqState] = useState('Delhi NCR (National C&F HQ)');
  const [generatedResult, setGeneratedResult] = useState<{ enterpriseName: string; businessKey: string } | null>(null);
  const [copiedGenerated, setCopiedGenerated] = useState(false);

  // Tab 3: Existing Sign In
  const [email, setEmail] = useState('admin@enterprise.com');
  const [password, setPassword] = useState('');
  const [signInError, setSignInError] = useState('');

  if (!isOpen) return null;

  const handleRegisterWithKey = (e: React.FormEvent) => {
    e.preventDefault();
    setRegFeedback(null);

    if (!keyValidation.isValid) {
      setRegFeedback({
        type: 'error',
        text: keyValidation.errorMessage || 'A valid Business Connectivity Key is required.'
      });
      return;
    }

    const res = registerUserWithBusinessKey({
      businessKey: keyValidation.normalizedKey,
      role: regRole,
      name: regName,
      email: regEmail,
      phone: regPhone,
      state: regRole === 'admin' ? regTerritory : undefined,
      assignedArea: regTerritory,
      parentUserId: regParentId || undefined,
      inviteCode: regInviteCode || undefined
    });

    if (!res.success) {
      setRegFeedback({ type: 'error', text: res.message });
      return;
    }

    setRegFeedback({ type: 'success', text: res.message });
    setTimeout(() => {
      onClose();
    }, 350);
  };

  const handleCreateEnterprise = (e: React.FormEvent) => {
    e.preventDefault();
    if (!entName.trim() || !ownerName.trim() || !ownerEmail.trim() || !ownerPhone.trim()) {
      showToast('Please complete all enterprise signup fields.');
      return;
    }

    const created = createEnterpriseWithKey({
      enterpriseName: entName,
      ownerName,
      email: ownerEmail,
      phone: ownerPhone,
      headquartersState: hqState
    });

    setGeneratedResult({
      enterpriseName: created.enterprise.enterpriseName,
      businessKey: created.businessKey
    });
  };

  const handleCopyGeneratedKey = () => {
    if (!generatedResult) return;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(generatedResult.businessKey);
    }
    setCopiedGenerated(true);
    showToast(`Copied Business Key: ${generatedResult.businessKey}`);
    setTimeout(() => setCopiedGenerated(false), 2000);
  };

  const handleSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    const ok = login(email, password);
    if (ok) {
      setSignInError('');
      onClose();
    } else {
      setSignInError('No user found with this email. Use Register with Business Key or quick profile switch below.');
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-transparent pointer-events-none">
      <div className="pointer-events-auto bg-white border-2 border-[#D8CFEA] rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden shadow-[0_24px_70px_-12px_rgba(109,40,217,0.28)] animate-fade-in">
        {/* Clean White + Cream Header */}
        <div className="bg-[#FAF6F0] border-b border-[#E5DDD0] px-6 py-4 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#6D28D9] text-white flex items-center justify-center shadow-sm">
              <KeyRound className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#111111] leading-tight">
                Enterprise Business Key & Access Hub
              </h2>
              <p className="text-xs text-[#52525B]">
                4-Tier Hierarchical Connectivity · White-Glove Key Verification
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-[#52525B] hover:text-[#111111] hover:bg-[#EFE8DC] transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="px-6 pt-4 bg-white border-b border-[#EFE8DC] flex flex-wrap gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('register_key')}
            className={`px-4 py-2.5 text-xs font-semibold border-b-2 transition-colors cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'register_key'
                ? 'border-[#6D28D9] text-[#6D28D9]'
                : 'border-transparent text-[#52525B] hover:text-[#111111]'
            }`}
          >
            <UserPlus className="w-3.5 h-3.5" />
            Register with Business Key
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('new_enterprise')}
            className={`px-4 py-2.5 text-xs font-semibold border-b-2 transition-colors cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'new_enterprise'
                ? 'border-[#6D28D9] text-[#6D28D9]'
                : 'border-transparent text-[#52525B] hover:text-[#111111]'
            }`}
          >
            <Building2 className="w-3.5 h-3.5" />
            New Enterprise Signup (Generate Key)
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('signin')}
            className={`px-4 py-2.5 text-xs font-semibold border-b-2 transition-colors cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'signin'
                ? 'border-[#6D28D9] text-[#6D28D9]'
                : 'border-transparent text-[#52525B] hover:text-[#111111]'
            }`}
          >
            <LogIn className="w-3.5 h-3.5" />
            Sign In / Switch Role
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-6 overflow-y-auto flex-1 bg-white">
          {/* TAB 1: MANDATORY BUSINESS KEY REGISTRATION */}
          {activeTab === 'register_key' && (
            <form onSubmit={handleRegisterWithKey} className="space-y-4">
              {/* Role Selection */}
              <div>
                <label className="block text-xs font-semibold text-[#52525B] mb-2">
                  1. Select Your Role Tier *
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {(
                    [
                      { role: 'super_admin', title: 'C&F Master', sub: 'Tier 1' },
                      { role: 'admin', title: 'Super Dist', sub: 'Tier 2' },
                      { role: 'distributor', title: 'Distributor', sub: 'Tier 3' },
                      { role: 'sales_executive', title: 'Sales Exec', sub: 'Tier 4' }
                    ] as const
                  ).map(item => (
                    <button
                      key={item.role}
                      type="button"
                      onClick={() => setRegRole(item.role)}
                      className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                        regRole === item.role
                          ? 'bg-[#F5F3FF] border-[#6D28D9] text-[#111111]'
                          : 'bg-[#FAF6F0] border-[#E5DDD0] text-[#52525B] hover:border-[#C4B5FD]'
                      }`}
                    >
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-[#6D28D9]">
                        {item.sub}
                      </p>
                      <p className="text-xs font-bold text-[#111111] mt-0.5">{item.title}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Mandatory Business Connectivity Key + Optional Invite Code */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#52525B] mb-1.5">
                    2. Enterprise Business Connectivity Key *
                  </label>
                  <input
                    type="text"
                    required
                    value={regKey}
                    onChange={e => setRegKey(e.target.value.toUpperCase())}
                    placeholder="DS-FMC-2026-9A4C-K7"
                    className="w-full px-3.5 py-2.5 bg-[#FAF6F0] border border-[#E5DDD0] focus:border-[#6D28D9] focus:bg-white rounded-xl font-mono text-sm font-semibold text-[#111111] placeholder:text-[#A1A1AA] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#52525B] mb-1.5">
                    Role Invite Code (Optional)
                  </label>
                  <input
                    type="text"
                    value={regInviteCode}
                    onChange={e => setRegInviteCode(e.target.value.toUpperCase())}
                    placeholder="INV-DB-XXXXXX"
                    className="w-full px-3.5 py-2.5 bg-[#FAF6F0] border border-[#E5DDD0] focus:border-[#6D28D9] focus:bg-white rounded-xl font-mono text-sm text-[#111111] placeholder:text-[#A1A1AA] focus:outline-none"
                  />
                </div>
              </div>

              {/* Live Validation Hook Output Box */}
              <div
                className={`rounded-xl p-3.5 border text-xs ${
                  keyValidation.isValid
                    ? 'bg-[#F5F3FF] border-[#C4B5FD] text-[#111111]'
                    : 'bg-[#FAF6F0] border-[#E5DDD0] text-[#52525B]'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  {keyValidation.isValid ? (
                    <CheckCircle2 className="w-4 h-4 text-[#6D28D9] shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-[#71717A] shrink-0 mt-0.5" />
                  )}
                  <div className="space-y-1 flex-1">
                    <p className="font-bold text-[#111111]">
                      {keyValidation.isValid
                        ? `Key Verified · ${keyValidation.hierarchySummary}`
                        : 'Business Key Validation Required'}
                    </p>
                    {!keyValidation.isValid && keyValidation.errorMessage && (
                      <p className="text-[#52525B]">{keyValidation.errorMessage}</p>
                    )}
                    {keyValidation.isValid && (
                      <div className="pt-1 space-y-1">
                        <p className="text-[11px] font-semibold text-[#6D28D9]">
                          Granted Role Permissions ({getRoleDisplayLabel(regRole)}):
                        </p>
                        <ul className="list-disc list-inside text-[11px] text-[#52525B] space-y-0.5">
                          {keyValidation.permissions.map((perm, idx) => (
                            <li key={idx}>{perm}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Parent Hierarchy Linkage Dropdown (when applicable) */}
              {keyValidation.isValid && keyValidation.availableParents.length > 0 && (
                <div>
                  <label className="block text-xs font-semibold text-[#52525B] mb-1.5">
                    3. Linked Upstream Parent ({keyValidation.parentRole ? getRoleDisplayLabel(keyValidation.parentRole) : ''}) *
                  </label>
                  <select
                    value={regParentId}
                    onChange={e => setRegParentId(e.target.value)}
                    disabled={Boolean(keyValidation.matchedInvitation)}
                    className="w-full px-3.5 py-2.5 bg-[#FAF6F0] border border-[#E5DDD0] focus:border-[#6D28D9] rounded-xl text-sm text-[#111111] focus:outline-none"
                  >
                    {keyValidation.availableParents.map(parent => (
                      <option key={parent.id} value={parent.id}>
                        {parent.name} — {parent.state || parent.assignedArea || parent.email}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Account Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#52525B] mb-1.5">
                    Full Name / Entity Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={regName}
                    onChange={e => setRegName(e.target.value)}
                    placeholder="e.g., Central Metro Distributor"
                    className="w-full px-3.5 py-2.5 bg-[#FAF6F0] border border-[#E5DDD0] focus:border-[#6D28D9] focus:bg-white rounded-xl text-sm text-[#111111] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#52525B] mb-1.5">
                    Work Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={regEmail}
                    onChange={e => setRegEmail(e.target.value)}
                    placeholder="name@enterprise.com"
                    className="w-full px-3.5 py-2.5 bg-[#FAF6F0] border border-[#E5DDD0] focus:border-[#6D28D9] focus:bg-white rounded-xl text-sm text-[#111111] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#52525B] mb-1.5">
                    Mobile Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={regPhone}
                    onChange={e => setRegPhone(e.target.value)}
                    placeholder="+91 98XXX XXXXX"
                    className="w-full px-3.5 py-2.5 bg-[#FAF6F0] border border-[#E5DDD0] focus:border-[#6D28D9] focus:bg-white rounded-xl text-sm text-[#111111] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#52525B] mb-1.5">
                    State / Sales Territory
                  </label>
                  <input
                    type="text"
                    value={regTerritory}
                    onChange={e => setRegTerritory(e.target.value)}
                    placeholder="e.g., Delhi NCR / West Zone"
                    className="w-full px-3.5 py-2.5 bg-[#FAF6F0] border border-[#E5DDD0] focus:border-[#6D28D9] focus:bg-white rounded-xl text-sm text-[#111111] focus:outline-none"
                  />
                </div>
              </div>

              {regFeedback && (
                <div
                  className={`p-3 rounded-xl text-xs font-medium border ${
                    regFeedback.type === 'error'
                      ? 'bg-[#FAF6F0] border-[#D8CFEA] text-[#111111]'
                      : 'bg-[#F5F3FF] border-[#C4B5FD] text-[#5B21B6]'
                  }`}
                >
                  {regFeedback.text}
                </div>
              )}

              <button
                type="submit"
                disabled={!keyValidation.isValid}
                className="w-full py-3 px-4 bg-[#6D28D9] hover:bg-[#5B21B6] disabled:bg-[#E5DDD0] disabled:text-[#71717A] text-white font-semibold text-sm rounded-xl transition-colors cursor-pointer disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                <ShieldCheck className="w-4 h-4" />
                Validate Key & Connect Account
              </button>
            </form>
          )}

          {/* TAB 2: NEW ENTERPRISE SIGNUP & SECURE KEY GENERATOR */}
          {activeTab === 'new_enterprise' && (
            <div className="space-y-4">
              {generatedResult ? (
                <div className="bg-[#FAF6F0] border border-[#C4B5FD] rounded-2xl p-6 text-center space-y-4">
                  <div className="w-12 h-12 rounded-2xl bg-[#6D28D9] text-white flex items-center justify-center mx-auto">
                    <Sparkles className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#6D28D9]">
                      Enterprise Workspace Provisioned
                    </p>
                    <h3 className="text-xl font-bold text-[#111111] mt-1">
                      {generatedResult.enterpriseName}
                    </h3>
                    <p className="text-sm text-[#52525B] mt-1">
                      Save and share this unique Business Connectivity Key with your Super Distributors, Distributors, and Sales Executives.
                    </p>
                  </div>

                  <div className="bg-white border-2 border-[#DDD6FE] rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
                    <span className="font-mono text-lg sm:text-xl font-bold tracking-wider text-[#5B21B6]">
                      {generatedResult.businessKey}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyGeneratedKey}
                      className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-xs font-semibold rounded-lg cursor-pointer"
                    >
                      {copiedGenerated ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                      {copiedGenerated ? 'Copied' : 'Copy Key'}
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setGeneratedResult(null);
                      onClose();
                    }}
                    className="w-full py-3 bg-[#111111] hover:bg-[#27272A] text-white font-semibold text-sm rounded-xl transition-colors cursor-pointer flex items-center justify-center gap-2"
                  >
                    Enter C&F Master Command Center
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <form onSubmit={handleCreateEnterprise} className="space-y-4">
                  <div className="bg-[#FAF6F0] border border-[#E5DDD0] rounded-xl p-4 text-xs text-[#52525B]">
                    <p className="font-bold text-[#111111] mb-1">
                      Cryptographic Business Connectivity Key Generator
                    </p>
                    Registering a new enterprise automatically generates a unique checksum-protected Business Key (<span className="font-mono text-[#6D28D9]">DS-XXX-XXXX-XXXX-XX</span>) and appoints you as the Tier 1 C&F Master Owner.
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#52525B] mb-1.5">
                      Enterprise / Brand Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={entName}
                      onChange={e => setEntName(e.target.value)}
                      placeholder="e.g., Apex Consumer Goods Pvt. Ltd."
                      className="w-full px-3.5 py-2.5 bg-[#FAF6F0] border border-[#E5DDD0] focus:border-[#6D28D9] focus:bg-white rounded-xl text-sm text-[#111111] focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-[#52525B] mb-1.5">
                        C&F Master Owner Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={ownerName}
                        onChange={e => setOwnerName(e.target.value)}
                        placeholder="e.g., Operations Director"
                        className="w-full px-3.5 py-2.5 bg-[#FAF6F0] border border-[#E5DDD0] focus:border-[#6D28D9] focus:bg-white rounded-xl text-sm text-[#111111] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#52525B] mb-1.5">
                        Owner Email *
                      </label>
                      <input
                        type="email"
                        required
                        value={ownerEmail}
                        onChange={e => setOwnerEmail(e.target.value)}
                        placeholder="founder@brand.com"
                        className="w-full px-3.5 py-2.5 bg-[#FAF6F0] border border-[#E5DDD0] focus:border-[#6D28D9] focus:bg-white rounded-xl text-sm text-[#111111] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#52525B] mb-1.5">
                        Owner Mobile / WhatsApp *
                      </label>
                      <input
                        type="tel"
                        required
                        value={ownerPhone}
                        onChange={e => setOwnerPhone(e.target.value)}
                        placeholder="+91 98XXX XXXXX"
                        className="w-full px-3.5 py-2.5 bg-[#FAF6F0] border border-[#E5DDD0] focus:border-[#6D28D9] focus:bg-white rounded-xl text-sm text-[#111111] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#52525B] mb-1.5">
                        Headquarters State / Hub
                      </label>
                      <input
                        type="text"
                        value={hqState}
                        onChange={e => setHqState(e.target.value)}
                        placeholder="Delhi NCR / Mumbai HQ"
                        className="w-full px-3.5 py-2.5 bg-[#FAF6F0] border border-[#E5DDD0] focus:border-[#6D28D9] focus:bg-white rounded-xl text-sm text-[#111111] focus:outline-none"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 px-4 bg-[#6D28D9] hover:bg-[#5B21B6] text-white font-semibold text-sm rounded-xl transition-colors cursor-pointer flex items-center justify-center gap-2"
                  >
                    <KeyRound className="w-4 h-4" />
                    Generate Secure Business Key & Create Enterprise
                  </button>
                </form>
              )}
            </div>
          )}

          {/* TAB 3: EXISTING SIGN IN & ROLE SWITCH */}
          {activeTab === 'signin' && (
            <div className="space-y-6">
              <form onSubmit={handleSignIn} className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#52525B] mb-1">
                      Registered Email
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-[#FAF6F0] border border-[#E5DDD0] focus:border-[#6D28D9] focus:bg-white rounded-xl text-sm text-[#111111] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#52525B] mb-1">
                      Password
                    </label>
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-[#FAF6F0] border border-[#E5DDD0] focus:border-[#6D28D9] focus:bg-white rounded-xl text-sm text-[#111111] focus:outline-none"
                    />
                  </div>
                </div>
                {signInError && (
                  <p className="text-xs text-[#6D28D9] font-medium">{signInError}</p>
                )}
                <button
                  type="submit"
                  className="w-full py-2.5 bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer"
                >
                  Sign In to Workspace
                </button>
              </form>

              <div className="pt-4 border-t border-[#EFE8DC]">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#71717A] mb-3">
                  Quick Access by Connected Tier
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-56 overflow-y-auto pr-1">
                  {users.slice(0, 8).map(u => (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => {
                        switchUserRole(u.role, u.id);
                        onClose();
                      }}
                      className="p-3 bg-[#FAF6F0] hover:bg-[#F5F3FF] border border-[#E5DDD0] hover:border-[#C4B5FD] rounded-xl text-left transition-colors cursor-pointer"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-bold text-[#111111] truncate">{u.name}</p>
                        <span className="text-[10px] font-semibold text-[#6D28D9] shrink-0">
                          {getRoleDisplayLabel(u.role).split(' ')[0]}
                        </span>
                      </div>
                      <p className="text-[11px] font-mono text-[#71717A] truncate mt-0.5">
                        {u.businessKey || DEFAULT_ENTERPRISE_KEY}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};
