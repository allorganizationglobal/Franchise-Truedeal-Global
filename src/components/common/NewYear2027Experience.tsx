import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';

const SESSION_KEY = 'tdg_ny2027_shown';
const COLORS = ['#F5D076', '#D4AF37', '#F59E0B', '#FFF3C4', '#FBBF24'];

interface Particle { x: number; y: number; vx: number; vy: number; life: number; max: number; r: number; c: string; g: number; }

function FireworksCanvas({ mode }: { mode: 'overlay' | 'burst' }) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || typeof window === 'undefined') return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0, alive = true, last = 0, nextBurst = 0;
    const pts: Particle[] = [];
    const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
    resize();
    window.addEventListener('resize', resize, { passive: true });

    const spawnBurst = (cx: number, cy: number, n = 42) => {
      for (let i = 0; i < n; i++) {
        const a = (Math.PI * 2 * i) / n + (Math.random() - 0.5) * 0.25;
        const s = 1.4 + Math.random() * 4.2;
        pts.push({ x: cx, y: cy, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0, max: 52 + Math.random() * 34, r: 1.4 + Math.random() * 2, c: COLORS[(i + (Math.random() * 5 | 0)) % COLORS.length], g: 0.045 });
      }
    };

    const seed = () => {
      const w = canvas.width, h = canvas.height;
      spawnBurst(w * 0.24, h * 0.28, 38);
      spawnBurst(w * 0.76, h * 0.26, 38);
      if (mode === 'burst') spawnBurst(w * 0.5, h * 0.22, 46);
    };
    seed();

    const loop = (t: number) => {
      if (!alive) return;
      const dt = Math.min((t - (last || t)) / 16.67, 2);
      last = t;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (t > nextBurst) {
        spawnBurst(canvas.width * (0.14 + Math.random() * 0.72), canvas.height * (0.14 + Math.random() * 0.42), mode === 'burst' ? 40 : 32);
        nextBurst = t + (mode === 'burst' ? 520 : 950);
      }
      if (mode === 'overlay' && pts.length < 180 && Math.random() < 0.45) {
        pts.push({ x: Math.random() * canvas.width, y: canvas.height + 6, vx: (Math.random() - 0.5) * 0.4, vy: -(0.8 + Math.random() * 1.4), life: 0, max: 140 + Math.random() * 90, r: 0.9 + Math.random() * 1.5, c: COLORS[Math.random() * COLORS.length | 0], g: -0.002 });
      }

      for (let i = pts.length - 1; i >= 0; i--) {
        const p = pts[i];
        p.life += dt;
        if (p.life >= p.max) { pts.splice(i, 1); continue; }
        p.vy += p.g * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        const alpha = Math.max(0, 1 - p.life / p.max);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.c;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => { alive = false; cancelAnimationFrame(raf); window.removeEventListener('resize', resize); };
  }, [mode]);

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 w-full h-full z-0" />;
}

export function NewYear2027Bar({ onClaim, onReplay }: { onClaim: () => void; onReplay: () => void }) {
  return (
    <div className="relative z-30 w-full bg-[#060911] bg-gradient-to-r from-[#060911] via-[#2B1F06] to-[#060911] border-b border-amber-400/45 py-2.5 px-4 text-center text-xs sm:text-sm text-white shadow-sm">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5">
        <span className="font-semibold tracking-wide text-slate-100">
          🎆 <strong className="text-[#F5D076] font-bold">HAPPY NEW YEAR 2027</strong> &mdash; Global Territory Registrations Now Open Across 15 Enterprise Portals
        </span>
        <button
          type="button"
          onClick={onClaim}
          className="font-bold text-[#FCD34D] hover:text-white underline underline-offset-2 cursor-pointer whitespace-nowrap transition-colors"
        >
          Claim 2027 Territory &rarr;
        </button>
        <button
          type="button"
          onClick={onReplay}
          className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#D4AF37]/20 hover:bg-[#D4AF37]/35 border border-amber-400/60 text-[#FEF3C7] hover:text-white font-semibold text-[11px] transition-colors cursor-pointer whitespace-nowrap"
        >
          ✨ Replay Fireworks
        </button>
      </div>
    </div>
  );
}

export function NewYear2027Overlay({ onCheckTerritories, burstKey }: { onCheckTerritories: () => void; burstKey: number }) {
  const [visible, setVisible] = useState(false);
  const [fading, setFading] = useState(false);
  const [bursting, setBursting] = useState(false);

  const dismiss = (scroll?: boolean) => {
    try { sessionStorage.setItem(SESSION_KEY, '1'); } catch { /* ignore storage restrictions */ }
    setFading(true);
    window.setTimeout(() => { setVisible(false); setFading(false); if (scroll) onCheckTerritories(); }, 350);
  };

  useEffect(() => {
    try { if (sessionStorage.getItem(SESSION_KEY)) return; } catch { /* ignore */ }
    setVisible(true);
    try { sessionStorage.setItem(SESSION_KEY, '1'); } catch { /* ignore */ }
    const timer = window.setTimeout(() => dismiss(false), 5500);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!burstKey) return;
    setBursting(true);
    const t = window.setTimeout(() => setBursting(false), 3000);
    return () => window.clearTimeout(t);
  }, [burstKey]);

  return (
    <>
      {bursting && !visible && (
        <div className="pointer-events-none fixed inset-0 z-[120]">
          <FireworksCanvas mode="burst" />
        </div>
      )}
      {visible && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Happy New Year 2027 Executive Greeting"
          className={`fixed inset-0 z-50 bg-[#060911]/92 backdrop-blur-xl flex items-center justify-center p-4 transition-opacity duration-300 ${fading ? 'opacity-0' : 'opacity-100'}`}
        >
          <FireworksCanvas mode="overlay" />
          <div className="max-w-2xl w-full rounded-3xl border border-amber-400/40 bg-gradient-to-b from-[#0F172A]/95 to-[#060911]/95 p-8 sm:p-12 text-center shadow-[0_0_80px_rgba(212,175,55,0.25)] relative overflow-hidden z-10">
            <button
              type="button"
              onClick={() => dismiss(false)}
              aria-label="Close New Year Greeting"
              className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/5 hover:bg-amber-500/20 border border-amber-400/30 text-amber-200 flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="inline-flex items-center px-4 py-1.5 rounded-full bg-amber-500/10 border border-amber-400/40 text-[11px] font-bold tracking-[0.14em] uppercase text-[#F5D076]">
              ✦ TRUEDEAL GLOBAL OPC PVT. LTD. &bull; GLOBAL EXECUTIVE GREETING ✦
            </div>
            <h2 className="mt-5 font-display bg-gradient-to-r from-amber-200 via-yellow-400 to-amber-500 bg-clip-text text-transparent text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
              HAPPY NEW YEAR 2027
            </h2>
            <p className="text-white font-semibold text-lg sm:text-xl mt-3">
              New Year. New Global Empire. 15 Portals Under One Roof.
            </p>
            <p className="text-slate-200 text-sm sm:text-base mt-3 max-w-xl mx-auto leading-relaxed">
              Wishing ambitious entrepreneurs, consultants, and partners across India, UAE, UK, USA, Canada, Europe &amp; Australia a landmark 2027. Claim your first-mover territory with zero annual royalties and twice-weekly payouts.
            </p>
            <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => dismiss(false)}
                className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gradient-to-r from-amber-400 via-yellow-500 to-amber-500 hover:brightness-110 text-slate-950 font-bold text-sm tracking-wide shadow-[0_10px_28px_-8px_rgba(245,158,11,0.55)] transition-all cursor-pointer whitespace-nowrap"
              >
                Enter 2027 Franchise Portal &rarr;
              </button>
              <button
                type="button"
                onClick={() => dismiss(true)}
                className="w-full sm:w-auto px-6 py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-amber-400/45 text-amber-100 hover:text-[#F5D076] font-bold text-sm tracking-wide backdrop-blur-md transition-all cursor-pointer whitespace-nowrap"
              >
                Check Open 2027 Territories
              </button>
            </div>
            <div className="absolute inset-x-0 bottom-0 h-1 bg-white/10 overflow-hidden">
              <div className="h-full bg-gradient-to-r from-amber-300 via-yellow-400 to-amber-500 origin-left animate-[tdgShrink_5.5s_linear_forwards]" />
            </div>
            <style>{`@keyframes tdgShrink{from{transform:scaleX(1)}to{transform:scaleX(0)}}`}</style>
          </div>
        </div>
      )}
    </>
  );
}
