import { useState, useRef } from 'react';
import {
  Play,
  Check,
  Radio,
  Clock,
  Sparkles,
  RotateCcw,
  BadgeCheck,
  ArrowRight
} from 'lucide-react';

interface VideoBriefingItem {
  id: string;
  badge: string;
  durationLabel: string;
  embedUrl: string;
  watchUrl: string;
  title: string;
  description: string;
}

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
    title: 'घर बैठे बनें TrueDeal Global के बिज़नेस पार्टनर | Complete Franchise Briefing',
    description:
      'An in-depth breakdown of our lifetime franchise plans (from ₹2,500 Starter up to the Global Plan), zero annual royalties, twice-weekly IMPS/SWIFT payouts, and live CRM ecosystem.'
  }
];

const FEATURED_SHORT = {
  id: 'h4cRkVnA8t0',
  badge: '⚡ 60-SEC EXECUTIVE PITCH • HINDI',
  embedUrl: 'https://www.youtube.com/embed/h4cRkVnA8t0',
  shortsUrl: 'https://youtube.com/shorts/h4cRkVnA8t0',
  title: 'मात्र ₹2,500 से शुरू करें 15+ ग्लोबल बिज़नेस! 🚀 TrueDeal Global Franchise',
  caption:
    'Watch our 1-minute Hindi executive pitch explaining how one lifetime license unlocks 15+ portals, 50+ services, zero annual royalties, and twice-weekly IMPS/SWIFT payouts.'
};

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
      title: 'TrueDeal Global — Official Business Franchise Briefings',
      text: 'Watch the official TrueDeal Global executive briefings covering 15+ portals, 50+ services, and lifetime franchise tiers.',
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
      className="relative overflow-hidden rounded-[28px] bg-[#060911] border border-[#D4AF37]/30 px-5 py-10 sm:px-8 sm:py-12 lg:px-10 lg:py-14 shadow-[0_28px_80px_-24px_rgba(0,0,0,0.85)]"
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
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#D4AF37]/10 border border-[#D4AF37]/35 text-[11px] font-bold tracking-[0.16em] uppercase text-[#F5D076]">
          <Radio className="w-3.5 h-3.5 text-[#F59E0B]" />
          <span>OFFICIAL CORPORATE MEDIA • TRUEDEAL GLOBAL CHANNEL</span>
        </div>

        <h2
          id="video-briefing-heading"
          className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-white leading-tight text-balance"
          style={{ fontFamily: '"Cinzel", Georgia, serif' }}
        >
          Inside the{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#D4AF37] via-[#F5D076] to-[#F59E0B]">
            TrueDeal Global Franchise Ecosystem
          </span>
        </h2>

        <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl mx-auto text-balance">
          Watch our official widescreen executive briefings alongside our 60-second Hindi pitch
          directly from the TRUEDEAL GLOBAL YouTube channel.
        </p>
      </div>

      {/* Balanced Asymmetric 12-Column Showcase Grid */}
      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-7 items-stretch">
        {/* LEFT COLUMN (7/12): Two Stacked 16:9 Widescreen Executive Briefings */}
        <div className="lg:col-span-7 flex flex-col justify-between gap-6">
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
                className={`group flex flex-col rounded-2xl bg-[#0B101D]/85 backdrop-blur-xl border transition-all duration-300 overflow-hidden ${
                  isPlaying
                    ? 'border-[#F59E0B]/70 shadow-[0_24px_64px_-16px_rgba(245,158,11,0.32)]'
                    : 'border-[#D4AF37]/25 hover:border-[#F59E0B]/55 hover:-translate-y-0.5 hover:shadow-[0_24px_60px_-16px_rgba(245,158,11,0.22)]'
                }`}
              >
                {/* Top Meta Strip */}
                <div className="flex flex-wrap items-center justify-between gap-2 px-5 pt-4 pb-3 border-b border-white/[0.06]">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-gradient-to-r from-[#D4AF37]/20 to-[#F59E0B]/10 border border-[#D4AF37]/40 text-[10px] font-extrabold tracking-[0.12em] uppercase text-[#F5D076]">
                    <Sparkles className="w-3 h-3 text-[#F59E0B]" />
                    {video.badge}
                  </span>

                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-300">
                    <YouTubeEmblem className="w-3.5 h-3.5 text-red-500" />
                    <span>TRUEDEAL GLOBAL</span>
                  </span>
                </div>

                {/* 16:9 Responsive YouTube Embed Frame */}
                <div className="relative w-full aspect-video bg-black border-b border-white/[0.08]">
                  <iframe
                    key={`${video.id}-${nonce}`}
                    src={iframeSrc}
                    title={video.title}
                    loading="lazy"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                    referrerPolicy="strict-origin-when-cross-origin"
                    className="absolute inset-0 w-full h-full border-0"
                  />
                </div>

                {/* Card Body & Dual Controls */}
                <div className="flex flex-col flex-1 justify-between p-5 gap-4">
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

                    <h3 className="text-base sm:text-lg font-bold text-white leading-snug group-hover:text-[#F5D076] transition-colors">
                      {video.title}
                    </h3>

                    <p className="text-xs sm:text-sm text-slate-300/90 leading-relaxed">
                      {video.description}
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => handlePlayInline(video.id)}
                      className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#D4AF37] via-[#E5BE4D] to-[#F59E0B] hover:brightness-110 text-[#060911] text-xs font-extrabold shadow-[0_8px_24px_-8px_rgba(245,158,11,0.5)] transition-all cursor-pointer whitespace-nowrap"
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

        {/* RIGHT COLUMN (5/12): Featured Vertical 9:16 Executive Pitch Spotlight */}
        <article className="lg:col-span-5 flex flex-col justify-between rounded-2xl bg-gradient-to-b from-[#10182C]/95 via-[#0B101D]/95 to-[#070A12]/95 backdrop-blur-xl border border-[#D4AF37]/40 hover:border-[#F59E0B]/75 p-5 sm:p-6 shadow-[0_24px_64px_-16px_rgba(212,175,55,0.22)] hover:shadow-[0_28px_72px_-16px_rgba(245,158,11,0.3)] transition-all duration-300">
          {/* Top Spotlight Pill Badge */}
          <div className="flex flex-col items-center gap-4">
            <div className="inline-flex items-center justify-center px-3.5 py-1.5 rounded-full bg-gradient-to-r from-[#D4AF37]/25 via-[#F59E0B]/20 to-[#D4AF37]/25 border border-[#F59E0B]/55 text-[11px] font-extrabold tracking-[0.12em] uppercase text-[#F5D076] shadow-[0_0_24px_rgba(245,158,11,0.18)] text-center">
              {FEATURED_SHORT.badge}
            </div>

            {/* Sleek Gold-Trimmed Bezel 9:16 Vertical Display Frame */}
            <div className="w-full max-w-[330px] mx-auto rounded-[28px] p-[3px] bg-gradient-to-b from-[#F5D076]/85 via-[#D4AF37]/45 to-[#B8860B]/70 shadow-[0_22px_54px_-12px_rgba(0,0,0,0.9),0_0_36px_rgba(245,158,11,0.18)]">
              <div className="relative w-full aspect-[9/16] rounded-[25px] overflow-hidden bg-black">
                <iframe
                  src={`${FEATURED_SHORT.embedUrl}?rel=0&modestbranding=1`}
                  title={FEATURED_SHORT.title}
                  loading="lazy"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  referrerPolicy="strict-origin-when-cross-origin"
                  className="absolute inset-0 w-full h-full border-0"
                />
              </div>
            </div>
          </div>

          {/* Spotlight Title, Caption & Dual Action Buttons */}
          <div className="mt-6 space-y-4 text-center">
            <div className="space-y-2">
              <h3 className="text-lg sm:text-xl font-bold text-white leading-snug text-balance">
                {FEATURED_SHORT.title}
              </h3>
              <p className="text-xs sm:text-sm text-slate-300/90 leading-relaxed max-w-md mx-auto">
                {FEATURED_SHORT.caption}
              </p>
            </div>

            <div className="flex flex-col gap-2.5 pt-1">
              <button
                type="button"
                onClick={handleRegisterScroll}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-[#D4AF37] via-[#E5BE4D] to-[#F59E0B] hover:brightness-110 text-[#060911] text-sm font-extrabold shadow-[0_10px_28px_-8px_rgba(245,158,11,0.6)] transition-all cursor-pointer"
              >
                <span>Register Now</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>

              <a
                href={FEATURED_SHORT.shortsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.12] border border-[#D4AF37]/40 hover:border-[#F59E0B]/70 text-slate-100 hover:text-[#F5D076] text-xs sm:text-sm font-bold backdrop-blur-md transition-all"
              >
                <YouTubeEmblem className="w-4 h-4 shrink-0 text-red-500" />
                <span>Watch on YouTube Shorts ↗</span>
              </a>
            </div>
          </div>
        </article>
      </div>

      {/* Channel Authenticity & Community Engagement Strip */}
      <div className="relative z-10 mt-8 sm:mt-10 rounded-2xl bg-gradient-to-r from-[#D4AF37]/12 via-[#0F1629]/95 to-[#F59E0B]/12 border border-[#D4AF37]/40 p-5 sm:p-6 lg:p-7 backdrop-blur-xl shadow-[0_16px_44px_-18px_rgba(212,175,55,0.28)]">
        <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            {/* Verified Channel Trust Badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/12 border border-emerald-400/35 text-[11px] font-bold text-emerald-300 tracking-wide">
              <BadgeCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Official Broadcast • TRUEDEAL GLOBAL Verified YouTube Channel</span>
            </div>

            <h3
              className="text-lg sm:text-xl font-bold text-[#F5D076] tracking-tight"
              style={{ fontFamily: '"Cinzel", Georgia, serif' }}
            >
              Support Our Global Business Franchise Community 🤝
            </h3>
            <p className="text-xs sm:text-sm text-slate-200/90 leading-relaxed">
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
              href={FEATURED_SHORT.shortsUrl}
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
              <span>📤 Share With Entrepreneurs</span>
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
