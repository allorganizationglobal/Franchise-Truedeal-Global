import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ClipboardCheck,
  ShieldAlert,
  PlaneTakeoff,
  Palette,
  ExternalLink,
  Eye,
  X,
  FileText,
  Building2,
  Landmark,
  CalendarClock,
  Globe2,
  RotateCcw,
  Layers,
  Award
} from 'lucide-react';
import { Currency, FranchisePlan } from '../../types/franchise';
import { formatConvertedPrice, CURRENCY_META } from '../../utils/currency';

/* -------------------------------------------------------------------------- */
/* MODULE 1: Interactive 30-Second Franchise Plan Matcher Quiz                */
/* Placed right above the Franchise Plans Grid                                */
/* -------------------------------------------------------------------------- */

type ProfileAnswer = 'professional' | 'existing_office' | 'investor';
type TerritoryAnswer = 'wfh' | 'city' | 'master';
type FocusAnswer = 'entry' | 'b2b_visa' | 'network';

interface FranchisePlanMatcherQuizProps {
  currency: Currency;
  plans: FranchisePlan[];
  onSelectPlan: (planId: string) => void;
}

const PROFILE_OPTIONS: { id: ProfileAnswer; label: string }[] = [
  { id: 'professional', label: 'Working Professional / Side-Hustle' },
  { id: 'existing_office', label: 'Existing Shop / Travel / Consultancy Office' },
  { id: 'investor', label: 'Regional Investor / Master Agency' }
];

const TERRITORY_OPTIONS: { id: TerritoryAnswer; label: string }[] = [
  { id: 'wfh', label: 'Work From Home / Digital' },
  { id: 'city', label: 'Single City / District' },
  { id: 'master', label: 'State / National / Global Master Rights' }
];

const FOCUS_OPTIONS: { id: FocusAnswer; label: string }[] = [
  { id: 'entry', label: 'Fast Low-Cost Entry (₹2,500)' },
  { id: 'b2b_visa', label: 'High-Margin B2B & Visa Desk' },
  { id: 'network', label: 'Building a Multi-City Partner Network' }
];

function matchBestPlanId(
  profile: ProfileAnswer,
  territory: TerritoryAnswer,
  focus: FocusAnswer
): { planId: string; rationale: string; fitSummary: string } {
  const scoreMap: Record<ProfileAnswer, number> = {
    professional: 0,
    existing_office: 1,
    investor: 2
  };
  const territoryScore: Record<TerritoryAnswer, number> = {
    wfh: 0,
    city: 1,
    master: 2
  };
  const focusScore: Record<FocusAnswer, number> = {
    entry: 0,
    b2b_visa: 1,
    network: 2
  };

  const total = scoreMap[profile] + territoryScore[territory] + focusScore[focus];

  if (focus === 'entry' && territory === 'wfh' && profile === 'professional') {
    return {
      planId: 'plan_basic',
      rationale:
        'Built for low-risk digital entry from home with zero annual royalty and instant access to 5+ core digital service lines.',
      fitSummary: 'Ideal Fast-Start Match'
    };
  }

  if (focus === 'entry' && total <= 2) {
    return {
      planId: 'plan_basic',
      rationale:
        'Keeps upfront outlay minimal while activating your official Partner ID, digital service access, and 20% referral eligibility.',
      fitSummary: 'Lowest Entry Match'
    };
  }

  if (total <= 1 || (profile === 'professional' && territory === 'city' && focus !== 'network')) {
    return {
      planId: 'plan_standard',
      rationale:
        'Unlocks 20+ business service categories including visa documentation, travel, IT, and real estate with district-level rights.',
      fitSummary: 'Most Popular Growth Match'
    };
  }

  if (total === 2 || (focus === 'b2b_visa' && territory === 'wfh' && profile !== 'investor')) {
    return {
      planId: 'plan_standard',
      rationale:
        'Gives you immediate visa documentation, education counseling, and digital fulfillment without the overhead of a master tier.',
      fitSummary: 'Balanced Multi-Service Match'
    };
  }

  if (total === 3) {
    return {
      planId: 'plan_corporate',
      rationale:
        'Designed for existing offices closing higher-ticket B2B mandates across studio production, HR, e-commerce, and custom partner websites.',
      fitSummary: 'High-Margin B2B Match'
    };
  }

  if (total === 4) {
    return {
      planId: 'plan_platinum',
      rationale:
        'Adds white-label operational rights, dedicated account management, and multi-city territory alignment for scaling agencies.',
      fitSummary: 'Multi-City Master Match'
    };
  }

  if (total === 5) {
    return {
      planId: 'plan_entrepreneur',
      rationale:
        'Grants state-level territory authority, CRM automation, and sub-franchise onboarding rights to build a recurring partner network.',
      fitSummary: 'State Authority Match'
    };
  }

  return {
    planId: 'plan_global',
    rationale:
      'Full international master franchise framework across multi-country rights with 75–85% tier commission schedule and executive compliance liaison.',
    fitSummary: 'Global Master Match'
  };
}

export function FranchisePlanMatcherQuiz({
  currency,
  plans,
  onSelectPlan
}: FranchisePlanMatcherQuizProps) {
  const [profile, setProfile] = useState<ProfileAnswer>('existing_office');
  const [territory, setTerritory] = useState<TerritoryAnswer>('city');
  const [focus, setFocus] = useState<FocusAnswer>('b2b_visa');

  const recommendation = useMemo(() => {
    const match = matchBestPlanId(profile, territory, focus);
    const plan = plans.find((p) => p.id === match.planId) || plans[1] || plans[0];
    return { ...match, plan };
  }, [profile, territory, focus, plans]);

  const matchedPlan = recommendation.plan;

  const handleReset = () => {
    setProfile('professional');
    setTerritory('wfh');
    setFocus('entry');
  };

  if (!matchedPlan) return null;

  const formattedFee = formatConvertedPrice(matchedPlan.priceINR, currency);
  const inrNote =
    currency === 'INR'
      ? 'One-time joining fee · Zero annual royalty'
      : `Indicative ${CURRENCY_META[currency].code} equivalent (Base: ₹${matchedPlan.priceINR.toLocaleString('en-IN')} INR)`;

  return (
    <section
      id="plan-matcher"
      aria-labelledby="plan-matcher-heading"
      className="scroll-mt-24"
    >
      <div className="max-w-4xl mx-auto rounded-2xl border border-amber-500/35 bg-[#0B1120] p-6 sm:p-8 shadow-[0_24px_70px_-24px_rgba(0,0,0,0.85)] text-slate-100 space-y-7">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-white/10 pb-5">
          <div className="space-y-2 max-w-2xl">
            <div className="text-xs font-sans font-semibold tracking-[0.14em] uppercase text-amber-300">
              Interactive Tier Selector · 30-Second Matcher
            </div>
            <h2
              id="plan-matcher-heading"
              className="font-display text-2xl sm:text-3xl font-bold leading-tight text-white [text-wrap:balance]"
            >
              Find Your Best-Fit{' '}
              <span className="bg-gradient-to-r from-amber-200 via-yellow-400 to-amber-500 bg-clip-text text-transparent">
                Franchise Plan
              </span>
            </h2>
            <p className="font-sans text-sm text-slate-300 leading-relaxed">
              Answer three quick questions to match your profile, territory ambition, and primary business focus to the right TRUEDEAL GLOBAL tier.
            </p>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="self-start sm:self-end inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-amber-300 transition-colors cursor-pointer whitespace-nowrap shrink-0 px-3 py-1.5 rounded-lg border border-white/15 hover:border-amber-400/40"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>

        {/* 3 Questions */}
        <div className="space-y-6">
          {/* Q1 */}
          <div className="space-y-2.5">
            <div className="text-xs font-sans font-semibold text-slate-200">
              <span className="text-amber-400 tabular-nums mr-1.5">01.</span>
              Your Current Profile
            </div>
            <div className="flex flex-wrap gap-2.5" role="group" aria-label="Your Current Profile">
              {PROFILE_OPTIONS.map((opt) => {
                const active = profile === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setProfile(opt.id)}
                    className={`min-h-[42px] px-4 py-2 rounded-xl text-xs sm:text-[13px] font-semibold transition-all duration-150 cursor-pointer border text-left sm:whitespace-nowrap ${
                      active
                        ? 'bg-amber-400 border-amber-300 text-[#060911] shadow-[0_8px_24px_-10px_rgba(245,158,11,0.7)]'
                        : 'bg-[#060911] border-white/15 text-slate-200 hover:border-amber-400/50 hover:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Q2 */}
          <div className="space-y-2.5">
            <div className="text-xs font-sans font-semibold text-slate-200">
              <span className="text-amber-400 tabular-nums mr-1.5">02.</span>
              Preferred Territory Scope
            </div>
            <div className="flex flex-wrap gap-2.5" role="group" aria-label="Preferred Territory Scope">
              {TERRITORY_OPTIONS.map((opt) => {
                const active = territory === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setTerritory(opt.id)}
                    className={`min-h-[42px] px-4 py-2 rounded-xl text-xs sm:text-[13px] font-semibold transition-all duration-150 cursor-pointer border text-left sm:whitespace-nowrap ${
                      active
                        ? 'bg-amber-400 border-amber-300 text-[#060911] shadow-[0_8px_24px_-10px_rgba(245,158,11,0.7)]'
                        : 'bg-[#060911] border-white/15 text-slate-200 hover:border-amber-400/50 hover:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Q3 */}
          <div className="space-y-2.5">
            <div className="text-xs font-sans font-semibold text-slate-200">
              <span className="text-amber-400 tabular-nums mr-1.5">03.</span>
              Primary Focus
            </div>
            <div className="flex flex-wrap gap-2.5" role="group" aria-label="Primary Focus">
              {FOCUS_OPTIONS.map((opt) => {
                const active = focus === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setFocus(opt.id)}
                    className={`min-h-[42px] px-4 py-2 rounded-xl text-xs sm:text-[13px] font-semibold transition-all duration-150 cursor-pointer border text-left sm:whitespace-nowrap ${
                      active
                        ? 'bg-amber-400 border-amber-300 text-[#060911] shadow-[0_8px_24px_-10px_rgba(245,158,11,0.7)]'
                        : 'bg-[#060911] border-white/15 text-slate-200 hover:border-amber-400/50 hover:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Dynamic Recommendation Output (Single-level elevation separated via hairline divider & background shift) */}
        <div
          aria-live="polite"
          className="rounded-xl bg-[#060911] border-t border-amber-400/40 p-5 sm:p-6 space-y-5"
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-5">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold text-amber-300">
                <span>{recommendation.fitSummary}</span>
                <span aria-hidden="true" className="text-amber-500/60">·</span>
                <span className="text-slate-300">{matchedPlan.territoryScope}</span>
              </div>
              <h3 className="font-display text-2xl sm:text-3xl font-bold text-white">
                {matchedPlan.title}
              </h3>
              <p className="font-sans text-xs sm:text-sm text-slate-300 max-w-xl leading-relaxed">
                {recommendation.rationale}
              </p>
            </div>

            <div className="md:text-right shrink-0 space-y-1">
              <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                Recommended Joining Fee
              </div>
              <div className="font-sans text-3xl sm:text-4xl font-bold tabular-nums text-amber-300 whitespace-nowrap">
                {formattedFee}
              </div>
              <div className="text-[11px] text-slate-400 tabular-nums">{inrNote}</div>
            </div>
          </div>

          {/* Commission, Referral Eligibility & Privileges */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
            <div className="md:col-span-7 space-y-2.5">
              <div className="text-xs font-semibold text-amber-300 uppercase tracking-[0.1em]">
                Key Included Privileges
              </div>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 text-xs text-slate-200">
                {matchedPlan.features.slice(0, 6).map((feature) => (
                  <li key={feature} className="flex items-start gap-2">
                    <Check className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                    <span className="leading-snug">{feature}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="md:col-span-5 flex flex-col justify-between gap-4 md:border-l md:border-white/10 md:pl-5">
              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-400">Tier Commission Rate</span>
                  <span className="font-bold text-white tabular-nums">{matchedPlan.commissionRate}</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-400">Direct Referral Bonus</span>
                  <span className="font-bold text-emerald-400 tabular-nums">20% Eligible</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-400">Payout Schedule</span>
                  <span className="font-semibold text-slate-200">Tue &amp; Fri Weekly</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onSelectPlan(matchedPlan.id)}
                className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-amber-300 via-yellow-400 to-amber-500 hover:brightness-110 active:scale-[0.99] text-[#060911] text-sm font-bold tracking-wide shadow-[0_12px_30px_-10px_rgba(245,158,11,0.55)] transition-all cursor-pointer whitespace-nowrap"
              >
                <span>Select Recommended Plan</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* MODULE 2: Inside the Corporate Desk — Sample Client Deliverables           */
/* Placed below the 15-Portal Ecosystem                                       */
/* -------------------------------------------------------------------------- */

interface DeliverableSpecimen {
  id: string;
  index: string;
  title: string;
  domain: string;
  url: string;
  turnaround: string;
  category: string;
  summary: string;
  includedItems: string[];
  partnerInput: string;
  accentClass: string;
  icon: React.ComponentType<{ className?: string }>;
}

const DELIVERABLE_SPECIMENS: DeliverableSpecimen[] = [
  {
    id: 'spec-iso',
    index: 'Specimen 01',
    title: 'ISO 9001 & 27001 Certification Audit Pack',
    domain: 'certification.truedealglobal.com',
    url: 'https://certification.truedealglobal.com',
    turnaround: '7–14 Business Days',
    category: 'Compliance & Audit Advisory',
    summary:
      'Client-ready documentation kit prepared by our central quality & security consultants to streamline third-party audit preparation.',
    includedItems: [
      'Gap Assessment Matrix (Clauses 4 through 10)',
      'Statement of Applicability (SoA) & Risk Register',
      'Mandatory SOP Templates & Document Control Log',
      'Internal Audit Checklist & Corrective Action Tracker'
    ],
    partnerInput: 'Client business profile, headcount & operational scope brief',
    accentClass: 'text-amber-300',
    icon: ClipboardCheck
  },
  {
    id: 'spec-cyber',
    index: 'Specimen 02',
    title: 'Enterprise Cybersecurity & VAPT Executive Report',
    domain: 'cybersecurity.truedealglobal.com',
    url: 'https://cybersecurity.truedealglobal.com',
    turnaround: '5–10 Business Days',
    category: 'Enterprise IT & Security',
    summary:
      'Board-level vulnerability assessment and penetration testing dossier combining executive risk posture with developer remediation steps.',
    includedItems: [
      'CVSS Risk Scoring Breakdown (Critical to Low)',
      'OWASP Top 10 & API Endpoint Findings Matrix',
      'Proof-of-Concept Evidence & Patch Verification',
      'Executive CISO Remediation Roadmap (30/60/90 Days)'
    ],
    partnerInput: 'Authorized target scope & written client testing consent',
    accentClass: 'text-sky-300',
    icon: ShieldAlert
  },
  {
    id: 'spec-visa',
    index: 'Specimen 03',
    title: '50+ Country Visa File & Embassy Checklist',
    domain: 'visa.truedealglobal.com',
    url: 'https://visa.truedealglobal.com',
    turnaround: '2–5 Business Days',
    category: 'Global Mobility & Visas',
    summary:
      'Complete submission-ready dossier reviewed against destination embassy requirements for work, study, tourist, and business travel.',
    includedItems: [
      'Country-Specific Embassy Checklist & Form Drafting',
      'Tailored Cover Letter & Day-by-Day Itinerary Pack',
      'Financial Sponsorship & Proof-of-Funds Formatting',
      'Biometrics Scheduling & Pre-Interview Brief Sheet'
    ],
    partnerInput: 'Applicant passport scan, travel dates & supporting proofs',
    accentClass: 'text-emerald-300',
    icon: PlaneTakeoff
  },
  {
    id: 'spec-brand',
    index: 'Specimen 04',
    title: '3D Brand Identity & Commercial Ad Kit',
    domain: 'branding.truedealglobal.com',
    url: 'https://branding.truedealglobal.com',
    turnaround: '5–8 Business Days',
    category: 'Branding & Media Studio',
    summary:
      'Cohesive visual identity system and campaign launch assets ready for print, digital storefronts, pitch decks, and social ads.',
    includedItems: [
      'Primary Monogram, 3D Crest & Lockup Variants',
      'Typography System, Color Palette & Brand Guidelines',
      'Social Campaign Creatives & Banner Templates',
      'Executive Pitch Deck & Corporate Stationery Layout'
    ],
    partnerInput: 'Brand name, target audience & style direction questionnaire',
    accentClass: 'text-amber-200',
    icon: Palette
  }
];

function SpecimenDocumentMock({ id }: { id: string }) {
  return (
    <div className="relative h-44 w-full overflow-hidden rounded-xl border border-amber-500/20 bg-[#060911] p-4 select-none">
      {/* Subtle diagonal SPECIMEN print stamp inside the preview frame */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center"
      >
        <span className="-rotate-12 border border-amber-400/25 px-3 py-1 font-sans text-[11px] font-bold uppercase tracking-[0.28em] text-amber-300/25">
          Sample Deliverable
        </span>
      </div>

      {id === 'spec-iso' && (
        <div className="relative z-10 flex h-full flex-col justify-between text-[10px]">
          <div className="flex items-center justify-between border-b border-white/10 pb-2">
            <span className="font-bold text-amber-300 uppercase tracking-wider">Audit Readiness Pack</span>
            <span className="font-mono text-slate-400 tabular-nums">9001 / 27001</span>
          </div>
          <div className="space-y-2 py-2">
            {[
              { label: 'Clause 4–6 Context & Risk', pct: '92%' },
              { label: 'Clause 7–8 Operations & SoA', pct: '88%' },
              { label: 'Clause 9–10 Internal Audit', pct: '100%' }
            ].map((row) => (
              <div key={row.label} className="space-y-1">
                <div className="flex justify-between text-slate-300">
                  <span>{row.label}</span>
                  <span className="font-mono text-amber-200 tabular-nums">{row.pct}</span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-amber-500 to-yellow-300"
                    style={{ width: row.pct }}
                  />
                </div>
              </div>
            ))}
          </div>
          <div className="flex items-center justify-between border-t border-white/10 pt-2 text-[9px] text-slate-400">
            <span>Central Compliance Desk</span>
            <span className="text-emerald-400 font-semibold">Client Ready PDF</span>
          </div>
        </div>
      )}

      {id === 'spec-cyber' && (
        <div className="relative z-10 flex h-full flex-col justify-between text-[10px]">
          <div className="flex items-center justify-between border-b border-white/10 pb-2">
            <span className="font-bold text-sky-300 uppercase tracking-wider">VAPT Executive Summary</span>
            <span className="font-mono text-slate-400 tabular-nums">CVSS 3.1</span>
          </div>
          <div className="grid grid-cols-4 gap-2 py-2 text-center">
            {[
              { label: 'Crit', count: '0', color: 'text-emerald-300 border-emerald-500/30' },
              { label: 'High', count: '2', color: 'text-amber-300 border-amber-500/30' },
              { label: 'Med', count: '5', color: 'text-sky-300 border-sky-500/30' },
              { label: 'Low', count: '9', color: 'text-slate-300 border-white/15' }
            ].map((cell) => (
              <div key={cell.label} className={`rounded-lg border ${cell.color} bg-white/[0.03] py-1.5`}>
                <div className="font-mono text-sm font-bold tabular-nums">{cell.count}</div>
                <div className="text-[9px] text-slate-400">{cell.label}</div>
              </div>
            ))}
          </div>
          <div className="space-y-1">
            <div className="h-1.5 w-full rounded bg-white/10" />
            <div className="h-1.5 w-4/5 rounded bg-sky-400/35" />
          </div>
          <div className="flex items-center justify-between border-t border-white/10 pt-2 text-[9px] text-slate-400">
            <span>SOC &amp; Remediation Matrix</span>
            <span className="text-sky-300 font-semibold">Retest Included</span>
          </div>
        </div>
      )}

      {id === 'spec-visa' && (
        <div className="relative z-10 flex h-full flex-col justify-between text-[10px]">
          <div className="flex items-center justify-between border-b border-white/10 pb-2">
            <span className="font-bold text-emerald-300 uppercase tracking-wider">Embassy File Checklist</span>
            <span className="font-mono text-slate-400 tabular-nums">50+ Countries</span>
          </div>
          <div className="space-y-1.5 py-2">
            {[
              'Passport & Biometrics Slot Brief',
              'Drafted Embassy Cover Letter',
              'Verified Itinerary & Insurance',
              'Sponsorship & Bank Proof Pack'
            ].map((item) => (
              <div key={item} className="flex items-center gap-2 text-slate-200">
                <CheckCircle2 className="w-3 h-3 text-emerald-400 shrink-0" />
                <span className="truncate">{item}</span>
              </div>
            ))}
          </div>
          <div className="flex items-center justify-between border-t border-white/10 pt-2 text-[9px] text-slate-400">
            <span>Documentation Advisory</span>
            <span className="text-emerald-400 font-semibold">Verified Format</span>
          </div>
        </div>
      )}

      {id === 'spec-brand' && (
        <div className="relative z-10 flex h-full flex-col justify-between text-[10px]">
          <div className="flex items-center justify-between border-b border-white/10 pb-2">
            <span className="font-bold text-amber-200 uppercase tracking-wider">Brand System Artboard</span>
            <span className="font-mono text-slate-400">SVG / AI / MP4</span>
          </div>
          <div className="grid grid-cols-5 gap-2 py-2 items-center">
            <div className="col-span-2 flex h-16 items-center justify-center rounded-lg border border-amber-400/35 bg-gradient-to-br from-[#0F172A] to-[#1E1B10]">
              <span className="font-display text-lg font-bold tracking-wider bg-gradient-to-r from-amber-200 via-yellow-400 to-amber-500 bg-clip-text text-transparent">
                TDG
              </span>
            </div>
            <div className="col-span-3 space-y-2">
              <div className="flex gap-1.5">
                <span className="h-6 flex-1 rounded bg-[#060911] border border-white/20" />
                <span className="h-6 flex-1 rounded bg-[#D4AF37]" />
                <span className="h-6 flex-1 rounded bg-[#F59E0B]" />
                <span className="h-6 flex-1 rounded bg-[#E2E8F0]" />
              </div>
              <div className="space-y-1">
                <div className="text-[11px] font-display font-bold text-white leading-none">Aa Bb Cc</div>
                <div className="text-[9px] text-slate-400">Display · Body · Deck Grid</div>
              </div>
            </div>
          </div>
          <div className="flex items-center justify-between border-t border-white/10 pt-2 text-[9px] text-slate-400">
            <span>Commercial Launch Kit</span>
            <span className="text-amber-300 font-semibold">Print &amp; Social</span>
          </div>
        </div>
      )}
    </div>
  );
}

export function CorporateDeliverablesSection() {
  const [activeSpecimen, setActiveSpecimen] = useState<DeliverableSpecimen | null>(null);

  return (
    <section
      id="sample-deliverables"
      aria-labelledby="sample-deliverables-heading"
      className="rounded-3xl border border-amber-500/25 bg-[#060911] p-6 sm:p-8 lg:p-10 text-slate-100 shadow-2xl space-y-8 scroll-mt-24"
    >
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-white/10 pb-6">
        <div className="space-y-2 max-w-3xl">
          <div className="text-xs font-sans font-semibold uppercase tracking-[0.15em] text-amber-300">
            Inside the Corporate Desk · Fulfillment Transparency
          </div>
          <h2
            id="sample-deliverables-heading"
            className="font-display text-2xl sm:text-4xl font-bold leading-tight text-white [text-wrap:balance]"
          >
            Sample Client{' '}
            <span className="bg-gradient-to-r from-amber-200 via-yellow-400 to-amber-500 bg-clip-text text-transparent">
              Deliverables
            </span>
          </h2>
          <p className="font-sans text-sm sm:text-base text-slate-300 leading-relaxed">
            You bring the client relationship—our central specialists produce institutional-grade documentation, technical audits, visa packs, and brand kits ready to hand over under your partner desk.
          </p>
        </div>
        <div className="text-xs text-slate-400 shrink-0 lg:text-right">
          Illustrative specimen layouts · Client deliverables customized per order
        </div>
      </div>

      {/* 4-Column Responsive Preview Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch">
        {DELIVERABLE_SPECIMENS.map((spec) => {
          const Icon = spec.icon;
          return (
            <article
              key={spec.id}
              className="flex flex-col justify-between rounded-2xl border border-amber-500/20 bg-[#0B1120] p-4 transition-all duration-200 hover:-translate-y-1 hover:border-amber-400/50 space-y-4"
            >
              <div className="space-y-4">
                <SpecimenDocumentMock id={spec.id} />

                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 text-[11px] text-slate-400">
                    <span className="font-semibold text-amber-300">{spec.index}</span>
                    <span className="tabular-nums">{spec.turnaround}</span>
                  </div>

                  <h3 className="font-display text-base font-bold text-white leading-snug">
                    {spec.title}
                  </h3>

                  <div className="flex items-center gap-1.5 text-[11px] text-slate-400 font-mono truncate">
                    <Icon className={`w-3.5 h-3.5 shrink-0 ${spec.accentClass}`} />
                    <span className="truncate">{spec.domain}</span>
                  </div>

                  <p className="font-sans text-xs text-slate-300 leading-relaxed">
                    {spec.summary}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setActiveSpecimen(spec)}
                  className="flex-1 min-h-[38px] inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-amber-400/15 hover:bg-amber-400 text-amber-200 hover:text-[#060911] border border-amber-400/35 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Eye className="w-3.5 h-3.5 shrink-0" />
                  <span>Inspect Pack</span>
                </button>
                <a
                  href={spec.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Open ${spec.domain}`}
                  className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-lg border border-white/15 bg-[#060911] text-slate-300 hover:text-amber-300 hover:border-amber-400/40 transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </article>
          );
        })}
      </div>

      {/* Specimen Preview Modal */}
      {activeSpecimen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="specimen-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4"
          onClick={() => setActiveSpecimen(null)}
        >
          <div
            className="w-full max-w-xl rounded-2xl border border-amber-400/40 bg-[#0B1120] p-6 sm:p-8 text-slate-100 shadow-2xl space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
              <div className="space-y-1">
                <div className="text-xs font-semibold text-amber-300">
                  {activeSpecimen.index} · {activeSpecimen.category}
                </div>
                <h3
                  id="specimen-modal-title"
                  className="font-display text-xl sm:text-2xl font-bold text-white"
                >
                  {activeSpecimen.title}
                </h3>
                <div className="text-xs font-mono text-slate-400">{activeSpecimen.domain}</div>
              </div>
              <button
                type="button"
                aria-label="Close specimen preview"
                onClick={() => setActiveSpecimen(null)}
                className="p-2 rounded-lg border border-white/15 text-slate-300 hover:text-white hover:border-amber-400/40 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <SpecimenDocumentMock id={activeSpecimen.id} />

            <div className="space-y-3">
              <div className="text-xs font-semibold uppercase tracking-wider text-amber-300">
                What Our Central Desk Delivers
              </div>
              <ul className="space-y-2 text-xs sm:text-sm text-slate-200">
                {activeSpecimen.includedItems.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-xl bg-[#060911] p-4 border border-white/10 text-xs">
              <div>
                <div className="text-slate-400">Partner Submits</div>
                <div className="mt-0.5 font-semibold text-white">{activeSpecimen.partnerInput}</div>
              </div>
              <div>
                <div className="text-slate-400">Typical Turnaround</div>
                <div className="mt-0.5 font-semibold text-amber-300 tabular-nums">
                  {activeSpecimen.turnaround}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
              <button
                type="button"
                onClick={() => setActiveSpecimen(null)}
                className="px-4 py-2.5 rounded-xl border border-white/15 text-xs font-semibold text-slate-200 hover:bg-white/5 cursor-pointer"
              >
                Close
              </button>
              <a
                href={activeSpecimen.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-300 via-yellow-400 to-amber-500 text-[#060911] text-xs font-bold hover:brightness-110 transition-all whitespace-nowrap"
              >
                <span>Visit Live Portal</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* MODULE 3: Transparent Twice-Weekly IMPS & SWIFT Payout Ledger Visualizer   */
/* Placed right after Sample Client Deliverables                              */
/* -------------------------------------------------------------------------- */

interface PayoutLedgerVisualizerSectionProps {
  currency: Currency;
}

type PayoutRailMode = 'india' | 'global';

interface SampleTierDeal {
  id: string;
  label: string;
  commissionPct: number;
  dealValueINR: number;
  subPartnerFeeINR: number;
  serviceExample: string;
}

const SAMPLE_DEALS: SampleTierDeal[] = [
  {
    id: 'standard',
    label: 'Standard (25%)',
    commissionPct: 25,
    dealValueINR: 28000,
    subPartnerFeeINR: 4999,
    serviceExample: 'International Visa File + Website Setup'
  },
  {
    id: 'corporate',
    label: 'Corporate (35%)',
    commissionPct: 35,
    dealValueINR: 75000,
    subPartnerFeeINR: 14999,
    serviceExample: 'Enterprise VAPT Audit & Brand Kit'
  },
  {
    id: 'platinum',
    label: 'Platinum (45%)',
    commissionPct: 45,
    dealValueINR: 140000,
    subPartnerFeeINR: 49999,
    serviceExample: 'Multi-Site Cybersecurity & ERP Retainer'
  }
];

export function PayoutLedgerVisualizerSection({
  currency
}: PayoutLedgerVisualizerSectionProps) {
  const [rail, setRail] = useState<PayoutRailMode>(currency === 'INR' ? 'india' : 'global');
  const [dealId, setDealId] = useState<string>('corporate');

  const selectedDeal = SAMPLE_DEALS.find((d) => d.id === dealId) || SAMPLE_DEALS[1];
  const commissionINR = Math.round((selectedDeal.dealValueINR * selectedDeal.commissionPct) / 100);
  const referralBonusINR = Math.round(selectedDeal.subPartnerFeeINR * 0.2);
  const totalSettlementINR = commissionINR + referralBonusINR;

  const steps = [
    {
      num: '01',
      icon: FileText,
      title: 'Client Order Logged',
      desc: 'Partner submits client brief, service vertical, and invoice confirmation through the official portal with a unique tracking ID.',
      meta: 'Order ID & Invoice Verified'
    },
    {
      num: '02',
      icon: Building2,
      title: 'Central Corporate Desk Completes Delivery',
      desc: 'Our specialist teams at India HQ execute the deliverable—certification packs, VAPT reports, visa dossiers, or brand kits—and clear settlement.',
      meta: 'Full Backend Fulfillment'
    },
    {
      num: '03',
      icon: Landmark,
      title: 'Commission & 20% Referral Bonus Disbursed',
      desc: 'Approved partner margins and 20% direct referral bonuses settle every Tuesday & Friday via IMPS/NEFT (India) or SWIFT (UAE, UK, USA, Canada & Global).',
      meta: 'Every Tuesday & Friday'
    }
  ];

  return (
    <section
      id="payout-ledger"
      aria-labelledby="payout-ledger-heading"
      className="rounded-3xl border border-amber-500/25 bg-[#060911] p-6 sm:p-8 lg:p-10 text-slate-100 shadow-2xl space-y-8 scroll-mt-24"
    >
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-white/10 pb-6">
        <div className="space-y-2 max-w-3xl">
          <div className="text-xs font-sans font-semibold uppercase tracking-[0.15em] text-amber-300">
            Settlement Architecture · Tuesday &amp; Friday Payout Cycle
          </div>
          <h2
            id="payout-ledger-heading"
            className="font-display text-2xl sm:text-4xl font-bold leading-tight text-white [text-wrap:balance]"
          >
            Twice-Weekly{' '}
            <span className="bg-gradient-to-r from-amber-200 via-yellow-400 to-amber-500 bg-clip-text text-transparent">
              IMPS &amp; SWIFT Payout Ledger
            </span>
          </h2>
          <p className="font-sans text-sm sm:text-base text-slate-300 leading-relaxed">
            Every realized client order follows a clear three-stage path from order logging to direct bank settlement—with zero manual chasing and itemized payout statements.
          </p>
        </div>

        {/* Interactive Settlement Rail Toggle */}
        <div
          role="group"
          aria-label="Select payout bank rail"
          className="flex items-center gap-1.5 rounded-xl border border-white/15 bg-[#0B1120] p-1 self-start lg:self-end shrink-0"
        >
          <button
            type="button"
            aria-pressed={rail === 'india'}
            onClick={() => setRail('india')}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              rail === 'india'
                ? 'bg-amber-400 text-[#060911]'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            India · IMPS / NEFT
          </button>
          <button
            type="button"
            aria-pressed={rail === 'global'}
            onClick={() => setRail('global')}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              rail === 'global'
                ? 'bg-amber-400 text-[#060911]'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Global · SWIFT Wire
          </button>
        </div>
      </div>

      {/* 3-Step Horizontal Flow Diagram */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 relative">
        {steps.map((step, idx) => {
          const Icon = step.icon;
          return (
            <div key={step.num} className="relative flex flex-col">
              <div className="flex-1 rounded-2xl border border-amber-500/20 bg-[#0B1120] p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-amber-400/35 bg-amber-400/10 text-amber-300">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="font-display text-2xl font-bold tabular-nums text-amber-400/70">
                    {step.num}
                  </span>
                </div>
                <div className="space-y-2">
                  <h3 className="font-display text-lg font-bold text-white leading-snug">
                    {step.title}
                  </h3>
                  <p className="font-sans text-xs sm:text-sm text-slate-300 leading-relaxed">
                    {step.desc}
                  </p>
                </div>
                <div className="pt-3 border-t border-white/10 text-[11px] font-semibold text-amber-300">
                  {step.meta}
                </div>
              </div>

              {/* Subtle connector arrow between cards on desktop */}
              {idx < steps.length - 1 && (
                <div
                  aria-hidden="true"
                  className="hidden lg:flex absolute -right-4 top-1/2 -translate-y-1/2 z-10 h-8 w-8 items-center justify-center rounded-full border border-amber-400/40 bg-[#060911] text-amber-300 shadow-lg"
                >
                  <ArrowRight className="w-4 h-4" />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Compact Specimen Payout Breakdown Card */}
      <div className="rounded-2xl border border-amber-500/30 bg-[#0B1120] p-5 sm:p-7 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-5">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-300">
              <Layers className="w-3.5 h-3.5" />
              <span>Specimen Payout Statement</span>
              <span aria-hidden="true" className="text-amber-500/50">·</span>
              <span className="text-slate-300">
                {rail === 'india' ? 'IMPS / NEFT Settlement' : 'International SWIFT Wire'}
              </span>
            </div>
            <h3 className="font-display text-xl font-bold text-white">
              Illustrative Tuesday / Friday Batch Breakdown
            </h3>
          </div>

          {/* Tier Deal Switcher */}
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Select illustrative partner tier">
            {SAMPLE_DEALS.map((d) => {
              const active = d.id === dealId;
              return (
                <button
                  key={d.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setDealId(d.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer border whitespace-nowrap ${
                    active
                      ? 'bg-amber-400/20 border-amber-400 text-amber-200'
                      : 'bg-[#060911] border-white/10 text-slate-300 hover:border-amber-400/40'
                  }`}
                >
                  {d.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Itemized Ledger Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-white/10 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                <th className="py-2.5 pr-4">Ledger Entry</th>
                <th className="py-2.5 pr-4">Basis</th>
                <th className="py-2.5 text-right whitespace-nowrap">Amount ({CURRENCY_META[currency].code})</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.07]">
              <tr>
                <td className="py-3 pr-4">
                  <div className="font-semibold text-white">Client Order Invoice (Cleared)</div>
                  <div className="text-[11px] text-slate-400">{selectedDeal.serviceExample}</div>
                </td>
                <td className="py-3 pr-4 text-xs text-slate-300">Realized Client Billing</td>
                <td className="py-3 text-right font-mono font-semibold text-slate-200 tabular-nums whitespace-nowrap">
                  {formatConvertedPrice(selectedDeal.dealValueINR, currency)}
                </td>
              </tr>
              <tr>
                <td className="py-3 pr-4">
                  <div className="font-semibold text-white">Partner Service Commission</div>
                  <div className="text-[11px] text-slate-400">Central fulfillment deducted upstream</div>
                </td>
                <td className="py-3 pr-4 text-xs text-amber-300 tabular-nums font-semibold">
                  {selectedDeal.commissionPct}% Tier Rate
                </td>
                <td className="py-3 text-right font-mono font-bold text-amber-300 tabular-nums whitespace-nowrap">
                  {formatConvertedPrice(commissionINR, currency)}
                </td>
              </tr>
              <tr>
                <td className="py-3 pr-4">
                  <div className="font-semibold text-white">Direct Sub-Partner Referral Bonus</div>
                  <div className="text-[11px] text-slate-400">
                    When onboarding 1 partner ({formatConvertedPrice(selectedDeal.subPartnerFeeINR, currency)} tier)
                  </div>
                </td>
                <td className="py-3 pr-4 text-xs text-emerald-400 tabular-nums font-semibold">
                  20% Direct Bonus
                </td>
                <td className="py-3 text-right font-mono font-bold text-emerald-400 tabular-nums whitespace-nowrap">
                  {formatConvertedPrice(referralBonusINR, currency)}
                </td>
              </tr>
            </tbody>
            <tfoot>
              <tr className="border-t border-amber-400/35">
                <td className="pt-4 pr-4" colSpan={2}>
                  <div className="font-display text-base font-bold text-white">
                    Total Illustrative Batch Disbursement
                  </div>
                  <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <CalendarClock className="w-3 h-3 text-amber-300" />
                      Tuesday &amp; Friday Settlement Window
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Globe2 className="w-3 h-3 text-amber-300" />
                      {rail === 'india'
                        ? 'Bank of Baroda Corporate A/C · IMPS / NEFT'
                        : 'SWIFT Wire · UAE, UK, USA, Canada & Global'}
                    </span>
                  </div>
                </td>
                <td className="pt-4 text-right font-mono text-xl sm:text-2xl font-bold text-amber-300 tabular-nums whitespace-nowrap">
                  {formatConvertedPrice(totalSettlementINR, currency)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-3 border-t border-white/10 text-[11px] text-slate-400">
          <div className="inline-flex items-center gap-1.5">
            <Award className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span>
              Figures above are an illustrative ledger example on verified, cleared client invoices—not guaranteed earnings.
            </span>
          </div>
          <span className="whitespace-nowrap font-semibold text-slate-300">
            Zero Annual Royalty Fee
          </span>
        </div>
      </div>
    </section>
  );
}
