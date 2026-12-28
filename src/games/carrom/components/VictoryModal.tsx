import { useEffect, useState } from 'react';
import { Trophy, RotateCcw, LayoutGrid, Crown } from 'lucide-react';
import { MatchSummary } from '../types';
import { formatINR } from '../storage';

interface VictoryModalProps {
  summary: MatchSummary | null;
  onRematch: () => void;
  onChangeMode: () => void;
}

export function VictoryModal({ summary, onRematch, onChangeMode }: VictoryModalProps) {
  const [displayPrize, setDisplayPrize] = useState(0);

  useEffect(() => {
    if (!summary) return;
    if (summary.prizeAwarded <= 0) {
      setDisplayPrize(0);
      return;
    }
    const target = summary.prizeAwarded;
    const duration = 900;
    const start = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const ease = 1 - Math.pow(1 - t, 3);
      setDisplayPrize(Math.round(target * ease));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [summary]);

  if (!summary) return null;

  const p1Accuracy =
    summary.p1.shotsTaken > 0
      ? Math.round((summary.p1.shotsPocketed / summary.p1.shotsTaken) * 100)
      : 0;
  const p2Accuracy =
    summary.p2.shotsTaken > 0
      ? Math.round((summary.p2.shotsPocketed / summary.p2.shotsTaken) * 100)
      : 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 backdrop-blur-md p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Match Victory Summary"
    >
      <div className="w-full max-w-xl bg-[#0c111d] border border-amber-400/45 rounded-2xl shadow-2xl overflow-hidden text-slate-100">
        {/* Regal victory header */}
        <div className="px-6 pt-8 pb-6 text-center bg-gradient-to-b from-amber-500/20 via-amber-500/5 to-transparent border-b border-amber-500/15">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-amber-500/20 border border-amber-400/50 flex items-center justify-center text-amber-300 shadow-lg">
            <Trophy className="w-8 h-8" />
          </div>
          <p className="text-xs font-medium text-amber-300/90 tracking-wide">
            {summary.mode === 'classic' ? 'Classic Championship' : 'Carrom Pool'} · Match Complete
          </p>
          <h2
            className="text-2xl sm:text-3xl font-bold text-white mt-1.5"
            style={{ fontFamily: '"Cinzel", Georgia, serif' }}
          >
            {summary.winnerName} Wins
          </h2>
          <p className="text-sm text-slate-300 mt-1">{summary.reason}</p>

          {summary.prizeAwarded > 0 && (
            <div className="mt-5 inline-flex flex-col items-center">
              <span className="text-xs text-slate-400">
                {summary.isPlayerVictory ? 'Prize Payout Credited' : 'Winner Purse'}
              </span>
              <span className="text-3xl font-bold text-amber-300 tabular-nums mt-0.5 font-mono">
                +{formatINR(displayPrize)}
              </span>
            </div>
          )}
        </div>

        {/* Side-by-side match telemetry */}
        <div className="p-6">
          <div className="grid grid-cols-3 text-xs text-slate-400 pb-2 border-b border-white/10 font-medium">
            <div className="text-left">Metric</div>
            <div className="text-center text-amber-200 truncate">{summary.p1.name}</div>
            <div className="text-center text-slate-200 truncate">{summary.p2.name}</div>
          </div>

          <div className="divide-y divide-white/[0.06] text-sm tabular-nums">
            <div className="grid grid-cols-3 py-2.5 items-center">
              <div className="text-slate-400 text-xs">Final Score</div>
              <div className="text-center font-semibold text-white">{summary.p1.score}</div>
              <div className="text-center font-semibold text-white">{summary.p2.score}</div>
            </div>
            <div className="grid grid-cols-3 py-2.5 items-center">
              <div className="text-slate-400 text-xs">Coins Pocketed</div>
              <div className="text-center text-slate-200">{summary.p1.pocketedOwn} / 9</div>
              <div className="text-center text-slate-200">{summary.p2.pocketedOwn} / 9</div>
            </div>
            <div className="grid grid-cols-3 py-2.5 items-center">
              <div className="text-slate-400 text-xs">Shots Taken</div>
              <div className="text-center text-slate-200">{summary.p1.shotsTaken}</div>
              <div className="text-center text-slate-200">{summary.p2.shotsTaken}</div>
            </div>
            <div className="grid grid-cols-3 py-2.5 items-center">
              <div className="text-slate-400 text-xs">Accuracy</div>
              <div className="text-center text-emerald-300 font-medium">{p1Accuracy}%</div>
              <div className="text-center text-emerald-300 font-medium">{p2Accuracy}%</div>
            </div>
            <div className="grid grid-cols-3 py-2.5 items-center">
              <div className="text-slate-400 text-xs">Longest Streak</div>
              <div className="text-center text-amber-300">{summary.p1.longestStreak}</div>
              <div className="text-center text-amber-300">{summary.p2.longestStreak}</div>
            </div>
            <div className="grid grid-cols-3 py-2.5 items-center">
              <div className="text-slate-400 text-xs flex items-center gap-1">
                <Crown className="w-3.5 h-3.5 text-rose-400" />
                Queen Bonus
              </div>
              <div className="text-center text-rose-300 font-medium">
                {summary.p1.queenBonus > 0 ? `+${summary.p1.queenBonus}` : '—'}
              </div>
              <div className="text-center text-rose-300 font-medium">
                {summary.p2.queenBonus > 0 ? `+${summary.p2.queenBonus}` : '—'}
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <button
              type="button"
              onClick={onRematch}
              className="flex-1 py-3 px-5 rounded-xl bg-amber-500 hover:bg-amber-400 text-[#060911] font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              Play Rematch
            </button>
            <button
              type="button"
              onClick={onChangeMode}
              className="flex-1 py-3 px-5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
            >
              <LayoutGrid className="w-4 h-4" />
              Change Mode
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
