import { useState, useEffect, useRef } from 'react';

/**
 * Default animated 3D brand logo video bundled in /public/assets/aistudio/.
 * Native resolution: 1920x1080 Full HD (16:9) with balanced safe margins.
 * Can be overridden via VITE_ANIMATED_LOGO_URL.
 */
export const ANIMATED_LOGO_VIDEO_URL: string =
  (import.meta.env.VITE_ANIMATED_LOGO_URL as string | undefined)?.trim() ||
  '/assets/aistudio/TRUEDEAL_GLOBAL_Animated_Logo_FullHD_63686b97.mp4';

export const BRAND_LOGO_POSTER = '/assets/truedeal_logo.png';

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

  const shapeClass =
    variant === 'circle'
      ? 'rounded-full'
      : variant === 'compact'
        ? 'rounded-lg'
        : 'rounded-2xl';
  const fitClass = fit === 'cover' ? 'object-cover' : 'object-contain';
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
        className={`relative w-full h-full ${shapeClass} bg-[#060911] border border-amber-500/45 shadow-[0_0_26px_rgba(212,175,55,0.22)] overflow-hidden flex items-center justify-center`}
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
            className={`block w-full h-full ${fitClass} object-center ${blendClass} pointer-events-none select-none ${videoClassName}`}
          />
        ) : (
          <img
            src={poster}
            alt={alt}
            className="w-full h-full object-contain p-1.5 drop-shadow-[0_0_12px_rgba(212,175,55,0.28)] select-none"
          />
        )}

        {/* Crisp Hairline Gold Inner Rim */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 ${shapeClass} ring-1 ring-inset ring-amber-200/15`}
        />
      </div>
    </div>
  );
}
