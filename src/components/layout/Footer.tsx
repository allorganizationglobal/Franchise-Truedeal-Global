import {
  ShieldCheck,
  Shield,
  Building,
  Phone,
  Mail,
  ArrowRight,
  Lock,
  FileText,
  Scale,
  Copy,
  Check,
  Globe,
  ExternalLink,
  CalendarClock,
  Cookie
} from 'lucide-react';
import { useState } from 'react';
import { Currency } from '../../types/franchise';
import { FranchiseStorageService } from '../../services/storage';
import { ECOSYSTEM_PORTALS } from '../../config/ecosystemPortals';
import { WhatsAppIcon } from '../common/WhatsAppSupportWidget';
import { useLanguage } from '../../context/LanguageContext';

interface FooterProps {
  currency: Currency;
  onSelectTab: (tab: string) => void;
  onOpenEmailModal: () => void;
  onOpenSyncModal: () => void;
  onOpenDiscoveryCall?: (preset?: { territory?: string; tier?: string }) => void;
  onOpenCookiePreferences?: () => void;
  emailsCount: number;
  syncQueueCount: number;
  flushTop?: boolean;
}

export function Footer({
  onSelectTab,
  onOpenEmailModal,
  onOpenSyncModal,
  onOpenDiscoveryCall,
  onOpenCookiePreferences,
  emailsCount,
  syncQueueCount,
  flushTop = false
}: FooterProps) {
  const { language } = useLanguage();
  const [copiedBank, setCopiedBank] = useState<string | null>(null);
  const config = FranchiseStorageService.getComplianceConfig();
  const plans = FranchiseStorageService.getPlans();

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedBank(key);
    setTimeout(() => setCopiedBank(null), 2500);
  };

  return (
    <footer
      className={`border-t border-amber-500/20 bg-[#060911] text-slate-300 ${
        flushTop ? 'mt-0' : 'mt-20'
      }`}
    >
      {/* 1. Executive Global Onboarding Banner */}
      <div className="border-b border-white/10 bg-gradient-to-r from-[#060911] via-[#0B101C] to-[#060911] px-4 py-10 lg:px-6">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 lg:flex-row">
          <div className="max-w-2xl space-y-2 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 font-sans text-xs font-semibold uppercase tracking-[0.15em] text-amber-400">
              <ShieldCheck className="h-4 w-4 shrink-0" />
              <span>{config.legalName} · Institutional Global Partner Desk</span>
            </div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-white sm:text-4xl">
              {language === 'hi'
                ? 'पारदर्शी वैश्विक फ़्रैंचाइज़ी साझेदारी'
                : 'Investor-Ready Global Franchise Partnerships'}
            </h2>
            <p className="font-sans text-sm font-normal leading-relaxed text-slate-200 sm:text-base">
              Serving entrepreneurs and corporate partners across India, UAE/GCC, USA, UK, Canada, Europe, and Australia with SWIFT/wire billing, corporate invoicing, and centralized delivery across 15 specialized portals.
            </p>
          </div>

          <div className="flex w-full shrink-0 flex-col items-center gap-3 sm:w-auto sm:flex-row">
            <a
              href="https://wa.me/918091667890?text=Hello%20TrueDeal%20Global%20Partner%20Desk,%20I%20would%20like%20to%20discuss%20global%20franchise%20opportunities."
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold tracking-wide text-white transition-all hover:bg-emerald-500 sm:w-auto sm:text-sm"
            >
              <WhatsAppIcon className="h-4 w-4" />
              <span>WhatsApp Business</span>
            </a>
            {onOpenDiscoveryCall ? (
              <button
                type="button"
                onClick={() => onOpenDiscoveryCall()}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-amber-500 px-5 py-2.5 text-xs font-bold tracking-wide text-slate-950 transition-all hover:bg-amber-400 sm:w-auto sm:text-sm"
              >
                <CalendarClock className="h-4 w-4" />
                <span>Schedule Global Executive Call</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onSelectTab('apply')}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-amber-500 px-5 py-2.5 text-xs font-bold text-slate-950 transition-all hover:bg-amber-400 sm:w-auto sm:text-sm"
              >
                <span>Apply Online</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 2. Verifiable Corporate Registration Credentials Strip */}
      <div className="border-b border-white/10 bg-white/[0.02] px-4 py-4 lg:px-6">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-2 font-bold uppercase tracking-wider text-amber-300">
            <ShieldCheck className="h-4 w-4 text-amber-400" />
            <span>Verified Corporate Credentials:</span>
          </div>
          <div className="flex flex-wrap items-center gap-4 font-semibold text-slate-300">
            <span>MCA Registered OPC Pvt Ltd (Govt. of India)</span>
            <span className="text-slate-600">·</span>
            <span>DPIIT Startup India Recognized</span>
            <span className="text-slate-600">·</span>
            <span>Udyam MSME Registered</span>
            <span className="text-slate-600">·</span>
            <span>SWIFT Wire &amp; Bank of Baroda Corporate A/C</span>
          </div>
        </div>
      </div>

      {/* 3. Institutional 5-Column Directory */}
      <div className="mx-auto max-w-7xl px-4 py-12 lg:px-6">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-5">
          {/* Column 1: International Legal & Compliance Policies (All 10 Mandatory + Earnings Disclosure) */}
          <div className="space-y-3.5">
            <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-300">
              <Scale className="h-4 w-4 text-amber-400" />
              <span>Legal &amp; Governance</span>
            </h3>
            <ul className="space-y-2 text-xs text-slate-300">
              {[
                { id: 'about', label: 'About Us' },
                { id: 'contact', label: 'Contact Us' },
                { id: 'pricing', label: 'Pricing & Packages (INR)' },
                { id: 'privacy', label: 'Privacy Policy (GDPR Compliant)' },
                { id: 'franchise-terms', label: 'Master Franchise Terms & SLA' },
                { id: 'refund', label: 'Refund & Upgrade Policy' },
                { id: 'kyc-aml', label: 'KYC/AML Partner Compliance' },
                { id: 'earnings-disclosure', label: 'Earnings & Risk Disclosure' },
                { id: 'terms', label: 'Terms and Conditions' },
                { id: 'cancellation', label: 'Cancellation Policy' },
                { id: 'delivery', label: 'Shipping & Delivery Policy' },
                { id: 'grievance', label: 'Grievance Redressal' }
              ].map((link) => (
                <li key={link.id}>
                  <button
                    type="button"
                    onClick={() => onSelectTab(link.id)}
                    className="cursor-pointer text-left transition-colors hover:text-amber-300 hover:underline"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
              {onOpenCookiePreferences && (
                <li>
                  <button
                    type="button"
                    onClick={onOpenCookiePreferences}
                    className="inline-flex cursor-pointer items-center gap-1.5 text-left text-amber-200 transition-colors hover:text-amber-300 hover:underline"
                  >
                    <Cookie className="h-3.5 w-3.5" />
                    <span>Cookie Preferences</span>
                  </button>
                </li>
              )}
            </ul>
          </div>

          {/* Column 2: Official Franchise Packages */}
          <div className="space-y-3.5">
            <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-300">
              <FileText className="h-4 w-4 text-amber-400" />
              <span>Franchise Packages</span>
            </h3>
            <ul className="space-y-2 text-xs">
              {plans.map((plan) => (
                <li key={plan.id}>
                  <button
                    type="button"
                    onClick={() => onSelectTab('pricing')}
                    className="group flex w-full cursor-pointer items-center justify-between text-left transition-colors hover:text-amber-300"
                  >
                    <span className="truncate pr-2 font-medium text-slate-200 group-hover:underline">
                      {plan.title}
                    </span>
                    <span className="shrink-0 font-mono text-[11px] tabular-nums text-amber-400/90">
                      ₹{plan.priceINR.toLocaleString('en-IN')}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Official Corporate Bank & Wire Details */}
          <div className="space-y-3.5">
            <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-300">
              <Building className="h-4 w-4 text-amber-400" />
              <span>Banking &amp; Settlement</span>
            </h3>
            <div className="space-y-2 rounded-xl border border-amber-500/20 bg-white/[0.03] p-3.5 text-xs">
              <div>
                <span className="block text-[10px] font-semibold text-slate-400">Legal Beneficiary:</span>
                <span className="font-bold text-white">{config.bankDetails.beneficiaryName}</span>
              </div>
              <div>
                <span className="block text-[10px] font-semibold text-slate-400">Bank &amp; Type:</span>
                <span className="font-semibold text-slate-200">
                  {config.bankDetails.bankName} ({config.bankDetails.accountType})
                </span>
              </div>
              <div>
                <span className="block text-[10px] font-semibold text-slate-400">Account Number:</span>
                <div className="flex items-center justify-between font-mono font-bold text-white">
                  <span>{config.bankDetails.accountNumber}</span>
                  <button
                    type="button"
                    onClick={() => copyToClipboard(config.bankDetails.accountNumber, 'ac')}
                    className="cursor-pointer text-amber-400 hover:text-amber-300"
                    title="Copy Account Number"
                  >
                    {copiedBank === 'ac' ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                  </button>
                </div>
              </div>
              <div>
                <span className="block text-[10px] font-semibold text-slate-400">IFSC Code:</span>
                <div className="flex items-center justify-between font-mono font-bold text-white">
                  <span>{config.bankDetails.ifscCode}</span>
                  <button
                    type="button"
                    onClick={() => copyToClipboard(config.bankDetails.ifscCode, 'ifsc')}
                    className="cursor-pointer text-amber-400 hover:text-amber-300"
                    title="Copy IFSC Code"
                  >
                    {copiedBank === 'ifsc' ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                  </button>
                </div>
                <span className="mt-0.5 block text-[10px] text-slate-400">
                  {config.bankDetails.branchName} · SWIFT / Wire invoicing available
                </span>
              </div>
            </div>
          </div>

          {/* Column 4: Verifiable Corporate Office & Official Domain Contacts */}
          <div className="space-y-3.5">
            <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-300">
              <Globe className="h-4 w-4 text-amber-400" />
              <span>Corporate Office</span>
            </h3>
            <ul className="space-y-2.5 text-xs">
              <li>
                <span className="block text-[10px] font-semibold text-slate-400">Legal Entity:</span>
                <span className="font-bold text-white">TRUEDEAL GLOBAL OPC PVT LTD</span>
              </li>
              <li>
                <span className="block text-[10px] font-semibold text-slate-400">Corporate Office:</span>
                <span className="leading-relaxed text-slate-200">
                  DDA Sheds, Okhla Phase – 1, New Delhi, India
                </span>
              </li>
              <li>
                <span className="block text-[10px] font-semibold text-slate-400">Official Domain Emails:</span>
                <div className="mt-0.5 space-y-1">
                  <a
                    href="mailto:info@truedealglobal.com"
                    className="flex items-center gap-1.5 font-semibold text-white hover:text-amber-300"
                  >
                    <Mail className="h-3.5 w-3.5 text-amber-400" />
                    <span>info@truedealglobal.com</span>
                  </a>
                  <a
                    href="mailto:franchise@truedealglobal.com"
                    className="flex items-center gap-1.5 font-semibold text-white hover:text-amber-300"
                  >
                    <Mail className="h-3.5 w-3.5 text-amber-400" />
                    <span>franchise@truedealglobal.com</span>
                  </a>
                </div>
              </li>
              <li>
                <span className="block text-[10px] font-semibold text-slate-400">Call / WhatsApp:</span>
                <a
                  href="tel:+918091867890"
                  className="mt-0.5 flex items-center gap-1.5 font-mono font-bold text-white hover:text-amber-300"
                >
                  <Phone className="h-3.5 w-3.5 text-amber-400" />
                  <span>+91-8091867890</span>
                </a>
              </li>
              <li>
                <span className="block text-[10px] font-semibold text-slate-400">Global Support Hours:</span>
                <span className="text-[11px] leading-snug text-slate-300">
                  09:00–21:00 IST | 07:30–19:30 GST (Dubai) | 03:30–15:30 GMT (London)
                </span>
              </li>
            </ul>
          </div>

          {/* Column 5: Portal Navigation & Authorized Staff */}
          <div className="space-y-3.5">
            <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-300">
              <Shield className="h-4 w-4 text-amber-400" />
              <span>Portal Tools</span>
            </h3>
            <ul className="space-y-2.5 text-xs">
              <li>
                <button
                  type="button"
                  onClick={() => onSelectTab('ecosystem')}
                  className="cursor-pointer font-semibold text-amber-300 transition-colors hover:underline"
                >
                  Our Ecosystem (15 Portals)
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectTab('testimonials')}
                  className="cursor-pointer font-semibold text-amber-200 transition-colors hover:text-amber-300 hover:underline"
                >
                  Partner Stories (50)
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectTab('referral')}
                  className="cursor-pointer font-semibold text-emerald-400 transition-colors hover:underline"
                >
                  Refer &amp; Earn (10% Commission)
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectTab('apply')}
                  className="cursor-pointer transition-colors hover:text-amber-300"
                >
                  Apply Online
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectTab('tracker')}
                  className="cursor-pointer transition-colors hover:text-amber-300"
                >
                  Application Status Tracker
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectTab('admin')}
                  className="cursor-pointer transition-colors hover:text-amber-300"
                >
                  Authorized Staff Admin Console
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectTab('api')}
                  className="flex cursor-pointer items-center gap-1.5 transition-colors hover:text-amber-300"
                >
                  <FileText className="h-3.5 w-3.5 text-slate-400" />
                  <span>Integration &amp; API Specs</span>
                </button>
              </li>
              <li className="space-y-2 border-t border-white/10 pt-2">
                <button
                  type="button"
                  onClick={onOpenEmailModal}
                  className="flex cursor-pointer items-center gap-1.5 transition-colors hover:text-amber-300"
                >
                  <Mail className="h-3.5 w-3.5 text-slate-400" />
                  <span>Dispatched Notices ({emailsCount})</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenSyncModal}
                  className="flex cursor-pointer items-center gap-1.5 transition-colors hover:text-amber-300"
                >
                  <Lock className="h-3.5 w-3.5 text-slate-400" />
                  <span>Sync Monitor ({syncQueueCount} queued)</span>
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* 4. Quick Links to All 15 TrueDeal Global Ecosystem Portals (New Tab) */}
        <div className="mt-10 border-t border-white/10 pt-8">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-amber-300">
              All 15 TrueDeal Global Ecosystem Portals
            </h3>
            <button
              type="button"
              onClick={() => onSelectTab('ecosystem')}
              className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-amber-200 hover:text-amber-300 hover:underline"
            >
              <span>Explore Full Ecosystem Showcase</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs sm:grid-cols-3 lg:grid-cols-5">
            {ECOSYSTEM_PORTALS.map((portal) => (
              <a
                key={portal.id}
                href={portal.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center justify-between gap-1.5 rounded-lg border border-white/[0.06] bg-white/[0.02] px-2.5 py-2 text-slate-300 transition-colors hover:border-amber-500/40 hover:bg-amber-500/[0.06] hover:text-amber-200"
              >
                <span className="truncate">{portal.title}</span>
                <ExternalLink className="h-3 w-3 shrink-0 text-amber-400/70 transition-colors group-hover:text-amber-300" />
              </a>
            ))}
          </div>
        </div>
        {/* 4.5. International Payment & Settlement Credentials + Official Social Channels */}
        <div className="mt-8 flex flex-col items-start justify-between gap-5 border-t border-white/10 pt-6 lg:flex-row lg:items-center">
          <div className="space-y-2">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-amber-300">
              Accepted International Settlement Rails
            </div>
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold tracking-wider">
              {[
                { label: 'VISA', tone: 'text-sky-200 border-sky-400/30 bg-sky-500/10' },
                { label: 'MASTERCARD', tone: 'text-amber-200 border-amber-400/30 bg-amber-500/10' },
                { label: 'AMEX', tone: 'text-cyan-200 border-cyan-400/30 bg-cyan-500/10' },
                { label: 'SWIFT WIRE', tone: 'text-amber-100 border-amber-500/40 bg-amber-500/15' },
                { label: 'RAZORPAY INTERNATIONAL', tone: 'text-emerald-200 border-emerald-400/30 bg-emerald-500/10' }
              ].map((rail) => (
                <span
                  key={rail.label}
                  className={`rounded-md border px-2.5 py-1 font-mono text-[10px] ${rail.tone}`}
                >
                  {rail.label}
                </span>
              ))}
            </div>
          </div>

          <div className="space-y-2 lg:text-right">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-amber-300">
              Official Social &amp; Corporate Channels
            </div>
            <nav aria-label="Official TRUEDEAL GLOBAL Social Profiles" className="flex flex-wrap items-center gap-2 lg:justify-end">
              <a
                href="https://www.youtube.com/@TRUEDEALGLOBAL"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="TRUEDEAL GLOBAL Official YouTube Channel"
                className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/35 bg-red-500/10 px-3 py-1.5 text-[11px] font-bold text-red-200 transition-colors hover:border-red-400 hover:bg-red-500/20"
              >
                <span>YouTube</span>
                <ExternalLink className="h-3 w-3 shrink-0" />
              </a>
              <a
                href="https://truedealglobal.com/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="TRUEDEAL GLOBAL Corporate Headquarters Website"
                className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/35 bg-amber-500/10 px-3 py-1.5 text-[11px] font-bold text-amber-200 transition-colors hover:border-amber-300 hover:bg-amber-500/20"
              >
                <span>Corporate HQ</span>
                <ExternalLink className="h-3 w-3 shrink-0" />
              </a>
              <a
                href="https://www.instagram.com/truedeal_global?bqrl=MTBiYWd5ZzE2YjRiNw=="
                target="_blank"
                rel="noopener noreferrer"
                aria-label="TRUEDEAL GLOBAL on Instagram"
                className="inline-flex items-center gap-1.5 rounded-lg border border-fuchsia-400/35 bg-fuchsia-500/10 px-3 py-1.5 text-[11px] font-bold text-fuchsia-200 transition-colors hover:border-fuchsia-300 hover:bg-fuchsia-500/20"
              >
                <span>Instagram</span>
                <ExternalLink className="h-3 w-3 shrink-0" />
              </a>
              <a
                href="https://www.facebook.com/share/1hmbfRwcZF/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="TRUEDEAL GLOBAL on Facebook"
                className="inline-flex items-center gap-1.5 rounded-lg border border-blue-400/35 bg-blue-500/10 px-3 py-1.5 text-[11px] font-bold text-blue-200 transition-colors hover:border-blue-300 hover:bg-blue-500/20"
              >
                <span>Facebook</span>
                <ExternalLink className="h-3 w-3 shrink-0" />
              </a>
              <a
                href="https://t.me/truedeal_global_official"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="TRUEDEAL GLOBAL Official Telegram Channel"
                className="inline-flex items-center gap-1.5 rounded-lg border border-sky-400/35 bg-sky-500/10 px-3 py-1.5 text-[11px] font-bold text-sky-200 transition-colors hover:border-sky-300 hover:bg-sky-500/20"
              >
                <span>Telegram</span>
                <ExternalLink className="h-3 w-3 shrink-0" />
              </a>
              <a
                href="https://t.me/+p0GFNa-7h5gxMmNl"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="TRUEDEAL GLOBAL Telegram Community Group"
                className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-400/35 bg-cyan-500/10 px-3 py-1.5 text-[11px] font-bold text-cyan-200 transition-colors hover:border-cyan-300 hover:bg-cyan-500/20"
              >
                <span>Telegram Group</span>
                <ExternalLink className="h-3 w-3 shrink-0" />
              </a>
              <a
                href="https://wa.me/918091667890"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="TRUEDEAL GLOBAL WhatsApp Business Desk"
                className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/35 bg-emerald-500/10 px-3 py-1.5 text-[11px] font-bold text-emerald-200 transition-colors hover:border-emerald-300 hover:bg-emerald-500/20"
              >
                <WhatsAppIcon className="h-3 w-3 shrink-0" />
                <span>WhatsApp Desk</span>
              </a>
            </nav>
          </div>
        </div>
      </div>

      {/* 5. Corporate Copyright & Statutory Notice Bar */}
      <div className="border-t border-white/10 bg-[#04060C] px-4 pt-6 pb-24 text-[11px] text-slate-300 lg:px-6">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 md:flex-row">
          <div className="text-center md:text-left">
            <span className="font-bold text-white">TRUEDEAL GLOBAL OPC PVT LTD</span>
            <span className="mx-1.5">·</span>
            <span>DDA Sheds, Okhla Phase – 1, New Delhi, India</span>
            {config.cin && <span className="ml-2 font-mono tabular-nums text-amber-200">CIN: {config.cin}</span>}
            {config.gstin && <span className="ml-2 font-mono tabular-nums text-amber-200">GSTIN: {config.gstin}</span>}
            <span className="mx-1.5">·</span>
            <span className="text-amber-200/90 font-medium">
              Last Updated: <time dateTime="2026-12-29">December 29, 2026</time>
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4">
            <button type="button" onClick={() => onSelectTab('ecosystem')} className="cursor-pointer font-semibold hover:text-amber-300">
              Our Ecosystem
            </button>
            <button type="button" onClick={() => onSelectTab('testimonials')} className="cursor-pointer font-semibold hover:text-amber-300">
              Partner Stories
            </button>
            <button type="button" onClick={() => onSelectTab('referral')} className="cursor-pointer font-semibold hover:text-amber-300">
              Refer &amp; Earn
            </button>
            <button type="button" onClick={() => onSelectTab('privacy')} className="cursor-pointer hover:text-amber-300">
              Privacy (GDPR)
            </button>
            <button type="button" onClick={() => onSelectTab('earnings-disclosure')} className="cursor-pointer hover:text-amber-300">
              Risk Disclosure
            </button>
            <button type="button" onClick={() => onSelectTab('terms')} className="cursor-pointer hover:text-amber-300">
              Terms
            </button>
            <button type="button" onClick={() => onSelectTab('refund')} className="cursor-pointer hover:text-amber-300">
              Refunds
            </button>
            <span>© {new Date().getFullYear()} {config.legalName}. All rights reserved.</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
