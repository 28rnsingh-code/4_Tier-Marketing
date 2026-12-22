import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Calculator,
  CheckCircle2,
  Clock,
  Send,
  Shield,
  Smartphone,
  Phone,
  Building,
  User,
  MapPin,
  MessageSquare,
  ArrowRight,
  UserCheck,
  Check
} from 'lucide-react';

interface DeploymentScope {
  tier1_cnf: boolean;
  tier2_super_distributor: boolean;
  tier3_distributor: boolean;
  tier4_sales_executive: boolean;
}

export const QuoteCalculatorPage: React.FC = () => {
  const { addQuoteInquiry, showToast, setActivePage } = useApp();

  const [scope, setScope] = useState<DeploymentScope>({
    tier1_cnf: true,
    tier2_super_distributor: true,
    tier3_distributor: true,
    tier4_sales_executive: true
  });

  const [territoryScale, setTerritoryScale] = useState<'single_state' | 'multi_state' | 'pan_india'>('single_state');
  const [distributorBracket, setDistributorBracket] = useState<'5_15' | '15_50' | '50_plus'>('5_15');
  const [salesRepsBracket, setSalesRepsBracket] = useState<'10_25' | '25_100' | '100_plus'>('10_25');

  const [clientName, setClientName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [cityState, setCityState] = useState('');
  const [notes, setNotes] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);

  const baseDays = 7;
  const scaleDays = territoryScale === 'single_state' ? 3 : territoryScale === 'multi_state' ? 5 : 8;
  const distDays = distributorBracket === '5_15' ? 2 : distributorBracket === '15_50' ? 4 : 6;
  const totalDeliveryDays = baseDays + scaleDays + distDays;

  const deliveryDate = new Date();
  deliveryDate.setDate(deliveryDate.getDate() + totalDeliveryDays);
  const deliveryFormatted = deliveryDate.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });

  const toggleTier = (key: keyof DeploymentScope) => {
    setScope(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const activeTiersCount = Object.values(scope).filter(Boolean).length;

  const handleSubmitQuote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName.trim() || !phone.trim()) {
      showToast('Please provide your name and phone number to submit.');
      return;
    }

    const tierLabels = [
      scope.tier1_cnf && 'Tier 1: Carry & Forward (C&F) Super Admin',
      scope.tier2_super_distributor && 'Tier 2: Super Distributor Operations',
      scope.tier3_distributor && 'Tier 3: Regional Distributor Hubs',
      scope.tier4_sales_executive && 'Tier 4: Sales Executive Mobile App'
    ].filter(Boolean) as string[];

    addQuoteInquiry({
      clientName: clientName.trim(),
      companyName: companyName.trim() || 'Enterprise Distribution Brand',
      phone: phone.trim(),
      email: email.trim() || 'contact@client.com',
      cityState: cityState.trim() || 'India',
      selectedModules: tierLabels,
      targetPlatforms: ['Web Management Portal', 'Android Mobile App'],
      clientBudgetRange: `${territoryScale.replace('_', ' ')} (${distributorBracket} distributors, ${salesRepsBracket} reps)`,
      expectedDeliveryDays: totalDeliveryDays,
      isUrgentFastTrack: false,
      estimatedDeliveryDate: deliveryDate.toISOString().slice(0, 10),
      notes: notes.trim()
    });

    setIsSubmitted(true);
    showToast('Deployment inquiry submitted successfully!');
  };

  const handleShareWhatsAppQuote = () => {
    const scaleLabel =
      territoryScale === 'single_state'
        ? 'Single State'
        : territoryScale === 'multi_state'
        ? 'Multi-State (2–5 States)'
        : 'Pan-India Operations';
    const distLabel =
      distributorBracket === '5_15'
        ? '5–15 Regional Hubs'
        : distributorBracket === '15_50'
        ? '15–50 Regional Hubs'
        : '50+ Distributors';
    const repLabel =
      salesRepsBracket === '10_25'
        ? '10–25 Field Reps'
        : salesRepsBracket === '25_100'
        ? '25–100 Field Reps'
        : '100+ Field Reps';

    const msg = encodeURIComponent(
      `4-TIER MARKETING & SALES DISTRIBUTION SYSTEM INQUIRY\n\n` +
        `Client Name: ${clientName || 'Prospective Brand Owner'}\n` +
        `Company: ${companyName || 'FMCG Enterprise'}\n` +
        `Phone: ${phone || 'Not provided'}\n` +
        `Location: ${cityState || 'India'}\n\n` +
        `Selected Tiers: ${activeTiersCount}/4\n` +
        `Footprint: ${scaleLabel}\n` +
        `Distributors: ${distLabel}\n` +
        `Field Force: ${repLabel}\n` +
        `Estimated Delivery: ${totalDeliveryDays} Days (${deliveryFormatted})\n` +
        `Notes: ${notes || 'Standard 4-tier deployment'}`
    );
    window.open(`https://api.whatsapp.com/send?phone=919315075165&text=${msg}`, '_blank');
  };

  const tierList: {
    key: keyof DeploymentScope;
    title: string;
    desc: string;
    icon: React.ReactNode;
  }[] = [
    {
      key: 'tier1_cnf',
      title: 'Tier 1: Carry & Forward (C&F) Master',
      desc: 'Business Key vault, Master P&L equations, factory batch dispatches, and Tier 2 onboarding.',
      icon: <Shield className="w-4 h-4" />
    },
    {
      key: 'tier2_super_distributor',
      title: 'Tier 2: Super Distributor Operations',
      desc: 'State stock dispatches, physical shortage mismatch center, and Tier 3 onboarding.',
      icon: <UserCheck className="w-4 h-4" />
    },
    {
      key: 'tier3_distributor',
      title: 'Tier 3: Regional Distributor Hubs Portal',
      desc: 'Territory sales point hubs, daily van stock handover, payroll, and Tier 4 onboarding.',
      icon: <Building className="w-4 h-4" />
    },
    {
      key: 'tier4_sales_executive',
      title: 'Tier 4: Sales Executive Mobile App (Field SFA)',
      desc: 'GPS selfie attendance, van stock balance, and live retail DSR order booking.',
      icon: <Smartphone className="w-4 h-4" />
    }
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-16 animate-fade-in">
      {/* Clean White & Cream Banner */}
      <section className="rounded-3xl bg-white p-6 sm:p-8 border border-[#E5DDD0] shadow-sm">
        <div className="max-w-3xl space-y-2.5">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#6D28D9]">
            <Calculator className="w-4 h-4" />
            <span>4-Tier Distribution System Deployment Estimator</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#111111] tracking-tight">
            Deploy the 4-Tier Marketing & Sales Distribution System
          </h1>
          <p className="text-xs sm:text-sm text-[#52525B] leading-relaxed">
            Configure your enterprise distribution scope from Factory C&F to Super Distributor, Regional Distributor Hubs, and Field Sales Executives.
          </p>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column */}
        <div className="lg:col-span-7 space-y-6">
          {/* Step 1: 4 Tiers */}
          <div className="bg-white rounded-2xl p-5 sm:p-6 border border-[#E5DDD0] shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#EFE8DC]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#F5F3FF] border border-[#DDD6FE] text-[#6D28D9] flex items-center justify-center font-bold text-sm">
                  1
                </div>
                <div>
                  <h2 className="text-sm sm:text-base font-bold text-[#111111]">4-Tier System Architecture</h2>
                  <p className="text-xs text-[#71717A]">Core operational panels included in deployment</p>
                </div>
              </div>
              <span className="text-xs font-bold text-[#6D28D9] bg-[#F5F3FF] px-3 py-1 rounded-lg border border-[#DDD6FE]">
                {activeTiersCount} of 4 Active
              </span>
            </div>

            <div className="space-y-2.5">
              {tierList.map(item => {
                const enabled = scope[item.key];
                return (
                  <div
                    key={item.key}
                    onClick={() => toggleTier(item.key)}
                    className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer flex items-start justify-between gap-3 ${
                      enabled
                        ? 'border-[#C4B5FD] bg-[#F5F3FF]/60'
                        : 'border-[#E5DDD0] bg-[#FAF6F0]/50 opacity-70'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-9 h-9 rounded-xl bg-[#6D28D9] text-white flex items-center justify-center shrink-0">
                        {item.icon}
                      </div>
                      <div>
                        <h3 className="text-xs font-bold text-[#111111]">{item.title}</h3>
                        <p className="text-[11px] text-[#52525B] mt-0.5">{item.desc}</p>
                      </div>
                    </div>
                    <div
                      className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 mt-0.5 ${
                        enabled ? 'bg-[#6D28D9] text-white' : 'border border-[#D4D4D8] bg-white'
                      }`}
                    >
                      {enabled && <Check className="w-3.5 h-3.5" />}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Step 2: Scale */}
          <div className="bg-white rounded-2xl p-5 sm:p-6 border border-[#E5DDD0] shadow-sm space-y-4">
            <div className="flex items-center gap-2.5 pb-3 border-b border-[#EFE8DC]">
              <div className="w-8 h-8 rounded-lg bg-[#F5F3FF] border border-[#DDD6FE] text-[#6D28D9] flex items-center justify-center font-bold text-sm">
                2
              </div>
              <div>
                <h2 className="text-sm sm:text-base font-bold text-[#111111]">Operational Distribution Scale</h2>
                <p className="text-xs text-[#71717A]">Specify geographic coverage and field network size</p>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-[#52525B] block">Territory & State Footprint</label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                {[
                  { id: 'single_state', label: 'Single State', desc: 'e.g. Delhi NCR or UP' },
                  { id: 'multi_state', label: 'Multi-State', desc: '2 to 5 States Network' },
                  { id: 'pan_india', label: 'Pan-India', desc: 'National Distribution' }
                ].map(item => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTerritoryScale(item.id as 'single_state' | 'multi_state' | 'pan_india')}
                    className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                      territoryScale === item.id
                        ? 'border-[#6D28D9] bg-[#F5F3FF] text-[#111111] font-bold'
                        : 'border-[#E5DDD0] bg-[#FAF6F0] text-[#52525B] hover:border-[#C4B5FD]'
                    }`}
                  >
                    <div>{item.label}</div>
                    <div className="text-[10px] text-[#71717A] font-normal mt-0.5">{item.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#52525B] block">Distributor Hubs Count</label>
                <div className="grid grid-cols-3 gap-1.5 text-xs">
                  {[
                    { id: '5_15', label: '5–15 Hubs' },
                    { id: '15_50', label: '15–50 Hubs' },
                    { id: '50_plus', label: '50+ Hubs' }
                  ].map(b => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => setDistributorBracket(b.id as '5_15' | '15_50' | '50_plus')}
                      className={`p-2 rounded-lg border text-center transition-colors cursor-pointer ${
                        distributorBracket === b.id
                          ? 'border-[#6D28D9] bg-[#F5F3FF] font-bold text-[#6D28D9]'
                          : 'border-[#E5DDD0] bg-[#FAF6F0] text-[#52525B]'
                      }`}
                    >
                      {b.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#52525B] block">Field Sales Force (Reps)</label>
                <div className="grid grid-cols-3 gap-1.5 text-xs">
                  {[
                    { id: '10_25', label: '10–25 Reps' },
                    { id: '25_100', label: '25–100 Reps' },
                    { id: '100_plus', label: '100+ Reps' }
                  ].map(b => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => setSalesRepsBracket(b.id as '10_25' | '25_100' | '100_plus')}
                      className={`p-2 rounded-lg border text-center transition-colors cursor-pointer ${
                        salesRepsBracket === b.id
                          ? 'border-[#6D28D9] bg-[#F5F3FF] font-bold text-[#6D28D9]'
                          : 'border-[#E5DDD0] bg-[#FAF6F0] text-[#52525B]'
                      }`}
                    >
                      {b.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Step 3: Contact Intake */}
          <form
            onSubmit={handleSubmitQuote}
            className="bg-white rounded-2xl p-5 sm:p-6 border border-[#E5DDD0] shadow-sm space-y-4"
          >
            <div className="flex items-center gap-2.5 pb-3 border-b border-[#EFE8DC]">
              <div className="w-8 h-8 rounded-lg bg-[#F5F3FF] border border-[#DDD6FE] text-[#6D28D9] flex items-center justify-center font-bold text-sm">
                3
              </div>
              <div>
                <h2 className="text-sm sm:text-base font-bold text-[#111111]">Brand & Contact Details</h2>
                <p className="text-xs text-[#71717A]">Direct deployment consultation</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-[#52525B] block mb-1">Your Full Name *</label>
                <div className="relative">
                  <User className="w-3.5 h-3.5 absolute left-3 top-3 text-[#71717A]" />
                  <input
                    type="text"
                    required
                    value={clientName}
                    onChange={e => setClientName(e.target.value)}
                    placeholder="Enterprise Contact Name"
                    className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#FAF6F0] border border-[#E5DDD0] text-xs text-[#111111] focus:border-[#6D28D9] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-[#52525B] block mb-1">Company / Brand Name</label>
                <div className="relative">
                  <Building className="w-3.5 h-3.5 absolute left-3 top-3 text-[#71717A]" />
                  <input
                    type="text"
                    value={companyName}
                    onChange={e => setCompanyName(e.target.value)}
                    placeholder="Enterprise Brand Name"
                    className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#FAF6F0] border border-[#E5DDD0] text-xs text-[#111111] focus:border-[#6D28D9] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-[#52525B] block mb-1">WhatsApp / Mobile Number *</label>
                <div className="relative">
                  <Phone className="w-3.5 h-3.5 absolute left-3 top-3 text-[#71717A]" />
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#FAF6F0] border border-[#E5DDD0] text-xs text-[#111111] focus:border-[#6D28D9] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-[#52525B] block mb-1">Operating City / State</label>
                <div className="relative">
                  <MapPin className="w-3.5 h-3.5 absolute left-3 top-3 text-[#71717A]" />
                  <input
                    type="text"
                    value={cityState}
                    onChange={e => setCityState(e.target.value)}
                    placeholder="e.g. Delhi NCR / Mumbai"
                    className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#FAF6F0] border border-[#E5DDD0] text-xs text-[#111111] focus:border-[#6D28D9] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-[#52525B] block mb-1">
                Specific Packaging & Distribution Requirements
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={e => setNotes(e.target.value)}
                placeholder="Carton to pouch ratios, promotional free schemes, GPS tracking interval..."
                className="w-full p-3 rounded-xl bg-[#FAF6F0] border border-[#E5DDD0] text-xs text-[#111111] focus:border-[#6D28D9] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
              <button
                type="submit"
                className="w-full sm:w-auto flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-xs font-bold transition-colors cursor-pointer shadow-sm"
              >
                <Send className="w-4 h-4" />
                <span>Submit Scope & Request Quote</span>
              </button>

              <button
                type="button"
                onClick={handleShareWhatsAppQuote}
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#FAF6F0] hover:bg-[#F5F3FF] border border-[#DDD6FE] text-[#6D28D9] text-xs font-bold transition-colors cursor-pointer"
              >
                <MessageSquare className="w-4 h-4" />
                <span>Share via WhatsApp</span>
              </button>
            </div>

            {isSubmitted && (
              <div className="p-3.5 rounded-xl bg-[#F5F3FF] border border-[#C4B5FD] text-[#111111] text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#6D28D9] shrink-0" />
                <span>
                  <strong>Requirement Saved!</strong> Your 4-tier scope summary has been logged.
                </span>
              </div>
            )}
          </form>
        </div>

        {/* Right Column: Cream + White + Purple Summary Card */}
        <div className="lg:col-span-5 space-y-6">
          <div className="sticky top-20 space-y-5">
            <div className="bg-white rounded-3xl p-6 text-[#111111] border-2 border-[#DDD6FE] shadow-sm space-y-5">
              <div className="flex items-center justify-between pb-4 border-b border-[#EFE8DC]">
                <div>
                  <span className="text-[11px] uppercase font-bold tracking-wider text-[#6D28D9]">
                    4-Tier Distribution ERP
                  </span>
                  <h3 className="text-lg font-extrabold text-[#111111]">System Scope Summary</h3>
                </div>
                <div className="w-10 h-10 rounded-xl bg-[#F5F3FF] border border-[#DDD6FE] flex items-center justify-center text-[#6D28D9]">
                  <Calculator className="w-5 h-5" />
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[#FAF6F0] border border-[#E5DDD0] space-y-2">
                <div className="flex items-center gap-1.5 text-xs text-[#52525B]">
                  <Clock className="w-3.5 h-3.5 text-[#6D28D9]" />
                  <span>Estimated Deployment Timeline</span>
                </div>
                <div className="flex items-baseline justify-between">
                  <span className="text-2xl font-extrabold font-mono text-[#111111]">
                    {totalDeliveryDays}{' '}
                    <span className="text-xs font-sans font-medium text-[#71717A]">Days Target</span>
                  </span>
                  <span className="text-xs text-[#6D28D9] font-bold">Est: {deliveryFormatted}</span>
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-bold text-[#52525B]">
                  Active Deployment Tiers ({activeTiersCount}):
                </div>
                <div className="space-y-1.5">
                  {tierList
                    .filter(t => scope[t.key])
                    .map(t => (
                      <div
                        key={t.key}
                        className="p-2.5 rounded-xl bg-[#F5F3FF] border border-[#DDD6FE] text-xs flex items-center gap-2 text-[#111111]"
                      >
                        <span className="text-[#6D28D9] shrink-0">{t.icon}</span>
                        <span className="font-semibold">{t.title}</span>
                      </div>
                    ))}
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-[#FAF6F0] border border-[#E5DDD0] text-xs space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[#71717A]">Territory Scope</span>
                  <span className="font-bold text-[#111111] capitalize">
                    {territoryScale.replace('_', ' ')}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#71717A]">Distributor Capacity</span>
                  <span className="font-bold text-[#111111]">{distributorBracket} Hubs</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#71717A]">Sales Force</span>
                  <span className="font-bold text-[#111111]">{salesRepsBracket} Field Reps</span>
                </div>
              </div>
            </div>

            <button
              onClick={() => setActivePage('home')}
              className="w-full py-3 px-4 rounded-xl border border-[#E5DDD0] bg-white hover:bg-[#FAF6F0] text-xs font-bold text-[#111111] flex items-center justify-center gap-2 shadow-sm transition-colors cursor-pointer"
            >
              <span>Back to Home Portal</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#6D28D9]" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
