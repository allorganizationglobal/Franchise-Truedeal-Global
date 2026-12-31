import { useState, useMemo } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  Briefcase,
  Building2,
  Compass,
  FileCheck2,
  Gamepad2,
  Globe,
  HeartPulse,
  Layers,
  Mic,
  Network,
  Plane,
  Scale,
  Shield,
  ShoppingBag,
  TrendingUp
} from 'lucide-react';
import {
  ECOSYSTEM_CATEGORIES,
  ECOSYSTEM_PORTALS,
  EcosystemCategoryId,
  EcosystemIconKey,
  EcosystemPortal
} from '../../config/ecosystemPortals';

interface EcosystemPageProps {
  onNavigate: (tab: string) => void;
}

const ICON_MAP: Record<EcosystemIconKey, React.ComponentType<{ className?: string }>> = {
  building: Building2,
  network: Network,
  shopping: ShoppingBag,
  shield: Shield,
  trending: TrendingUp,
  gamepad: Gamepad2,
  mic: Mic,
  layers: Layers,
  scale: Scale,
  award: Award,
  briefcase: Briefcase,
  passport: FileCheck2,
  plane: Plane,
  heart: HeartPulse,
  compass: Compass
};

export function EcosystemPage({ onNavigate }: EcosystemPageProps) {
  const [selectedCategory, setSelectedCategory] = useState<EcosystemCategoryId>('all');

  const categoryCounts = useMemo(() => {
    const counts: Record<EcosystemCategoryId, number> = {
      all: ECOSYSTEM_PORTALS.length,
      corporate_legal: 0,
      tech_ai_gaming: 0,
      mobility_travel: 0,
      commerce_franchise: 0,
      wellness_lifestyle: 0
    };
    for (const portal of ECOSYSTEM_PORTALS) {
      counts[portal.category] += 1;
    }
    return counts;
  }, []);

  const filteredPortals = useMemo(() => {
    if (selectedCategory === 'all') return ECOSYSTEM_PORTALS;
    return ECOSYSTEM_PORTALS.filter((portal) => portal.category === selectedCategory);
  }, [selectedCategory]);

  const activeCategoryLabel =
    ECOSYSTEM_CATEGORIES.find((c) => c.id === selectedCategory)?.label || 'All Portals (15)';

  return (
    <div className="min-h-screen w-full bg-[#060911] text-slate-100 selection:bg-amber-500/30 selection:text-amber-100">
      {/* Ultra-Luxury Architectural Hero Section */}
      <section className="relative overflow-hidden border-b border-amber-500/15">
        <div className="absolute inset-0 bg-[#060911]">
          <img
            src="/assets/opt/ecosystem-hero-obsidian.webp"
            srcSet="/assets/opt/ecosystem-hero-obsidian-sm.webp 640w, /assets/opt/ecosystem-hero-obsidian.webp 1280w"
            sizes="100vw"
            width={1280}
            height={720}
            loading="lazy"
            decoding="async"
            alt="TrueDeal Global dark architectural obsidian network backdrop"
            className="h-full w-full object-cover object-center opacity-65"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#060911]/85 via-[#060911]/65 to-[#060911]" />
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 65% 50% at 50% 18%, rgba(245, 158, 11, 0.14), transparent 72%)'
            }}
          />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-20 sm:px-6 sm:pb-20 sm:pt-24 lg:px-8 lg:pb-24 lg:pt-28">
          <div className="mx-auto max-w-3xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/35 bg-amber-500/[0.08] px-4 py-1.5 font-sans text-xs font-semibold uppercase tracking-[0.15em] text-amber-300 backdrop-blur-md">
              <span>15 SPECIALIZED VERTICALS • ONE GLOBAL ECOSYSTEM</span>
            </div>

            <h1
              className="mt-7 font-display font-bold leading-[1.25] tracking-normal text-white [text-wrap:balance]"
              style={{ fontSize: 'clamp(2.25rem, 4.8vw, 3.85rem)' }}
            >
              The TrueDeal Global{' '}
              <span className="inline-block pb-1 bg-gradient-to-r from-amber-200 via-yellow-400 to-amber-500 bg-clip-text text-transparent">
                Universe
              </span>
            </h1>

            <p className="mx-auto mt-6 max-w-2xl font-sans text-sm font-normal leading-relaxed text-slate-200 sm:text-base">
              Explore our interconnected network of 15 specialized digital portals. As a TrueDeal
              Global partner or client, you gain access to multiple high-demand products and
              enterprise services under one trusted roof. Click any portal below to explore it in a
              new browser window.
            </p>
          </div>

          {/* Crisp Architectural Summary Metrics Row */}
          <div className="mx-auto mt-12 grid max-w-3xl grid-cols-3 divide-x divide-amber-500/20 rounded-2xl border border-amber-500/20 bg-white/[0.03] px-4 py-5 backdrop-blur-xl sm:mt-14 sm:px-8 sm:py-6">
            <div className="text-center">
              <div className="font-display text-2xl font-bold tracking-tight sm:text-3xl bg-gradient-to-r from-amber-200 via-yellow-400 to-amber-500 bg-clip-text text-transparent">
                15+
              </div>
              <div className="mt-1 font-sans text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-200 sm:text-xs">
                Specialized Portals
              </div>
            </div>
            <div className="text-center">
              <div className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
                5
              </div>
              <div className="mt-1 font-sans text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-200 sm:text-xs">
                Industry Sectors
              </div>
            </div>
            <div className="text-center">
              <div className="font-display text-2xl font-bold tracking-tight sm:text-3xl bg-gradient-to-r from-amber-200 via-yellow-400 to-amber-500 bg-clip-text text-transparent">
                50+
              </div>
              <div className="mt-1 font-sans text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-200 sm:text-xs">
                B2B Solutions
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Category Filter Bar & 15-Portal Bento Grid */}
      <section className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        {/* Subtle Ambient Glow Backdrop */}
        <div
          className="pointer-events-none absolute inset-x-0 top-12 mx-auto h-96 max-w-5xl rounded-full opacity-25 blur-3xl"
          style={{
            background: 'radial-gradient(circle, rgba(245, 158, 11, 0.22) 0%, transparent 70%)'
          }}
        />

        {/* Filter Bar */}
        <div className="relative z-10 flex flex-col gap-4 border-b border-white/10 pb-8 lg:flex-row lg:items-center lg:justify-between">
          <div
            role="group"
            aria-label="Filter TrueDeal Global portals by category"
            className="flex flex-wrap items-center gap-2 sm:gap-2.5"
          >
            {ECOSYSTEM_CATEGORIES.map((category) => {
              const isActive = selectedCategory === category.id;
              const labelText =
                category.id === 'all'
                  ? category.label
                  : `${category.label} (${categoryCounts[category.id]})`;
              return (
                <button
                  key={category.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setSelectedCategory(category.id)}
                  className={`cursor-pointer whitespace-nowrap shrink-0 rounded-xl border px-4 py-2.5 text-xs font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#060911] sm:text-sm ${
                    isActive
                      ? 'border-amber-400 bg-amber-500 text-slate-950 shadow-[0_0_24px_rgba(245,158,11,0.3)]'
                      : 'border-white/10 bg-white/[0.03] text-slate-300 hover:border-amber-500/40 hover:bg-white/[0.06] hover:text-white'
                  }`}
                >
                  {category.id === 'all' ? category.label : labelText}
                </button>
              );
            })}
          </div>

          <div className="shrink-0 text-xs font-medium text-slate-400 tabular-nums">
            Showing <span className="font-semibold text-amber-300">{filteredPortals.length}</span>{' '}
            of {ECOSYSTEM_PORTALS.length} portals
          </div>
        </div>

        {/* Portal Cards Grid (3 Cols Desktop, 2 Cols Tablet, 1 Col Mobile) */}
        <div
          aria-live="polite"
          className="relative z-10 mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
        >
          {filteredPortals.map((portal) => (
            <EcosystemPortalCard key={portal.id} portal={portal} />
          ))}
        </div>

        {filteredPortals.length === 0 && (
          <div className="relative z-10 mt-12 rounded-2xl border border-amber-500/20 bg-white/[0.03] p-12 text-center backdrop-blur-xl">
            <p className="text-sm text-slate-300">
              No portals matched <span className="font-semibold text-white">{activeCategoryLabel}</span>.
            </p>
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className="mt-4 cursor-pointer rounded-xl bg-amber-500 px-5 py-2.5 text-xs font-bold text-slate-950 transition-colors hover:bg-amber-400"
            >
              Show All 15 Portals
            </button>
          </div>
        )}
      </section>

      {/* Bottom Executive Partner Callout */}
      <section className="border-t border-amber-500/15 bg-gradient-to-b from-[#060911] to-[#0B101C]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-8 rounded-3xl border border-amber-500/25 bg-white/[0.03] p-8 backdrop-blur-xl sm:p-10 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-amber-400">
                <Globe className="h-4 w-4 shrink-0" />
                <span>Multi-Vertical Franchise Advantage</span>
              </div>
              <h2 className="mt-3 text-2xl font-bold tracking-tight text-white [text-wrap:balance] sm:text-3xl">
                Build your business across all 15 TrueDeal Global verticals
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
                Partner directly with TRUEDEAL GLOBAL OPC PVT LTD to access our complete digital
                ecosystem, turnkey franchise onboarding, and 10% partner referral commissions.
              </p>
            </div>

            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={() => onNavigate('apply')}
                className="inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-amber-500 px-6 py-3 text-sm font-bold text-slate-950 shadow-[0_0_28px_rgba(245,158,11,0.28)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
              >
                <span>Apply for Franchise</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('referral')}
                className="inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-amber-500/35 bg-white/[0.04] px-6 py-3 text-sm font-semibold text-amber-200 transition-all duration-200 hover:border-amber-400/70 hover:bg-amber-500/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
              >
                <span>Refer &amp; Earn 10%</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function EcosystemPortalCard({ portal }: { portal: EcosystemPortal }) {
  const Icon = ICON_MAP[portal.icon];

  return (
    <a
      href={portal.url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Visit ${portal.title} at ${portal.domain} (opens in a new tab)`}
      className="group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-amber-500/20 bg-white/[0.03] p-6 backdrop-blur-xl transition-all duration-300 ease-out hover:-translate-y-2 hover:border-amber-400/65 hover:bg-white/[0.055] hover:shadow-[0_20px_50px_-15px_rgba(245,158,11,0.25),0_0_0_1px_rgba(245,158,11,0.2)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#060911]"
    >
      {/* Subtle Top Metallic Hairline Accent on Hover */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-amber-400/60 to-transparent opacity-40 transition-opacity duration-300 group-hover:opacity-100"
      />

      {/* Ambient Internal Corner Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full bg-amber-500/10 blur-2xl transition-opacity duration-300 group-hover:bg-amber-400/20"
      />

      <div className="relative">
        {/* Top Row: Category Badge & External Link Arrow Icon */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="inline-flex items-center rounded-full border border-amber-500/30 bg-amber-500/[0.09] px-3 py-1 text-[11px] font-semibold text-amber-300">
              {portal.categoryLabel}
            </span>
          </div>

          <span
            aria-hidden="true"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-amber-300 transition-all duration-200 group-hover:border-amber-400/60 group-hover:bg-amber-500 group-hover:text-slate-950"
          >
            <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </span>
        </div>

        {/* Icon, Index & Title */}
        <div className="mt-5 flex items-center gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-amber-500/25 bg-[#0D1322] text-amber-400 transition-colors duration-200 group-hover:border-amber-400/50 group-hover:text-amber-300">
            <Icon className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 text-[11px] font-medium text-slate-400">
              <span className="font-mono tabular-nums text-amber-400/80">{portal.indexLabel}</span>
              <span aria-hidden="true">·</span>
              <span className="truncate">{portal.tag}</span>
            </div>
            <h2 className="mt-0.5 truncate text-lg font-bold tracking-tight text-white transition-colors duration-200 group-hover:text-amber-200">
              {portal.title}
            </h2>
          </div>
        </div>

        {/* Crisp 2-Line Description */}
        <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-slate-300/95">
          {portal.description}
        </p>

        {/* Products & Services Pill Tags */}
        <div className="mt-5">
          <div className="text-[11px] font-semibold tracking-wide text-slate-400">
            Products &amp; Services
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {portal.services.map((service) => (
              <span
                key={service}
                className="inline-flex items-center rounded-full border border-white/10 bg-white/[0.045] px-2.5 py-1 text-[11px] font-medium text-slate-200 transition-colors duration-200 group-hover:border-amber-500/25 group-hover:text-amber-100"
              >
                {service}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Footer Domain URL & Prominent Visit Website CTA */}
      <div className="relative mt-6 flex items-center justify-between gap-3 border-t border-white/10 pt-4">
        <span className="min-w-0 truncate font-mono text-[11px] text-slate-400 transition-colors duration-200 group-hover:text-slate-200">
          {portal.domain}
        </span>

        <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-amber-500/35 bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-300 transition-all duration-200 group-hover:border-amber-400 group-hover:bg-amber-500 group-hover:text-slate-950">
          <span>Visit Website</span>
          <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
        </span>
      </div>
    </a>
  );
}
