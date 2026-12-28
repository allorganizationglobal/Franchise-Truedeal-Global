import { useState, useEffect } from 'react';
import { ShieldCheck, X } from 'lucide-react';

export type CookieConsentChoice = 'all' | 'essential';

const STORAGE_KEY = 'truedeal_cookie_consent';

export function getSavedCookieConsent(): CookieConsentChoice | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed?.choice === 'all' || parsed?.choice === 'essential') {
      return parsed.choice;
    }
    return null;
  } catch {
    return null;
  }
}

interface CookieConsentBannerProps {
  onNavigate: (tab: string) => void;
  forceOpen?: boolean;
  onDismissForce?: () => void;
  onVisibilityChange?: (visible: boolean) => void;
}

export function CookieConsentBanner({
  onNavigate,
  forceOpen = false,
  onDismissForce,
  onVisibilityChange
}: CookieConsentBannerProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (forceOpen) {
      setVisible(true);
      onVisibilityChange?.(true);
      return;
    }
    const existing = getSavedCookieConsent();
    const shouldShow = !existing;
    setVisible(shouldShow);
    onVisibilityChange?.(shouldShow);
  }, [forceOpen, onVisibilityChange]);

  if (!visible) return null;

  const saveChoice = (choice: CookieConsentChoice) => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          choice,
          updatedAt: new Date().toISOString()
        })
      );
    } catch {
      // Ignore storage quota errors cleanly
    }
    setVisible(false);
    onVisibilityChange?.(false);
    onDismissForce?.();
  };

  return (
    <div
      role="region"
      aria-label="Cookie and Privacy Preferences"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-amber-500/25 bg-[#060911]/95 py-3 text-slate-200 shadow-[0_-10px_40px_rgba(0,0,0,0.65)] backdrop-blur-xl"
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 pr-4 sm:flex-row sm:items-center sm:justify-between lg:px-6 sm:pr-56 lg:pr-56">
        <div className="flex items-start gap-2.5 text-xs leading-relaxed text-slate-300">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
          <p>
            We use essential cookies and local storage for security, currency, language, and session continuity, plus optional analytics cookies under GDPR/UK standards. View our{' '}
            <button
              type="button"
              onClick={() => onNavigate('privacy')}
              className="cursor-pointer font-semibold text-amber-300 underline hover:text-amber-200"
            >
              Privacy Policy
            </button>
            .
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => saveChoice('essential')}
            className="cursor-pointer whitespace-nowrap rounded-lg border border-white/15 bg-white/[0.04] px-3.5 py-1.5 text-xs font-semibold text-slate-200 transition-colors hover:border-amber-500/40 hover:text-white"
          >
            Essential Only
          </button>
          <button
            type="button"
            onClick={() => saveChoice('all')}
            className="cursor-pointer whitespace-nowrap rounded-lg bg-amber-500 px-3.5 py-1.5 text-xs font-bold text-slate-950 transition-colors hover:bg-amber-400"
          >
            Accept All
          </button>
          {forceOpen && (
            <button
              type="button"
              onClick={() => {
                setVisible(false);
                onVisibilityChange?.(false);
                onDismissForce?.();
              }}
              aria-label="Close cookie preferences"
              className="cursor-pointer rounded-lg p-1 text-slate-400 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
