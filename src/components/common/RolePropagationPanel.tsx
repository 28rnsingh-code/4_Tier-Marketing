import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { UserRole } from '../../types';
import {
  getNextLowerRole,
  getRoleDisplayLabel,
} from '../../utils/businessKey';
import {
  KeyRound,
  Copy,
  Check,
  UserPlus,
  Send,
  RefreshCw,
  ShieldCheck,
  ArrowRight,
  Trash2,
  MessageCircle,
  Users,
  Network,
  ExternalLink,
  Mail,
  Phone,
  MapPin
} from 'lucide-react';

interface RolePropagationPanelProps {
  /** Optional override for which tier is managing the next tier (defaults to currentUser.role) */
  managerRole?: UserRole;
}

export const RolePropagationPanel: React.FC<RolePropagationPanelProps> = ({ managerRole }) => {
  const {
    currentUser,
    users,
    invitations,
    activeEnterprise,
    activeBusinessKey,
    createRoleInvitation,
    revokeRoleInvitation,
    assignLowerRoleDirectly,
    regenerateEnterpriseKey,
    openPanelDirectly,
    showToast
  } = useApp();

  const effectiveRole = managerRole || currentUser.role;
  const nextRole = getNextLowerRole(effectiveRole);

  const [mode, setMode] = useState<'invite' | 'direct'>('invite');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [territory, setTerritory] = useState('');
  const [copiedKey, setCopiedKey] = useState(false);
  const [copiedInviteId, setCopiedInviteId] = useState<string | null>(null);
  const [confirmRotate, setConfirmRotate] = useState(false);

  const handleCopyKey = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(activeBusinessKey);
    }
    setCopiedKey(true);
    showToast(`Copied Business Connectivity Key: ${activeBusinessKey}`);
    setTimeout(() => setCopiedKey(false), 2000);
  };

  const handleCopyInviteBundle = (inviteId: string, inviteCode: string, inviteeName: string, targetRole: UserRole) => {
    const bundle = [
      `Enterprise: ${activeEnterprise?.enterpriseName || 'DistriSync Enterprise'}`,
      `Business Connectivity Key: ${activeBusinessKey}`,
      `Invite Code: ${inviteCode}`,
      `Assigned Role: ${getRoleDisplayLabel(targetRole)}`,
      `Invitee: ${inviteeName}`,
      `Use this Business Key and Invite Code in the "Register with Business Key" screen to link your account.`
    ].join('\n');

    if (navigator.clipboard) {
      navigator.clipboard.writeText(bundle);
    }
    setCopiedInviteId(inviteId);
    showToast(`Copied credentials for ${inviteeName}`);
    setTimeout(() => setCopiedInviteId(null), 2000);
  };

  const handleWhatsAppShare = (phoneNum: string, inviteCode: string, inviteeName: string, targetRole: UserRole) => {
    const cleanPhone = phoneNum.replace(/[^0-9]/g, '');
    const msg = encodeURIComponent(
      `Hello ${inviteeName}, you have been invited to join ${activeEnterprise?.enterpriseName || 'our distribution network'} as ${getRoleDisplayLabel(targetRole)}.\n\nBusiness Connectivity Key: ${activeBusinessKey}\nInvite Code: ${inviteCode}\n\nOpen the portal, click "Business Key / Sign Up", and enter both codes to link your account.`
    );
    window.open(`https://wa.me/${cleanPhone || ''}?text=${msg}`, '_blank', 'noopener,noreferrer');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nextRole) return;
    if (!name.trim() || !email.trim() || !phone.trim()) {
      showToast('Please enter full name, email, and phone number.');
      return;
    }

    if (mode === 'invite') {
      createRoleInvitation({
        targetRole: nextRole,
        inviteeName: name,
        inviteeEmail: email,
        inviteePhone: phone,
        state: nextRole === 'admin' ? territory : currentUser.state,
        assignedArea: territory || 'Assigned Territory',
        parentUserId: currentUser.id
      });
    } else {
      assignLowerRoleDirectly({
        targetRole: nextRole,
        name,
        email,
        phone,
        state: nextRole === 'admin' ? territory : currentUser.state,
        assignedArea: territory || 'Assigned Territory',
        parentUserId: currentUser.id
      });
    }

    setName('');
    setEmail('');
    setPhone('');
    setTerritory('');
  };

  // Enterprise-scoped linked next-tier users
  const linkedDownstreamUsers = users.filter(u => {
    if (!nextRole) return false;
    if (u.role !== nextRole) return false;
    if (u.businessKey && u.businessKey !== activeBusinessKey) return false;
    if (effectiveRole === 'super_admin') return true;
    if (effectiveRole === 'admin') return u.adminId === currentUser.id || u.parentUserId === currentUser.id || !u.adminId;
    if (effectiveRole === 'distributor') return u.distributorId === currentUser.id || u.parentUserId === currentUser.id;
    return false;
  });

  // Enterprise-scoped invitations created by this tier (or all for C&F)
  const scopedInvitations = invitations.filter(inv => {
    if (inv.businessKey !== activeBusinessKey) return false;
    if (effectiveRole === 'super_admin') return true;
    return inv.invitedByUserId === currentUser.id || inv.targetRole === nextRole;
  });

  const tiers: { role: UserRole; tier: string; label: string }[] = [
    { role: 'super_admin', tier: 'Tier 1', label: 'C&F Master' },
    { role: 'admin', tier: 'Tier 2', label: 'Super Distributor' },
    { role: 'distributor', tier: 'Tier 3', label: 'Regional Distributor' },
    { role: 'sales_executive', tier: 'Tier 4', label: 'Sales Executive' }
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Enterprise Business Connectivity Key Vault Banner */}
      <div className="bg-white border border-[#E5DDD0] rounded-2xl p-6 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#6D28D9]">
              <KeyRound className="w-4 h-4" />
              <span>Active Enterprise Business Connectivity Key</span>
            </div>
            <h2 className="text-xl font-bold text-[#111111]">
              {activeEnterprise?.enterpriseName || 'DistriSync FMCG Enterprise'}
            </h2>
            <p className="text-sm text-[#52525B]">
              Every role below you must validate this key upon registration to connect into your isolated 4-tier operational pipeline.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="bg-[#FAF6F0] border border-[#DDD6FE] rounded-xl px-4 py-3 flex items-center justify-between gap-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#71717A]">
                  Connectivity Key
                </p>
                <p className="font-mono text-base sm:text-lg font-bold tracking-wider text-[#5B21B6]">
                  {activeBusinessKey}
                </p>
              </div>
              <button
                onClick={handleCopyKey}
                className="flex items-center gap-1.5 px-3 py-2 bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
              >
                {copiedKey ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedKey ? 'Copied' : 'Copy Key'}
              </button>
            </div>

            {effectiveRole === 'super_admin' && activeEnterprise && (
              <div>
                {!confirmRotate ? (
                  <button
                    onClick={() => setConfirmRotate(true)}
                    className="w-full sm:w-auto flex items-center justify-center gap-1.5 px-3.5 py-3 bg-[#FAF6F0] hover:bg-[#F3ECE1] border border-[#E5DDD0] text-[#111111] text-xs font-semibold rounded-xl transition-colors cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5 text-[#6D28D9]" />
                    Rotate Key
                  </button>
                ) : (
                  <div className="flex items-center gap-2 bg-[#FAF6F0] border border-[#DDD6FE] p-2 rounded-xl">
                    <button
                      onClick={() => {
                        regenerateEnterpriseKey(activeEnterprise.id);
                        setConfirmRotate(false);
                      }}
                      className="px-3 py-1.5 bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-xs font-semibold rounded-lg cursor-pointer"
                    >
                      Confirm Rotate
                    </button>
                    <button
                      onClick={() => setConfirmRotate(false)}
                      className="px-2.5 py-1.5 bg-white border border-[#E5DDD0] text-[#52525B] text-xs font-medium rounded-lg cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* 4-Tier Top-Down Flow Chain */}
        <div className="mt-6 pt-5 border-t border-[#EFE8DC]">
          <p className="text-xs font-semibold text-[#71717A] uppercase tracking-wider mb-3">
            Top-Down Data Propagation Chain
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {tiers.map((t, idx) => {
              const isCurrent = t.role === effectiveRole;
              const isTarget = t.role === nextRole;
              const count = users.filter(
                u => u.role === t.role && (!u.businessKey || u.businessKey === activeBusinessKey)
              ).length;

              return (
                <div
                  key={t.role}
                  className={`relative rounded-xl p-3.5 border transition-colors ${
                    isCurrent
                      ? 'bg-[#F5F3FF] border-[#7C3AED]'
                      : isTarget
                      ? 'bg-[#FAF6F0] border-[#C4B5FD]'
                      : 'bg-white border-[#E5DDD0]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[11px] font-semibold text-[#6D28D9] uppercase tracking-wide">
                      {t.tier}
                    </span>
                    <span className="text-xs font-mono font-bold text-[#111111]">
                      {count} linked
                    </span>
                  </div>
                  <p className="text-sm font-bold text-[#111111]">{t.label}</p>
                  <p className="text-xs text-[#71717A] mt-0.5">
                    {isCurrent
                      ? 'Your Active Authority'
                      : isTarget
                      ? 'Direct Downstream Target'
                      : idx < tiers.findIndex(x => x.role === effectiveRole)
                      ? 'Upstream Parent Tier'
                      : 'Downstream Tier'}
                  </p>
                  {idx < tiers.length - 1 && (
                    <ArrowRight className="hidden lg:block w-4 h-4 text-[#A78BFA] absolute -right-2.5 top-1/2 -translate-y-1/2 bg-white rounded-full" />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main 2-Column Workspace: Invite / Provision Form + Linked Members & Invites */}
      {nextRole && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Invite or Provision Next Lower Tier */}
          <div className="lg:col-span-5 bg-white border border-[#E5DDD0] rounded-2xl p-6 shadow-sm">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-9 h-9 rounded-xl bg-[#F5F3FF] border border-[#DDD6FE] flex items-center justify-center text-[#6D28D9]">
                <UserPlus className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#111111]">
                  Propagate to {getRoleDisplayLabel(nextRole)}
                </h3>
                <p className="text-xs text-[#71717A]">
                  Linked automatically under {activeBusinessKey}
                </p>
              </div>
            </div>

            {/* Mode Switcher */}
            <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#FAF6F0] border border-[#E5DDD0] rounded-xl mb-5">
              <button
                type="button"
                onClick={() => setMode('invite')}
                className={`py-2 px-3 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                  mode === 'invite'
                    ? 'bg-[#6D28D9] text-white shadow-sm'
                    : 'text-[#52525B] hover:text-[#111111]'
                }`}
              >
                <Send className="w-3.5 h-3.5" />
                Send Invite Code
              </button>
              <button
                type="button"
                onClick={() => setMode('direct')}
                className={`py-2 px-3 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                  mode === 'direct'
                    ? 'bg-[#6D28D9] text-white shadow-sm'
                    : 'text-[#52525B] hover:text-[#111111]'
                }`}
              >
                <UserPlus className="w-3.5 h-3.5" />
                Direct Provision
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#52525B] mb-1.5">
                  Full Name / Hub Name *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder={
                    nextRole === 'admin'
                      ? 'e.g., Super Distributor West'
                      : nextRole === 'distributor'
                      ? 'e.g., North Zone Regional Hub'
                      : 'e.g., Field Executive 04'
                  }
                  className="w-full px-3.5 py-2.5 bg-[#FAF6F0] border border-[#E5DDD0] focus:border-[#7C3AED] focus:bg-white rounded-xl text-sm text-[#111111] placeholder:text-[#A1A1AA] focus:outline-none transition-colors"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#52525B] mb-1.5">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="partner@company.com"
                    className="w-full px-3.5 py-2.5 bg-[#FAF6F0] border border-[#E5DDD0] focus:border-[#7C3AED] focus:bg-white rounded-xl text-sm text-[#111111] placeholder:text-[#A1A1AA] focus:outline-none transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#52525B] mb-1.5">
                    Phone / WhatsApp *
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                    placeholder="+91 98XXX XXXXX"
                    className="w-full px-3.5 py-2.5 bg-[#FAF6F0] border border-[#E5DDD0] focus:border-[#7C3AED] focus:bg-white rounded-xl text-sm text-[#111111] placeholder:text-[#A1A1AA] focus:outline-none transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#52525B] mb-1.5">
                  {nextRole === 'admin'
                    ? 'Assigned State / C&F Zone'
                    : nextRole === 'distributor'
                    ? 'Assigned District / Territory'
                    : 'Assigned Market Beat / Route'}
                </label>
                <input
                  type="text"
                  value={territory}
                  onChange={e => setTerritory(e.target.value)}
                  placeholder={
                    nextRole === 'admin'
                      ? 'e.g., Maharashtra & Goa'
                      : nextRole === 'distributor'
                      ? 'e.g., South Delhi Hub'
                      : 'e.g., Karol Bagh Market Route'
                  }
                  className="w-full px-3.5 py-2.5 bg-[#FAF6F0] border border-[#E5DDD0] focus:border-[#7C3AED] focus:bg-white rounded-xl text-sm text-[#111111] placeholder:text-[#A1A1AA] focus:outline-none transition-colors"
                />
              </div>

              <div className="bg-[#FAF6F0] border border-[#E5DDD0] rounded-xl p-3 text-xs text-[#52525B] flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-[#6D28D9] shrink-0 mt-0.5" />
                <span>
                  {mode === 'invite'
                    ? `Generates a unique role-locked Invite Code bound to key ${activeBusinessKey}. The recipient validates both codes during signup.`
                    : `Immediately creates an active ${getRoleDisplayLabel(nextRole)} account linked to your parent ID (${currentUser.name}) under key ${activeBusinessKey}.`}
                </span>
              </div>

              <button
                type="submit"
                className="w-full py-3 px-4 bg-[#6D28D9] hover:bg-[#5B21B6] text-white font-semibold text-sm rounded-xl transition-colors cursor-pointer flex items-center justify-center gap-2 shadow-sm"
              >
                {mode === 'invite' ? <Send className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />}
                {mode === 'invite'
                  ? `Generate Invite for ${getRoleDisplayLabel(nextRole)}`
                  : `Provision ${getRoleDisplayLabel(nextRole)} Now`}
              </button>
            </form>
          </div>

          {/* Right Column: Linked Downstream Roster + Issued Invitations */}
          <div className="lg:col-span-7 space-y-6">
            {/* Active Linked Downstream Accounts */}
            <div className="bg-white border border-[#E5DDD0] rounded-2xl p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Network className="w-4 h-4 text-[#6D28D9]" />
                  <h3 className="text-base font-bold text-[#111111]">
                    Connected {getRoleDisplayLabel(nextRole)}s ({linkedDownstreamUsers.length})
                  </h3>
                </div>
                <span className="text-xs font-mono text-[#71717A]">
                  Key: {activeBusinessKey}
                </span>
              </div>

              {linkedDownstreamUsers.length === 0 ? (
                <div className="bg-[#FAF6F0] border border-dashed border-[#DDD6FE] rounded-xl p-6 text-center">
                  <Users className="w-7 h-7 text-[#7C3AED] mx-auto mb-2" />
                  <p className="text-sm font-semibold text-[#111111]">No downstream accounts connected yet</p>
                  <p className="text-xs text-[#71717A] mt-1">
                    Issue an invite code or directly provision your first {getRoleDisplayLabel(nextRole)} using the form.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-[#EFE8DC] max-h-72 overflow-y-auto pr-1">
                  {linkedDownstreamUsers.map(member => (
                    <div
                      key={member.id}
                      className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-bold text-[#111111] truncate">{member.name}</p>
                          <span className="text-[11px] font-medium text-[#6D28D9] bg-[#F5F3FF] px-2 py-0.5 rounded-md">
                            Verified Key
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#71717A] mt-1">
                          <span className="inline-flex items-center gap-1">
                            <Mail className="w-3 h-3" /> {member.email}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Phone className="w-3 h-3" /> {member.phone}
                          </span>
                          {(member.state || member.assignedArea) && (
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="w-3 h-3" /> {member.assignedArea || member.state}
                            </span>
                          )}
                        </div>
                      </div>
                      <button
                        onClick={() => openPanelDirectly(member.role, undefined, member.id)}
                        className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#FAF6F0] hover:bg-[#F5F3FF] border border-[#E5DDD0] hover:border-[#C4B5FD] text-[#111111] hover:text-[#6D28D9] text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                      >
                        Open Portal
                        <ExternalLink className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Issued Role Invitations */}
            <div className="bg-white border border-[#E5DDD0] rounded-2xl p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-bold text-[#111111]">
                  Role Invitations ({scopedInvitations.length})
                </h3>
                <span className="text-xs text-[#71717A]">
                  Share Key + Invite Code for verified onboarding
                </span>
              </div>

              {scopedInvitations.length === 0 ? (
                <p className="text-sm text-[#71717A] bg-[#FAF6F0] border border-[#E5DDD0] rounded-xl p-4">
                  No role invitations issued yet. Generate an invite code on the left to onboard lower-tier partners securely.
                </p>
              ) : (
                <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                  {scopedInvitations.map(inv => (
                    <div
                      key={inv.id}
                      className="p-3.5 bg-[#FAF6F0] border border-[#E5DDD0] rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-bold text-[#111111]">{inv.inviteeName}</span>
                          <span className="font-mono text-xs font-bold text-[#6D28D9] bg-white border border-[#DDD6FE] px-2 py-0.5 rounded-md">
                            {inv.inviteCode}
                          </span>
                          <span
                            className={`text-[11px] font-semibold px-2 py-0.5 rounded-md ${
                              inv.status === 'accepted'
                                ? 'bg-[#EDE9FE] text-[#5B21B6]'
                                : inv.status === 'revoked'
                                ? 'bg-[#F4F4F5] text-[#71717A] line-through'
                                : 'bg-white border border-[#E5DDD0] text-[#111111]'
                            }`}
                          >
                            {inv.status.toUpperCase()}
                          </span>
                        </div>
                        <p className="text-xs text-[#52525B]">
                          {getRoleDisplayLabel(inv.targetRole)} · {inv.inviteeEmail} · {inv.inviteePhone}
                        </p>
                      </div>

                      {inv.status === 'pending' && (
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            onClick={() =>
                              handleCopyInviteBundle(inv.id, inv.inviteCode, inv.inviteeName, inv.targetRole)
                            }
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-white hover:bg-[#F5F3FF] border border-[#E5DDD0] hover:border-[#C4B5FD] text-[#111111] text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                            title="Copy Business Key + Invite Code"
                          >
                            {copiedInviteId === inv.id ? (
                              <Check className="w-3.5 h-3.5 text-[#6D28D9]" />
                            ) : (
                              <Copy className="w-3.5 h-3.5 text-[#6D28D9]" />
                            )}
                            Copy
                          </button>
                          <button
                            onClick={() =>
                              handleWhatsAppShare(inv.inviteePhone, inv.inviteCode, inv.inviteeName, inv.targetRole)
                            }
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                            title="Share via WhatsApp"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                            Share
                          </button>
                          <button
                            onClick={() => revokeRoleInvitation(inv.id)}
                            className="p-1.5 bg-white hover:bg-[#F4F4F5] border border-[#E5DDD0] text-[#71717A] hover:text-[#111111] rounded-lg transition-colors cursor-pointer"
                            title="Revoke Invitation"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
