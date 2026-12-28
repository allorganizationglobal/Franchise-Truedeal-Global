import { useEffect } from 'react';
import { X, Crown, AlertTriangle, Target, Trophy } from 'lucide-react';

interface RulesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function RulesModal({ isOpen, onClose }: RulesModalProps) {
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Official Carrom Rules"
    >
      <div
        className="w-full max-w-2xl max-h-[86vh] overflow-y-auto bg-[#0c111d] border border-amber-500/30 rounded-2xl text-slate-100 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 flex items-center justify-between px-6 py-4 bg-[#0c111d]/95 backdrop-blur border-b border-amber-500/15">
          <div>
            <h2
              className="text-xl font-bold text-amber-300 tracking-wide"
              style={{ fontFamily: '"Cinzel", Georgia, serif' }}
            >
              Official Rules & Controls
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Carrom Pool · Classic Championship · Touch & Desktop
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close rules"
            className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-400 hover:text-amber-300 hover:bg-white/5 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6 text-sm leading-relaxed text-slate-300">
          <section className="space-y-2">
            <h3 className="flex items-center gap-2 text-amber-300 font-semibold text-base">
              <Target className="w-4 h-4" />
              Precision Controls
            </h3>
            <ul className="space-y-1.5 pl-5 list-disc text-slate-300">
              <li>
                <span className="text-white font-medium">Position Striker:</span> Use the horizontal baseline slider below the board or drag the striker directly between the crimson end circles.
              </li>
              <li>
                <span className="text-white font-medium">Aim & Power:</span> Click or touch the striker and pull backward like a slingshot. The power ring shifts Emerald → Gold → Crimson, showing a dotted sightline, ghost-ball contact ring, and target-coin deflection arrow.
              </li>
              <li>
                <span className="text-white font-medium">Cancel Shot:</span> Release back inside the striker radius to cancel without firing.
              </li>
              <li>
                <span className="text-white font-medium">Baseline Overlap:</span> If your striker overlaps a coin on the baseline it glows red and cannot fire — slide to any legal gap. If no gap exists anywhere on the baseline, firing is permitted per official rules.
              </li>
            </ul>
          </section>

          <section className="space-y-2 border-t border-white/10 pt-5">
            <h3 className="flex items-center gap-2 text-amber-300 font-semibold text-base">
              <Trophy className="w-4 h-4" />
              Playable Modes
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10">
                <div className="font-semibold text-white mb-1">Carrom Pool (Disc Pool)</div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  First player to pocket a White or Black coin claims that color. Pocket all 9 of your color first to win. The Red Queen gives an immediate +3 bonus without needing a cover shot.
                </p>
              </div>
              <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10">
                <div className="font-semibold text-white mb-1">Classic Championship</div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Full tournament rules with the official <strong className="text-amber-300">Queen Cover Rule</strong>. You must cover the Queen to claim +3 points and finish the board cleanly.
                </p>
              </div>
            </div>
          </section>

          <section className="space-y-2 border-t border-white/10 pt-5">
            <h3 className="flex items-center gap-2 text-rose-400 font-semibold text-base">
              <Crown className="w-4 h-4" />
              Queen Cover Rule (Classic Mode)
            </h3>
            <p>
              Pocketing the Crimson-Gold Queen sets its status to <span className="text-amber-300 font-medium">Needs Cover</span>. To claim it, you must pocket one of your own assigned coins on the <span className="text-white font-medium">same shot or your immediately following shot</span>. If you fail to cover it, commit a striker foul, or pocket your final coin before covering, the Queen automatically returns to the center circle.
            </p>
          </section>

          <section className="space-y-2 border-t border-white/10 pt-5">
            <h3 className="flex items-center gap-2 text-rose-400 font-semibold text-base">
              <AlertTriangle className="w-4 h-4" />
              Turns & Fouls
            </h3>
            <ul className="space-y-1.5 pl-5 list-disc">
              <li><span className="text-white font-medium">Extra Turn:</span> Pocketing at least one of your own coins (or legitimately covering the Queen) awards an immediate extra turn.</li>
              <li><span className="text-white font-medium">Striker Foul:</span> Pocketing the striker ends your turn and returns 1 of your already-pocketed coins to the center circle (or holds a due penalty if you have none yet).</li>
              <li><span className="text-white font-medium">Opponent Coin:</span> If you sink an opponent&apos;s coin, it credits their remaining total and passes the turn unless you also pocketed one of your own.</li>
            </ul>
          </section>

          <div className="pt-2 flex justify-end">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-[#060911] font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
            >
              Got It — Back to Board
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
