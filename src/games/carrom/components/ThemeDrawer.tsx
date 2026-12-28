import { useEffect } from 'react';
import { X, Check, Lock } from 'lucide-react';
import { STRIKER_THEMES, formatINR } from '../storage';
import { StrikerTheme, StrikerThemeId } from '../types';

interface ThemeDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  selectedThemeId: StrikerThemeId;
  unlockedThemes: StrikerThemeId[];
  walletBalance: number;
  onSelectTheme: (id: StrikerThemeId) => void;
  onUnlockTheme: (theme: StrikerTheme) => void;
}

export function ThemeDrawer({
  isOpen,
  onClose,
  selectedThemeId,
  unlockedThemes,
  walletBalance,
  onSelectTheme,
  onUnlockTheme
}: ThemeDrawerProps) {
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/70 backdrop-blur-xs p-4 pt-14"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Striker and Board Themes"
    >
      <div
        className="w-full max-w-3xl bg-[#0c111d] border border-amber-500/30 rounded-2xl shadow-2xl overflow-hidden text-slate-100"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-amber-500/15">
          <div>
            <h2
              className="text-lg font-bold text-amber-300 tracking-wide"
              style={{ fontFamily: '"Cinzel", Georgia, serif' }}
            >
              Striker & Board Themes
            </h2>
            <p className="text-xs text-slate-400 mt-0.5 tabular-nums">
              VIP Balance: {formatINR(walletBalance)} · Select or unlock tournament hardware
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close themes"
            className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-400 hover:text-amber-300 hover:bg-white/5 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {STRIKER_THEMES.map((theme) => {
            const isUnlocked = unlockedThemes.includes(theme.id);
            const isSelected = selectedThemeId === theme.id;
            const canAfford = walletBalance >= theme.unlockCost;

            return (
              <div
                key={theme.id}
                className={`p-4 rounded-xl border transition-all flex items-center gap-4 ${
                  isSelected
                    ? 'bg-amber-500/10 border-amber-400/70'
                    : 'bg-white/[0.03] border-white/10 hover:border-amber-500/35'
                }`}
              >
                {/* Live mini SVG striker preview */}
                <div className="shrink-0 w-16 h-16 flex items-center justify-center rounded-xl bg-[#060911] border border-white/10">
                  <svg viewBox="0 0 64 64" className="w-12 h-12">
                    <defs>
                      <radialGradient id={`sg_${theme.id}`} cx="35%" cy="32%" r="70%">
                        <stop offset="0%" stopColor={theme.accentColor} />
                        <stop offset="45%" stopColor={theme.primaryColor} />
                        <stop offset="100%" stopColor={theme.secondaryColor} />
                      </radialGradient>
                    </defs>
                    <circle
                      cx="32"
                      cy="32"
                      r="25"
                      fill={`url(#sg_${theme.id})`}
                      stroke={theme.ringColor}
                      strokeWidth="3"
                    />
                    <circle
                      cx="32"
                      cy="32"
                      r="17"
                      fill="none"
                      stroke={theme.accentColor}
                      strokeOpacity="0.85"
                      strokeWidth="1.2"
                    />
                    {[0, 45, 90, 135].map((deg) => (
                      <rect
                        key={deg}
                        x="26"
                        y="26"
                        width="12"
                        height="12"
                        fill="none"
                        stroke={theme.accentColor}
                        strokeOpacity="0.7"
                        strokeWidth="1"
                        transform={`rotate(${deg} 32 32)`}
                      />
                    ))}
                    <circle
                      cx="32"
                      cy="32"
                      r="5"
                      fill={theme.secondaryColor}
                      stroke={theme.ringColor}
                      strokeWidth="1.4"
                    />
                  </svg>
                </div>

                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-white text-sm truncate">{theme.name}</div>
                  <div className="text-xs text-slate-400 mt-0.5 truncate">{theme.subtitle}</div>
                  <div className="mt-3 flex items-center gap-2">
                    {isUnlocked ? (
                      <button
                        type="button"
                        onClick={() => {
                          onSelectTheme(theme.id);
                          onClose();
                        }}
                        className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                          isSelected
                            ? 'bg-amber-500 text-[#060911]'
                            : 'bg-white/10 hover:bg-amber-500/20 text-amber-200'
                        }`}
                      >
                        {isSelected && <Check className="w-3.5 h-3.5" />}
                        {isSelected ? 'Equipped' : 'Equip Theme'}
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={!canAfford}
                        onClick={() => onUnlockTheme(theme)}
                        className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap tabular-nums ${
                          canAfford
                            ? 'bg-amber-500 hover:bg-amber-400 text-[#060911] cursor-pointer'
                            : 'bg-white/5 text-slate-500 cursor-not-allowed'
                        }`}
                      >
                        <Lock className="w-3.5 h-3.5" />
                        Unlock · {formatINR(theme.unlockCost)}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
