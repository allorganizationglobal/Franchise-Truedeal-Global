import { useState } from 'react';
import { ChevronDown, ShieldCheck } from 'lucide-react';

interface ExecutiveFaqItem {
  question: string;
  answer: string;
}

const EXECUTIVE_FAQ_ITEMS: ExecutiveFaqItem[] = [
  {
    question: 'Do I get access to sell services across all 15 TrueDeal Global portals?',
    answer:
      'Yes. One registered franchise license authorizes you to market and monetize services across our complete 15-portal global network—covering Enterprise Cybersecurity, International Visas, Overseas Jobs, Corporate Legal Advisory, ISO & Quality Certifications, 3D Branding & Creative Studio, B2B/B2C E-Commerce, Tour & Travel, TrueDeal Pulse Trading Signals, Gaming Hub, Live 100 Years Wellness, and Astrology & Occult Advisory—all fulfilled centrally by our corporate desk.'
  },
  {
    question: 'How do twice-weekly IMPS & SWIFT bank payouts work?',
    answer:
      'Realized commissions on verified client orders and approved franchise referrals are reconciled on our central partner ledger and disbursed twice weekly via IMPS/NEFT for domestic Indian bank accounts and SWIFT/international wire transfers for overseas partners in UAE, UK, USA, Canada, Europe, and Australia.'
  },
  {
    question: 'Do I need an office, technical staff, or prior industry experience?',
    answer:
      'No physical office, technical engineering team, or prior industry background is mandatory to start. You can operate remotely from home or integrate TrueDeal Global into your existing consultancy. Our central fulfillment specialists handle technical delivery, compliance documentation, visas, audits, and client execution.'
  },
  {
    question: 'How is the 20% Direct Referral Bonus calculated and credited?',
    answer:
      'Whenever a new franchise partner registers and completes onboarding through your verified Partner Referral Link or Code, you earn a 20% direct referral incentive on the net qualifying onboarding package fee. Once the referred partner’s payment clears and KYC is verified, the bonus appears in your ledger and pays out in the next twice-weekly bank cycle.'
  },
  {
    question: 'Can international partners from UAE, UK, USA, Canada & Europe register?',
    answer:
      'Absolutely. TRUEDEAL GLOBAL welcomes overseas entrepreneurs, agencies, and B2B consultants across the UAE/GCC, United Kingdom, United States, Canada, Europe, and Australia. You can review indicative fees in INR, USD, AED, GBP, or EUR and settle via SWIFT international wire or supported global payment rails with corporate invoicing.'
  },
  {
    question: 'How quickly do I receive my signed Certificate of Franchise Appointment?',
    answer:
      'Our fast-track onboarding desk completes KYC and territory allocation within 6 hours of registration. Once approved, your officially signed, digitally verifiable Certificate of Franchise Appointment (issued by TRUEDEAL GLOBAL OPC PVT. LTD. with a unique registry ID like TDG-FRAN-XXXX) is delivered within 48 hours alongside service rate cards and fulfillment desk access.'
  }
];

export function ExecutiveFaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      id="investor-faq"
      aria-labelledby="investor-faq-heading"
      className="relative overflow-hidden max-w-7xl mx-auto rounded-[28px] border border-amber-500/30 bg-[#060911] px-4 py-10 sm:px-8 sm:py-12 lg:px-10 lg:py-14 shadow-[0_28px_80px_-24px_rgba(0,0,0,0.85)] scroll-mt-24 mb-4"
    >
      {/* Top Champagne-Gold Hairline & Subtle Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-amber-400/70 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-72 w-[40rem] rounded-full bg-amber-500/10 blur-[120px]"
      />

      <div className="relative z-10 text-center max-w-3xl mx-auto space-y-4 mb-10">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/35 font-sans text-xs font-semibold tracking-[0.15em] uppercase text-[#F5D076]">
          <ShieldCheck className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          <span>EXECUTIVE INVESTOR BRIEFING &amp; FAQ</span>
        </div>

        <h2
          id="investor-faq-heading"
          className="font-display text-2xl sm:text-4xl font-bold leading-[1.28] tracking-normal text-white text-balance"
        >
          Franchise &amp;{' '}
          <span className="inline-block pb-1 bg-gradient-to-r from-amber-200 via-yellow-400 to-amber-500 bg-clip-text text-transparent">
            Payout Questions
          </span>
        </h2>

        <p className="font-sans text-sm sm:text-base font-normal text-slate-200 leading-relaxed max-w-2xl mx-auto text-balance">
          Clear institutional answers covering multi-portal access, twice-weekly IMPS/SWIFT
          settlements, referrals, international onboarding, and official certification.
        </p>
      </div>

      <div className="relative z-10 max-w-4xl mx-auto space-y-3">
        {EXECUTIVE_FAQ_ITEMS.map((item, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div
              key={item.question}
              className={`rounded-2xl border transition-colors duration-300 bg-[#0B1120]/90 backdrop-blur-xl ${
                isOpen ? 'border-amber-400/60 shadow-[0_14px_40px_-18px_rgba(245,158,11,0.25)]' : 'border-amber-500/20 hover:border-amber-400/45'
              }`}
            >
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                className="w-full min-h-[56px] flex items-center justify-between gap-4 px-5 sm:px-6 py-4 text-left cursor-pointer"
              >
                <span className="font-sans text-sm sm:text-base font-semibold text-white leading-snug">
                  <span className="text-amber-400 mr-2.5 tabular-nums">
                    0{idx + 1}.
                  </span>
                  {item.question}
                </span>
                <span
                  className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 transition-all duration-300 ${
                    isOpen
                      ? 'bg-amber-500/15 border-amber-400/60 text-[#F5D076] rotate-180'
                      : 'bg-[#060911]/80 border-white/10 text-slate-300'
                  }`}
                >
                  <ChevronDown className="w-4 h-4" />
                </span>
              </button>

              <div
                className={`grid transition-all duration-300 ease-in-out ${
                  isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                }`}
              >
                <div className="overflow-hidden">
                  <p className="px-5 sm:px-6 pb-5 pt-1 font-sans text-sm sm:text-[15px] font-normal text-slate-200 leading-relaxed border-t border-white/[0.06]">
                    {item.answer}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <p className="relative z-10 mt-6 text-center font-sans text-xs text-slate-300">
        Need specific territory or corporate compliance clarification? Reach our Global Desk on{' '}
        <a
          href="tel:+918091667890"
          className="font-bold text-[#F5D076] hover:underline tabular-nums whitespace-nowrap"
        >
          +91-8091667890
        </a>
        .
      </p>
    </section>
  );
}
