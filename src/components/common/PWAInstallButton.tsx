import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Download, Share, PlusSquare, X, Smartphone, Monitor } from 'lucide-react';
import { usePWAInstall } from '../../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'header' | 'mobile-icon' | 'mobile-drawer';
  label?: string;
}

export function PWAInstallButton({
  variant = 'header',
  label = 'Install App'
}: PWAInstallButtonProps) {
  const { isInstalled, isIOS, install } = usePWAInstall();
  const [showGuideModal, setShowGuideModal] = useState(false);

  useEffect(() => {
    if (!showGuideModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowGuideModal(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showGuideModal]);

  // Automatically hide once running inside the installed standalone app
  if (isInstalled) return null;

  const handleClick = async () => {
    if (isIOS) {
      setShowGuideModal(true);
      return;
    }
    const result = await install();
    if (result === 'unavailable') {
      setShowGuideModal(true);
    }
  };

  const buttonNode =
    variant === 'mobile-drawer' ? (
      <button
        type="button"
        onClick={handleClick}
        className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-[#0B1120] border border-amber-400/50 text-amber-200 hover:bg-[#111A2E] hover:border-amber-300 text-sm font-bold flex items-center justify-center gap-2.5 transition-all cursor-pointer shadow-[0_8px_24px_-12px_rgba(212,175,55,0.45)]"
      >
        <img
          src="/assets/opt/truedeal-logo-96.webp?v=2027"
          alt="TRUEDEAL GLOBAL App Icon"
          width={22}
          height={22}
          loading="lazy"
          decoding="async"
          className="w-[22px] h-[22px] rounded-md object-cover border border-amber-400/40 shrink-0"
        />
        <span>{label}</span>
        <Download className="w-4 h-4 text-amber-400 shrink-0" />
      </button>
    ) : variant === 'mobile-icon' ? (
      <button
        type="button"
        onClick={handleClick}
        aria-label="Install TRUEDEAL GLOBAL App"
        title="Install TRUEDEAL GLOBAL App"
        className="xl:hidden inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-[#060911] border border-amber-400/50 text-amber-200 hover:border-amber-300 text-[11px] font-bold transition-all cursor-pointer whitespace-nowrap shrink-0"
      >
        <img
          src="/assets/opt/truedeal-logo-96.webp?v=2027"
          alt=""
          aria-hidden="true"
          width={18}
          height={18}
          loading="lazy"
          decoding="async"
          className="w-[18px] h-[18px] rounded-full object-cover shrink-0"
        />
        <span className="hidden sm:inline">App</span>
        <Download className="w-3 h-3 text-amber-400 shrink-0 sm:hidden" />
      </button>
    ) : (
      <button
        type="button"
        onClick={handleClick}
        className="inline-flex items-center gap-2 pl-2 pr-3.5 py-1.5 rounded-full bg-[#060911] border border-amber-400/55 text-amber-200 hover:text-amber-100 hover:border-amber-300 hover:bg-[#0D1426] text-xs font-bold tracking-wide shadow-[0_6px_18px_-8px_rgba(212,175,55,0.5)] transition-all cursor-pointer whitespace-nowrap shrink-0"
        title="Install TRUEDEAL GLOBAL Franchise App"
      >
        <img
          src="/assets/opt/truedeal-logo-96.webp?v=2027"
          alt="TRUEDEAL GLOBAL App Icon"
          width={20}
          height={20}
          loading="lazy"
          decoding="async"
          className="w-5 h-5 rounded-full object-cover ring-1 ring-amber-400/50 shrink-0"
        />
        <span>{label}</span>
      </button>
    );

  const guideModal =
    showGuideModal && typeof document !== 'undefined'
      ? createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="pwa-install-modal-title"
            className="fixed inset-0 z-[120] flex items-center justify-center bg-black/80 backdrop-blur-md p-4"
            onClick={() => setShowGuideModal(false)}
          >
            <div
              className="w-full max-w-md rounded-3xl border border-amber-400/45 bg-[#0B1120] p-6 sm:p-7 text-slate-100 shadow-[0_0_80px_rgba(212,175,55,0.22)] space-y-5"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <img
                    src="/assets/opt/truedeal-logo-96.webp?v=2027"
                    alt="TRUEDEAL GLOBAL Official App Icon"
                    width={52}
                    height={52}
                    loading="lazy"
                    decoding="async"
                    className="w-[52px] h-[52px] rounded-2xl object-cover border border-amber-400/45 shadow-lg shrink-0"
                  />
                  <div>
                    <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-amber-300">
                      TRUEDEAL GLOBAL App
                    </div>
                    <h3
                      id="pwa-install-modal-title"
                      className="font-display text-lg sm:text-xl font-bold text-white leading-tight"
                    >
                      {isIOS ? 'Add to Home Screen' : 'Install Franchise Portal'}
                    </h3>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowGuideModal(false)}
                  aria-label="Close install instructions"
                  className="p-1.5 rounded-lg border border-white/15 text-slate-300 hover:text-white hover:border-amber-400/40 cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {isIOS ? (
                <div className="space-y-3 text-xs sm:text-sm text-slate-200">
                  <div className="flex items-start gap-3 rounded-xl border border-white/10 bg-[#060911] p-3.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-400/15 text-amber-300 shrink-0">
                      <Share className="w-4 h-4" />
                    </div>
                    <p className="leading-relaxed">
                      <strong className="text-white">1. Tap the Share button</strong>{' '}
                      <span className="font-mono text-amber-300">[↑]</span> in Safari&apos;s toolbar.
                    </p>
                  </div>
                  <div className="flex items-start gap-3 rounded-xl border border-white/10 bg-[#060911] p-3.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-400/15 text-amber-300 shrink-0">
                      <PlusSquare className="w-4 h-4" />
                    </div>
                    <p className="leading-relaxed">
                      <strong className="text-white">2. Scroll down &amp; tap &ldquo;Add to Home Screen&rdquo;</strong>{' '}
                      to launch TRUEDEAL GLOBAL like a native app.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="space-y-3 text-xs sm:text-sm text-slate-200">
                  <div className="flex items-start gap-3 rounded-xl border border-white/10 bg-[#060911] p-3.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-400/15 text-amber-300 shrink-0">
                      <Monitor className="w-4 h-4" />
                    </div>
                    <p className="leading-relaxed">
                      <strong className="text-white">Chrome / Edge Desktop:</strong> Click the install icon inside the address bar or open browser menu (⋮) →{' '}
                      <span className="text-amber-300 font-semibold">Install TRUEDEAL GLOBAL Franchise</span>.
                    </p>
                  </div>
                  <div className="flex items-start gap-3 rounded-xl border border-white/10 bg-[#060911] p-3.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-400/15 text-amber-300 shrink-0">
                      <Smartphone className="w-4 h-4" />
                    </div>
                    <p className="leading-relaxed">
                      <strong className="text-white">Android Phone:</strong> Tap browser menu (⋮) →{' '}
                      <span className="text-amber-300 font-semibold">Add to Home screen / Install app</span>.
                    </p>
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={() => setShowGuideModal(false)}
                className="w-full min-h-[44px] rounded-xl bg-gradient-to-r from-amber-300 via-yellow-400 to-amber-500 text-[#060911] text-sm font-bold hover:brightness-110 transition-all cursor-pointer"
              >
                Got It
              </button>
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <>
      {buttonNode}
      {guideModal}
    </>
  );
}
