import { useState, useMemo } from 'react';
import {
  Globe2,
  ExternalLink,
  Building2,
  Briefcase,
  Network,
  ShieldCheck,
  PlaneTakeoff,
  UserCheck,
  Compass,
  Scale,
  Award,
  Palette,
  ShoppingBag,
  TrendingUp,
  Gamepad2,
  HeartPulse,
  Sparkles,
  ArrowRight
} from 'lucide-react';

type ExplorerCategoryId =
  | 'all'
  | 'enterprise_tech'
  | 'mobility_travel'
  | 'legal_brand'
  | 'commerce_finance_lifestyle';

interface ExplorerCategoryTab {
  id: ExplorerCategoryId;
  label: string;
}

interface LivePortalItem {
  indexLabel: string;
  title: string;
  url: string;
  domain: string;
  category: Exclude<ExplorerCategoryId, 'all'>;
  categoryLabel: string;
  services: string;
  icon: React.ComponentType<{ className?: string }>;
}

const EXPLORER_TABS: ExplorerCategoryTab[] = [
  { id: 'all', label: 'All 15 Portals' },
  { id: 'enterprise_tech', label: 'Enterprise & Tech' },
  { id: 'mobility_travel', label: 'Global Mobility & Travel' },
  { id: 'legal_brand', label: 'Legal & Brand Advisory' },
  { id: 'commerce_finance_lifestyle', label: 'Commerce, Finance & Lifestyle' }
];

const LIVE_PORTALS: LivePortalItem[] = [
  {
    indexLabel: '01',
    title: 'TrueDeal Global Corporate HQ',
    url: 'https://truedealglobal.com/',
    domain: 'truedealglobal.com',
    category: 'enterprise_tech',
    categoryLabel: 'Enterprise & Tech',
    services: 'Master Corporate Hub, Multi-Service Enterprise Desk & Global Partner Directory',
    icon: Building2
  },
  {
    indexLabel: '02',
    title: 'Business Franchise Portal',
    url: 'https://businessfranchise.truedealglobal.com/',
    domain: 'businessfranchise.truedealglobal.com',
    category: 'enterprise_tech',
    categoryLabel: 'Enterprise & Tech',
    services: 'Global Franchise Licensing, Territory Allocation & Master Rights',
    icon: Briefcase
  },
  {
    indexLabel: '03',
    title: 'Franchise Hub',
    url: 'https://franchise.truedealglobal.com/',
    domain: 'franchise.truedealglobal.com',
    category: 'commerce_finance_lifestyle',
    categoryLabel: 'Commerce, Finance & Lifestyle',
    services: 'Partner Network Expansion, Referral Programs & Regional Onboarding',
    icon: Network
  },
  {
    indexLabel: '04',
    title: 'Enterprise Cybersecurity',
    url: 'https://cybersecurity.truedealglobal.com/',
    domain: 'cybersecurity.truedealglobal.com',
    category: 'enterprise_tech',
    categoryLabel: 'Enterprise & Tech',
    services: 'Managed SOC, VAPT Audits, CISO Advisory & Compliance',
    icon: ShieldCheck
  },
  {
    indexLabel: '05',
    title: 'International Visa Desk',
    url: 'https://visa.truedealglobal.com/',
    domain: 'visa.truedealglobal.com',
    category: 'mobility_travel',
    categoryLabel: 'Global Mobility & Travel',
    services: 'Tourist, Business, Work & Student Visas across 50+ Countries',
    icon: PlaneTakeoff
  },
  {
    indexLabel: '06',
    title: 'Overseas Recruitment',
    url: 'https://overseasjob.truedealglobal.com/',
    domain: 'overseasjob.truedealglobal.com',
    category: 'mobility_travel',
    categoryLabel: 'Global Mobility & Travel',
    services: 'International Job Placements, Employer Tie-Ups & Global Mobility',
    icon: UserCheck
  },
  {
    indexLabel: '07',
    title: 'Tour & Travel Portal',
    url: 'https://tourandtravel.truedealglobal.com/',
    domain: 'tourandtravel.truedealglobal.com',
    category: 'mobility_travel',
    categoryLabel: 'Global Mobility & Travel',
    services: 'International Holiday Packages, Corporate Travel, Flights & Hotels',
    icon: Compass
  },
  {
    indexLabel: '08',
    title: 'Corporate Legal Advisory',
    url: 'https://legals.truedealglobal.com/',
    domain: 'legals.truedealglobal.com',
    category: 'legal_brand',
    categoryLabel: 'Legal & Brand Advisory',
    services: 'Company Incorporation, Trademarks, Contracts & Regulatory Filings',
    icon: Scale
  },
  {
    indexLabel: '09',
    title: 'ISO & Quality Certifications',
    url: 'https://certification.truedealglobal.com/',
    domain: 'certification.truedealglobal.com',
    category: 'legal_brand',
    categoryLabel: 'Legal & Brand Advisory',
    services: 'ISO 9001, 27001, 14001, CE & International Compliance Audits',
    icon: Award
  },
  {
    indexLabel: '10',
    title: '3D Branding & Creative Studio',
    url: 'https://branding.truedealglobal.com/',
    domain: 'branding.truedealglobal.com',
    category: 'legal_brand',
    categoryLabel: 'Legal & Brand Advisory',
    services: 'Corporate Identity, 3D Logos, Digital Marketing & Commercial Ads',
    icon: Palette
  },
  {
    indexLabel: '11',
    title: 'B2B & B2C E-Commerce',
    url: 'https://ecommerce.truedealglobal.com/',
    domain: 'ecommerce.truedealglobal.com',
    category: 'commerce_finance_lifestyle',
    categoryLabel: 'Commerce, Finance & Lifestyle',
    services: 'Multi-Category Wholesale & Retail Marketplace Fulfillment',
    icon: ShoppingBag
  },
  {
    indexLabel: '12',
    title: 'TrueDeal Pulse Trading Signals',
    url: 'https://signals.truedealglobal.com/',
    domain: 'signals.truedealglobal.com',
    category: 'commerce_finance_lifestyle',
    categoryLabel: 'Commerce, Finance & Lifestyle',
    services: 'Market Analytics, Financial Insights & Subscription Access',
    icon: TrendingUp
  },
  {
    indexLabel: '13',
    title: 'TrueDeal Gaming Hub',
    url: 'https://games.truedealglobal.com/',
    domain: 'games.truedealglobal.com',
    category: 'commerce_finance_lifestyle',
    categoryLabel: 'Commerce, Finance & Lifestyle',
    services: 'Casual Digital Gaming & Interactive Entertainment',
    icon: Gamepad2
  },
  {
    indexLabel: '14',
    title: 'Live 100 Years Wellness',
    url: 'https://live100years.truedealglobal.com/',
    domain: 'live100years.truedealglobal.com',
    category: 'commerce_finance_lifestyle',
    categoryLabel: 'Commerce, Finance & Lifestyle',
    services: 'Holistic Health, Longevity Education & Wellness Media',
    icon: HeartPulse
  },
  {
    indexLabel: '15',
    title: 'Astrology & Occult Advisory',
    url: 'https://occult.truedealglobal.com/',
    domain: 'occult.truedealglobal.com',
    category: 'commerce_finance_lifestyle',
    categoryLabel: 'Commerce, Finance & Lifestyle',
    services: 'Numerology, Vastu & Personal Consultation Services',
    icon: Sparkles
  }
];

interface EcosystemExplorerSectionProps {
  onOpenFullEcosystem?: () => void;
}

export function EcosystemExplorerSection({
  onOpenFullEcosystem
}: EcosystemExplorerSectionProps) {
  const [activeTab, setActiveTab] = useState<ExplorerCategoryId>('enterprise_tech');

  const filteredPortals = useMemo(() => {
    if (activeTab === 'all') return LIVE_PORTALS;
    return LIVE_PORTALS.filter((item) => item.category === activeTab);
  }, [activeTab]);

  return (
    <div id="ecosystem-explorer" className="space-y-7 scroll-mt-24">
      {/* Section Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 border-b border-white/10 pb-6">
        <div className="max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/35 font-sans text-xs font-semibold uppercase tracking-[0.15em] text-[#F5D076]">
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse shrink-0" />
            <span>ONE LICENSE • 15 SPECIALIZED GLOBAL PORTALS</span>
          </div>

          <h2 className="font-display text-2xl sm:text-4xl font-bold leading-[1.28] tracking-normal text-white text-balance">
            Your Complete 15-Portal{' '}
            <span className="inline-block pb-1 bg-gradient-to-r from-amber-200 via-yellow-400 to-amber-500 bg-clip-text text-transparent">
              Business Ecosystem
            </span>
          </h2>

          <p className="font-sans text-sm sm:text-base font-normal leading-relaxed text-slate-200">
            Every registered franchise partner gains instant operational access to monetize 50+
            B2B &amp; B2C services across all 15 live TrueDeal Global portals—while our central
            corporate desk handles backend delivery.
          </p>
        </div>

        {onOpenFullEcosystem && (
          <button
            type="button"
            onClick={onOpenFullEcosystem}
            className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl border border-amber-500/45 bg-[#0B1120]/90 hover:bg-amber-500/15 px-4 py-2.5 text-xs font-bold tracking-wide text-[#F5D076] transition-colors self-start lg:self-auto min-h-[44px]"
          >
            <Globe2 className="w-4 h-4 shrink-0" />
            <span>Open Full Ecosystem Showcase</span>
            <ArrowRight className="w-3.5 h-3.5 shrink-0" />
          </button>
        )}
      </div>

      {/* Filterable Category Tabs */}
      <div
        role="tablist"
        aria-label="Filter TrueDeal Global live portals by category"
        className="flex flex-wrap items-center gap-2"
      >
        {EXPLORER_TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          const count =
            tab.id === 'all'
              ? LIVE_PORTALS.length
              : LIVE_PORTALS.filter((p) => p.category === tab.id).length;

          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.id)}
              className={`min-h-[42px] px-4 py-2 rounded-xl font-sans text-xs font-semibold tracking-wide transition-all cursor-pointer whitespace-nowrap border ${
                isActive
                  ? 'bg-gradient-to-r from-amber-400 via-yellow-500 to-amber-500 text-slate-950 border-amber-300 font-bold shadow-[0_8px_22px_-8px_rgba(245,158,11,0.5)]'
                  : 'bg-[#0B1120]/90 text-slate-200 border-amber-500/25 hover:border-amber-400/60 hover:text-[#F5D076]'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`ml-1.5 text-[10px] font-bold tabular-nums px-1.5 py-0.5 rounded-md ${
                  isActive ? 'bg-slate-950/15 text-slate-950' : 'bg-white/[0.06] text-amber-300'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* 15 Live Portal Obsidian Glass Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
        {filteredPortals.map((portal) => {
          const Icon = portal.icon;
          return (
            <article
              key={portal.indexLabel}
              className="group flex flex-col justify-between bg-[#0B1120]/90 border border-amber-500/25 hover:border-amber-400/70 rounded-2xl p-5 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_48px_-18px_rgba(245,158,11,0.22)]"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/35 flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4 text-[#F5D076]" />
                    </div>
                    <span className="font-sans text-xs font-bold tabular-nums text-amber-300">
                      #{portal.indexLabel}
                    </span>
                  </div>
                  <span className="inline-flex items-center rounded-full bg-[#060911]/90 border border-amber-500/25 px-2.5 py-0.5 text-[10px] font-semibold text-amber-200 whitespace-nowrap">
                    {portal.categoryLabel}
                  </span>
                </div>

                <div className="space-y-1.5">
                  <h3 className="font-sans text-base font-semibold text-white group-hover:text-[#F5D076] transition-colors leading-snug">
                    {portal.title}
                  </h3>
                  <p className="font-sans text-sm font-normal text-slate-200 leading-relaxed">
                    {portal.services}
                  </p>
                </div>
              </div>

              <div className="mt-5 pt-3.5 border-t border-white/[0.08] flex items-center justify-between gap-2">
                <span className="font-sans text-[11px] font-medium text-slate-300 truncate">
                  {portal.domain}
                </span>

                <a
                  href={portal.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500/10 hover:bg-gradient-to-r hover:from-amber-400 hover:via-yellow-500 hover:to-amber-500 border border-amber-500/35 hover:border-amber-300 px-3 py-1.5 font-sans text-xs font-bold text-[#F5D076] hover:text-slate-950 transition-all shrink-0 whitespace-nowrap"
                >
                  <span>Visit Live Portal ↗</span>
                  <ExternalLink className="w-3 h-3 shrink-0" />
                </a>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
