import { useState, useEffect, useRef } from 'react';

/**
 * Compressed animated 3D brand logo video bundled in /public/assets/opt/.
 * Resolution: 960x540 H.264 (599 KB, stripped audio, +faststart).
 * Loaded lazily on user interaction so initial mobile page load stays under 1.5 MB.
 * Can be overridden via VITE_ANIMATED_LOGO_URL.
 */
export const ANIMATED_LOGO_VIDEO_URL: string =
  (import.meta.env.VITE_ANIMATED_LOGO_URL as string | undefined)?.trim() ||
  '/assets/opt/truedeal-animated-logo-opt.mp4';

export const BRAND_LOGO_POSTER = '/assets/opt/truedeal-hero-poster.webp';
export const BRAND_LOGO_POSTER_SM = '/assets/opt/truedeal-hero-poster-sm.webp';

interface AnimatedBrandLogoProps {
  /** Override video source URL; defaults to ANIMATED_LOGO_VIDEO_URL */
  src?: string;
  /** Override poster/fallback image path */
  poster?: string;
  /** Frame corner style */
  variant?: 'rounded' | 'compact' | 'circle';
  /** Video fit mode: defaults to 'contain' so every pixel stays visible */
  fit?: 'contain' | 'cover';
  /** Blending mode: use 'normal' for full-frame rich backdrops, 'screen' for pure black backgrounds */
  blendMode?: 'normal' | 'screen';
  /** Additional sizing / positioning classes on the outer frame */
  className?: string;
  /** Accessible label for the brand emblem */
  alt?: string;
  /** Show an extra ambient champagne-gold halo behind the frame */
  glow?: boolean;
  /** Optional extra classes on the video element */
  videoClassName?: string;
}

export function AnimatedBrandLogo({
  src = ANIMATED_LOGO_VIDEO_URL,
  poster = BRAND_LOGO_POSTER,
  variant = 'rounded',
  fit = 'contain',
  blendMode = 'normal',
  className = 'w-[71px] h-[40px]',
  alt = 'TRUEDEAL GLOBAL OPC PVT LTD Official Brand Crest',
  glow = false,
  videoClassName = ''
}: AnimatedBrandLogoProps) {
  const [videoFailed, setVideoFailed] = useState(false);
  const [shouldLoadVideo, setShouldLoadVideo] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const hasValidVideo = Boolean(src && (src.startsWith('http') || src.startsWith('/')));
  const showVideo = hasValidVideo && shouldLoadVideo && !videoFailed;

  useEffect(() => {
    setVideoFailed(false);
  }, [src]);

  // Wait for first user gesture (or click) so zero MP4 bytes auto-download on initial mobile paint.
  useEffect(() => {
    if (!hasValidVideo || shouldLoadVideo) return;
    if (typeof window === 'undefined') return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    const activate = () => setShouldLoadVideo(true);
    const events: Array<keyof WindowEventMap> = ['pointerdown', 'touchstart', 'keydown', 'scroll'];
    events.forEach((evt) => window.addEventListener(evt, activate, { once: true, passive: true }));
    return () => {
      events.forEach((evt) => window.removeEventListener(evt, activate));
    };
  }, [hasValidVideo, shouldLoadVideo]);

  useEffect(() => {
    if (!showVideo || !videoRef.current) return;
    const el = videoRef.current;
    el.muted = true;
    el.defaultMuted = true;
    el.playsInline = true;
    el.loop = true;
    const playPromise = el.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        // Autoplay fallback guard for restricted mobile power-saving modes
      });
    }
  }, [showVideo, src]);

  const shapeClass =
    variant === 'circle'
      ? 'rounded-full'
      : variant === 'compact'
        ? 'rounded-lg'
        : 'rounded-2xl';
  const fitClass = fit === 'cover' ? 'object-cover' : 'object-contain';
  const blendClass = blendMode === 'screen' ? 'mix-blend-screen' : '';

  return (
    <div
      className={`relative shrink-0 ${className} ${shapeClass} bg-[#060911] border border-amber-500/45 shadow-[0_0_26px_rgba(212,175,55,0.22)] ${
        glow ? 'ring-1 ring-amber-300/20 shadow-[0_0_48px_rgba(212,175,55,0.3)]' : ''
      } overflow-hidden flex items-center justify-center`}
    >
      {showVideo ? (
        <video
          ref={videoRef}
          src={src}
          poster={poster}
          width={960}
          height={540}
          loop
          muted
          playsInline
          preload="none"
          disablePictureInPicture
          controlsList="nodownload nofullscreen noremoteplayback"
          aria-label={alt}
          onError={() => setVideoFailed(true)}
          className={`block w-full h-full ${fitClass} object-center ${blendClass} pointer-events-none select-none ${videoClassName}`}
        />
      ) : (
        <img
          src={poster}
          srcSet={poster === BRAND_LOGO_POSTER ? `${BRAND_LOGO_POSTER_SM} 640w, ${BRAND_LOGO_POSTER} 960w` : undefined}
          sizes="(max-width: 640px) 340px, 600px"
          width={960}
          height={540}
          loading="eager"
          decoding="async"
          fetchPriority="high"
          alt={alt}
          className={`block w-full h-full ${fitClass} object-center ${blendClass} select-none ${videoClassName}`}
        />
      )}
    </div>
  );
}
