import { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Award,
  Layers,
  KeyRound,
  Globe2,
  ArrowRight,
  ZoomIn,
  ZoomOut,
  X,
  Check
} from 'lucide-react';

const CERTIFICATE_IMAGE_SRC =
  '/assets/aistudio/Gemini_Generated_Image_b7b04a4ae42be9c8__1__5fe52ed9.png';

interface OfficialFranchiseCredentialsSectionProps {
  onNavigate?: (tab: string) => void;
  onSelectApply?: () => void;
}

const TRUST_POINTS = [
  {
    icon: ShieldCheck,
    title: 'Official Corporate Appointment',
    body: 'Issued under TRUEDEAL GLOBAL OPC PVT. LTD. (Government of India MCA Registered, Ministry of Corporate Affairs, CIN: U74999DL2021OPC384129).'
  },
  {
    icon: Award,
    title: 'Dual Executive Authorization',
    body: 'Signed by Chandan Singh (Founder & Managing Director) and Amandeep Tandon (Director of Global Operations, Franchise Governance Board) with official 3D gold embossed security seal.'
  },
  {
    icon: Layers,
    title: 'Scope of Operational Authority',
    body: 'Legally authorizes the partner to deliver and monetize all 50+ enterprise services across our 15 global business portals.'
  },
  {
    icon: KeyRound,
    title: 'Lifetime Validity & Exclusivity',
    body: 'Fully non-expiring with a unique cryptographic Certificate Tracking ID (TDG-FRAN-XXXX) recorded in the central CRM registry.'
  },
  {
    icon: Globe2,
    title: 'Global Jurisdiction',
    body: 'Valid across domestic and international territories (India, UAE/Dubai, UK, USA, Canada, Europe, and Australia).'
  }
];

const SECURITY_BADGES = [
  'MCA Registered (Govt. of India)',
  'Unique Certificate Registry Tracking',
  '3D Holographic Security Foil',
  'Verifiable via TrueDeal Global CRM Portal'
];

export function OfficialFranchiseCredentialsSection({
  onNavigate,
  onSelectApply
}: OfficialFranchiseCredentialsSectionProps) {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [zoomed, setZoomed] = useState(false);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxOpen(false);
        setZoomed(false);
      }
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [lightboxOpen]);

  const handleRegister = () => {
    if (onSelectApply) {
      onSelectApply();
      return;
    }
    if (onNavigate) {
      onNavigate('apply');
      return;
    }
    document.getElementById('plans-catalog')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section
      id="official-credentials"
      aria-labelledby="official-credentials-heading"
      className="relative overflow-hidden max-w-7xl mx-auto rounded-[28px] border border-[#D4AF37]/30 bg-gradient-to-br from-[#0B1120] via-[#060911] to-[#0E1424] px-5 py-10 sm:px-8 sm:py-12 lg:px-10 lg:py-14 shadow-[0_28px_80px_-24px_rgba(0,0,0,0.85)]"
    >
      {/* Top Champagne-Gold Hairline & Ambient Glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#F59E0B]/70 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-[#D4AF37]/10 blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 -right-24 -translate-y-1/2 h-96 w-96 rounded-full bg-[#F59E0B]/12 blur-[120px]"
      />

      {/* Section Header */}
      <div className="relative z-10 text-center max-w-3xl mx-auto space-y-4 mb-10 sm:mb-12">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/35 font-sans text-xs font-semibold tracking-[0.15em] uppercase text-[#F5D076]">
          <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse shrink-0" />
          <span>CORPORATE CREDENTIALS &amp; TRUST ANCHOR</span>
        </div>

        <h2
          id="official-credentials-heading"
          className="font-display text-2xl sm:text-4xl font-bold tracking-normal text-white leading-[1.28] text-balance"
        >
          Official Franchise{' '}
          <span className="inline-block pb-1 bg-gradient-to-r from-amber-200 via-yellow-400 to-amber-500 bg-clip-text text-transparent">
            Appointment &amp; Governance
          </span>
        </h2>

        <p className="font-sans text-sm sm:text-base font-normal text-slate-200 leading-relaxed max-w-2xl mx-auto text-balance">
          Every registered partner receives a legally authorized, digitally verifiable Certificate
          of Franchise Appointment issued by TRUEDEAL GLOBAL OPC PVT. LTD.
        </p>
      </div>

      {/* Balanced 12-Column Split Grid */}
      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        {/* LEFT COLUMN (6/12): Authentic Credentials & Partner Governance Content */}
        <div className="lg:col-span-6 rounded-2xl bg-[#0B101D]/85 backdrop-blur-xl border border-[#D4AF37]/25 p-6 sm:p-8 space-y-6 shadow-[0_18px_50px_-20px_rgba(0,0,0,0.75)]">
          <div className="space-y-2 border-b border-white/[0.08] pb-4">
            <span className="font-sans text-xs font-semibold uppercase tracking-[0.15em] text-amber-400 block">
              Institutional Authority &amp; Verification
            </span>
            <h3 className="font-sans text-xl sm:text-2xl font-semibold tracking-tight text-white leading-snug">
              Recognized Worldwide. Governed Locally.
            </h3>
          </div>

          <ul className="space-y-4">
            {TRUST_POINTS.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.title} className="flex items-start gap-3.5 group">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center shrink-0 group-hover:bg-amber-500/20 group-hover:border-amber-400/50 transition-colors">
                    <Icon className="w-4 h-4 text-[#F5D076]" />
                  </div>
                  <div className="space-y-0.5 min-w-0">
                    <h4 className="font-sans text-sm font-semibold text-white">{item.title}</h4>
                    <p className="font-sans text-sm font-normal text-slate-200 leading-relaxed">
                      {item.body}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>

          {/* Action Buttons & Issuance Note */}
          <div className="pt-2 border-t border-white/[0.08] space-y-3">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <button
                type="button"
                onClick={handleRegister}
                className="flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-amber-400 via-yellow-500 to-amber-500 hover:brightness-110 text-slate-950 text-xs sm:text-sm font-bold tracking-wide shadow-[0_10px_28px_-8px_rgba(245,158,11,0.55)] transition-all cursor-pointer whitespace-nowrap"
              >
                <span>Register &amp; Secure Your License</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>

              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                className="flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#060911]/85 hover:bg-white/[0.12] border border-[#D4AF37]/45 hover:border-amber-400/70 text-slate-100 hover:text-[#F5D076] text-xs sm:text-sm font-bold tracking-wide backdrop-blur-md transition-all cursor-pointer whitespace-nowrap"
              >
                <span>View Sample Certificate 🔍</span>
              </button>
            </div>

            <p className="text-[11px] text-slate-300 text-center sm:text-left font-medium">
              Issued within 48 hours of successful onboarding and compliance verification.
            </p>
          </div>
        </div>

        {/* RIGHT COLUMN (6/12): Designer Museum-Framed Certificate Showcase */}
        <div className="lg:col-span-6 flex flex-col items-center gap-4">
          <div className="relative w-full">
            {/* Outer Thick Deep-Brushed Metallic Antique Gold Frame with Ornate Inner Bevels */}
            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              aria-label="Inspect sample Certificate of Franchise Appointment in full view"
              className="group relative block w-full text-left rounded-2xl p-3 sm:p-4 bg-gradient-to-br from-[#F5D076] via-[#B8860B] to-[#6E4F0E] shadow-[0_30px_80px_-20px_rgba(0,0,0,0.92),0_0_48px_rgba(212,175,55,0.22)] hover:shadow-[0_34px_90px_-18px_rgba(0,0,0,0.95),0_0_64px_rgba(245,158,11,0.34)] transition-all duration-300 cursor-pointer focus:outline-none focus:ring-2 focus:ring-amber-400"
            >
              {/* Ornate Outer Bevel Ring */}
              <div className="relative rounded-xl p-[2px] bg-gradient-to-br from-[#4D3609] via-[#F5D076]/80 to-[#4D3609] shadow-inner">
                {/* Executive Dark Obsidian/Navy Matted Border with Gold Fillet Trim */}
                <div className="relative rounded-[10px] bg-gradient-to-b from-[#0E1629] via-[#060911] to-[#0A1020] p-3 sm:p-4 border border-[#D4AF37]/30 overflow-hidden">
                  {/* Gold Fillet Inner Trim Frame */}
                  <div className="relative rounded-md p-[2px] bg-gradient-to-br from-[#F5D076]/90 via-[#D4AF37]/50 to-[#9A7116]/90 shadow-[0_12px_30px_rgba(0,0,0,0.75)] overflow-hidden">
                    <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[4px] bg-[#FAF6EC]">
                      <img
                        src={CERTIFICATE_IMAGE_SRC}
                        alt="Sample Official Certificate of Franchise Appointment issued to Geetanjali Thakur by TRUEDEAL GLOBAL OPC PVT. LTD."
                        className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-[1.03]"
                      />

                      {/* Fine Diagonal Glass Glare Overlay */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-white/[0.08] to-white/[0.16] opacity-70 group-hover:opacity-90 transition-opacity duration-300"
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -top-1/2 -left-1/4 w-[70%] h-[200%] rotate-12 bg-gradient-to-r from-transparent via-white/[0.12] to-transparent"
                      />

                      {/* Hover Magnifying Glass Overlay */}
                      <div className="absolute inset-0 bg-[#060911]/55 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center p-4">
                        <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#060911]/90 border border-[#F5D076]/70 text-[#F5D076] text-xs font-bold shadow-[0_10px_30px_rgba(0,0,0,0.6)]">
                          <ZoomIn className="w-4 h-4 shrink-0" />
                          <span>Click to Inspect Security Details</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Angled Gold-Foil Top Corner Specimen Ribbon */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-2.5 -right-2 sm:-top-3 sm:-right-3 z-20 rotate-[4deg] px-3 py-1 rounded-md bg-gradient-to-r from-[#F5D076] via-[#D4AF37] to-[#F59E0B] border border-[#FFF3C4]/80 text-[#060911] text-[9px] sm:text-[10px] font-black tracking-[0.12em] uppercase shadow-[0_10px_24px_rgba(0,0,0,0.55)]"
              >
                OFFICIAL PARTNER CERTIFICATE SPECIMEN
              </div>
            </button>
          </div>

          <p className="inline-block rounded-full bg-[#060911]/85 border border-amber-500/30 px-4 py-1.5 text-xs text-slate-200 text-center font-medium">
            Sample Specimen • Issued to{' '}
            <strong className="text-[#F5D076] font-semibold">Geetanjali Thakur</strong> (National
            Master Partner)
          </p>
        </div>
      </div>

      {/* Bottom Security & Compliance Trust Bar */}
      <div className="relative z-10 mt-10 rounded-2xl border border-[#D4AF37]/35 bg-gradient-to-r from-[#D4AF37]/10 via-[#0B101D]/90 to-[#F59E0B]/10 px-5 py-4 backdrop-blur-xl">
        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2.5 text-xs font-semibold text-[#F5D076]">
          {SECURITY_BADGES.map((badge, idx) => (
            <div key={badge} className="inline-flex items-center gap-2 whitespace-nowrap">
              <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 shrink-0">
                <Check className="w-2.5 h-2.5 stroke-[3]" />
              </span>
              <span className="text-slate-100">{badge}</span>
              {idx < SECURITY_BADGES.length - 1 && (
                <span aria-hidden="true" className="hidden lg:inline text-[#D4AF37]/45 ml-3">
                  |
                </span>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Full-Screen Certificate Lightbox Zoom Modal */}
      {lightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Official Partner Certificate Specimen Preview"
          className="fixed inset-0 z-[130] bg-black/90 backdrop-blur-md flex items-center justify-center p-4 sm:p-6"
          onClick={() => {
            setLightboxOpen(false);
            setZoomed(false);
          }}
        >
          <div
            className="relative w-full max-w-5xl rounded-2xl border border-[#D4AF37]/50 bg-[#060911] shadow-[0_30px_90px_rgba(0,0,0,0.95)] overflow-hidden flex flex-col max-h-[92vh]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-[#D4AF37]/25 bg-[#0B101D]">
              <div className="min-w-0">
                <h3 className="font-sans text-sm sm:text-base font-semibold text-[#F5D076] truncate">
                  Official Certificate of Franchise Appointment (Specimen)
                </h3>
                <p className="text-[11px] text-slate-300 font-sans font-bold tabular-nums truncate">
                  CIN: U74999DL2021OPC384129 · Cert. No: TDG-FRAN-2026-8492 · Issued to Geetanjali Thakur
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setZoomed((z) => !z)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] border border-[#D4AF37]/35 text-xs font-bold text-slate-100 cursor-pointer"
                >
                  {zoomed ? (
                    <>
                      <ZoomOut className="w-3.5 h-3.5 text-amber-400" />
                      <span>Fit</span>
                    </>
                  ) : (
                    <>
                      <ZoomIn className="w-3.5 h-3.5 text-amber-400" />
                      <span>Zoom</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  aria-label="Close certificate preview"
                  onClick={() => {
                    setLightboxOpen(false);
                    setZoomed(false);
                  }}
                  className="p-1.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.15] text-slate-200 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-auto p-4 sm:p-6 bg-[#05070D] flex items-center justify-center">
              <img
                src={CERTIFICATE_IMAGE_SRC}
                alt="High-resolution sample Certificate of Franchise Appointment"
                onClick={() => setZoomed((z) => !z)}
                className={`rounded-lg border border-[#D4AF37]/40 shadow-2xl transition-transform duration-300 cursor-zoom-in ${
                  zoomed
                    ? 'max-w-none w-[145%] cursor-zoom-out'
                    : 'max-h-[70vh] w-auto object-contain'
                }`}
              />
            </div>

            {/* Modal Footer */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-2 px-5 py-3 border-t border-[#D4AF37]/20 bg-[#0B101D] text-[11px] text-slate-400">
              <span>
                Dual Authorized Signatories: Chandan Singh (Founder &amp; MD) · Amandeep Tandon (Director of Global Operations)
              </span>
              <span className="text-amber-300 font-semibold whitespace-nowrap">
                Verifiable via TrueDeal Global CRM
              </span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
