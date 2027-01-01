import { useState, type FormEvent } from 'react';
import {
  Video,
  Globe2,
  CalendarClock,
  CheckCircle2,
  ShieldCheck,
  Award,
  Sparkles,
  TrendingUp,
  Briefcase,
  Building2,
  Palette,
  Users,
  CheckSquare,
  ExternalLink,
  MessageCircle,
  Mail,
  Loader2,
  AlertCircle,
  ArrowRight
} from 'lucide-react';
import { Currency } from '../../types/franchise';
import { formatConvertedPrice } from '../../utils/currency';
import { createLeadRecord } from '../../services/partnerPortalService';
import { getStoredReferralCode } from '../../utils/referralTracking';

const WHATSAPP_NUMBER = '918091667890';
const COMPANY_EMAIL = 'info@truedealglobal.com';

/**
 * MODULE A: Live Founder Discovery Briefing Seat Reservation Strip
 * Placed directly below the Hero Section.
 */
export function LiveBriefingStrip() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [cityCountry, setCityCountry] = useState('');
  const [language, setLanguage] = useState<'Hindi' | 'English'>('Hindi');
  const [whatsapp, setWhatsapp] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [reservation, setReservation] = useState<{
    referenceCode: string;
    emailDispatched: boolean;
    crmSynced: boolean;
  } | null>(null);

  const sessionSlot =
    language === 'Hindi'
      ? 'Every Wednesday • 8:00 PM IST (Zoom / Google Meet)'
      : 'Every Saturday • 7:00 PM IST / 5:30 PM GST (India, UAE, UK, USA, Canada)';

  const refLabel = reservation?.referenceCode || 'NEW';
  const summaryLines = [
    `Hello TRUEDEAL GLOBAL Desk, I would like to reserve a FREE seat for the Live 20-Minute Founder Franchise Walkthrough.`,
    ``,
    `• Ref ID: ${refLabel}`,
    `• Name: ${fullName.trim()}`,
    `• Email: ${email.trim()}`,
    `• City / Country: ${cityCountry.trim()}`,
    `• Preferred Session: ${language} (${sessionSlot})`,
    `• WhatsApp: ${whatsapp.trim()}`
  ].join('\n');

  const waHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(summaryLines)}`;
  const mailSubject = `Live Briefing Seat Reservation (${language}) - ${fullName.trim()} [${refLabel}]`;
  const mailHref = `mailto:${COMPANY_EMAIL}?subject=${encodeURIComponent(mailSubject)}&body=${encodeURIComponent(summaryLines)}`;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const cleanName = fullName.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanCity = cityCountry.trim();
    const cleanPhone = whatsapp.trim();
    const phoneDigits = cleanPhone.replace(/\D/g, '');

    if (cleanName.length < 2) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setErrorMsg('Please enter a valid email address so our team can email your Zoom link.');
      return;
    }
    if (cleanCity.length < 2) {
      setErrorMsg('Please enter your city and country.');
      return;
    }
    if (phoneDigits.length < 7 || phoneDigits.length > 15) {
      setErrorMsg('Please enter a valid WhatsApp number (7–15 digits).');
      return;
    }

    setSubmitting(true);
    const composedMessage = [
      `Live 20-Minute Founder Franchise Walkthrough Seat Reservation`,
      `Target Inbox: ${COMPANY_EMAIL}`,
      `City / Country: ${cleanCity}`,
      `Language Preference: ${language}`,
      `Session Slot: ${sessionSlot}`,
      `WhatsApp Number: ${cleanPhone}`
    ].join('\n');

    const refCode = getStoredReferralCode() || undefined;

    // Strict Pay-First Separation: Save briefing seat reservations only into `leads`
    createLeadRecord({
      fullName: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
      cityOrPin: cleanCity,
      source: 'briefing_seat',
      status: 'Unpaid Lead',
      referralCode: refCode,
      notes: `${language} Briefing (${sessionSlot})`
    }).catch(() => {});

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: cleanName,
          email: cleanEmail,
          phone: cleanPhone,
          subject: `Briefing Seat Reservation (${language}) — ${cleanCity}`,
          inquiryType: 'live_briefing_seat',
          message: composedMessage,
          consent: true
        })
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data?.success) {
        setReservation({
          referenceCode: data.referenceCode || `TDG-BRF-${Date.now().toString().slice(-6)}`,
          emailDispatched: Boolean(data.emailDispatched),
          crmSynced: Boolean(data.crmSynced)
        });
      } else {
        setReservation({
          referenceCode: `TDG-BRF-${Date.now().toString().slice(-6)}`,
          emailDispatched: false,
          crmSynced: false
        });
      }
    } catch {
      setReservation({
        referenceCode: `TDG-BRF-${Date.now().toString().slice(-6)}`,
        emailDispatched: false,
        crmSynced: false
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="live-briefing"
      aria-labelledby="live-briefing-heading"
      className="relative overflow-hidden max-w-6xl mx-auto rounded-2xl bg-[#0B1120] bg-gradient-to-r from-[#0B1120] via-[#1C1609] to-[#0B1120] border border-amber-500/35 border-t-[#F59E0B]/60 p-6 sm:p-8 text-slate-100 shadow-[0_24px_70px_-24px_rgba(0,0,0,0.85)] scroll-mt-24"
    >

      <div className="relative z-10 space-y-6">
        {/* Header */}
        <div className="space-y-3 text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-500/15 border border-amber-400/40 font-sans text-[11px] font-bold uppercase tracking-[0.14em] text-[#F5D076]">
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse shrink-0" />
            <span>LIVE EXECUTIVE BRIEFING &bull; LIMITED TO 25 SEATS PER SESSION</span>
          </div>
          <h2
            id="live-briefing-heading"
            className="font-display text-2xl sm:text-3xl font-bold text-white leading-[1.25] tracking-normal [text-wrap:balance]"
          >
            Attend a Live 20-Minute Founder Franchise Walkthrough{' '}
            <span className="bg-gradient-to-r from-amber-200 via-yellow-400 to-amber-500 bg-clip-text text-transparent">
              (Hindi &amp; English)
            </span>
          </h2>
          <p className="font-sans text-sm sm:text-base text-slate-200 leading-relaxed">
            See live portal demos across Visas, Cybersecurity, Overseas Jobs &amp; ISO, understand twice-weekly IMPS/SWIFT payouts, and ask your territory questions directly before registering.
          </p>
        </div>

        {/* Two Session Schedule Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => setLanguage('Hindi')}
            className={`text-left rounded-xl p-4 border transition-all cursor-pointer ${
              language === 'Hindi'
                ? 'bg-[#141A2C] border-amber-400/75 shadow-[0_0_24px_rgba(212,175,55,0.18)]'
                : 'bg-[#060911]/90 border-amber-500/25 hover:border-amber-400/50'
            }`}
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-400/40 flex items-center justify-center shrink-0 text-[#F5D076]">
                <Video className="w-5 h-5" />
              </div>
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-bold text-white">Hindi Briefing</span>
                  {language === 'Hindi' && (
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-amber-500/20 text-[#F5D076] border border-amber-400/40">
                      Selected
                    </span>
                  )}
                </div>
                <p className="text-xs sm:text-sm text-amber-200 font-semibold flex items-center gap-1.5 tabular-nums">
                  <CalendarClock className="w-3.5 h-3.5 shrink-0 text-amber-400" />
                  <span>Every Wednesday &bull; 8:00 PM IST (Zoom / Google Meet)</span>
                </p>
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setLanguage('English')}
            className={`text-left rounded-xl p-4 border transition-all cursor-pointer ${
              language === 'English'
                ? 'bg-[#141A2C] border-amber-400/75 shadow-[0_0_24px_rgba(212,175,55,0.18)]'
                : 'bg-[#060911]/90 border-amber-500/25 hover:border-amber-400/50'
            }`}
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-400/40 flex items-center justify-center shrink-0 text-[#F5D076]">
                <Globe2 className="w-5 h-5" />
              </div>
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-bold text-white">
                    English &amp; Global Briefing
                  </span>
                  {language === 'English' && (
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-amber-500/20 text-[#F5D076] border border-amber-400/40">
                      Selected
                    </span>
                  )}
                </div>
                <p className="text-xs sm:text-sm text-amber-200 font-semibold flex items-center gap-1.5 tabular-nums">
                  <CalendarClock className="w-3.5 h-3.5 shrink-0 text-amber-400" />
                  <span>Every Saturday &bull; 7:00 PM IST / 5:30 PM GST (India, UAE, UK, USA, Canada)</span>
                </p>
              </div>
            </div>
          </button>
        </div>

        {/* Instant Seat Reservation Bar / Dual WhatsApp + Email Confirmation */}
        {!reservation ? (
          <form onSubmit={handleSubmit} className="space-y-3 pt-1">
            {errorMsg && (
              <div className="flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-950/60 px-3.5 py-2.5 text-xs text-rose-100">
                <AlertCircle className="w-4 h-4 text-rose-300 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Full Name"
                aria-label="Full Name"
                className="min-h-[46px] px-3.5 rounded-xl bg-[#060911] border border-amber-500/30 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-400/70"
              />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email Address"
                aria-label="Email Address"
                className="min-h-[46px] px-3.5 rounded-xl bg-[#060911] border border-amber-500/30 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-400/70"
              />
              <input
                type="text"
                required
                value={cityCountry}
                onChange={(e) => setCityCountry(e.target.value)}
                placeholder="City / Country"
                aria-label="City or Country"
                className="min-h-[46px] px-3.5 rounded-xl bg-[#060911] border border-amber-500/30 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-400/70"
              />
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as 'Hindi' | 'English')}
                aria-label="Language Preference"
                className="min-h-[46px] px-3 rounded-xl bg-[#060911] border border-amber-500/30 text-sm text-white focus:outline-none focus:ring-2 focus:ring-amber-400/70"
              >
                <option value="Hindi">Hindi Session</option>
                <option value="English">English / Global</option>
              </select>
              <input
                type="tel"
                required
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                placeholder="WhatsApp Number"
                aria-label="WhatsApp Number"
                className="min-h-[46px] px-3.5 rounded-xl bg-[#060911] border border-amber-500/30 text-sm tabular-nums text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-400/70 sm:col-span-2 lg:col-span-1"
              />
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-1">
              <p className="text-[11px] text-slate-300 text-center sm:text-left">
                Details are sent to our WhatsApp Desk (<strong className="text-amber-300 tabular-nums">+91-8091667890</strong>) and{' '}
                <strong className="text-amber-300">{COMPANY_EMAIL}</strong>.
              </p>
              <button
                type="submit"
                disabled={submitting}
                className="w-full sm:w-auto min-h-[46px] px-6 rounded-xl bg-gradient-to-r from-amber-400 via-yellow-500 to-amber-500 hover:brightness-110 disabled:opacity-60 text-slate-950 text-xs sm:text-sm font-bold tracking-wide shadow-[0_10px_28px_-8px_rgba(245,158,11,0.55)] transition-all cursor-pointer inline-flex items-center justify-center gap-2 whitespace-nowrap"
              >
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>{submitting ? 'Reserving Seat...' : 'Reserve My Free Briefing Seat →'}</span>
              </button>
            </div>
          </form>
        ) : (
          <div
            role="status"
            aria-live="polite"
            className="rounded-xl border border-emerald-400/50 bg-[#062019] p-4 sm:p-5 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4"
          >
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="text-sm font-bold text-white">
                  Seat Hold Ready for {fullName} ({language} Briefing) &bull; Ref: {reservation.referenceCode}
                </p>
                <p className="text-xs text-emerald-200 leading-relaxed">
                  {reservation.emailDispatched
                    ? `Confirmation dispatched to ${COMPANY_EMAIL}. `
                    : `Tap both buttons below to send your seat details straight to our WhatsApp Desk (+91-8091667890) and ${COMPANY_EMAIL}. `}
                  {reservation.crmSynced ? 'Also logged in TrueDeal Global CRM.' : ''}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0 w-full lg:w-auto">
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold whitespace-nowrap transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Send to WhatsApp</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <a
                href={mailHref}
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold whitespace-nowrap transition-colors"
              >
                <Mail className="w-4 h-4" />
                <span>Email info@truedealglobal.com</span>
              </a>
              <button
                type="button"
                onClick={() => setReservation(null)}
                className="px-3 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold text-slate-200 cursor-pointer"
              >
                Edit
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

/**
 * MODULE B: New Year 2027 Founding Partner Privileges (First 100 Territories)
 * Placed right above the Territory Availability Checker.
 */
export function FoundingPartnerPrivilegesSection() {
  const privileges = [
    {
      num: '01',
      icon: ShieldCheck,
      title: 'Priority Locality / PIN-Code Protection',
      desc: 'Early registrants lock first-mover priority for their local territory or master region before regional rates revise.'
    },
    {
      num: '02',
      icon: Award,
      title: '1-on-1 Founder Onboarding & Verified Registry Listing',
      desc: 'Direct corporate launch call with TRUEDEAL GLOBAL OPC PVT. LTD. leadership plus official listing in our verified partner directory.'
    },
    {
      num: '03',
      icon: Sparkles,
      title: '30-Day Referral Accelerator Bonus',
      desc: 'Earn our 20% Direct Referral Bonus on every partner you onboard, plus priority fast-track verification for your first 30 days.'
    }
  ];

  return (
    <section
      id="founding-partners"
      aria-labelledby="founding-partners-heading"
      className="relative overflow-hidden max-w-7xl mx-auto rounded-[28px] bg-[radial-gradient(ellipse_at_top,rgba(212,175,55,0.12),transparent_55%),#060911] border border-amber-500/35 border-t-amber-400/55 px-5 py-10 sm:px-8 sm:py-12 lg:px-10 text-slate-100 shadow-[0_28px_80px_-24px_rgba(0,0,0,0.85)] scroll-mt-24"
    >

      <div className="relative z-10 text-center max-w-3xl mx-auto space-y-4">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/15 border border-amber-400/40 font-sans text-[11px] sm:text-xs font-bold uppercase tracking-[0.14em] text-[#F5D076]">
          <span>✦ NEW YEAR 2027 FOUNDERS&rsquo; EDITION &bull; STRICTLY FIRST 100 TERRITORIES</span>
        </div>

        <h2
          id="founding-partners-heading"
          className="font-display text-2xl sm:text-4xl font-bold text-white leading-[1.25] tracking-normal [text-wrap:balance]"
        >
          Lock First-Mover Founding Partner Status{' '}
          <span className="bg-gradient-to-r from-amber-200 via-yellow-400 to-amber-500 bg-clip-text text-transparent">
            Before Your Region Closes
          </span>
        </h2>

        <p className="font-sans text-sm sm:text-base text-slate-200 leading-relaxed max-w-2xl mx-auto">
          With only 5 territories allocated so far (Mumbai Borivali East, Purulia, Jharia, Shimla Panthaghati &amp; Delhi Poorvi Pitampura), 95 Founding Partner slots remain open worldwide.
        </p>

        {/* Live Slot Counter Pill + Gold Progress Bar */}
        <div className="max-w-md mx-auto pt-2 space-y-2">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#0B1120] border border-amber-400/45 text-xs sm:text-sm font-bold text-[#F5D076] tabular-nums">
            <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
            <span>95 / 100 Founding Partner Slots Remaining Worldwide</span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-[#1E293B] border border-amber-500/25 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500"
              style={{ width: '5%' }}
              aria-label="5 of 100 Founding Partner territories allocated"
            />
          </div>
          <p className="text-[11px] font-semibold text-slate-300 tabular-nums">
            5 Allocated &bull; 95 Open Across India, UAE, UK, USA, Canada, Europe &amp; Australia
          </p>
        </div>
      </div>

      {/* 3 Founding Privilege Cards */}
      <div className="relative z-10 mt-9 grid grid-cols-1 md:grid-cols-3 gap-6">
        {privileges.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.num}
              className="rounded-2xl bg-[#0B1120] border border-amber-500/30 hover:border-amber-400/70 p-6 space-y-3 transition-colors"
            >
              <div className="flex items-center justify-between">
                <div className="w-11 h-11 rounded-xl bg-amber-500/15 border border-amber-400/40 flex items-center justify-center text-[#F5D076]">
                  <Icon className="w-5 h-5" />
                </div>
                <span className="font-mono text-xs font-bold text-amber-400/80 tabular-nums">
                  {item.num}
                </span>
              </div>
              <h3 className="font-sans text-base sm:text-lg font-bold text-white leading-snug">
                {item.title}
              </h3>
              <p className="font-sans text-sm text-slate-200 leading-relaxed">
                {item.desc}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}

/**
 * MODULE C: 3 Real Monthly Income & Profit Blueprints
 * Placed directly above the Franchise Plans & Pricing Grid.
 */
export function MonthlyIncomeBlueprintsSection({ currency }: { currency: Currency }) {
  const blueprints = [
    {
      badge: 'Blueprint 01',
      tier: 'Starter Tier • Entry',
      title: 'Work-From-Home / Side-Hustle Partner',
      icon: TrendingUp,
      entryINR: 2500,
      monthlyExampleINR: 28000,
      activity: '2 Tourist/Business Visas + 1 Trademark/Legal Filing + 1 Direct Partner Referral.',
      highlights: [
        'Zero office overhead or salaried staff needed',
        'Smartphone-ready operations from anywhere',
        'Twice-weekly IMPS/SWIFT bank payouts'
      ],
      portals: [] as string[]
    },
    {
      badge: 'Blueprint 02',
      tier: 'City & District Tiers',
      title: 'Existing Office / Travel / Consultancy Partner',
      icon: Briefcase,
      entryINR: 49999,
      monthlyExampleINR: 135000,
      activity: '5 Country Visas + 2 Overseas Job Placements + 2 ISO Certifications + 2 Branding/E-Commerce Orders.',
      highlights: [
        'Monetize existing walk-in clients immediately',
        'Cross-sell across 15 specialized global portals',
        'Central backend handles filings & fulfillment'
      ],
      portals: [
        'visa.truedealglobal.com',
        'overseasjob.truedealglobal.com',
        'certification.truedealglobal.com',
        'cybersecurity.truedealglobal.com'
      ]
    },
    {
      badge: 'Blueprint 03',
      tier: 'State, National & Global Tiers',
      title: 'Regional & International Master Partner',
      icon: Building2,
      entryINR: 499999,
      monthlyExampleINR: 420000,
      activity: 'High-value Enterprise Cybersecurity/ISO deals + multi-city sub-partner network overrides + cross-border corporate clients (UAE, UK, USA, Canada, India).',
      highlights: [
        'Regional territory leadership rights',
        'Dedicated corporate deal-closing desk',
        'Scalable recurring sub-partner network volume'
      ],
      portals: [] as string[]
    }
  ];

  return (
    <section
      id="income-blueprints"
      aria-labelledby="income-blueprints-heading"
      className="relative overflow-hidden max-w-7xl mx-auto rounded-[28px] bg-[#060911] border border-amber-500/30 px-5 py-10 sm:px-8 sm:py-12 lg:px-10 text-slate-100 shadow-[0_28px_80px_-24px_rgba(0,0,0,0.85)] scroll-mt-24"
    >
      <div className="text-center max-w-3xl mx-auto space-y-3 mb-9">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/15 border border-amber-400/40 font-sans text-[11px] font-bold uppercase tracking-[0.14em] text-[#F5D076]">
          <span className="w-2 h-2 rounded-full bg-amber-400 shrink-0" />
          <span>PRACTICAL PARTNER SCENARIOS</span>
        </div>
        <h2
          id="income-blueprints-heading"
          className="font-display text-2xl sm:text-4xl font-bold text-white leading-[1.25] tracking-normal [text-wrap:balance]"
        >
          How Partners Build Monthly Revenue{' '}
          <span className="bg-gradient-to-r from-amber-200 via-yellow-400 to-amber-500 bg-clip-text text-transparent">
            Across 15 Portals
          </span>
        </h2>
        <p className="font-sans text-sm sm:text-base text-slate-200 leading-relaxed">
          Explore three realistic monthly client-mix scenarios&mdash;synced with your selected currency (INR ₹, USD $, AED د.إ, GBP £)&mdash;with 100% backend service fulfillment handled by our central corporate team.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
        {blueprints.map((bp, idx) => {
          const Icon = bp.icon;
          const isFeatured = idx === 1;
          return (
            <div
              key={bp.badge}
              className={`flex flex-col justify-between rounded-2xl p-6 border ${
                isFeatured
                  ? 'bg-[#101829] border-amber-400/65 shadow-[0_0_40px_-10px_rgba(212,175,55,0.28)]'
                  : 'bg-[#0B1120] border-amber-500/25 hover:border-amber-400/55'
              } transition-colors`}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-400/35 text-[11px] font-bold uppercase tracking-wider text-[#F5D076]">
                    {bp.badge}
                  </span>
                  <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-400/30 flex items-center justify-center text-[#F5D076]">
                    <Icon className="w-4 h-4" />
                  </div>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-amber-300">
                    {bp.tier} &bull; From {formatConvertedPrice(bp.entryINR, currency)}
                  </p>
                  <h3 className="font-sans text-lg font-bold text-white leading-snug mt-1">
                    {bp.title}
                  </h3>
                </div>

                <div className="rounded-xl bg-[#060911] border border-amber-500/25 p-3.5">
                  <span className="block text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400">
                    Illustrative Monthly Revenue Potential*
                  </span>
                  <span className="block text-2xl font-extrabold text-[#F5D076] tabular-nums mt-0.5">
                    ~{formatConvertedPrice(bp.monthlyExampleINR, currency, { includeCode: true })}
                    <span className="text-xs font-semibold text-slate-300"> / mo</span>
                  </span>
                </div>

                <div className="space-y-1.5">
                  <span className="block text-[11px] font-bold uppercase tracking-wider text-amber-300">
                    Sample Monthly Activity
                  </span>
                  <p className="text-sm text-slate-200 leading-relaxed">{bp.activity}</p>
                </div>

                {bp.portals.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {bp.portals.map((domain) => (
                      <a
                        key={domain}
                        href={`https://${domain}/`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[10px] font-semibold px-2 py-0.5 rounded bg-amber-500/10 border border-amber-400/30 text-amber-200 hover:text-white hover:border-amber-300 transition-colors"
                      >
                        {domain}
                      </a>
                    ))}
                  </div>
                )}

                <ul className="space-y-2 pt-1">
                  {bp.highlights.map((h) => (
                    <li key={h} className="flex items-start gap-2 text-xs sm:text-sm text-slate-200">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-5 mt-5 border-t border-white/10">
                <a
                  href="#plans-catalog"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#F5D076] hover:text-white transition-colors"
                >
                  <span>Compare Matching Plans Below</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          );
        })}
      </div>

      <p className="mt-7 text-center text-xs text-slate-400 max-w-3xl mx-auto leading-relaxed">
        *Illustrative operational scenarios based on blended service margins and referral incentives. Actual results vary by partner effort, market demand, and closed client volume.
      </p>
    </section>
  );
}

/**
 * MODULE D: Day-1 Partner Launch Pack & Corporate Deal-Closing Support
 * Placed directly below the Franchise Plans & Pricing Grid.
 */
export function DayOneLaunchPackSection() {
  const pillars = [
    {
      icon: Palette,
      title: '1. Custom Co-Branded Marketing & Rate Kit',
      body: 'Receive ready-to-share WhatsApp brochures, digital flyers, and service rate cards personalized with your Name, City, and Phone Number via our Branding Studio (branding.truedealglobal.com).',
      linkLabel: 'Explore Branding Studio',
      linkHref: 'https://branding.truedealglobal.com/'
    },
    {
      icon: Users,
      title: '2. Joint Corporate Deal-Closing Desk',
      body: 'Pitching a high-ticket ISO, Cybersecurity, Overseas Recruitment, or Visa client? Schedule a joint Zoom/WhatsApp call and our central domain specialists help present and close the technical scope with you.',
      linkLabel: 'Book Joint Closing Support',
      linkHref: `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent('Hello TRUEDEAL GLOBAL Desk, I would like information on Day-1 joint corporate deal-closing support.')}`
    },
    {
      icon: CheckSquare,
      title: '3. End-to-End Central Fulfillment',
      body: 'You focus on client relationships and territory growth while TRUEDEAL GLOBAL OPC PVT. LTD. executes documentation, audits, filings, and delivery across all 15 portals.',
      linkLabel: 'View Corporate HQ',
      linkHref: 'https://truedealglobal.com/'
    }
  ];

  return (
    <section
      id="day-one-launch-pack"
      aria-labelledby="day-one-heading"
      className="relative overflow-hidden max-w-7xl mx-auto rounded-[28px] bg-[#0B1120] border border-amber-500/35 px-5 py-10 sm:px-8 sm:py-12 lg:px-10 text-slate-100 shadow-[0_28px_80px_-24px_rgba(0,0,0,0.85)] scroll-mt-24"
    >
      <div className="text-center max-w-3xl mx-auto space-y-3 mb-9">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/15 border border-amber-400/40 font-sans text-[11px] font-bold uppercase tracking-[0.14em] text-[#F5D076]">
          <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
          <span>ZERO-GUESSWORK EXECUTION</span>
        </div>
        <h2
          id="day-one-heading"
          className="font-display text-2xl sm:text-4xl font-bold text-white leading-[1.25] tracking-normal [text-wrap:balance]"
        >
          Everything You Need to{' '}
          <span className="bg-gradient-to-r from-amber-200 via-yellow-400 to-amber-500 bg-clip-text text-transparent">
            Close Clients From Day One
          </span>
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {pillars.map((p) => {
          const Icon = p.icon;
          return (
            <div
              key={p.title}
              className="flex flex-col justify-between rounded-2xl bg-[#060911] border border-amber-500/30 hover:border-amber-400/70 p-6 space-y-4 transition-colors"
            >
              <div className="space-y-3">
                <div className="w-11 h-11 rounded-xl bg-amber-500/15 border border-amber-400/40 flex items-center justify-center text-[#F5D076]">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-sans text-base sm:text-lg font-bold text-white leading-snug">
                  {p.title}
                </h3>
                <p className="font-sans text-sm text-slate-200 leading-relaxed">
                  {p.body}
                </p>
              </div>
              <a
                href={p.linkHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#F5D076] hover:text-white transition-colors"
              >
                <span>{p.linkLabel}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          );
        })}
      </div>
    </section>
  );
}
