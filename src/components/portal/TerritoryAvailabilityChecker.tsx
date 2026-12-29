import { useState, useRef, useEffect } from 'react';
import {
  MapPin,
  Search,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Clock,
  Globe2,
  RotateCcw
} from 'lucide-react';

export const RESERVED_TERRITORY_STORAGE_KEY = 'truedeal_reserved_territory';

interface OccupiedTerritory {
  id: string;
  label: string;
  pillLabel: string;
  stateRegion: string;
  country: string;
  matchTerms: string[];
}

export const OCCUPIED_TERRITORIES: OccupiedTerritory[] = [
  {
    id: 'mumbai-borivali-east',
    label: 'Mumbai - Borivali East',
    pillLabel: 'Mumbai (Borivali East)',
    stateRegion: 'Maharashtra, India',
    country: 'India',
    matchTerms: ['borivali east', 'mumbai borivali east', 'mumbai - borivali east', '400066']
  },
  {
    id: 'wb-purulia',
    label: 'West Bengal - Purulia',
    pillLabel: 'Purulia (WB)',
    stateRegion: 'West Bengal, India',
    country: 'India',
    matchTerms: ['purulia', 'west bengal purulia', 'west bengal - purulia', '723101']
  },
  {
    id: 'jh-jharia',
    label: 'Jharkhand - Jharia',
    pillLabel: 'Jharia (JH)',
    stateRegion: 'Jharkhand, India',
    country: 'India',
    matchTerms: ['jharia', 'jharkhand jharia', 'jharkhand - jharia', '828111']
  },
  {
    id: 'shimla-panthaghati',
    label: 'Shimla - Panthaghati',
    pillLabel: 'Shimla (Panthaghati)',
    stateRegion: 'Himachal Pradesh, India',
    country: 'India',
    matchTerms: ['panthaghati', 'shimla panthaghati', 'shimla - panthaghati', '171009']
  },
  {
    id: 'delhi-poorvi-pitampura',
    label: 'Delhi - Poorvi Pitampura',
    pillLabel: 'Delhi (Poorvi Pitampura)',
    stateRegion: 'Delhi, India',
    country: 'India',
    matchTerms: ['poorvi pitampura', 'pitampura', 'delhi poorvi pitampura', 'delhi - poorvi pitampura', '110034']
  }
];

const COUNTRY_OPTIONS = [
  'India',
  'United Arab Emirates (UAE)',
  'United Kingdom',
  'United States',
  'Canada',
  'Australia',
  'Other Global Territory'
];

type SearchResult =
  | { status: 'occupied'; territory: OccupiedTerritory; query: string }
  | { status: 'available'; cityLabel: string; countryLabel: string; query: string };

interface TerritoryAvailabilityCheckerProps {
  onReserveTerritory?: (payload: { territoryLabel: string; city: string; country: string }) => void;
  onScrollToPlans?: () => void;
}

function normalizeText(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
}

export function TerritoryAvailabilityChecker({
  onReserveTerritory,
  onScrollToPlans
}: TerritoryAvailabilityCheckerProps) {
  const [country, setCountry] = useState<string>('India');
  const [query, setQuery] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [result, setResult] = useState<SearchResult | null>(null);
  const [secondsLeft, setSecondsLeft] = useState<number>(24 * 60 * 60);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (result?.status !== 'available') return;
    setSecondsLeft(24 * 60 * 60);
    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(interval);
  }, [result]);

  const formatCountdown = (totalSeconds: number) => {
    const hrs = String(Math.floor(totalSeconds / 3600)).padStart(2, '0');
    const mins = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, '0');
    const secs = String(totalSeconds % 60).padStart(2, '0');
    return `${hrs}:${mins}:${secs}`;
  };

  const evaluateTerritory = (rawQuery: string, selectedCountry: string) => {
    const trimmed = rawQuery.trim();
    if (!trimmed || trimmed.length < 2) {
      setErrorMsg('Please enter a valid city, locality, or PIN/ZIP code.');
      setResult(null);
      return;
    }
    setErrorMsg('');

    const normalized = normalizeText(trimmed);
    const matched = OCCUPIED_TERRITORIES.find((item) =>
      item.matchTerms.some((term) => {
        const normTerm = normalizeText(term);
        return normalized === normTerm || normalized.includes(normTerm);
      })
    );

    if (matched) {
      setResult({ status: 'occupied', territory: matched, query: trimmed });
      return;
    }

    const cleanCountry = selectedCountry === 'Other Global Territory' ? 'Global' : selectedCountry;
    setResult({
      status: 'available',
      cityLabel: trimmed,
      countryLabel: cleanCountry,
      query: trimmed
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    evaluateTerritory(query, country);
  };

  const handleResetAndFocus = () => {
    setQuery('');
    setResult(null);
    setErrorMsg('');
    inputRef.current?.focus();
  };

  const scrollToPlans = () => {
    if (onScrollToPlans) {
      onScrollToPlans();
      return;
    }
    document.getElementById('plans-catalog')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleReserveClick = () => {
    if (result?.status !== 'available') return;
    const territoryLabel = `${result.cityLabel}, ${result.countryLabel}`;
    try {
      window.sessionStorage.setItem(
        RESERVED_TERRITORY_STORAGE_KEY,
        JSON.stringify({
          territoryLabel,
          city: result.cityLabel,
          country: result.countryLabel === 'Global' ? 'Other' : result.countryLabel,
          reservedAt: new Date().toISOString()
        })
      );
    } catch {
      // Ignore storage quota / privacy mode errors
    }
    onReserveTerritory?.({
      territoryLabel,
      city: result.cityLabel,
      country: result.countryLabel === 'Global' ? 'Other' : result.countryLabel
    });
    scrollToPlans();
  };

  const handlePillClick = (occupied: OccupiedTerritory) => {
    setCountry('India');
    setQuery(occupied.label);
    setErrorMsg('');
    setResult({ status: 'occupied', territory: occupied, query: occupied.label });
  };

  return (
    <section
      id="territory-checker"
      aria-labelledby="territory-checker-heading"
      className="relative overflow-hidden max-w-7xl mx-auto rounded-[28px] border border-amber-500/30 bg-[#060911] px-4 py-10 sm:px-8 sm:py-12 lg:px-10 lg:py-14 shadow-[0_28px_80px_-24px_rgba(0,0,0,0.85)] scroll-mt-24"
    >
      {/* Top Gold Hairline & Ambient Glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-amber-400/70 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-amber-500/10 blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-emerald-500/10 blur-[120px]"
      />

      {/* Section Header */}
      <div className="relative z-10 text-center max-w-3xl mx-auto space-y-4 mb-8 sm:mb-10">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/35 font-sans text-xs font-semibold tracking-[0.15em] uppercase text-[#F5D076]">
          <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse shrink-0" />
          <span>LIVE TERRITORY ALLOCATION REGISTRY</span>
        </div>

        <h2
          id="territory-checker-heading"
          className="font-display text-2xl sm:text-4xl font-bold leading-[1.28] tracking-normal text-white text-balance"
        >
          Check Your City &amp;{' '}
          <span className="inline-block pb-1 bg-gradient-to-r from-amber-200 via-yellow-400 to-amber-500 bg-clip-text text-transparent">
            Territory Availability
          </span>
        </h2>

        <p className="font-sans text-sm sm:text-base font-normal text-slate-200 leading-relaxed max-w-2xl mx-auto text-balance">
          TRUEDEAL GLOBAL is newly launched worldwide — almost all regional territories across India,
          UAE, UK, USA, Canada, Europe &amp; Australia are currently OPEN for first-mover registration.
        </p>
      </div>

      {/* Interactive Search Card */}
      <div className="relative z-10 max-w-4xl mx-auto rounded-2xl bg-[#0B1120]/90 border border-amber-500/30 p-6 sm:p-8 backdrop-blur-xl shadow-[0_20px_60px_-20px_rgba(0,0,0,0.8)] space-y-6">
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          {/* Country Dropdown */}
          <div className="md:col-span-4 space-y-1.5">
            <label
              htmlFor="territory-country-select"
              className="flex items-center gap-1.5 font-sans text-xs font-semibold uppercase tracking-[0.12em] text-amber-300"
            >
              <Globe2 className="w-3.5 h-3.5 shrink-0" />
              <span>Country / Region</span>
            </label>
            <select
              id="territory-country-select"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className="w-full min-h-[48px] px-3.5 py-2.5 rounded-xl bg-[#060911] border border-amber-500/30 text-sm font-medium text-white focus:outline-none focus:ring-2 focus:ring-amber-400/70 focus:border-amber-400"
            >
              {COUNTRY_OPTIONS.map((opt) => (
                <option key={opt} value={opt} className="bg-[#060911] text-white">
                  {opt}
                </option>
              ))}
            </select>
          </div>

          {/* City / Area / PIN or ZIP Input */}
          <div className="md:col-span-5 space-y-1.5">
            <label
              htmlFor="territory-query-input"
              className="flex items-center gap-1.5 font-sans text-xs font-semibold uppercase tracking-[0.12em] text-amber-300"
            >
              <MapPin className="w-3.5 h-3.5 shrink-0" />
              <span>City / Area / PIN or ZIP</span>
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={inputRef}
                id="territory-query-input"
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  if (errorMsg) setErrorMsg('');
                }}
                placeholder="Enter your City, Locality, or PIN/ZIP Code"
                className="w-full min-h-[48px] pl-10 pr-3.5 py-2.5 rounded-xl bg-[#060911] border border-amber-500/30 text-sm font-medium text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-400/70 focus:border-amber-400"
              />
            </div>
          </div>

          {/* Primary Gold Submit CTA */}
          <div className="md:col-span-3">
            <button
              type="submit"
              className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-gradient-to-r from-amber-400 via-yellow-500 to-amber-500 hover:brightness-110 text-slate-950 text-xs sm:text-sm font-bold tracking-wide shadow-[0_10px_28px_-8px_rgba(245,158,11,0.55)] transition-all cursor-pointer whitespace-nowrap"
            >
              <span>Check Territory Status →</span>
            </button>
          </div>
        </form>

        {errorMsg && (
          <p role="alert" className="text-xs font-medium text-amber-300">
            {errorMsg}
          </p>
        )}

        {/* Dynamic Availability Status Card */}
        {result?.status === 'occupied' && (
          <div
            role="status"
            aria-live="polite"
            className="rounded-2xl border border-rose-500/45 bg-gradient-to-r from-rose-950/60 via-[#0B1120] to-amber-950/40 p-5 sm:p-6 space-y-4 shadow-[0_16px_44px_-18px_rgba(244,63,94,0.3)]"
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-500/15 border border-rose-400/40 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5 text-rose-300" />
              </div>
              <div className="space-y-1 min-w-0">
                <p className="font-sans text-sm sm:text-base font-semibold text-rose-100 leading-snug">
                  <span className="text-rose-400 mr-1.5">●</span>
                  TERRITORY ALLOCATED —{' '}
                  <span className="text-amber-300 font-bold">{result.territory.label}</span> is
                  currently assigned to an active partner.
                </p>
                <p className="font-sans text-xs sm:text-sm text-slate-200 leading-relaxed">
                  Region: {result.territory.stateRegion}. You may check an adjacent locality or PIN
                  code, or apply for higher-tier National / Global Master authorization covering
                  multi-territory operations.
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
              <button
                type="button"
                onClick={handleResetAndFocus}
                className="flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#060911]/85 hover:bg-white/[0.1] border border-amber-500/40 text-slate-100 text-xs sm:text-sm font-bold tracking-wide transition-all cursor-pointer"
              >
                <RotateCcw className="w-4 h-4 text-amber-400 shrink-0" />
                <span>Check Nearby Area / PIN Code</span>
              </button>
              <button
                type="button"
                onClick={scrollToPlans}
                className="flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 via-yellow-500 to-amber-500 hover:brightness-110 text-slate-950 text-xs sm:text-sm font-bold tracking-wide transition-all cursor-pointer"
              >
                <span>Apply for National / Global Master Rights Instead →</span>
              </button>
            </div>
          </div>
        )}

        {result?.status === 'available' && (
          <div
            role="status"
            aria-live="polite"
            className="rounded-2xl border border-emerald-400/50 bg-gradient-to-r from-emerald-950/60 via-[#0B1120] to-amber-950/35 p-5 sm:p-6 space-y-4 shadow-[0_18px_50px_-18px_rgba(16,185,129,0.32)]"
          >
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-400/45 flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-5 h-5 text-emerald-300" />
                </div>
                <div className="space-y-1 min-w-0">
                  <p className="font-sans text-sm sm:text-base font-semibold text-emerald-100 leading-snug">
                    ✓ STATUS: AVAILABLE —{' '}
                    <span className="text-[#F5D076] font-bold">
                      {result.cityLabel}, {result.countryLabel}
                    </span>{' '}
                    is OPEN for Exclusive Franchise Allocation!
                  </p>
                  <p className="font-sans text-xs sm:text-sm text-slate-200 leading-relaxed">
                    First-mover territorial lock is eligible for this region subject to KYC approval
                    and completed onboarding agreement.
                  </p>
                </div>
              </div>

              <div className="inline-flex items-center gap-2 self-start rounded-xl bg-[#060911]/90 border border-amber-500/35 px-3.5 py-2 shrink-0">
                <Clock className="w-4 h-4 text-amber-400 shrink-0" />
                <div className="text-left leading-tight">
                  <span className="block text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-300">
                    24h Hold Window
                  </span>
                  <span className="font-sans font-bold text-xs text-[#F5D076] tabular-nums">
                    {formatCountdown(secondsLeft)}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
              <button
                type="button"
                onClick={handleReserveClick}
                className="flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-amber-400 via-yellow-500 to-amber-500 hover:brightness-110 text-slate-950 text-xs sm:text-sm font-bold tracking-wide shadow-[0_12px_30px_-10px_rgba(245,158,11,0.55)] transition-all cursor-pointer"
              >
                <span>Reserve &amp; Register This Territory Now →</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>
              <button
                type="button"
                onClick={handleResetAndFocus}
                className="sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#060911]/85 hover:bg-white/[0.1] border border-white/15 text-slate-200 text-xs font-semibold transition-all cursor-pointer"
              >
                <span>Check Another City</span>
              </button>
            </div>
          </div>
        )}

        {/* Recently Allocated Territories Ticker / Pill Strip */}
        <div className="pt-4 border-t border-white/[0.08] space-y-2.5">
          <div className="font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-300">
            Recently Allocated Territories (5 Active):
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            {OCCUPIED_TERRITORIES.map((item, idx) => (
              <div key={item.id} className="inline-flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handlePillClick(item)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#060911]/85 hover:bg-amber-500/15 border border-amber-500/25 hover:border-amber-400/50 px-3 py-1 text-[11px] font-medium text-slate-200 hover:text-[#F5D076] transition-colors cursor-pointer"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-400 shrink-0" />
                  <span>{item.pillLabel}</span>
                </button>
                {idx < OCCUPIED_TERRITORIES.length - 1 && (
                  <span aria-hidden="true" className="hidden sm:inline text-amber-500/40">
                    •
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
