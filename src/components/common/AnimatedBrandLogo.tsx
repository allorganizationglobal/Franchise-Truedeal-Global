import { useState, useEffect, useRef } from 'react';

/**
 * Default animated 3D brand logo video bundled in /public/assets/aistudio/.
 * Can be overridden at deploy time via VITE_ANIMATED_LOGO_URL.
 */
export const ANIMATED_LOGO_VIDEO_URL: string =
  (import.meta.env.VITE_ANIMATED_LOGO_URL as string | undefined)?.trim() ||
  '/assets/aistudio/truedeal-animated-logo.mp4_d48fd755.mp4';

export const BRAND_LOGO_POSTER = '/assets/truedeal_logo.png';

interface AnimatedBrandLogoProps {
  /** Override video source URL; defaults to ANIMATED_LOGO_VIDEO_URL */
  src?: string;
  /** Override poster/fallback image path */
  poster?: string;
  /** Shape of the gold-rimmed obsidian medallion frame */
  variant?: 'rounded' | 'circle';
  /** Blending mode: use 'normal' for full-frame rich backdrops, 'screen' for pure black backgrounds */
  blendMode?: 'normal' | 'screen';
  /** Additional sizing / positioning classes (e.g. w-12 h-12 or aspect-video w-full max-w-[360px]) */
  className?: string;
  /** Accessible label for the brand emblem */
  alt?: string;
  /** Show an extra ambient champagne-gold halo behind the frame */
  glow?: boolean;
  /** Optional subtle zoom class for tight square medallions */
  videoClassName?: string;
}

export function AnimatedBrandLogo({
  src = ANIMATED_LOGO_VIDEO_URL,
  poster = BRAND_LOGO_POSTER,
  variant = 'rounded',
  blendMode = 'normal',
  className = 'w-12 h-12',
  alt = 'TRUEDEAL GLOBAL Animated 3D Brand Logo',
  glow = false,
  videoClassName = ''
}: AnimatedBrandLogoProps) {
  const [videoFailed, setVideoFailed] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const hasValidVideo = Boolean(src && (src.startsWith('http') || src.startsWith('/')));
  const showVideo = hasValidVideo && !videoFailed;

  useEffect(() => {
    setVideoFailed(false);
  }, [src]);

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

  const shapeClass = variant === 'circle' ? 'rounded-full' : 'rounded-2xl';
  const blendClass = blendMode === 'screen' ? 'mix-blend-screen' : '';

  return (
    <div className={`relative shrink-0 ${className}`}>
      {glow && (
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute -inset-3 ${shapeClass} bg-gradient-to-br from-amber-400/25 via-yellow-500/15 to-amber-600/20 blur-2xl opacity-90`}
        />
      )}

      <div
        className={`relative w-full h-full ${shapeClass} bg-[#060911] border border-amber-500/40 shadow-[0_0_28px_rgba(212,175,55,0.24)] overflow-hidden flex items-center justify-center`}
      >
        {showVideo ? (
          <video
            ref={videoRef}
            src={src}
            poster={poster}
            autoPlay
            loop
            muted
            playsInline
            preload="auto"
            disablePictureInPicture
            controlsList="nodownload nofullscreen noremoteplayback"
            aria-label={alt}
            onError={() => setVideoFailed(true)}
            className={`w-full h-full object-cover object-center ${blendClass} pointer-events-none select-none ${videoClassName}`}
          />
        ) : (
          <img
            src={poster}
            alt={alt}
            className="w-full h-full object-contain p-1.5 drop-shadow-[0_0_12px_rgba(212,175,55,0.28)] select-none"
          />
        )}

        {/* Subtle Inner Gold Specular Rim */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 ${shapeClass} ring-1 ring-inset ring-amber-200/20 shadow-[inset_0_0_18px_rgba(6,9,17,0.35)]`}
        />
      </div>
    </div>
  );
}
