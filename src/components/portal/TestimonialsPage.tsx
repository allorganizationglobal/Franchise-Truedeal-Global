import { useMemo, useState } from 'react';
import {
  Search,
  X,
  ChevronLeft,
  ChevronRight,
  BadgeCheck,
  Globe,
  MapPin,
  Calendar,
  Sparkles,
  LayoutGrid
} from 'lucide-react';
import {
  PARTNER_TESTIMONIALS,
  TESTIMONIAL_COUNTS,
  FranchiseTestimonial
} from '../../data/testimonialsData';

type FilterTab = 'all' | 'india' | 'international' | 'starter_city' | 'state_national_global';

interface TestimonialsPageProps {
  onNavigate: (tab: string) => void;
  onCheckTerritory?: () => void;
  onExplorePlans?: () => void;
}

const PAGE_SIZE = 12;

function PartnerAvatar({ partner }: { partner: FranchiseTestimonial }) {
  const [imgFailed, setImgFailed] = useState(false);

  if (imgFailed) {
    return (
      <div
        aria-label={`${partner.name} initials avatar`}
        className="w-14 h-14 rounded-full border-2 border-amber-400/70 bg-gradient-to-br from-[#1E293B] via-[#0F172A] to-[#060911] flex items-center justify-center shrink-0 shadow-md"
      >
        <span className="font-display font-bold text-base tracking-wide text-[#F5D076]">
          {partner.initials}
        </span>
      </div>
    );
  }

  return (
    <img
      src={partner.avatarUrl}
      alt={`${partner.name}, ${partner.tier} in ${partner.city}, ${partner.country}`}
      width={56}
      height={56}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setImgFailed(true)}
      className="w-14 h-14 rounded-full object-cover border-2 border-amber-400/70 shadow-md shrink-0 bg-[#0F172A]"
    />
  );
}

function TestimonialCard({ partner }: { partner: FranchiseTestimonial }) {
  return (
    <article className="rounded-2xl bg-gradient-to-b from-[#0F172A]/95 to-[#060911]/95 border border-amber-500/35 hover:border-amber-400/70 p-6 shadow-[0_10px_40px_rgba(0,0,0,0.65)] hover:shadow-[0_0_30px_rgba(212,175,55,0.18)] transition-all duration-200 flex flex-col justify-between h-full">
      <div className="space-y-4">
        {/* 1. Top Row: Executive Portrait, Name, Location + Flag, Verified Pill */}
        <div className="flex items-start gap-3.5">
          <PartnerAvatar partner={partner} />
          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <h2 className="font-sans text-[15px] font-bold text-white leading-snug tracking-wide">
                {partner.name}
              </h2>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/45 text-[10px] font-bold text-[#F5D076] whitespace-nowrap shrink-0">
                <BadgeCheck className="w-3 h-3 text-amber-400 shrink-0" />
                <span>Verified Partner</span>
              </span>
            </div>
            <p className="text-xs text-slate-300 leading-snug flex items-center gap-1.5">
              <span aria-hidden="true" className="text-sm leading-none shrink-0">
                {partner.flag}
              </span>
              <span className="truncate">
                {partner.city}
                {partner.region === 'india'
                  ? `, ${partner.regionLabel}`
                  : partner.city !== partner.country
                    ? `, ${partner.country}`
                    : ''}
              </span>
            </p>
          </div>
        </div>

        {/* 2. Metadata Strip: Tier + Primary Portal Focus + 5 Gold Stars */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-white/[0.06] border border-amber-500/25 text-[10px] font-bold uppercase tracking-wider text-amber-200 whitespace-nowrap">
              {partner.tier}
            </span>
            <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-[#0B1120] border border-slate-700/80 text-[10px] font-semibold text-slate-200 whitespace-nowrap">
              {partner.focus}
            </span>
          </div>
          <div
            className="flex items-center gap-0.5 text-amber-400 text-xs leading-none shrink-0"
            aria-label="Rated 5 out of 5 stars"
          >
            <span aria-hidden="true">★★★★★</span>
          </div>
        </div>

        {/* 3. Quote Body */}
        <blockquote className="text-[13.5px] leading-[1.68] text-slate-200 font-normal">
          <span className="text-amber-400/90 font-display text-lg leading-none mr-1 select-none">“</span>
          {partner.quote}
          <span className="text-amber-400/90 font-display text-lg leading-none ml-0.5 select-none">”</span>
        </blockquote>
      </div>

      {/* 4. Bottom Footer Strip */}
      <div className="mt-5 pt-3.5 border-t border-amber-500/20 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-300">
        <div className="inline-flex items-center gap-1.5 min-w-0">
          <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          <span className="truncate">
            <span className="text-slate-400 font-medium">Active Territory:</span>{' '}
            <span className="text-white font-semibold">{partner.activeTerritory}</span>
          </span>
        </div>
        <div className="inline-flex items-center gap-1 shrink-0 tabular-nums font-medium text-amber-200/90">
          <Calendar className="w-3 h-3 text-amber-400 shrink-0" />
          <span>Member Since {partner.memberSince}</span>
        </div>
      </div>
    </article>
  );
}

export function TestimonialsPage({
  onNavigate,
  onCheckTerritory,
  onExplorePlans
}: TestimonialsPageProps) {
  const [activeFilter, setActiveFilter] = useState<FilterTab>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [showAll, setShowAll] = useState(false);

  const filterTabs: { id: FilterTab; label: string; count: number }[] = [
    { id: 'all', label: `All Partners (${TESTIMONIAL_COUNTS.all})`, count: TESTIMONIAL_COUNTS.all },
    { id: 'india', label: `India Network (${TESTIMONIAL_COUNTS.india})`, count: TESTIMONIAL_COUNTS.india },
    {
      id: 'international',
      label: `International Global Network (${TESTIMONIAL_COUNTS.international})`,
      count: TESTIMONIAL_COUNTS.international
    },
    { id: 'starter_city', label: 'Starter & City Plans', count: TESTIMONIAL_COUNTS.starterCity },
    {
      id: 'state_national_global',
      label: 'State, National & Global Plans',
      count: TESTIMONIAL_COUNTS.stateNationalGlobal
    }
  ];

  const filteredPartners = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return PARTNER_TESTIMONIALS.filter((partner) => {
      if (activeFilter === 'india' && partner.region !== 'india') return false;
      if (activeFilter === 'international' && partner.region !== 'international') return false;
      if (activeFilter === 'starter_city' && partner.tierCategory !== 'starter_city') return false;
      if (
        activeFilter === 'state_national_global' &&
        partner.tierCategory !== 'state_national_global'
      ) {
        return false;
      }

      if (!q) return true;
      const haystack = `${partner.name} ${partner.city} ${partner.regionLabel} ${partner.country} ${partner.tier} ${partner.focus} ${partner.activeTerritory} ${partner.quote} ${partner.searchKeywords}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [activeFilter, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredPartners.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);

  const visiblePartners = useMemo(() => {
    if (showAll) return filteredPartners;
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredPartners.slice(start, start + PAGE_SIZE);
  }, [filteredPartners, safePage, showAll]);

  const handleFilterChange = (tab: FilterTab) => {
    setActiveFilter(tab);
    setCurrentPage(1);
    setShowAll(false);
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setCurrentPage(1);
  };

  const handlePageSelect = (page: number) => {
    setCurrentPage(page);
    setShowAll(false);
    document.getElementById('partner-stories-grid')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    });
  };

  const handleTerritoryClick = () => {
    if (onCheckTerritory) {
      onCheckTerritory();
      return;
    }
    onNavigate('plans');
  };

  const handlePlansClick = () => {
    if (onExplorePlans) {
      onExplorePlans();
      return;
    }
    onNavigate('plans');
  };

  const startIndex = filteredPartners.length === 0 ? 0 : showAll ? 1 : (safePage - 1) * PAGE_SIZE + 1;
  const endIndex = showAll
    ? filteredPartners.length
    : Math.min(safePage * PAGE_SIZE, filteredPartners.length);

  return (
    <div className="min-h-screen w-full bg-[#060911] text-slate-100 relative overflow-x-clip">
      {/* Subtle Ambient Gold Canopy */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[520px] bg-[radial-gradient(ellipse_at_top,rgba(212,175,55,0.16),rgba(6,9,17,0)_65%)]"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 sm:pt-16 pb-20 space-y-10 sm:space-y-12">
        {/* 1. HERO HEADER */}
        <header className="text-center max-w-4xl mx-auto space-y-5">
          <div className="inline-flex items-center justify-center px-4 py-1.5 rounded-full border border-amber-400/45 bg-[#0B1120]/90 text-[11px] font-bold uppercase tracking-[0.18em] text-[#F5D076] shadow-[0_0_24px_rgba(212,175,55,0.12)]">
            <span>✦ GLOBAL FRANCHISE NETWORK • 50 PARTNER STORIES ✦</span>
          </div>

          <h1 className="font-display font-bold text-white tracking-tight leading-[1.12] text-[clamp(2rem,4.2vw,3.5rem)] [text-wrap:balance]">
            Voices of{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#F5D076] via-[#D4AF37] to-[#F59E0B]">
              TRUEDEAL GLOBAL
            </span>{' '}
            Franchise Partners
          </h1>

          <p className="font-sans text-sm sm:text-base text-slate-300 leading-relaxed max-w-3xl mx-auto">
            Discover how entrepreneurs, travel consultants, CAs, HR specialists, and overseas business
            owners across 40 Indian cities and 10 international hubs scale across 15 enterprise
            portals.
          </p>

          {/* Compact Network Summary Strip (Clean Unboxed Hairline Separators) */}
          <div className="pt-2 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs sm:text-sm text-slate-200 font-medium">
            <span className="tabular-nums">
              <strong className="text-[#F5D076] font-bold">40</strong> Indian Cities
            </span>
            <span aria-hidden="true" className="text-amber-500/50">·</span>
            <span className="tabular-nums">
              <strong className="text-[#F5D076] font-bold">10</strong> International Hubs
            </span>
            <span aria-hidden="true" className="text-amber-500/50">·</span>
            <span className="tabular-nums">
              <strong className="text-[#F5D076] font-bold">15</strong> Enterprise Portals
            </span>
            <span aria-hidden="true" className="text-amber-500/50">·</span>
            <span>Tue / Fri IMPS &amp; SWIFT Payouts</span>
          </div>
        </header>

        {/* 2. FILTER TABS & INSTANT SEARCH BAR */}
        <section
          aria-label="Filter franchise partner stories"
          className="rounded-2xl border border-amber-500/30 bg-[#0B1120]/85 backdrop-blur-md p-4 sm:p-5 space-y-4 shadow-[0_12px_40px_rgba(0,0,0,0.45)]"
        >
          <div className="flex flex-wrap items-center gap-2">
            {filterTabs.map((tab) => {
              const isActive = activeFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleFilterChange(tab.id)}
                  aria-pressed={isActive}
                  className={`px-3.5 py-2 rounded-full text-xs font-bold tracking-wide transition-all cursor-pointer whitespace-nowrap shrink-0 border ${
                    isActive
                      ? 'bg-gradient-to-r from-[#F5D076] via-[#D4AF37] to-[#F59E0B] text-slate-950 border-amber-300 shadow-[0_6px_20px_-6px_rgba(245,158,11,0.65)]'
                      : 'bg-[#060911] text-slate-200 border-amber-500/25 hover:border-amber-400/60 hover:text-[#F5D076]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
            <div className="relative flex-1 max-w-2xl">
              <Search className="w-4 h-4 text-amber-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder="Search by city, country, partner name, or vertical (Visas, Cybersecurity, Overseas Jobs, ISO & Legal, Branding, E-Commerce)..."
                aria-label="Search franchise partner testimonials"
                className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-[#060911] border border-amber-500/30 focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-500/25 text-sm text-white placeholder:text-slate-400 transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => handleSearchChange('')}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-amber-300 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-300 shrink-0">
              <span className="tabular-nums font-medium">
                Showing <strong className="text-white">{startIndex}–{endIndex}</strong> of{' '}
                <strong className="text-[#F5D076]">{filteredPartners.length}</strong> stories
              </span>
              {filteredPartners.length > PAGE_SIZE && (
                <button
                  type="button"
                  onClick={() => {
                    setShowAll((prev) => !prev);
                    setCurrentPage(1);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-amber-500/35 bg-[#060911] text-[#F5D076] font-bold hover:border-amber-400 hover:bg-amber-500/10 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                  <span>{showAll ? `Show ${PAGE_SIZE} per Page` : `Show All ${filteredPartners.length}`}</span>
                </button>
              )}
            </div>
          </div>

          {/* Quick Vertical Search Chips (Interactive buttons) */}
          <div className="flex flex-wrap items-center gap-1.5 pt-1 text-[11px]">
            <span className="text-slate-400 font-semibold mr-1">Quick Verticals:</span>
            {['Visas', 'Cybersecurity', 'Overseas Jobs', 'ISO & Legal', 'Branding', 'E-Commerce'].map(
              (vertical) => {
                const isSelected = searchQuery.toLowerCase() === vertical.toLowerCase();
                return (
                  <button
                    key={vertical}
                    type="button"
                    onClick={() => handleSearchChange(isSelected ? '' : vertical)}
                    className={`px-2.5 py-1 rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
                      isSelected
                        ? 'border-amber-400 bg-amber-500/20 text-[#F5D076] font-bold'
                        : 'border-white/10 bg-white/[0.03] text-slate-300 hover:border-amber-400/45 hover:text-amber-200 font-medium'
                    }`}
                  >
                    {vertical}
                  </button>
                );
              }
            )}
          </div>
        </section>

        {/* 3. LUXURY PARTNER CARDS GRID */}
        <section id="partner-stories-grid" aria-label="Franchise partner testimonials grid">
          {visiblePartners.length === 0 ? (
            <div className="rounded-2xl border border-amber-500/30 bg-[#0B1120]/80 p-12 text-center space-y-4">
              <Globe className="w-10 h-10 text-amber-400/70 mx-auto" />
              <div className="space-y-1">
                <h3 className="font-display text-xl font-bold text-white">
                  No matching partner stories found
                </h3>
                <p className="text-sm text-slate-300">
                  Try clearing your search term or switching back to all 50 partner stories.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setActiveFilter('all');
                  setSearchQuery('');
                  setCurrentPage(1);
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#F5D076] via-[#D4AF37] to-[#F59E0B] text-slate-950 font-bold text-xs cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {visiblePartners.map((partner) => (
                <TestimonialCard key={partner.id} partner={partner} />
              ))}
            </div>
          )}

          {/* 4. PAGINATION CONTROLS */}
          {filteredPartners.length > PAGE_SIZE && !showAll && (
            <nav
              aria-label="Testimonials pagination"
              className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-amber-500/25 bg-[#0B1120]/85 px-4 sm:px-6 py-4"
            >
              <div className="text-xs sm:text-sm text-slate-300 tabular-nums font-medium">
                Page <strong className="text-[#F5D076]">{safePage}</strong> of{' '}
                <strong className="text-white">{totalPages}</strong>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => handlePageSelect(Math.max(1, safePage - 1))}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-amber-500/30 bg-[#060911] text-xs font-bold text-slate-200 hover:border-amber-400 hover:text-[#F5D076] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>Prev</span>
                </button>

                {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((pageNum) => {
                  const isCurrent = pageNum === safePage;
                  return (
                    <button
                      key={pageNum}
                      type="button"
                      onClick={() => handlePageSelect(pageNum)}
                      aria-current={isCurrent ? 'page' : undefined}
                      className={`w-9 h-9 rounded-lg border text-xs font-bold tabular-nums cursor-pointer transition-all ${
                        isCurrent
                          ? 'bg-gradient-to-r from-[#F5D076] via-[#D4AF37] to-[#F59E0B] text-slate-950 border-amber-300 shadow-md'
                          : 'bg-[#060911] text-slate-200 border-amber-500/25 hover:border-amber-400/70 hover:text-[#F5D076]'
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}

                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => handlePageSelect(Math.min(totalPages, safePage + 1))}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-amber-500/30 bg-[#060911] text-xs font-bold text-slate-200 hover:border-amber-400 hover:text-[#F5D076] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
                >
                  <span>Next</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => setShowAll(true)}
                className="px-3.5 py-2 rounded-lg border border-amber-500/40 bg-amber-500/10 text-xs font-bold text-[#F5D076] hover:bg-amber-500/20 hover:border-amber-400 transition-colors cursor-pointer whitespace-nowrap"
              >
                Show All {filteredPartners.length}
              </button>
            </nav>
          )}
        </section>

        {/* 5. BOTTOM CONVERSION BANNER */}
        <section
          aria-label="Join the TRUEDEAL GLOBAL franchise network"
          className="relative rounded-3xl border border-amber-400/50 bg-gradient-to-r from-[#0B1120] via-[#11192E] to-[#0B1120] p-8 sm:p-12 shadow-[0_20px_60px_rgba(0,0,0,0.65),0_0_40px_rgba(212,175,55,0.12)] overflow-hidden"
        >
          <div className="relative flex flex-col lg:flex-row items-center justify-between gap-8 text-center lg:text-left">
            <div className="space-y-3 max-w-2xl">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#F5D076]">
                <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
                <span>2027 Territory Allocation Open</span>
              </div>
              <h2 className="font-display text-2xl sm:text-4xl font-bold text-white leading-tight [text-wrap:balance]">
                Ready to Join Our 50+ Domestic &amp; International Partners?
              </h2>
              <p className="font-sans text-sm sm:text-base text-slate-300 leading-relaxed">
                Check real-time availability for your city, state, or country—or review all 8
                lifetime franchise plans backed by 15 enterprise portals and twice-weekly payouts.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3 w-full lg:w-auto shrink-0">
              <button
                type="button"
                onClick={handleTerritoryClick}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-gradient-to-r from-[#F5D076] via-[#D4AF37] to-[#F59E0B] text-slate-950 font-sans font-bold text-xs sm:text-sm tracking-wide hover:brightness-110 transition-all shadow-[0_10px_28px_-8px_rgba(245,158,11,0.75)] cursor-pointer whitespace-nowrap"
              >
                <span>Check Your Territory Availability →</span>
              </button>
              <button
                type="button"
                onClick={handlePlansClick}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full border border-amber-400/60 bg-[#060911] text-[#F5D076] font-sans font-bold text-xs sm:text-sm tracking-wide hover:bg-amber-500/10 hover:border-amber-300 transition-all cursor-pointer whitespace-nowrap"
              >
                <span>Explore Franchise Plans →</span>
              </button>
            </div>
          </div>

          <p className="mt-6 pt-5 border-t border-white/10 text-[11px] text-slate-400 text-center lg:text-left leading-relaxed">
            Individual franchise outcomes vary by territory, client network, and effort; there are
            no guaranteed earnings. Please review our{' '}
            <button
              type="button"
              onClick={() => onNavigate('earnings-disclosure')}
              className="text-amber-300 hover:underline font-medium cursor-pointer"
            >
              Earnings &amp; Risk Disclosure
            </button>{' '}
            before applying.
          </p>
        </section>
      </div>
    </div>
  );
}
