import { useState, useRef } from 'react';
import {
  Play,
  Check,
  Clock,
  Sparkles,
  RotateCcw,
  BadgeCheck,
  ArrowRight
} from 'lucide-react';

interface ShortPitchItem {
  id: string;
  badge: string;
  embedUrl: string;
  shortsUrl: string;
  title: string;
  caption: string;
  primaryCtaLabel: string;
}

interface VideoBriefingItem {
  id: string;
  badge: string;
  durationLabel: string;
  embedUrl: string;
  watchUrl: string;
  title: string;
  description: string;
}

const SHORT_PITCHES: ShortPitchItem[] = [
  {
    id: 'lg9xsr5pSX8',
    badge: '🌍 GLOBAL EXECUTIVE PITCH • ENGLISH',
    embedUrl: 'https://www.youtube.com/embed/lg9xsr5pSX8',
    shortsUrl: 'https://youtube.com/shorts/lg9xsr5pSX8',
    title: 'Global Business Franchise Opportunity for Entrepreneurs',
    caption:
      'Discover how international partners across India, UAE, UK, USA, Canada & Australia scale across 15 portals and 50+ services with zero annual royalties and twice-weekly SWIFT/IMPS payouts.',
    primaryCtaLabel: 'Register Online'
  },
  {
    id: 'h4cRkVnA8t0',
    badge: '🇮🇳 हिंदी फ्रेंचाइजी पिच • HINDI',
    embedUrl: 'https://www.youtube.com/embed/h4cRkVnA8t0',
    shortsUrl: 'https://youtube.com/shorts/h4cRkVnA8t0',
    title: 'मात्र ₹2,500 से शुरू करें 15+ ग्लोबल बिज़नेस! 🚀 TrueDeal Global Franchise',
    caption:
      'अपना खुद का 15-पोर्टल ग्लोबल बिज़नेस शुरू करें — 100% बैकएंड सपोर्ट, कोई सालाना रॉयल्टी फीस नहीं, हफ्ते में दो बार बैंक पेआउट और 20% डायरेक्ट रेफरल बोनस।',
    primaryCtaLabel: 'अभी रजिस्टर करें'
  }
];

const WIDESCREEN_BRIEFINGS: VideoBriefingItem[] = [
  {
    id: 'nwD7u9EnsS4',
    badge: '5-MIN EXECUTIVE OVERVIEW',
    durationLabel: '5 MIN',
    embedUrl: 'https://www.youtube.com/embed/nwD7u9EnsS4',
    watchUrl: 'https://youtu.be/nwD7u9EnsS4',
    title: 'TrueDeal Global: 50+ Business, IT & E-Commerce Services Under One Roof',
    description:
      'A concise 5-minute walkthrough of our 4 core business pillars, global desks across India, Dubai, Texas & Melbourne, and how partners scale across 12+ industries.'
  },
  {
    id: '4Yj8fhOoCkM',
    badge: 'COMPLETE FRANCHISE MASTERCLASS (49 MIN)',
    durationLabel: '49 MIN',
    embedUrl: 'https://www.youtube.com/embed/4Yj8fhOoCkM',
    watchUrl: 'https://youtu.be/4Yj8fhOoCkM',
    title: 'घर बैठे बनें TrueDeal Global के बिज़नेस पार्टनर | Complete Franchise Briefing (49 Min)',
    description:
      'An in-depth breakdown of our lifetime franchise plans (from ₹2,500 Starter up to the Global Plan), zero annual royalties, twice-weekly IMPS/SWIFT payouts, and live CRM ecosystem.'
  }
];

const YOUTUBE_CHANNEL_SUBSCRIBE_URL =
  'https://www.youtube.com/@TRUEDEALGLOBAL?sub_confirmation=1';

function YouTubeEmblem({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    </svg>
  );
}

export function CorporateVideoBriefingSection() {
  const [activeVideoId, setActiveVideoId] = useState<string | null>(null);
  const [playNonce, setPlayNonce] = useState<Record<string, number>>({});
  const [shareToast, setShareToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const cardRefs = useRef<Record<string, HTMLElement | null>>({});

  const showToast = (message: string) => {
    setShareToast(message);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setShareToast(null);
    }, 3200);
  };

  const handlePlayInline = (videoId: string) => {
    setActiveVideoId(videoId);
    setPlayNonce((prev) => ({ ...prev, [videoId]: (prev[videoId] || 0) + 1 }));
    cardRefs.current[videoId]?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  const handleRegisterScroll = () => {
    const plansEl = document.getElementById('plans-catalog');
    if (plansEl) {
      plansEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleShare = async () => {
    const shareUrl =
      typeof window !== 'undefined' && window.location.origin.includes('truedealglobal')
        ? window.location.href.split('#')[0]
        : 'https://businessfranchise.truedealglobal.com/';

    const shareData = {
      title: 'TrueDeal Global — Executive Briefings & Global Franchise Pitch',
      text: 'Watch our 60-second English & Hindi executive pitches and full franchise briefings on TRUEDEAL GLOBAL.',
      url: shareUrl
    };

    try {
      if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        await navigator.share(shareData);
        showToast('Shared successfully!');
        return;
      }
    } catch (err: any) {
      if (err?.name === 'AbortError') return;
    }

    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
        showToast('Link Copied!');
        return;
      }
    } catch {
      // Fallback below
    }

    try {
      const textarea = document.createElement('textarea');
      textarea.value = shareUrl;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      showToast('Link Copied!');
    } catch {
      showToast('Copy link: ' + shareUrl);
    }
  };

  return (
    <section
      id="official-video-briefing"
      aria-labelledby="video-briefing-heading"
      className="relative overflow-hidden rounded-[28px] bg-[#060911] border border-[#D4AF37]/30 px-4 sm:px-6 lg:px-8 py-10 sm:py-12 lg:py-14 shadow-[0_28px_80px_-24px_rgba(0,0,0,0.85)]"
    >
      {/* Subtle Ambient Obsidian & Champagne Gold Radial Glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 -left-24 h-80 w-80 rounded-full bg-[#D4AF37]/12 blur-[110px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-28 -right-24 h-80 w-80 rounded-full bg-[#F59E0B]/12 blur-[110px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#F59E0B]/70 to-transparent"
      />

      {/* Section Header */}
      <div className="relative z-10 text-center max-w-3xl mx-auto space-y-4 mb-10 sm:mb-12">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#D4AF37]/10 border border-[#D4AF37]/35 font-sans text-xs font-semibold tracking-[0.15em] uppercase text-[#F5D076]">
          <BadgeCheck className="w-3.5 h-3.5 text-[#F59E0B] shrink-0" />
          <span>OFFICIAL CORPORATE MEDIA • TRUEDEAL GLOBAL VERIFIED CHANNEL</span>
        </div>

        <h2
          id="video-briefing-heading"
          className="font-display text-2xl sm:text-4xl font-bold tracking-normal text-white leading-[1.28] text-balance"
        >
          Executive Briefings &amp;{' '}
          <span className="inline-block pb-1 bg-gradient-to-r from-amber-200 via-yellow-400 to-amber-500 bg-clip-text text-transparent">
            Global Franchise Pitch
          </span>
        </h2>

        <p className="font-sans text-sm sm:text-base font-normal text-slate-200 leading-relaxed max-w-2xl mx-auto text-balance">
          Watch our 60-second English and Hindi executive pitches side-by-side, or dive into our
          full corporate briefings directly from the TRUEDEAL GLOBAL YouTube channel.
        </p>
      </div>

      {/* ROW 1: Twin Side-by-Side Vertical 9:16 YouTube Shorts (English & Hindi) */}
      <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto items-stretch">
        {SHORT_PITCHES.map((short) => (
          <article
            key={short.id}
            className="group flex flex-col justify-between rounded-2xl bg-gradient-to-b from-[#10182C]/90 via-[#0B101D]/92 to-[#070A12]/95 backdrop-blur-xl border border-[#D4AF37]/35 hover:border-[#F59E0B]/70 p-5 sm:p-6 shadow-[0_20px_54px_-18px_rgba(212,175,55,0.18)] hover:shadow-[0_26px_64px_-16px_rgba(245,158,11,0.28)] hover:-translate-y-1 transition-all duration-300"
          >
            {/* Top Pill Badge & Gold-Trimmed 9:16 Bezel Frame */}
            <div className="flex flex-col items-center gap-4">
              <div className="inline-flex items-center justify-center px-3.5 py-1.5 rounded-full bg-[#060911]/85 border border-amber-400/50 text-[10px] sm:text-[11px] font-bold tracking-[0.12em] uppercase text-[#F5D076] text-center whitespace-nowrap">
                {short.badge}
              </div>

              <div className="relative aspect-[9/16] max-w-[340px] w-full mx-auto rounded-2xl overflow-hidden border border-amber-500/35 bg-black shadow-[0_0_35px_rgba(212,175,55,0.14)] group-hover:shadow-[0_0_45px_rgba(245,158,11,0.24)] transition-shadow duration-300">
                <iframe
                  src={`${short.embedUrl}?rel=0&modestbranding=1`}
                  title={short.title}
                  width={340}
                  height={604}
                  loading="lazy"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  referrerPolicy="strict-origin-when-cross-origin"
                  className="absolute inset-0 w-full h-full border-0"
                />
              </div>
            </div>

            {/* Card Title, Caption & CTA Buttons */}
            <div className="flex flex-col flex-1 justify-between gap-4 mt-5 text-center rounded-xl bg-[#060911]/85 border border-white/[0.06] p-4">
              <div className="space-y-2">
                <h3 className="font-sans text-base sm:text-lg font-semibold text-white leading-snug group-hover:text-[#F5D076] transition-colors">
                  {short.title}
                </h3>
                <p className="font-sans text-sm font-normal text-slate-200 leading-relaxed">
                  {short.caption}
                </p>
              </div>

              <div className="flex flex-col gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={handleRegisterScroll}
                  className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 via-yellow-500 to-amber-500 hover:brightness-110 text-slate-950 text-xs sm:text-sm font-bold tracking-wide shadow-[0_10px_28px_-8px_rgba(245,158,11,0.55)] transition-all cursor-pointer"
                >
                  <span>{short.primaryCtaLabel}</span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </button>

                <a
                  href={short.shortsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.12] border border-[#D4AF37]/35 hover:border-[#F59E0B]/70 text-slate-100 hover:text-[#F5D076] text-xs sm:text-sm font-bold backdrop-blur-md transition-all"
                >
                  <YouTubeEmblem className="w-4 h-4 shrink-0 text-red-500" />
                  <span>Watch on YouTube ↗</span>
                </a>
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Subtle Gold Divider Between Shorts & Widescreen Briefings */}
      <div className="relative z-10 mt-12 mb-8 flex items-center gap-4">
        <div className="h-px flex-1 bg-gradient-to-r from-transparent via-[#D4AF37]/35 to-[#D4AF37]/35" />
        <span className="font-sans text-xs font-semibold tracking-[0.15em] uppercase text-[#F5D076] whitespace-nowrap">
          FULL WIDESCREEN CORPORATE BRIEFINGS
        </span>
        <div className="h-px flex-1 bg-gradient-to-l from-transparent via-[#D4AF37]/35 to-[#D4AF37]/35" />
      </div>

      {/* ROW 2: Side-by-Side Widescreen 16:9 Corporate Briefings */}
      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
        {WIDESCREEN_BRIEFINGS.map((video) => {
          const isPlaying = activeVideoId === video.id;
          const nonce = playNonce[video.id] || 0;
          const iframeSrc = isPlaying
            ? `${video.embedUrl}?autoplay=1&rel=0&modestbranding=1`
            : `${video.embedUrl}?rel=0&modestbranding=1`;

          return (
            <article
              key={video.id}
              ref={(el) => {
                cardRefs.current[video.id] = el;
              }}
              className={`group flex flex-col justify-between rounded-2xl bg-[#0B101D]/85 backdrop-blur-xl border p-4 sm:p-5 transition-all duration-300 ${
                isPlaying
                  ? 'border-[#F59E0B]/70 shadow-[0_24px_64px_-16px_rgba(245,158,11,0.32)]'
                  : 'border-[#D4AF37]/25 hover:border-[#F59E0B]/55 hover:-translate-y-0.5 hover:shadow-[0_24px_60px_-16px_rgba(245,158,11,0.22)]'
              }`}
            >
              {/* Top Meta Strip */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#060911]/85 border border-amber-400/45 text-[10px] font-bold tracking-[0.12em] uppercase text-[#F5D076]">
                  <Sparkles className="w-3 h-3 text-[#F59E0B]" />
                  {video.badge}
                </span>

                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-300">
                  <YouTubeEmblem className="w-3.5 h-3.5 text-red-500" />
                  <span>TRUEDEAL GLOBAL</span>
                </span>
              </div>

              {/* 16:9 Responsive YouTube Embed Frame */}
              <div className="relative aspect-video w-full rounded-xl overflow-hidden bg-black border border-white/[0.08]">
                <iframe
                  key={`${video.id}-${nonce}`}
                  src={iframeSrc}
                  title={video.title}
                  width={560}
                  height={315}
                  loading="lazy"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  referrerPolicy="strict-origin-when-cross-origin"
                  className="absolute inset-0 w-full h-full border-0"
                />
              </div>

              {/* Body & Dual Controls */}
              <div className="flex flex-col flex-1 justify-between pt-4 gap-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-[11px] font-semibold text-amber-300/90 tabular-nums">
                    <Clock className="w-3.5 h-3.5 text-[#F59E0B]" />
                    <span>Official Executive Briefing · {video.durationLabel}</span>
                    {isPlaying && (
                      <span className="ml-auto inline-flex items-center gap-1 text-[10px] uppercase tracking-wider text-emerald-300 font-bold">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                        Now Playing
                      </span>
                    )}
                  </div>

                  <h3 className="font-sans text-base sm:text-lg font-semibold text-white leading-snug group-hover:text-[#F5D076] transition-colors">
                    {video.title}
                  </h3>

                  <p className="font-sans text-sm font-normal text-slate-200 leading-relaxed">
                    {video.description}
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => handlePlayInline(video.id)}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#D4AF37] via-[#E5BE4D] to-[#F59E0B] hover:brightness-110 text-[#060911] text-xs font-bold tracking-wide shadow-[0_8px_24px_-8px_rgba(245,158,11,0.5)] transition-all cursor-pointer whitespace-nowrap"
                  >
                    {isPlaying ? (
                      <>
                        <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                        <span>Play Video Again</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5 shrink-0 fill-current" />
                        <span>Play Video</span>
                      </>
                    )}
                  </button>

                  <a
                    href={video.watchUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.1] border border-[#D4AF37]/35 hover:border-[#F59E0B]/70 text-slate-100 hover:text-[#F5D076] text-xs font-bold transition-all whitespace-nowrap"
                  >
                    <YouTubeEmblem className="w-3.5 h-3.5 shrink-0 text-red-500" />
                    <span>Open on YouTube ↗</span>
                  </a>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Community Engagement & Channel Support Bar */}
      <div className="relative z-10 mt-10 rounded-2xl bg-gradient-to-r from-[#D4AF37]/12 via-[#0F1629]/95 to-[#F59E0B]/12 border border-[#D4AF37]/40 p-5 sm:p-6 lg:p-7 backdrop-blur-xl shadow-[0_16px_44px_-18px_rgba(212,175,55,0.28)]">
        <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/12 border border-emerald-400/35 text-[11px] font-bold text-emerald-300 tracking-wide">
              <BadgeCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Official Broadcast • TRUEDEAL GLOBAL Verified YouTube Channel</span>
            </div>

            <h3 className="font-sans text-lg sm:text-xl font-semibold text-[#F5D076] tracking-tight">
              Support Our Global Business Franchise Community 🤝
            </h3>
            <p className="font-sans text-sm font-normal text-slate-200 leading-relaxed">
              If you find these business briefings valuable, please{' '}
              <strong className="text-white font-semibold">LIKE</strong>,{' '}
              <strong className="text-white font-semibold">SHARE</strong>, and{' '}
              <strong className="text-white font-semibold">SUBSCRIBE</strong> to the official
              TRUEDEAL GLOBAL YouTube channel to help fellow entrepreneurs and franchise partners
              discover these opportunities.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row flex-wrap xl:flex-nowrap items-stretch sm:items-center gap-2.5 shrink-0">
            <a
              href="https://youtube.com/shorts/lg9xsr5pSX8"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center px-4 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-[#D4AF37]/40 text-white text-xs font-bold transition-all whitespace-nowrap"
            >
              <span>👍 Like &amp; Watch on YouTube</span>
            </a>

            <a
              href={YOUTUBE_CHANNEL_SUBSCRIBE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold shadow-[0_10px_28px_-10px_rgba(220,38,38,0.65)] transition-all whitespace-nowrap"
            >
              <span>🔔 Subscribe to TRUEDEAL GLOBAL</span>
            </a>

            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center justify-center px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#F59E0B] hover:brightness-110 text-[#060911] text-xs font-extrabold shadow-[0_10px_28px_-10px_rgba(245,158,11,0.5)] transition-all cursor-pointer whitespace-nowrap"
            >
              <span>📤 Share Franchise Page</span>
            </button>
          </div>
        </div>
      </div>

      {/* Share Confirmation Toast */}
      {shareToast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[120] inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#060911] text-[#F5D076] border border-[#F59E0B]/60 shadow-[0_18px_50px_rgba(0,0,0,0.65)] text-sm font-bold animate-fadeIn"
        >
          <Check className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{shareToast}</span>
        </div>
      )}
    </section>
  );
}
