import { CreditCard, ShieldCheck, Award, ArrowRight } from 'lucide-react';
import { Currency } from '../../types/franchise';
import { formatConvertedPrice } from '../../utils/currency';

interface OnboardingRoadmapSectionProps {
  currency: Currency;
  onScrollToPlans?: () => void;
}

export function OnboardingRoadmapSection({
  currency,
  onScrollToPlans
}: OnboardingRoadmapSectionProps) {
  const entryDisplay = formatConvertedPrice(2500, currency);

  const steps = [
    {
      number: '01',
      badge: 'Instant',
      icon: CreditCard,
      title: 'Select Plan & Register',
      description: `Choose your entry or master tier (starting at ${entryDisplay}) and complete instant domestic (Razorpay/UPI/IMPS) or international (SWIFT/Card) registration.`
    },
    {
      number: '02',
      badge: 'Within 6 Hours',
      icon: ShieldCheck,
      title: 'KYC & Territory Allocation',
      description:
        'Submit basic identity/business KYC with our onboarding desk to officially lock your chosen city, state, or master territory in our central registry.'
    },
    {
      number: '03',
      badge: 'Within 48 Hours',
      icon: Award,
      title: 'Signed Certificate Issuance & Live Launch',
      description:
        'Receive your officially signed Certificate of Franchise Appointment (issued by TRUEDEAL GLOBAL OPC PVT. LTD.), service rate cards, and direct corporate fulfillment desk access to start onboarding clients immediately.'
    }
  ];

  const handleGetStarted = () => {
    if (onScrollToPlans) {
      onScrollToPlans();
      return;
    }
    document.getElementById('plans-catalog')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section
      id="onboarding-roadmap"
      aria-labelledby="onboarding-roadmap-heading"
      className="relative overflow-hidden max-w-7xl mx-auto rounded-[28px] border border-amber-500/30 bg-[#060911] px-4 py-10 sm:px-8 sm:py-12 lg:px-10 lg:py-14 shadow-[0_28px_80px_-24px_rgba(0,0,0,0.85)] scroll-mt-24"
    >
      {/* Top Gold Hairline & Subtle Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-amber-400/70 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 left-1/2 -translate-x-1/2 h-72 w-[38rem] rounded-full bg-amber-500/10 blur-[120px]"
      />

      {/* Section Header */}
      <div className="relative z-10 text-center max-w-3xl mx-auto space-y-4 mb-10 sm:mb-12">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/35 font-sans text-xs font-semibold tracking-[0.15em] uppercase text-[#F5D076]">
          <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse shrink-0" />
          <span>FAST-TRACK LAUNCH PROTOCOL</span>
        </div>

        <h2
          id="onboarding-roadmap-heading"
          className="font-display text-2xl sm:text-4xl font-bold leading-[1.28] tracking-normal text-white text-balance"
        >
          Go Live Globally{' '}
          <span className="inline-block pb-1 bg-gradient-to-r from-amber-200 via-yellow-400 to-amber-500 bg-clip-text text-transparent">
            Within 48 Hours
          </span>
        </h2>

        <p className="font-sans text-sm sm:text-base font-normal text-slate-200 leading-relaxed max-w-2xl mx-auto text-balance">
          From online registration to official corporate authorization — our central desk gets your
          franchise operational in three simple steps.
        </p>
      </div>

      {/* 3-Column Horizontal Timeline */}
      <div className="relative z-10">
        {/* Desktop Connecting Champagne-Gold Progress Line */}
        <div
          aria-hidden="true"
          className="hidden md:block absolute top-11 left-[14%] right-[14%] h-px bg-gradient-to-r from-amber-500/20 via-amber-400/70 to-amber-500/20"
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {steps.map((step) => {
            const Icon = step.icon;
            return (
              <article
                key={step.number}
                className="group relative flex flex-col rounded-2xl bg-[#0B1120]/90 border border-amber-500/25 hover:border-amber-400/60 p-6 backdrop-blur-xl shadow-[0_18px_50px_-20px_rgba(0,0,0,0.75)] transition-all duration-300 hover:-translate-y-1"
              >
                {/* Step Medallion & Timeline Badge */}
                <div className="flex items-center justify-between gap-3 mb-5">
                  <div className="relative z-10 w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-400/25 via-[#060911] to-amber-500/15 border border-amber-400/60 flex items-center justify-center shadow-[0_0_24px_rgba(245,158,11,0.22)]">
                    <Icon className="w-5 h-5 text-[#F5D076]" />
                  </div>

                  <div className="flex flex-col items-end">
                    <span className="font-sans text-[11px] font-bold uppercase tracking-[0.14em] text-amber-300 tabular-nums">
                      Step {step.number}
                    </span>
                    <span className="mt-1 rounded-full bg-amber-500/10 border border-amber-500/35 px-2.5 py-0.5 font-sans text-[10px] font-semibold uppercase tracking-[0.12em] text-[#F5D076] whitespace-nowrap">
                      {step.badge}
                    </span>
                  </div>
                </div>

                <h3 className="font-sans text-lg font-semibold text-white leading-snug group-hover:text-[#F5D076] transition-colors">
                  {step.title}
                </h3>

                <p className="mt-3 font-sans text-sm font-normal text-slate-200 leading-relaxed flex-1">
                  {step.description}
                </p>
              </article>
            );
          })}
        </div>
      </div>

      {/* Bottom Launch CTA */}
      <div className="relative z-10 mt-9 flex flex-col sm:flex-row items-center justify-center gap-3">
        <button
          type="button"
          onClick={handleGetStarted}
          className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 px-7 py-3 rounded-xl bg-gradient-to-r from-amber-400 via-yellow-500 to-amber-500 hover:brightness-110 text-slate-950 text-sm font-bold tracking-wide shadow-[0_12px_30px_-10px_rgba(245,158,11,0.55)] transition-all cursor-pointer"
        >
          <span>Begin Step 01 — View Franchise Plans</span>
          <ArrowRight className="w-4 h-4 shrink-0" />
        </button>
      </div>
    </section>
  );
}
