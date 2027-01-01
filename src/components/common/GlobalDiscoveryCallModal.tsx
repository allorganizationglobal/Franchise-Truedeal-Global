import { useState, useEffect } from 'react';
import {
  X,
  CalendarClock,
  Globe,
  CheckCircle2,
  Mail,
  Loader2,
  ShieldCheck,
  Video
} from 'lucide-react';
import { FranchiseStorageService } from '../../services/storage';
import { formatConvertedPrice, INDICATIVE_FX_NOTICE } from '../../utils/currency';
import { Currency } from '../../types/franchise';
import { WhatsAppIcon } from './WhatsAppSupportWidget';
import { createLeadRecord } from '../../services/partnerPortalService';
import { getStoredReferralCode } from '../../utils/referralTracking';

export interface DiscoveryCallPreset {
  territory?: string;
  tier?: string;
}

interface GlobalDiscoveryCallModalProps {
  isOpen: boolean;
  onClose: () => void;
  currency: Currency;
  preset?: DiscoveryCallPreset | null;
}

const TIMEZONES = [
  'IST (India Standard Time, UTC+5:30)',
  'GST (Dubai / UAE, UTC+4:00)',
  'GMT / BST (London, UK, UTC+0/+1)',
  'EST / EDT (USA & Canada East, UTC-5/-4)',
  'CST / CDT (Texas / Central, UTC-6/-5)',
  'PST / PDT (USA & Canada West, UTC-8/-7)',
  'CET / CEST (Europe Central, UTC+1/+2)',
  'AEST / AEDT (Sydney / Melbourne, UTC+10/+11)'
];

const MEETING_SLOTS = [
  'Morning GCC Window (09:00–12:00 GST)',
  'London / Europe Desk (09:30–13:00 GMT)',
  'India Executive Desk (11:00–15:00 IST)',
  'Evening Global Bridge (17:00–20:30 IST / EST Morning)',
  'Flexible — Propose First Available Slot'
];

export function GlobalDiscoveryCallModal({
  isOpen,
  onClose,
  currency,
  preset
}: GlobalDiscoveryCallModalProps) {
  const plans = FranchiseStorageService.getPlans();

  const [fullName, setFullName] = useState('');
  const [countryTerritory, setCountryTerritory] = useState('');
  const [targetTier, setTargetTier] = useState('Global Master Franchise (Country / Regional)');
  const [preferredTimezone, setPreferredTimezone] = useState(TIMEZONES[1]);
  const [meetingSlot, setMeetingSlot] = useState(MEETING_SLOTS[0]);
  const [preferredDate, setPreferredDate] = useState('');
  const [email, setEmail] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<{ referenceCode: string; message: string } | null>(null);

  useEffect(() => {
    if (isOpen) {
      setErrorMsg(null);
      setConfirmation(null);
      if (preset?.territory) setCountryTerritory(preset.territory);
      if (preset?.tier) setTargetTier(preset.tier);
    }
  }, [isOpen, preset]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const trimmedName = fullName.trim();
    const trimmedCountry = countryTerritory.trim();
    const trimmedEmail = email.trim().toLowerCase();
    const phoneDigits = whatsappNumber.replace(/\D/g, '');

    if (trimmedName.length < 2) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (trimmedCountry.length < 2) {
      setErrorMsg('Please enter your target country or city territory.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setErrorMsg('Please enter a valid corporate or personal email address.');
      return;
    }
    if (phoneDigits.length < 7 || phoneDigits.length > 15) {
      setErrorMsg('Please enter a valid WhatsApp / mobile number including country code.');
      return;
    }

    setSubmitting(true);
    const composedMessage = [
      `1-on-1 Executive Discovery Call Request (Zoom / Google Meet)`,
      `Country / Territory: ${trimmedCountry}`,
      `Target Franchise Tier: ${targetTier}`,
      `Preferred Timezone: ${preferredTimezone}`,
      `Preferred Meeting Slot: ${meetingSlot}${preferredDate ? ` on ${preferredDate}` : ''}`,
      `Display Currency Viewed: ${currency}`,
      notes.trim() ? `Investor Notes: ${notes.trim()}` : ''
    ]
      .filter(Boolean)
      .join('\n');

    const refCode = getStoredReferralCode() || undefined;

    // Strict Pay-First Separation: Save VIP master-tier founder call bookings into `leads`
    createLeadRecord({
      fullName: trimmedName,
      email: trimmedEmail,
      phone: whatsappNumber.trim(),
      cityOrPin: trimmedCountry,
      planTitle: targetTier,
      source: 'vip_founder_call',
      status: 'VIP Lead',
      referralCode: refCode,
      notes: composedMessage
    }).catch(() => {});

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: trimmedName,
          email: trimmedEmail,
          phone: whatsappNumber.trim(),
          subject: `Global Executive Call: ${trimmedCountry} (${targetTier})`,
          inquiryType: 'franchise_inquiry',
          message: composedMessage,
          consent: true
        })
      });

      const data = await res.json().catch(() => ({}));
      if (res.ok && data?.success) {
        setConfirmation({
          referenceCode: data.referenceCode || `TDG-CALL-${Date.now().toString().slice(-6)}`,
          message:
            'Your Zoom / Google Meet discovery call request has been registered with our Global Partner Desk. An executive director will confirm your slot via email and WhatsApp.'
        });
      } else {
        setErrorMsg(
          data?.message ||
            'Unable to submit your request right now. Please email franchise@truedealglobal.com or message us on WhatsApp.'
        );
      }
    } catch {
      setErrorMsg(
        'Network error while booking your call. Please reach our Global Partner Desk at franchise@truedealglobal.com or +91-8091867890.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#060911]/85 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="discovery-call-modal-title"
      onClick={onClose}
    >
      <div
        className="relative max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-amber-500/30 bg-[#0B101C] p-6 text-slate-100 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.85),0_0_0_1px_rgba(245,158,11,0.12)] sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-amber-400/70 to-transparent"
        />

        {/* Modal Header */}
        <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-5">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-amber-400">
              <Video className="h-4 w-4 shrink-0" />
              <span>Zoom / Google Meet Discovery Session</span>
            </div>
            <h2
              id="discovery-call-modal-title"
              className="mt-1.5 font-display text-xl font-bold tracking-tight text-white sm:text-2xl"
            >
              Schedule 1-on-1 Executive Discovery Call
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-400 sm:text-sm">
              Connect with the TRUEDEAL GLOBAL leadership desk to discuss territorial rights, multi-vertical margins, and international onboarding.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="shrink-0 cursor-pointer rounded-xl border border-white/10 bg-white/[0.04] p-2 text-slate-400 transition-colors hover:border-amber-500/40 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {confirmation ? (
          <div className="space-y-5 py-8 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-emerald-500/40 bg-emerald-500/15 text-emerald-400">
              <CheckCircle2 className="h-7 w-7" />
            </div>
            <div className="space-y-2">
              <h3 className="text-xl font-bold text-white">Executive Call Requested</h3>
              <p className="mx-auto max-w-md text-sm leading-relaxed text-slate-300">
                {confirmation.message}
              </p>
              <div className="inline-block rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2 font-mono text-xs font-bold text-amber-300">
                Reference ID: {confirmation.referenceCode}
              </div>
            </div>
            <div className="flex flex-col items-center justify-center gap-3 pt-2 sm:flex-row">
              <a
                href={`https://wa.me/918091667890?text=${encodeURIComponent(
                  `Hello TrueDeal Global Executive Desk, I just requested a Discovery Call (Ref: ${confirmation.referenceCode}) for ${countryTerritory} — ${targetTier}.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white transition-colors hover:bg-emerald-500 sm:w-auto"
              >
                <WhatsAppIcon className="h-4 w-4" />
                <span>Fast-Track on WhatsApp</span>
              </a>
              <button
                type="button"
                onClick={onClose}
                className="w-full cursor-pointer rounded-xl border border-white/15 bg-white/[0.04] px-5 py-2.5 text-xs font-semibold text-slate-200 transition-colors hover:bg-white/[0.08] sm:w-auto"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Tariq Al-Mansoor"
                  className="w-full rounded-xl border border-white/15 bg-[#060911] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400/20"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                  Country / Territory *
                </label>
                <input
                  type="text"
                  required
                  value={countryTerritory}
                  onChange={(e) => setCountryTerritory(e.target.value)}
                  placeholder="e.g. Dubai, UAE / London, UK"
                  className="w-full rounded-xl border border-white/15 bg-[#060911] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400/20"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                Target Franchise Tier *
              </label>
              <select
                value={targetTier}
                onChange={(e) => setTargetTier(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-[#060911] px-3.5 py-2.5 text-sm text-white focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400/20"
              >
                <option value="Global Master Franchise (Country / Regional)">
                  Global Master Franchise (Country / Regional Exclusivity)
                </option>
                <option value="GCC & Middle East Hub (Dubai / UAE)">
                  GCC &amp; Middle East Hub (Dubai / UAE)
                </option>
                <option value="North America & UK Partner Desk">
                  North America &amp; UK Partner Desk (USA / Canada / London)
                </option>
                {plans.map((plan) => (
                  <option key={plan.id} value={`${plan.title} (${formatConvertedPrice(plan.priceINR, currency)})`}>
                    {plan.title} — {formatConvertedPrice(plan.priceINR, currency, { includeCode: true })}
                  </option>
                ))}
              </select>
              {currency !== 'INR' && (
                <p className="mt-1 text-[11px] text-amber-300/80">{INDICATIVE_FX_NOTICE}</p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                  Preferred Timezone *
                </label>
                <div className="relative">
                  <Globe className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-amber-400/70" />
                  <select
                    value={preferredTimezone}
                    onChange={(e) => setPreferredTimezone(e.target.value)}
                    className="w-full rounded-xl border border-white/15 bg-[#060911] py-2.5 pl-9 pr-3.5 text-sm text-white focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400/20"
                  >
                    {TIMEZONES.map((tz) => (
                      <option key={tz} value={tz}>
                        {tz}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                  Zoom / Google Meet Slot *
                </label>
                <select
                  value={meetingSlot}
                  onChange={(e) => setMeetingSlot(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-[#060911] px-3.5 py-2.5 text-sm text-white focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400/20"
                >
                  {MEETING_SLOTS.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                Preferred Date (Optional)
              </label>
              <input
                type="date"
                value={preferredDate}
                onChange={(e) => setPreferredDate(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-[#060911] px-3.5 py-2.5 text-sm text-white focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400/20"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="partner@company.com"
                  className="w-full rounded-xl border border-white/15 bg-[#060911] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400/20"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                  WhatsApp / Mobile Number *
                </label>
                <input
                  type="tel"
                  required
                  value={whatsappNumber}
                  onChange={(e) => setWhatsappNumber(e.target.value)}
                  placeholder="+971 50 000 0000"
                  className="w-full rounded-xl border border-white/15 bg-[#060911] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400/20"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                Investment Goals / Questions (Optional)
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Briefly describe your target industry verticals, company profile, or preferred call window..."
                className="w-full rounded-xl border border-white/15 bg-[#060911] px-3.5 py-2 text-sm text-white placeholder-slate-500 focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400/20"
              />
            </div>

            {errorMsg && (
              <div className="rounded-xl border border-rose-500/40 bg-rose-950/50 px-4 py-2.5 text-xs text-rose-200">
                {errorMsg}
              </div>
            )}

            <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                <span>GDPR-compliant confidential inquiry</span>
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-amber-500 px-6 py-2.5 text-sm font-bold text-slate-950 shadow-[0_0_24px_rgba(245,158,11,0.28)] transition-all hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Booking Request...</span>
                  </>
                ) : (
                  <>
                    <CalendarClock className="h-4 w-4" />
                    <span>Confirm Executive Call</span>
                  </>
                )}
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3 text-[11px] text-slate-400">
              <span>Global Desk: 09:00–21:00 IST | 07:30–19:30 GST | 03:30–15:30 GMT</span>
              <a
                href="mailto:franchise@truedealglobal.com"
                className="inline-flex items-center gap-1 font-semibold text-amber-300 hover:underline"
              >
                <Mail className="h-3 w-3" />
                <span>franchise@truedealglobal.com</span>
              </a>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
