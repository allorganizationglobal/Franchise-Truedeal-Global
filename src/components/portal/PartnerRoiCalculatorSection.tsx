import { useState } from 'react';
import { Calculator, ArrowRight, Check, TrendingUp } from 'lucide-react';
import { Currency } from '../../types/franchise';
import { CURRENCY_META, formatConvertedPrice } from '../../utils/currency';

interface PartnerRoiCalculatorSectionProps {
  currency: Currency;
  onScrollToPlans?: () => void;
}

const BLENDED_CLIENT_COMMISSION_INR = 12500;
const AVG_PARTNER_ONBOARDING_INR = 15000;
const DIRECT_REFERRAL_BONUS_RATE = 0.2;
const REFERRAL_BONUS_PER_PARTNER_INR = AVG_PARTNER_ONBOARDING_INR * DIRECT_REFERRAL_BONUS_RATE;

export function PartnerRoiCalculatorSection({
  currency,
  onScrollToPlans
}: PartnerRoiCalculatorSectionProps) {
  const [clientsPerMonth, setClientsPerMonth] = useState<number>(6);
  const [referralsPerMonth, setReferralsPerMonth] = useState<number>(2);

  const clientEarningsMonthlyINR = clientsPerMonth * BLENDED_CLIENT_COMMISSION_INR;
  const referralEarningsMonthlyINR = referralsPerMonth * REFERRAL_BONUS_PER_PARTNER_INR;
  const totalMonthlyINR = clientEarningsMonthlyINR + referralEarningsMonthlyINR;
  const totalAnnualINR = totalMonthlyINR * 12;

  const handleChoosePlan = () => {
    if (onScrollToPlans) {
      onScrollToPlans();
      return;
    }
    document.getElementById('plans-catalog')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section
      id="roi-calculator"
      aria-labelledby="roi-calculator-heading"
      className="relative overflow-hidden max-w-7xl mx-auto rounded-[28px] border border-amber-500/30 bg-[#060911] px-4 py-10 sm:px-8 sm:py-12 lg:px-10 lg:py-14 shadow-[0_28px_80px_-24px_rgba(0,0,0,0.85)] scroll-mt-24"
    >
      {/* Top Champagne-Gold Hairline & Ambient Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-amber-400/70 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 -right-24 -translate-y-1/2 h-96 w-96 rounded-full bg-amber-500/10 blur-[130px]"
      />

      {/* Section Header */}
      <div className="relative z-10 text-center max-w-3xl mx-auto space-y-4 mb-10">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/35 font-sans text-xs font-semibold tracking-[0.15em] uppercase text-[#F5D076]">
          <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse shrink-0" />
          <span>TRANSPARENT PARTNER ECONOMICS</span>
        </div>

        <h2
          id="roi-calculator-heading"
          className="font-display text-2xl sm:text-4xl font-bold leading-[1.28] tracking-normal text-white text-balance"
        >
          Estimate Your Monthly &amp;{' '}
          <span className="inline-block pb-1 bg-gradient-to-r from-amber-200 via-yellow-400 to-amber-500 bg-clip-text text-transparent">
            Annual Earning Potential
          </span>
        </h2>

        <p className="font-sans text-sm sm:text-base font-normal text-slate-200 leading-relaxed max-w-2xl mx-auto text-balance">
          Adjust the sliders below based on your local client network and direct franchise referrals
          — synced automatically with your selected currency ({CURRENCY_META[currency].label}).
        </p>
      </div>

      {/* Split Glassmorphic Card */}
      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center rounded-2xl bg-[#0B1120]/85 border border-amber-500/25 p-5 sm:p-8 backdrop-blur-xl">
        {/* Left Controls (7/12) */}
        <div className="lg:col-span-7 space-y-7">
          {/* Slider 1: Enterprise & B2C Clients */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <label
                htmlFor="roi-clients-slider"
                className="font-sans text-sm sm:text-base font-semibold text-white"
              >
                Monthly Enterprise &amp; B2C Clients Closed
              </label>
              <span className="rounded-lg bg-amber-500/15 border border-amber-500/35 px-3 py-1 font-sans text-sm font-bold text-[#F5D076] tabular-nums whitespace-nowrap">
                {clientsPerMonth} {clientsPerMonth === 1 ? 'client' : 'clients'} / mo
              </span>
            </div>

            <input
              id="roi-clients-slider"
              type="range"
              min={1}
              max={30}
              step={1}
              value={clientsPerMonth}
              onChange={(e) => setClientsPerMonth(parseInt(e.target.value, 10) || 1)}
              className="w-full h-2 rounded-lg bg-slate-800 accent-amber-400 cursor-pointer"
            />

            <div className="flex items-center justify-between text-[11px] font-sans font-medium text-slate-300 tabular-nums">
              <span>1 client</span>
              <span className="text-slate-200 text-center">
                Blended avg:{' '}
                <strong className="text-[#F5D076] font-bold">
                  {formatConvertedPrice(BLENDED_CLIENT_COMMISSION_INR, currency)}
                </strong>{' '}
                / service (Visas, Cybersecurity, ISO/Legal, Overseas Recruitment)
              </span>
              <span>30 clients</span>
            </div>
          </div>

          {/* Slider 2: Direct Franchise Partner Referrals */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <label
                htmlFor="roi-referrals-slider"
                className="font-sans text-sm sm:text-base font-semibold text-white"
              >
                Direct Franchise Partner Referrals / Month
              </label>
              <span className="rounded-lg bg-amber-500/15 border border-amber-500/35 px-3 py-1 font-sans text-sm font-bold text-[#F5D076] tabular-nums whitespace-nowrap">
                {referralsPerMonth} {referralsPerMonth === 1 ? 'referral' : 'referrals'} / mo
              </span>
            </div>

            <input
              id="roi-referrals-slider"
              type="range"
              min={0}
              max={15}
              step={1}
              value={referralsPerMonth}
              onChange={(e) => setReferralsPerMonth(parseInt(e.target.value, 10) || 0)}
              className="w-full h-2 rounded-lg bg-slate-800 accent-amber-400 cursor-pointer"
            />

            <div className="flex items-center justify-between text-[11px] font-sans font-medium text-slate-300 tabular-nums">
              <span>0 referrals</span>
              <span className="text-slate-200 text-center">
                <strong className="text-emerald-300 font-bold">20% Direct Referral Bonus</strong>{' '}
                on avg {formatConvertedPrice(AVG_PARTNER_ONBOARDING_INR, currency)} onboarding (
                <strong className="text-[#F5D076] font-bold">
                  {formatConvertedPrice(REFERRAL_BONUS_PER_PARTNER_INR, currency)}
                </strong>
                /partner)
              </span>
              <span>15 referrals</span>
            </div>
          </div>

          {/* Highlight Strip */}
          <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-white/[0.08]">
            {[
              'Zero Annual Royalties',
              'Twice-Weekly IMPS & SWIFT Payouts',
              '100% Corporate Backend Fulfillment'
            ].map((highlight) => (
              <span
                key={highlight}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#060911]/90 border border-amber-500/30 px-3.5 py-1.5 font-sans text-xs font-semibold text-slate-100"
              >
                <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>{highlight}</span>
              </span>
            ))}
          </div>
        </div>

        {/* Right Output Box (5/12) */}
        <div className="lg:col-span-5 rounded-2xl bg-gradient-to-br from-amber-500/15 via-[#060911] to-[#0B1120] border border-amber-500/40 p-6 sm:p-8 text-center space-y-5 shadow-[0_20px_54px_-18px_rgba(245,158,11,0.22)]">
          <div className="inline-flex items-center gap-1.5 font-sans text-xs font-semibold uppercase tracking-[0.15em] text-amber-300">
            <Calculator className="w-3.5 h-3.5 shrink-0" />
            <span>Active Currency: {CURRENCY_META[currency].label}</span>
          </div>

          <div className="space-y-1">
            <span className="block font-sans text-xs font-semibold uppercase tracking-[0.12em] text-slate-300">
              Estimated Monthly Partner Payout
            </span>
            <div className="font-sans text-3xl sm:text-4xl font-bold tabular-nums whitespace-nowrap bg-gradient-to-r from-amber-200 via-yellow-400 to-amber-500 bg-clip-text text-transparent">
              {formatConvertedPrice(totalMonthlyINR, currency)}
            </div>
          </div>

          <div className="pt-4 border-t border-amber-500/20 space-y-1">
            <span className="inline-flex items-center gap-1.5 font-sans text-xs font-semibold uppercase tracking-[0.12em] text-slate-300">
              <TrendingUp className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>Estimated Annual Earnings</span>
            </span>
            <div className="font-sans text-2xl sm:text-3xl font-bold tabular-nums whitespace-nowrap text-white">
              {formatConvertedPrice(totalAnnualINR, currency)}
            </div>
          </div>

          {/* Clean Itemized Split */}
          <div className="grid grid-cols-2 gap-2.5 rounded-xl bg-[#060911]/85 border border-white/[0.08] p-3 text-xs tabular-nums">
            <div>
              <span className="block text-[10px] font-semibold uppercase tracking-[0.1em] text-slate-300">
                Service Margin
              </span>
              <span className="font-sans font-bold text-[#F5D076]">
                {formatConvertedPrice(clientEarningsMonthlyINR, currency)}/mo
              </span>
            </div>
            <div className="border-l border-white/[0.08]">
              <span className="block text-[10px] font-semibold uppercase tracking-[0.1em] text-slate-300">
                20% Referral Bonus
              </span>
              <span className="font-sans font-bold text-emerald-300">
                {formatConvertedPrice(referralEarningsMonthlyINR, currency)}/mo
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleChoosePlan}
            className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-amber-400 via-yellow-500 to-amber-500 hover:brightness-110 text-slate-950 text-sm font-bold tracking-wide shadow-[0_12px_28px_-10px_rgba(245,158,11,0.55)] transition-all cursor-pointer"
          >
            <span>Start Earning — Choose Your Plan →</span>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </button>

          <p className="font-sans text-[11px] leading-relaxed text-slate-300">
            *Illustrative projections based on blended service margins and 20% direct referral
            incentives. Actual earnings depend on individual partner sales volume and client
            closures.
          </p>
        </div>
      </div>
    </section>
  );
}
