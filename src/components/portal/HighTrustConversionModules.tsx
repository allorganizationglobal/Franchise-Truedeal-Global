import { useMemo, useState } from 'react';
import {
  Copy,
  Check,
  ArrowRight,
  ChevronDown,
  ShieldCheck,
  Phone,
  Mail,
  Building2,
  Globe2,
  Award,
  X,
  MessageCircle,
  Sparkles,
  FileCheck2
} from 'lucide-react';
import { Currency, FranchisePlan } from '../../types/franchise';
import { formatConvertedPrice, CURRENCY_META } from '../../utils/currency';

const WHATSAPP_DESK = '918091667890';
const FLYER_DISMISS_KEY = 'tdg_sample_flyer_bar_dismissed';

/* -------------------------------------------------------------------------- */
/* MODULE 1: Interactive "First-Client WhatsApp Pitch Generator"              */
/* Placed below the 15-Portal Ecosystem                                       */
/* -------------------------------------------------------------------------- */

const PITCH_VERTICALS = [
  '50+ Country Visas',
  'Overseas Jobs & Recruitment',
  'Enterprise Cybersecurity & VAPT',
  'ISO & Corporate Legal',
  '3D Branding & E-Commerce'
] as const;

type PitchVertical = (typeof PITCH_VERTICALS)[number];

const VERTICAL_DETAILS: Record<
  PitchVertical,
  { hook: string; bullets: string[]; portal: string }
> = {
  '50+ Country Visas': {
    hook: 'planning international travel, study, work, or business visa filing across 50+ countries',
    bullets: [
      'Complete embassy checklist & cover letter drafting',
      'Document verification & biometrics scheduling guidance',
      'Backed by our central global visa advisory desk'
    ],
    portal: 'visa.truedealglobal.com'
  },
  'Overseas Jobs & Recruitment': {
    hook: 'exploring verified overseas career placements or hiring skilled talent for UAE, UK, Canada, Europe & Australia',
    bullets: [
      'International employer & candidate screening coordination',
      'Interview preparation & documentation assistance',
      'Dedicated cross-border recruitment support desk'
    ],
    portal: 'jobs.truedealglobal.com'
  },
  'Enterprise Cybersecurity & VAPT': {
    hook: 'looking to secure business websites, APIs, cloud systems, or meet client security audit requirements',
    bullets: [
      'Full VAPT testing with CVSS risk-rated executive report',
      'OWASP Top 10 findings & developer remediation roadmap',
      'Retest verification led by C|CISO-guided specialists'
    ],
    portal: 'cybersecurity.truedealglobal.com'
  },
  'ISO & Corporate Legal': {
    hook: 'seeking ISO 9001 / 27001 audit readiness packs, company registrations, or corporate compliance documentation',
    bullets: [
      'Clause-by-clause gap analysis & documentation templates',
      'SOP drafting, risk registers & internal audit checklists',
      'Central compliance desk delivery without legal guesswork'
    ],
    portal: 'certification.truedealglobal.com'
  },
  '3D Branding & E-Commerce': {
    hook: 'launching or refreshing a brand identity, commercial ad campaign, or online storefront',
    bullets: [
      '3D logo crest, typography system & brand guidelines',
      'Social campaign creatives & investor pitch deck design',
      'Custom e-commerce catalog & website deployment'
    ],
    portal: 'branding.truedealglobal.com'
  }
};

interface FirstClientPitchGeneratorProps {
  onActivateLicense: () => void;
}

export function FirstClientPitchGenerator({
  onActivateLicense
}: FirstClientPitchGeneratorProps) {
  const [partnerName, setPartnerName] = useState('');
  const [partnerCity, setPartnerCity] = useState('');
  const [vertical, setVertical] = useState<PitchVertical>('50+ Country Visas');
  const [copied, setCopied] = useState(false);

  const pitchText = useMemo(() => {
    const name = partnerName.trim() || '[Your Name]';
    const city = partnerCity.trim() || '[Your City]';
    const detail = VERTICAL_DETAILS[vertical];

    return [
      `Hello! This is ${name} from ${city}, Authorized Partner Desk for TRUEDEAL GLOBAL.`,
      ``,
      `If you or anyone in your network is ${detail.hook}, our central specialist team can handle the complete process end-to-end:`,
      `• ${detail.bullets[0]}`,
      `• ${detail.bullets[1]}`,
      `• ${detail.bullets[2]}`,
      ``,
      `Portal Reference: https://${detail.portal}`,
      ``,
      `Reply "DETAILS" and I will share the exact scope, timeline, and quotation today.`
    ].join('\n');
  }, [partnerName, partnerCity, vertical]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(pitchText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback for restricted clipboard contexts
      const textarea = document.createElement('textarea');
      textarea.value = pitchText;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        setCopied(true);
        setTimeout(() => setCopied(false), 2200);
      } finally {
        document.body.removeChild(textarea);
      }
    }
  };

  return (
    <section
      id="pitch-generator"
      aria-labelledby="pitch-generator-heading"
      className="scroll-mt-24"
    >
      <div className="max-w-4xl mx-auto rounded-2xl border border-amber-500/35 bg-[#0B1120] p-6 sm:p-8 shadow-[0_24px_70px_-24px_rgba(0,0,0,0.85)] text-slate-100 space-y-6">
        {/* Header */}
        <div className="space-y-2 border-b border-white/10 pb-5">
          <div className="text-xs font-sans font-semibold uppercase tracking-[0.14em] text-amber-300">
            First-Client Pitch Simulator · Ready-to-Send WhatsApp Copy
          </div>
          <h2
            id="pitch-generator-heading"
            className="font-display text-2xl sm:text-3xl font-bold leading-tight text-white [text-wrap:balance]"
          >
            Test-Drive Your{' '}
            <span className="bg-gradient-to-r from-amber-200 via-yellow-400 to-amber-500 bg-clip-text text-transparent">
              First Client Pitch
            </span>{' '}
            in 10 Seconds
          </h2>
          <p className="font-sans text-sm text-slate-300 leading-relaxed max-w-2xl">
            Enter your name, city, and a service vertical to preview the exact WhatsApp message our partners send to win B2B and B2C inquiries from day one.
          </p>
        </div>

        {/* Inputs */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <label className="space-y-1.5 block">
            <span className="text-xs font-semibold text-slate-200">Your Name</span>
            <input
              type="text"
              value={partnerName}
              onChange={(e) => setPartnerName(e.target.value)}
              placeholder="e.g., Arjun Mehta"
              className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#060911] border border-amber-500/30 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-400/70"
            />
          </label>

          <label className="space-y-1.5 block">
            <span className="text-xs font-semibold text-slate-200">Your City</span>
            <input
              type="text"
              value={partnerCity}
              onChange={(e) => setPartnerCity(e.target.value)}
              placeholder="e.g., Mumbai / Dubai"
              className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#060911] border border-amber-500/30 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-400/70"
            />
          </label>

          <label className="space-y-1.5 block">
            <span className="text-xs font-semibold text-slate-200">Service Vertical</span>
            <select
              value={vertical}
              onChange={(e) => setVertical(e.target.value as PitchVertical)}
              className="w-full min-h-[44px] px-3 rounded-xl bg-[#060911] border border-amber-500/30 text-sm text-white focus:outline-none focus:ring-2 focus:ring-amber-400/70"
            >
              {PITCH_VERTICALS.map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* Live Output Box */}
        <div className="rounded-xl border border-amber-400/25 bg-[#060911] p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2.5 text-[11px]">
            <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-400">
              <MessageCircle className="w-3.5 h-3.5" />
              <span>Live WhatsApp Pitch Preview</span>
            </span>
            <span className="font-mono text-slate-400">
              {VERTICAL_DETAILS[vertical].portal}
            </span>
          </div>

          <pre
            aria-live="polite"
            className="whitespace-pre-wrap font-sans text-xs sm:text-sm leading-relaxed text-slate-100 select-all"
          >
            {pitchText}
          </pre>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-1">
          <button
            type="button"
            onClick={handleCopy}
            className="min-h-[46px] px-5 py-2.5 rounded-xl border border-amber-400/45 bg-amber-400/10 hover:bg-amber-400/20 text-amber-200 text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-emerald-400" />
                <span className="text-emerald-300">Pitch Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                <span>Copy Pitch Text</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onActivateLicense}
            className="min-h-[46px] px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-300 via-yellow-400 to-amber-500 hover:brightness-110 active:scale-[0.99] text-[#060911] text-sm font-bold tracking-wide shadow-[0_12px_30px_-10px_rgba(245,158,11,0.55)] inline-flex items-center justify-center gap-2 transition-all cursor-pointer whitespace-nowrap"
          >
            <span>Activate My Partner License</span>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </button>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* MODULE 2: Expandable "Compare All 8 Lifetime Franchise Tiers" Matrix       */
/* Placed directly below the Franchise Plans Grid                             */
/* -------------------------------------------------------------------------- */

interface ExpandableEightTierMatrixProps {
  plans: FranchisePlan[];
  currency: Currency;
  onSelectPlan: (planId: string) => void;
}

const TIER_SHORT_META: Record<
  string,
  {
    label: string;
    territory: string;
    portals: string;
    marketingKit: string;
    closingDesk: string;
    validity: string;
  }
> = {
  plan_basic: {
    label: 'Entry / Starter',
    territory: 'Work From Home / Digital',
    portals: '5+ Core Services',
    marketingKit: 'Basic Digital Kit',
    closingDesk: 'Email Support',
    validity: 'Lifetime'
  },
  plan_standard: {
    label: 'Standard',
    territory: 'City / District Rights',
    portals: '20+ Services',
    marketingKit: 'Co-Branded Collateral',
    closingDesk: 'Phone & Email Desk',
    validity: 'Lifetime'
  },
  plan_corporate: {
    label: 'Corporate',
    territory: 'Multi-District Priority',
    portals: 'Expanded Suite',
    marketingKit: 'Premium Suite + Site',
    closingDesk: 'Priority Partner Desk',
    validity: 'Lifetime'
  },
  plan_platinum: {
    label: 'Platinum',
    territory: 'Multi-City / Zonal',
    portals: 'All 15 Portals',
    marketingKit: 'White-Label Kit',
    closingDesk: 'Dedicated Manager',
    validity: 'Lifetime'
  },
  plan_entrepreneur: {
    label: 'State Authority',
    territory: 'State-Level Rights',
    portals: 'All 15 Portals + CRM',
    marketingKit: 'Custom Brand Suite',
    closingDesk: 'Executive Closing Team',
    validity: 'Lifetime'
  },
  plan_retirement: {
    label: 'Legacy',
    territory: 'Premium Territory',
    portals: 'All 15 Portals',
    marketingKit: 'Continuity Brand Pack',
    closingDesk: 'Senior Executive Desk',
    validity: 'Lifetime (Transferable)'
  },
  plan_enterprise: {
    label: 'National / Ent.',
    territory: 'Multi-State / National',
    portals: 'All 15 + Automation',
    marketingKit: 'Full Enterprise Suite',
    closingDesk: 'Dedicated Ops Team',
    validity: 'Lifetime'
  },
  plan_global: {
    label: 'Global Master',
    territory: 'Multi-Country Exclusive',
    portals: 'Full 15-Portal Master',
    marketingKit: 'Global Proposal Kit',
    closingDesk: 'Executive & Compliance',
    validity: 'Lifetime Master'
  }
};

export function ExpandableEightTierMatrix({
  plans,
  currency,
  onSelectPlan
}: ExpandableEightTierMatrixProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <section
      id="compare-all-tiers"
      aria-label="Compare all 8 lifetime franchise tiers"
      className="rounded-2xl border border-amber-500/30 bg-[#0B1120] text-slate-100 shadow-xl overflow-hidden scroll-mt-24"
    >
      <button
        type="button"
        aria-expanded={expanded}
        aria-controls="eight-tier-matrix-panel"
        onClick={() => setExpanded((prev) => !prev)}
        className="w-full px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-left bg-[#060911] hover:bg-[#090F1D] transition-colors cursor-pointer"
      >
        <div className="space-y-1">
          <div className="text-[11px] font-sans font-semibold uppercase tracking-[0.14em] text-amber-300">
            Full Tier Breakdown · {CURRENCY_META[currency].code} Live Sync
          </div>
          <h3 className="font-display text-lg sm:text-2xl font-bold text-white flex items-center gap-2">
            <span>Compare All 8 Tiers Side-by-Side</span>
            <ChevronDown
              className={`w-5 h-5 text-amber-400 transition-transform duration-200 ${
                expanded ? 'rotate-180' : ''
              }`}
            />
          </h3>
        </div>

        <span className="inline-flex items-center self-start sm:self-center gap-2 px-4 py-2 rounded-xl border border-amber-400/40 bg-amber-400/10 text-xs font-bold text-amber-200 whitespace-nowrap shrink-0">
          {expanded ? 'Hide Comparison' : 'Expand Matrix'}
        </span>
      </button>

      {expanded && (
        <div
          id="eight-tier-matrix-panel"
          className="border-t border-amber-500/20 p-4 sm:p-6 space-y-4"
        >
          <p className="text-xs text-slate-300 leading-relaxed">
            Swipe horizontally on smaller screens to inspect every lifetime tier from Entry / Starter ({formatConvertedPrice(2500, currency)}) to Global Master ({formatConvertedPrice(999999, currency)}). Base joining fees are denominated in INR with zero annual royalty.
          </p>

          <div className="overflow-x-auto rounded-xl border border-white/10 bg-[#060911]">
            <table className="w-full min-w-[960px] text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-amber-500/25 bg-[#0F172A]">
                  <th className="sticky left-0 z-10 bg-[#0F172A] px-4 py-3.5 text-[11px] font-bold uppercase tracking-wider text-amber-300 min-w-[185px] border-r border-white/10">
                    Capability / Benefit
                  </th>
                  {plans.map((plan) => {
                    const meta = TIER_SHORT_META[plan.id];
                    return (
                      <th key={plan.id} className="px-3.5 py-3.5 align-top min-w-[125px]">
                        <div className="font-display text-xs font-bold text-white leading-tight">
                          {meta?.label || plan.title}
                        </div>
                        <div className="mt-1 font-mono text-sm font-bold text-amber-300 tabular-nums whitespace-nowrap">
                          {formatConvertedPrice(plan.priceINR, currency)}
                        </div>
                        {currency !== 'INR' && (
                          <div className="font-mono text-[10px] text-slate-400 tabular-nums whitespace-nowrap">
                            ₹{plan.priceINR.toLocaleString('en-IN')}
                          </div>
                        )}
                      </th>
                    );
                  })}
                </tr>
              </thead>

              <tbody className="divide-y divide-white/[0.08]">
                <tr>
                  <td className="sticky left-0 z-10 bg-[#060911] px-4 py-3 font-semibold text-white border-r border-white/10">
                    Deal Commission Rate
                  </td>
                  {plans.map((plan) => (
                    <td key={plan.id} className="px-3.5 py-3 font-semibold text-emerald-400 tabular-nums whitespace-nowrap">
                      {plan.commissionRate.replace(' Commission', '')}
                    </td>
                  ))}
                </tr>

                <tr>
                  <td className="sticky left-0 z-10 bg-[#060911] px-4 py-3 font-semibold text-white border-r border-white/10">
                    Territory Rights
                  </td>
                  {plans.map((plan) => (
                    <td key={plan.id} className="px-3.5 py-3 text-slate-200 leading-snug">
                      {TIER_SHORT_META[plan.id]?.territory || plan.territoryScope}
                    </td>
                  ))}
                </tr>

                <tr>
                  <td className="sticky left-0 z-10 bg-[#060911] px-4 py-3 font-semibold text-white border-r border-white/10">
                    15-Portal Access
                  </td>
                  {plans.map((plan) => (
                    <td key={plan.id} className="px-3.5 py-3 text-slate-200 leading-snug">
                      {TIER_SHORT_META[plan.id]?.portals || 'Multi-Portal'}
                    </td>
                  ))}
                </tr>

                <tr>
                  <td className="sticky left-0 z-10 bg-[#060911] px-4 py-3 font-semibold text-white border-r border-white/10">
                    20% Direct Referral Bonus
                  </td>
                  {plans.map((plan) => (
                    <td key={plan.id} className="px-3.5 py-3 text-amber-300 font-semibold whitespace-nowrap">
                      <span className="inline-flex items-center gap-1">
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span>20% Eligible</span>
                      </span>
                    </td>
                  ))}
                </tr>

                <tr>
                  <td className="sticky left-0 z-10 bg-[#060911] px-4 py-3 font-semibold text-white border-r border-white/10">
                    Co-Branded Marketing Kit
                  </td>
                  {plans.map((plan) => (
                    <td key={plan.id} className="px-3.5 py-3 text-slate-200 leading-snug">
                      {TIER_SHORT_META[plan.id]?.marketingKit || 'Included'}
                    </td>
                  ))}
                </tr>

                <tr>
                  <td className="sticky left-0 z-10 bg-[#060911] px-4 py-3 font-semibold text-white border-r border-white/10">
                    Joint Corporate Closing Desk
                  </td>
                  {plans.map((plan) => (
                    <td key={plan.id} className="px-3.5 py-3 text-slate-200 leading-snug">
                      {TIER_SHORT_META[plan.id]?.closingDesk || 'Partner Support'}
                    </td>
                  ))}
                </tr>

                <tr>
                  <td className="sticky left-0 z-10 bg-[#060911] px-4 py-3 font-semibold text-white border-r border-white/10">
                    Lifetime Validity
                  </td>
                  {plans.map((plan) => (
                    <td key={plan.id} className="px-3.5 py-3 font-semibold text-white leading-snug">
                      {TIER_SHORT_META[plan.id]?.validity || 'Lifetime'}
                    </td>
                  ))}
                </tr>

                <tr>
                  <td className="sticky left-0 z-10 bg-[#060911] px-4 py-3.5 font-semibold text-amber-300 border-r border-white/10">
                    Action
                  </td>
                  {plans.map((plan) => (
                    <td key={plan.id} className="px-3.5 py-3.5">
                      <button
                        type="button"
                        onClick={() => onSelectPlan(plan.id)}
                        className="w-full min-h-[34px] px-3 py-1.5 rounded-lg bg-amber-400/15 hover:bg-amber-400 text-amber-200 hover:text-[#060911] border border-amber-400/35 text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap"
                      >
                        Select Tier
                      </button>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* MODULE 3: "Corporate Leadership & Compliance Vault"                        */
/* Placed right above the Footer                                              */
/* -------------------------------------------------------------------------- */

export function CorporateLeadershipVault() {
  return (
    <section
      id="compliance-vault"
      aria-labelledby="compliance-vault-heading"
      className="rounded-3xl border border-amber-500/30 bg-[#060911] p-6 sm:p-8 lg:p-10 text-slate-100 shadow-2xl scroll-mt-24"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left Column: Corporate Entity, CIN & Governance */}
        <div className="lg:col-span-7 space-y-4">
          <div className="inline-flex items-center gap-2 text-xs font-sans font-semibold uppercase tracking-[0.14em] text-amber-300">
            <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0" />
            <span>Corporate Leadership &amp; Compliance Vault</span>
          </div>

          <h2
            id="compliance-vault-heading"
            className="font-display text-2xl sm:text-3xl font-bold leading-tight text-white [text-wrap:balance]"
          >
            TRUEDEAL GLOBAL{' '}
            <span className="bg-gradient-to-r from-amber-200 via-yellow-400 to-amber-500 bg-clip-text text-transparent">
              OPC PVT. LTD.
            </span>
          </h2>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm font-mono text-slate-200">
            <span className="text-amber-300 font-semibold">Government of India MCA Registered</span>
            <span aria-hidden="true" className="text-slate-500">·</span>
            <span className="tabular-nums font-bold text-white">CIN: U85500UP2023OPC184231</span>
          </div>

          <p className="font-sans text-xs sm:text-sm text-slate-300 leading-relaxed max-w-2xl">
            Enterprise-grade governance led by C|CISO-credentialed leadership with centralized corporate fulfillment across 15 live business portals, written partner agreements, and scheduled Tuesday &amp; Friday bank settlements.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
            {[
              { icon: Award, title: 'C|CISO-Led', sub: 'Enterprise Governance' },
              { icon: Globe2, title: '15 Live Portals', sub: 'Central Fulfillment' },
              { icon: FileCheck2, title: 'Verified Legal', sub: 'Written Agreements' }
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-xl border border-white/10 bg-[#0B1120] p-3 flex items-center gap-2.5"
                >
                  <Icon className="w-4 h-4 text-amber-400 shrink-0" />
                  <div>
                    <div className="text-xs font-bold text-white leading-tight">{item.title}</div>
                    <div className="text-[11px] text-slate-400">{item.sub}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Direct Onboarding Lines & Official Verification */}
        <div className="lg:col-span-5 rounded-2xl border border-amber-500/25 bg-[#0B1120] p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-2 border-b border-white/10 pb-3">
            <Building2 className="w-4 h-4 text-amber-400 shrink-0" />
            <span className="text-xs font-semibold uppercase tracking-[0.12em] text-amber-300">
              Direct Corporate Onboarding Lines
            </span>
          </div>

          <div className="space-y-3">
            <a
              href="tel:+918091667890"
              className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#060911] px-4 py-3 hover:border-amber-400/50 transition-colors group"
            >
              <div className="flex items-center gap-3 min-w-0">
                <Phone className="w-4 h-4 text-amber-400 shrink-0" />
                <div>
                  <div className="font-mono text-sm font-bold text-white group-hover:text-amber-300 tabular-nums">
                    +91-8091667890
                  </div>
                  <div className="text-[11px] text-slate-400">Primary WhatsApp &amp; Partner Desk</div>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-amber-300 shrink-0" />
            </a>

            <a
              href="tel:+919816867890"
              className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#060911] px-4 py-3 hover:border-amber-400/50 transition-colors group"
            >
              <div className="flex items-center gap-3 min-w-0">
                <Phone className="w-4 h-4 text-amber-400 shrink-0" />
                <div>
                  <div className="font-mono text-sm font-bold text-white group-hover:text-amber-300 tabular-nums">
                    +91-9816867890
                  </div>
                  <div className="text-[11px] text-slate-400">Executive Onboarding Hotline</div>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-amber-300 shrink-0" />
            </a>

            <a
              href="mailto:info@truedealglobal.com"
              className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#060911] px-4 py-3 hover:border-amber-400/50 transition-colors group"
            >
              <div className="flex items-center gap-3 min-w-0">
                <Mail className="w-4 h-4 text-amber-400 shrink-0" />
                <div className="min-w-0">
                  <div className="text-sm font-bold text-white group-hover:text-amber-300 truncate">
                    info@truedealglobal.com
                  </div>
                  <div className="text-[11px] text-slate-400">Corporate &amp; Territory Inquiries</div>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-amber-300 shrink-0" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* MODULE 4: Dismissible "Free Custom Sample Flyer" Sticky Lead Bar           */
/* Safe bottom-left/center positioning away from floating WhatsApp widget     */
/* -------------------------------------------------------------------------- */

interface FreeSampleFlyerBarProps {
  visible?: boolean;
  cookieBannerVisible?: boolean;
}

export function FreeSampleFlyerBar({
  visible = true,
  cookieBannerVisible = false
}: FreeSampleFlyerBarProps) {
  const [dismissed, setDismissed] = useState<boolean>(() => {
    try {
      return typeof window !== 'undefined' && sessionStorage.getItem(FLYER_DISMISS_KEY) === '1';
    } catch {
      return false;
    }
  });

  if (!visible || dismissed || cookieBannerVisible) return null;

  const flyerWaUrl = `https://wa.me/${WHATSAPP_DESK}?text=${encodeURIComponent(
    'Hello TRUEDEAL GLOBAL Team, please send me a FREE customized Service Flyer with my Name and City on WhatsApp.\n\nMy Name: \nMy City: '
  )}`;

  const handleDismiss = () => {
    setDismissed(true);
    try {
      sessionStorage.setItem(FLYER_DISMISS_KEY, '1');
    } catch {
      // Ignore storage errors
    }
  };

  return (
    <div
      role="complementary"
      aria-label="Free customized service flyer offer"
      className="fixed bottom-4 left-3 right-[10.75rem] sm:bottom-5 sm:left-5 sm:right-auto z-30 max-w-xl"
    >
      <div className="flex items-center gap-2.5 sm:gap-3 rounded-2xl border border-amber-400/45 bg-[#060911] px-3 py-2.5 sm:px-4 sm:py-3 shadow-[0_18px_45px_-12px_rgba(0,0,0,0.85)]">
        <div className="hidden sm:flex h-8 w-8 items-center justify-center rounded-lg bg-amber-400/15 border border-amber-400/35 text-amber-300 shrink-0">
          <Sparkles className="w-4 h-4" />
        </div>

        <a
          href={flyerWaUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex-1 min-w-0 text-[11px] sm:text-xs font-medium leading-snug text-slate-100 hover:text-amber-200 transition-colors"
        >
          <span className="hidden sm:inline">
            Not ready to register yet?{' '}
            <strong className="font-bold text-amber-300">
              Get a FREE customized Service Flyer with your Name &amp; City on WhatsApp →
            </strong>
          </span>
          <span className="sm:hidden">
            <strong className="font-bold text-amber-300">Free Custom Flyer</strong> on WhatsApp →
          </span>
        </a>

        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Dismiss free flyer bar"
          className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
