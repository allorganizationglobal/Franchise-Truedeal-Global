import { useState, useEffect, useMemo, FormEvent } from 'react';
import { User as FirebaseUser, ConfirmationResult } from 'firebase/auth';
import {
  Wallet,
  Link2,
  Briefcase,
  Award,
  Copy,
  Check,
  ShieldCheck,
  ArrowRight,
  LogOut,
  Eye,
  Lock,
  Sparkles,
  CalendarClock,
  CheckCircle2,
  Clock,
  AlertCircle,
  Loader2,
  ExternalLink,
  Smartphone,
  Mail,
  Send,
  Building2,
  Globe2,
  BadgeCheck,
  TrendingUp,
  Layers
} from 'lucide-react';
import { Currency, ReferralAttributionRecord } from '../../types/franchise';
import {
  EIGHT_TIER_REFERRAL_PAYOUTS,
  PARTNER_DEAL_PORTALS,
  PartnerDealRecord,
  PartnerPayoutRecord,
  PartnerProfile,
  PayoutMethod,
  SAMPLE_PARTNER_DEALS,
  SAMPLE_PARTNER_PAYOUTS,
  SAMPLE_PARTNER_PROFILE,
  SAMPLE_PARTNER_REFERRALS
} from '../../types/partner';
import {
  activatePaidPartnerAfterPayment,
  createPartnerDeal,
  fetchMyPartnerDeals,
  fetchMyPartnerPayouts,
  fetchMyReferralsByEmail,
  generatePartnerCode,
  getPaidPartnerByUid,
  getPendingPaidActivation,
  registerPartnerWithEmail,
  savePartnerKycDetails,
  sendPartnerOtp,
  signInPartnerWithEmail
} from '../../services/partnerPortalService';
import { isUserAdmin } from '../../services/firebase';
import { CURRENCY_META } from '../../utils/currency';
import {
  buildReferralLink,
  buildWhatsAppReferralShareUrl,
  getStoredReferralCode
} from '../../utils/referralTracking';
import { WhatsAppIcon } from '../common/WhatsAppSupportWidget';

interface PartnerDashboardPageProps {
  currentUser: FirebaseUser | null;
  currency: Currency;
  onSignInGoogle: () => void;
  onSignOut: () => void;
  onNavigate: (tab: string) => void;
}

type DashboardTab = 'wallet' | 'referrals' | 'deals' | 'kyc';
type AuthMode = 'email_signin' | 'email_signup' | 'phone_otp';

function formatMoney(inr: number, currency: Currency): string {
  const safe = Number.isFinite(inr) ? inr : 0;
  if (currency === 'INR') {
    return `₹${Math.round(safe).toLocaleString('en-IN')}`;
  }
  const meta = CURRENCY_META[currency] || CURRENCY_META.INR;
  const converted = Math.round(safe / meta.inrPerUnit);
  return `${meta.symbol}${converted.toLocaleString(meta.locale)}`;
}

function formatDateShort(iso?: string): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso.slice(0, 10);
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function PartnerDashboardPage({
  currentUser,
  currency,
  onSignInGoogle,
  onSignOut,
  onNavigate
}: PartnerDashboardPageProps) {
  const [isDemoMode, setIsDemoMode] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return new URLSearchParams(window.location.search).get('demo') === 'true';
    } catch {
      return false;
    }
  });
  const [activeTab, setActiveTab] = useState<DashboardTab>('wallet');

  const enterDemoMode = () => {
    setIsDemoMode(true);
    setDealFeedback(null);
    setKycFeedback(null);
    if (typeof window !== 'undefined') {
      try {
        const url = new URL(window.location.href);
        url.searchParams.set('demo', 'true');
        window.history.replaceState(window.history.state, '', `${url.pathname}${url.search}${url.hash}`);
      } catch {
        // ignore URL update errors
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const exitDemoMode = () => {
    setIsDemoMode(false);
    setDealFeedback(null);
    setKycFeedback(null);
    if (typeof window !== 'undefined') {
      try {
        const url = new URL(window.location.href);
        url.searchParams.delete('demo');
        window.history.replaceState(window.history.state, '', `${url.pathname}${url.search}${url.hash}`);
      } catch {
        // ignore URL update errors
      }
    }
  };

  // Auth form state
  const [authMode, setAuthMode] = useState<AuthMode>('email_signin');
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [fullNameInput, setFullNameInput] = useState('');
  const [phoneInput, setPhoneInput] = useState('+91');
  const [otpInput, setOtpInput] = useState('');
  const [otpConfirmation, setOtpConfirmation] = useState<ConfirmationResult | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSuccess, setAuthSuccess] = useState<string | null>(null);

  // Partner Workspace live state
  const [loadingData, setLoadingData] = useState(false);
  const [profile, setProfile] = useState<PartnerProfile | null>(null);
  const [unpaidGate, setUnpaidGate] = useState(false);
  const [pendingActivation, setPendingActivation] = useState(() => getPendingPaidActivation());
  const [payouts, setPayouts] = useState<PartnerPayoutRecord[]>([]);
  const [referrals, setReferrals] = useState<ReferralAttributionRecord[]>([]);
  const [deals, setDeals] = useState<PartnerDealRecord[]>([]);
  const [dataNotice, setDataNotice] = useState<string | null>(null);

  // Copy feedback
  const [copiedRef, setCopiedRef] = useState(false);
  const [copiedCert, setCopiedCert] = useState(false);

  // Deal submission form
  const [dealPortalId, setDealPortalId] = useState<number>(PARTNER_DEAL_PORTALS[0].id);
  const [dealClientName, setDealClientName] = useState('');
  const [dealClientContact, setDealClientContact] = useState('');
  const [dealEstimatedValue, setDealEstimatedValue] = useState('');
  const [dealSummary, setDealSummary] = useState('');
  const [dealBusy, setDealBusy] = useState(false);
  const [dealFeedback, setDealFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // KYC form state
  const [kycDisplayName, setKycDisplayName] = useState('');
  const [kycPhone, setKycPhone] = useState('');
  const [kycMethod, setKycMethod] = useState<PayoutMethod>('IMPS');
  const [kycBankHolder, setKycBankHolder] = useState('');
  const [kycBankName, setKycBankName] = useState('');
  const [kycAccount, setKycAccount] = useState('');
  const [kycIfscSwift, setKycIfscSwift] = useState('');
  const [kycUpiId, setKycUpiId] = useState('');
  const [kycCountry, setKycCountry] = useState('India');
  const [kycBusy, setKycBusy] = useState(false);
  const [kycFeedback, setKycFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const isFounderAdmin = Boolean(currentUser && isUserAdmin(currentUser.email));
  const capturedRefCode = useMemo(() => getStoredReferralCode(), []);

  // Load verified PAID partner data from Firestore (NEVER creates unpaid partner docs on login!)
  // Demo Mode completely bypasses Firestore lookup so unpaid signed-in users & guests explore immediately.
  useEffect(() => {
    if (isDemoMode) {
      setLoadingData(false);
      setUnpaidGate(false);
      setDataNotice(null);
      return;
    }

    const latestPending = getPendingPaidActivation();
    setPendingActivation(latestPending);

    if (!currentUser) {
      setProfile(null);
      setUnpaidGate(false);
      setPayouts([]);
      setReferrals([]);
      setDeals([]);
      return;
    }

    let cancelled = false;
    setLoadingData(true);
    setDataNotice(null);
    setUnpaidGate(false);

    (async () => {
      try {
        let p = await getPaidPartnerByUid(currentUser.uid);

        // Auto-persist a verified Razorpay checkout payment from this browser once signed in
        if (!p && latestPending) {
          p = await activatePaidPartnerAfterPayment(currentUser, latestPending);
          if (!cancelled) {
            setPendingActivation(null);
            setDataNotice('Your verified Razorpay payment has been permanently linked to your Partner Account.');
          }
        }

        if (cancelled) return;

        // If still no verified paid partner record and NOT Founder Admin, gate /dashboard
        if (!p) {
          if (isFounderAdmin) {
            const nowIso = new Date().toISOString();
            const adminPreview: PartnerProfile = {
              uid: currentUser.uid,
              email: (currentUser.email || 'allorganizationglobal@gmail.com').toLowerCase(),
              displayName: currentUser.displayName || 'Founder Admin',
              partnerCode: generatePartnerCode(currentUser.uid),
              certificateId: 'TDG-FOUNDER-ADMIN',
              territory: 'Global HQ — All Territories',
              planTitle: 'Founder Administrator View',
              status: 'active',
              paymentStatus: 'Paid',
              payoutMethod: 'IMPS',
              createdAt: nowIso,
              updatedAt: nowIso
            };
            setProfile(adminPreview);
            setUnpaidGate(false);
          } else {
            setProfile(null);
            setUnpaidGate(true);
            setPayouts([]);
            setDeals([]);
            setReferrals([]);
          }
          return;
        }

        setProfile(p);
        setUnpaidGate(false);
        setKycDisplayName(p.displayName || '');
        setKycPhone(p.phone || '');
        setKycMethod(p.payoutMethod || 'IMPS');
        setKycBankHolder(p.bankHolderName || '');
        setKycBankName(p.bankName || '');
        setKycAccount(p.accountOrIban || '');
        setKycIfscSwift(p.ifscOrSwift || '');
        setKycUpiId(p.upiId || '');
        setKycCountry(p.country || 'India');

        const [myPayouts, myDeals, myRefs] = await Promise.all([
          fetchMyPartnerPayouts(currentUser.uid),
          fetchMyPartnerDeals(currentUser.uid),
          currentUser.emailVerified && currentUser.email
            ? fetchMyReferralsByEmail(currentUser.email)
            : Promise.resolve([])
        ]);

        if (cancelled) return;
        setPayouts(myPayouts);
        setDeals(myDeals);
        setReferrals(myRefs);
      } catch (err: any) {
        if (!cancelled) {
          setDataNotice(err?.message || 'Unable to load workspace data right now.');
        }
      } finally {
        if (!cancelled) setLoadingData(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [currentUser, isDemoMode, isFounderAdmin]);

  // Ephemeral guest profile constructed ONLY from verified Razorpay payment in browser storage
  const guestPaidProfile: PartnerProfile | null = useMemo(() => {
    if (currentUser || isDemoMode || !pendingActivation) return null;
    const nowIso = pendingActivation.paidAt || new Date().toISOString();
    return {
      uid: `guest-${pendingActivation.razorpayPaymentId}`,
      email: pendingActivation.email,
      displayName: pendingActivation.fullName,
      phone: pendingActivation.phone,
      cityOrPin: pendingActivation.cityOrPin,
      partnerCode: generatePartnerCode(pendingActivation.razorpayPaymentId),
      certificateId: 'PENDING',
      territory: pendingActivation.cityOrPin || 'Territory Pending Assignment',
      planId: pendingActivation.planId,
      planTitle: pendingActivation.planTitle,
      tier: pendingActivation.tier,
      paymentStatus: 'Paid',
      paymentMethod: 'RAZORPAY',
      amountPaid: pendingActivation.amountPaid,
      razorpayPaymentId: pendingActivation.razorpayPaymentId,
      razorpayOrderId: pendingActivation.razorpayOrderId,
      referralCode: pendingActivation.referralCode,
      leadId: pendingActivation.leadId,
      status: 'pending_activation',
      payoutMethod: 'IMPS',
      createdAt: nowIso,
      updatedAt: nowIso
    };
  }, [currentUser, isDemoMode, pendingActivation]);

  // Active profile & datasets — Demo Mode ALWAYS takes priority over paywall or missing Firestore record
  const activeProfile = isDemoMode
    ? SAMPLE_PARTNER_PROFILE
    : currentUser
      ? profile
      : guestPaidProfile;
  const activePayouts = isDemoMode ? SAMPLE_PARTNER_PAYOUTS : payouts;
  const activeDeals = isDemoMode ? SAMPLE_PARTNER_DEALS : deals;
  const activeReferrals = useMemo(() => {
    if (isDemoMode) return SAMPLE_PARTNER_REFERRALS;
    return referrals.map((r) => ({
      referralId: r.referralId,
      referredName: r.applicantName || 'Referred Partner',
      planTitle: r.planTitle || r.planId,
      planFeeINR: r.orderAmountINR,
      payoutINR: r.commissionAmountINR,
      date: formatDateShort(r.createdAt),
      status: r.payoutStatus
    }));
  }, [isDemoMode, referrals]);

  // Populate KYC form when entering Sample Preview or Guest Verified Payer view
  useEffect(() => {
    if (isDemoMode) {
      setKycDisplayName(SAMPLE_PARTNER_PROFILE.displayName);
      setKycPhone(SAMPLE_PARTNER_PROFILE.phone || '');
      setKycMethod(SAMPLE_PARTNER_PROFILE.payoutMethod);
      setKycBankHolder(SAMPLE_PARTNER_PROFILE.bankHolderName || '');
      setKycBankName(SAMPLE_PARTNER_PROFILE.bankName || '');
      setKycAccount(SAMPLE_PARTNER_PROFILE.accountOrIban || '');
      setKycIfscSwift(SAMPLE_PARTNER_PROFILE.ifscOrSwift || '');
      setKycUpiId(SAMPLE_PARTNER_PROFILE.upiId || '');
      setKycCountry(SAMPLE_PARTNER_PROFILE.country || 'India');
    } else if (guestPaidProfile) {
      setKycDisplayName(guestPaidProfile.displayName);
      setKycPhone(guestPaidProfile.phone || '');
      setKycMethod('IMPS');
      setKycCountry('India');
    }
  }, [isDemoMode, guestPaidProfile]);

  // KPI calculations (tabular-nums)
  const kpis = useMemo(() => {
    const paidPayouts = activePayouts
      .filter((p) => p.status === 'Paid')
      .reduce((acc, p) => acc + (p.amountINR || 0), 0);
    const scheduledPayouts = activePayouts
      .filter((p) => p.status === 'Scheduled')
      .reduce((acc, p) => acc + (p.amountINR || 0), 0);
    const referralTotal = activeReferrals.reduce((acc, r) => acc + (r.payoutINR || 0), 0);
    const serviceCommissionTotal = activeDeals
      .filter((d) => d.status === 'Completed & Commission Credited')
      .reduce((acc, d) => acc + (d.commissionINR || 0), 0);
    const totalLifetime = Math.max(paidPayouts + scheduledPayouts, referralTotal + serviceCommissionTotal);
    return {
      totalLifetime,
      availableNextCycle: scheduledPayouts,
      referralTotal,
      serviceCommissionTotal
    };
  }, [activePayouts, activeReferrals, activeDeals]);

  // Auth Handlers
  const handleEmailAuth = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthSuccess(null);
    setAuthBusy(true);
    try {
      if (authMode === 'email_signin') {
        await signInPartnerWithEmail(emailInput, passwordInput);
      } else {
        await registerPartnerWithEmail(emailInput, passwordInput, fullNameInput);
        setAuthSuccess('Partner account created. Loading your workspace...');
      }
    } catch (err: any) {
      setAuthError(err?.message || 'Authentication failed.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSendOtp = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthSuccess(null);
    if (!phoneInput.trim().startsWith('+') || phoneInput.trim().length < 10) {
      setAuthError('Enter mobile number with country code (e.g., +919876543210).');
      return;
    }
    setAuthBusy(true);
    try {
      const confirmation = await sendPartnerOtp(phoneInput.trim(), 'tdg-otp-recaptcha');
      setOtpConfirmation(confirmation);
      setAuthSuccess('6-digit OTP sent to your mobile number.');
    } catch (err: any) {
      setAuthError(err?.message || 'Could not send OTP.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleVerifyOtp = async (e: FormEvent) => {
    e.preventDefault();
    if (!otpConfirmation) return;
    setAuthError(null);
    setAuthBusy(true);
    try {
      await otpConfirmation.confirm(otpInput.trim());
    } catch (err: any) {
      setAuthError(err?.message || 'Invalid OTP code. Please try again.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleCopyReferral = async () => {
    if (!activeProfile) return;
    const url = buildReferralLink(activeProfile.partnerCode);
    try {
      await navigator.clipboard.writeText(url);
      setCopiedRef(true);
      setTimeout(() => setCopiedRef(false), 2200);
    } catch {
      setCopiedRef(false);
    }
  };

  const handleCopyCert = async () => {
    if (!activeProfile || activeProfile.certificateId === 'PENDING') return;
    try {
      await navigator.clipboard.writeText(activeProfile.certificateId);
      setCopiedCert(true);
      setTimeout(() => setCopiedCert(false), 2000);
    } catch {
      setCopiedCert(false);
    }
  };

  const handleSubmitDeal = async (e: FormEvent) => {
    e.preventDefault();
    if (isDemoMode) {
      setDealFeedback({
        type: 'err',
        text: 'Preview Mode is read-only. Choose a franchise plan and activate your license to submit live client deals.'
      });
      return;
    }
    if (guestPaidProfile && !currentUser) {
      setDealFeedback({
        type: 'err',
        text: 'Click "1-Click Link Google Account" above first to save your paid Partner Profile and submit live client deals.'
      });
      return;
    }
    if (!activeProfile || !currentUser) return;
    const portal = PARTNER_DEAL_PORTALS.find((p) => p.id === dealPortalId) || PARTNER_DEAL_PORTALS[0];
    if (dealClientName.trim().length < 2 || dealClientContact.trim().length < 5 || dealSummary.trim().length < 5) {
      setDealFeedback({
        type: 'err',
        text: 'Please fill client name, contact phone/email, and brief deal summary.'
      });
      return;
    }
    setDealBusy(true);
    setDealFeedback(null);
    try {
      const created = await createPartnerDeal({
        partner: activeProfile,
        clientName: dealClientName,
        clientContact: dealClientContact,
        portalId: portal.id,
        portalName: portal.name,
        portalDomain: portal.domain,
        dealSummary,
        estimatedValueINR: Number(dealEstimatedValue) || 0
      });
      setDeals((prev) => [created, ...prev]);
      setDealClientName('');
      setDealClientContact('');
      setDealEstimatedValue('');
      setDealSummary('');
      setDealFeedback({
        type: 'ok',
        text: `Deal ${created.dealId} logged with ${portal.name}. Corporate Desk notified.`
      });
    } catch (err: any) {
      setDealFeedback({ type: 'err', text: err?.message || 'Could not submit client deal.' });
    } finally {
      setDealBusy(false);
    }
  };

  const handleSaveKyc = async (e: FormEvent) => {
    e.preventDefault();
    if (isDemoMode) {
      setKycFeedback({
        type: 'err',
        text: 'Preview Mode is read-only. Activate a franchise license to save your real IMPS / SWIFT payout KYC details.'
      });
      return;
    }
    if (guestPaidProfile && !currentUser) {
      setKycFeedback({
        type: 'err',
        text: 'Click "1-Click Link Google Account" above first to permanently save your IMPS / SWIFT payout KYC details.'
      });
      return;
    }
    if (!activeProfile || !currentUser) return;
    setKycBusy(true);
    setKycFeedback(null);
    try {
      const updatedAt = await savePartnerKycDetails(currentUser.uid, {
        displayName: kycDisplayName,
        phone: kycPhone,
        payoutMethod: kycMethod,
        bankHolderName: kycBankHolder,
        bankName: kycBankName,
        accountOrIban: kycAccount,
        ifscOrSwift: kycIfscSwift,
        upiId: kycUpiId,
        country: kycCountry
      });
      setProfile((prev) =>
        prev
          ? {
              ...prev,
              displayName: kycDisplayName.trim() || prev.displayName,
              phone: kycPhone.trim(),
              payoutMethod: kycMethod,
              bankHolderName: kycBankHolder.trim(),
              bankName: kycBankName.trim(),
              accountOrIban: kycAccount.trim(),
              ifscOrSwift: kycIfscSwift.trim().toUpperCase(),
              upiId: kycUpiId.trim(),
              country: kycCountry.trim(),
              updatedAt
            }
          : prev
      );
      setKycFeedback({ type: 'ok', text: 'Payout KYC details securely saved to your partner profile.' });
    } catch (err: any) {
      setKycFeedback({ type: 'err', text: err?.message || 'Unable to save KYC details.' });
    } finally {
      setKycBusy(false);
    }
  };

  /* ------------------------------------------------------------------------ */
  /* UNAUTHENTICATED VIEW: Partner Sign-In + Read-Only Demo Workspace CTA     */
  /* ------------------------------------------------------------------------ */
  if (!isDemoMode && !currentUser && !guestPaidProfile) {
    return (
      <div className="min-h-[82vh] bg-[#060911] text-slate-100 px-4 py-10 sm:py-14">
        <div id="tdg-otp-recaptcha" />
        <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          {/* Left: Luxury Partner Portal Introduction + Sample Workspace Trigger */}
          <div className="lg:col-span-6 rounded-3xl border border-amber-500/30 bg-[#0B1120]/90 p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/35 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#F5D076]">
                <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
                <span>Authorized Partner Workspace</span>
              </div>

              <h1 className="font-display text-2xl sm:text-4xl font-bold text-white leading-tight">
                TrueDeal Global{' '}
                <span className="bg-gradient-to-r from-amber-200 via-yellow-400 to-amber-500 bg-clip-text text-transparent">
                  Partner Dashboard
                </span>
              </h1>

              <p className="font-sans text-sm text-slate-300 leading-relaxed">
                Manage your Tuesday &amp; Friday payout cycles, live referral links across all 8
                lifetime franchise plans, client deals across 15 enterprise portals, and IMPS /
                SWIFT settlement KYC in one encrypted vault.
              </p>

              <ul className="space-y-2.5 text-xs sm:text-sm text-slate-200 font-sans pt-2">
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Tuesday / Friday IMPS &amp; SWIFT Payout Ledger with UTR tracking</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Instant ?ref= Link Tracking (₹250 to ₹1,00,000 per referral)</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Submit &amp; track client inquiries across all 15 live portals</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Verified TDG-FRAN-2027-XXXX Certificate ID &amp; Territory Lock</span>
                </li>
              </ul>

              {capturedRefCode && (
                <div className="rounded-xl border border-emerald-500/35 bg-emerald-950/35 px-3.5 py-2.5 text-xs text-emerald-200 font-sans">
                  Active referral code detected in browser:{' '}
                  <strong className="font-mono text-emerald-300">{capturedRefCode}</strong> (auto-attached at checkout).
                </div>
              )}
            </div>

            <div className="space-y-3 pt-4 border-t border-white/10">
              <button
                type="button"
                onClick={enterDemoMode}
                className="w-full min-h-[48px] px-5 py-3 rounded-xl border border-[#D4AF37]/60 bg-amber-500/10 hover:bg-amber-500/20 text-[#F5D076] font-sans text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <Eye className="w-4 h-4 shrink-0" />
                <span>Preview Sample Partner Workspace</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>
              <p className="text-[11px] text-slate-400 text-center">
                Explore the full 4-tab demo workspace in read-only mode before registering.
              </p>
            </div>
          </div>

          {/* Right: Firebase Auth Box (Google, Email/Password, Phone OTP) */}
          <div className="lg:col-span-6 rounded-3xl border border-white/10 bg-[#0B1120]/95 p-6 sm:p-8 flex flex-col justify-center space-y-5">
            <div className="space-y-1">
              <h2 className="font-display text-xl font-bold text-white">Partner Sign In</h2>
              <p className="text-xs text-slate-400 font-sans">
                Sign in with Google, Email/Password, or Mobile OTP.
              </p>
            </div>

            {/* Primary Google Sign-In */}
            <button
              type="button"
              onClick={onSignInGoogle}
              className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-white text-slate-900 hover:bg-slate-100 font-sans text-xs sm:text-sm font-bold flex items-center justify-center gap-2.5 transition-colors cursor-pointer"
            >
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
              </svg>
              <span>Continue with Google (Instant)</span>
            </button>

            <div className="flex items-center gap-3 text-[11px] uppercase tracking-widest text-slate-500">
              <span className="h-px flex-1 bg-white/10" />
              <span>or</span>
              <span className="h-px flex-1 bg-white/10" />
            </div>

            {/* Mode Switcher */}
            <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#060911] border border-white/10 text-[11px] font-bold">
              <button
                type="button"
                onClick={() => {
                  setAuthMode('email_signin');
                  setAuthError(null);
                  setAuthSuccess(null);
                }}
                className={`py-2 rounded-lg transition-colors cursor-pointer ${
                  authMode === 'email_signin'
                    ? 'bg-amber-500 text-slate-950'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Email Login
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMode('email_signup');
                  setAuthError(null);
                  setAuthSuccess(null);
                }}
                className={`py-2 rounded-lg transition-colors cursor-pointer ${
                  authMode === 'email_signup'
                    ? 'bg-amber-500 text-slate-950'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Create Account
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMode('phone_otp');
                  setAuthError(null);
                  setAuthSuccess(null);
                }}
                className={`py-2 rounded-lg transition-colors cursor-pointer flex items-center justify-center gap-1 ${
                  authMode === 'phone_otp'
                    ? 'bg-amber-500 text-slate-950'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Smartphone className="w-3 h-3" />
                <span>OTP</span>
              </button>
            </div>

            {authError && (
              <div className="flex items-start gap-2 rounded-xl border border-rose-500/40 bg-rose-950/40 px-3.5 py-2.5 text-xs text-rose-200">
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <span>{authError}</span>
              </div>
            )}

            {authSuccess && (
              <div className="flex items-start gap-2 rounded-xl border border-emerald-500/40 bg-emerald-950/40 px-3.5 py-2.5 text-xs text-emerald-200">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>{authSuccess}</span>
              </div>
            )}

            {(authMode === 'email_signin' || authMode === 'email_signup') && (
              <form onSubmit={handleEmailAuth} className="space-y-3">
                {authMode === 'email_signup' && (
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={fullNameInput}
                      onChange={(e) => setFullNameInput(e.target.value)}
                      placeholder="Your full name"
                      className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#060911] border border-white/15 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      placeholder="partner@yourdomain.com"
                      className="w-full min-h-[44px] pl-10 pr-3.5 rounded-xl bg-[#060911] border border-white/15 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={passwordInput}
                      onChange={(e) => setPasswordInput(e.target.value)}
                      placeholder="Minimum 6 characters"
                      className="w-full min-h-[44px] pl-10 pr-3.5 rounded-xl bg-[#060911] border border-white/15 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={authBusy}
                  className="w-full min-h-[46px] rounded-xl bg-gradient-to-r from-amber-400 via-yellow-500 to-amber-500 hover:brightness-110 text-slate-950 font-sans text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60"
                >
                  {authBusy && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>
                    {authMode === 'email_signin' ? 'Sign In to Partner Portal' : 'Create Partner Account'}
                  </span>
                </button>
              </form>
            )}

            {authMode === 'phone_otp' && (
              <form
                onSubmit={otpConfirmation ? handleVerifyOtp : handleSendOtp}
                className="space-y-3"
              >
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                    Mobile Number (with Country Code)
                  </label>
                  <input
                    type="tel"
                    required
                    disabled={Boolean(otpConfirmation)}
                    value={phoneInput}
                    onChange={(e) => setPhoneInput(e.target.value)}
                    placeholder="+919876543210"
                    className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#060911] border border-white/15 text-sm font-mono tabular-nums text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400 disabled:opacity-60"
                  />
                </div>

                {otpConfirmation && (
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                      6-Digit Verification Code
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={6}
                      value={otpInput}
                      onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, ''))}
                      placeholder="123456"
                      className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#060911] border border-white/15 text-sm font-mono tracking-[0.25em] tabular-nums text-white focus:outline-none focus:border-amber-400"
                    />
                  </div>
                )}

                <button
                  type="submit"
                  disabled={authBusy}
                  className="w-full min-h-[46px] rounded-xl bg-gradient-to-r from-amber-400 via-yellow-500 to-amber-500 hover:brightness-110 text-slate-950 font-sans text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60"
                >
                  {authBusy && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>{otpConfirmation ? 'Verify OTP & Enter' : 'Send Verification OTP'}</span>
                </button>

                {otpConfirmation && (
                  <button
                    type="button"
                    onClick={() => {
                      setOtpConfirmation(null);
                      setOtpInput('');
                    }}
                    className="w-full text-xs text-slate-400 hover:text-amber-300 underline cursor-pointer"
                  >
                    Change mobile number
                  </button>
                )}
              </form>
            )}
          </div>
        </div>
      </div>
    );
  }

  /* ------------------------------------------------------------------------ */
  /* PAY-FIRST GATE: Authenticated user has NOT completed franchise payment   */
  /* ------------------------------------------------------------------------ */
  if (!isDemoMode && currentUser && !loadingData && unpaidGate) {
    return (
      <div className="min-h-[80vh] bg-[#060911] text-slate-100 px-4 py-12 sm:py-16 flex items-center justify-center">
        <div className="max-w-2xl w-full rounded-3xl border border-amber-500/40 bg-[#0B1120]/95 p-7 sm:p-10 text-center space-y-6 shadow-[0_24px_70px_-20px_rgba(0,0,0,0.85)]">
          <div className="mx-auto w-14 h-14 rounded-2xl bg-amber-500/15 border border-amber-400/45 flex items-center justify-center text-[#F5D076]">
            <Lock className="w-7 h-7" />
          </div>

          <div className="space-y-2.5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/35 text-[11px] font-bold uppercase tracking-[0.14em] text-[#F5D076]">
              Pay-First Verified Access
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-white leading-tight">
              Activate Your Franchise License to Unlock{' '}
              <span className="bg-gradient-to-r from-amber-200 via-yellow-400 to-amber-500 bg-clip-text text-transparent">
                /dashboard
              </span>
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed max-w-lg mx-auto">
              You are signed in as <strong className="text-white">{currentUser.email || currentUser.phoneNumber}</strong>.
              To keep our verified Partner Registry authentic, active partner dashboards and Certificate IDs are issued strictly after Razorpay payment or Founder wire-transfer approval.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('plans')}
              className="min-h-[48px] px-5 py-3 rounded-xl bg-gradient-to-r from-amber-400 via-yellow-500 to-amber-500 hover:brightness-110 text-slate-950 text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Choose Plan &amp; Pay Online</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={enterDemoMode}
              className="min-h-[48px] px-5 py-3 rounded-xl border border-[#D4AF37]/50 bg-amber-500/10 hover:bg-amber-500/20 text-[#F5D076] text-xs sm:text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              <Eye className="w-4 h-4" />
              <span>Preview Sample Workspace</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-3 border-t border-white/10 text-xs text-slate-400">
            <span>Already paid via wire transfer? Contact +91-8091667890 for manual activation.</span>
            <button
              type="button"
              onClick={onSignOut}
              className="text-slate-300 hover:text-rose-300 underline cursor-pointer font-semibold"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* ------------------------------------------------------------------------ */
  /* AUTHENTICATED PAID, GUEST VERIFIED PAYER, OR SAMPLE PREVIEW WORKSPACE    */
  /* ------------------------------------------------------------------------ */
  const referralUrl = activeProfile ? buildReferralLink(activeProfile.partnerCode) : '';
  const whatsappShareUrl = activeProfile
    ? buildWhatsAppReferralShareUrl(activeProfile.partnerCode, activeProfile.displayName)
    : '#';

  const tabItems: { id: DashboardTab; label: string; shortLabel: string; icon: any }[] = [
    { id: 'wallet', label: 'Earnings & Payout Wallet', shortLabel: 'Earnings', icon: Wallet },
    { id: 'referrals', label: 'Referral Link & Network', shortLabel: 'Referrals', icon: Link2 },
    { id: 'deals', label: 'Submit & Track Client Deals', shortLabel: 'Client Deals', icon: Briefcase },
    { id: 'kyc', label: 'Certificate & Bank / SWIFT KYC', shortLabel: 'Cert & KYC', icon: Award }
  ];

  return (
    <div className="min-h-[85vh] bg-[#060911] text-slate-100 px-4 py-8 sm:py-10">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Guest Verified Payer: 1-Click Link Google Account Banner */}
        {guestPaidProfile && !currentUser && (
          <div className="rounded-2xl border border-emerald-400/55 bg-gradient-to-r from-emerald-950/75 via-[#0B1120] to-amber-950/40 px-4 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5 text-xs sm:text-sm text-emerald-100">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <strong className="text-white">
                  Payment Verified ({guestPaidProfile.razorpayPaymentId}) — ₹{(guestPaidProfile.amountPaid || 0).toLocaleString('en-IN')} Paid!
                </strong>
                <p className="text-xs text-emerald-200/90 mt-0.5">
                  Link your Google account in 1 click to save your paid Partner Profile ({guestPaidProfile.planTitle}) permanently in our Firestore database and enable KYC updates &amp; client deal tracking.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onSignInGoogle}
              className="shrink-0 min-h-[42px] px-4 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-950 text-xs font-extrabold flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <span>1-Click Link Google Account</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Prominent Champagne Gold Demo Mode Banner */}
        {isDemoMode && (
          <div className="rounded-2xl border border-[#D4AF37]/70 bg-gradient-to-r from-[#D4AF37]/25 via-[#1C1609] to-[#F59E0B]/20 px-4 py-3.5 sm:px-5 sm:py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3 shadow-[0_12px_36px_-14px_rgba(212,175,55,0.45)]">
            <div className="flex items-start sm:items-center gap-2.5 text-xs sm:text-sm text-[#F5D076]">
              <Sparkles className="w-4 h-4 text-[#F59E0B] shrink-0 mt-0.5 sm:mt-0" />
              <span className="leading-snug">
                <strong className="text-white">PREVIEW MODE: Sample Partner Workspace</strong>{' '}
                — Activate a Franchise License to Unlock Your Live Account
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onNavigate('plans')}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-400 via-yellow-500 to-amber-500 text-slate-950 text-xs font-extrabold hover:brightness-110 cursor-pointer whitespace-nowrap"
              >
                Choose Plan &amp; Activate →
              </button>
              <button
                type="button"
                onClick={exitDemoMode}
                className="px-3.5 py-2 rounded-xl border border-amber-300/40 bg-[#060911]/70 text-slate-100 text-xs font-semibold hover:bg-white/10 cursor-pointer whitespace-nowrap"
              >
                Exit Preview
              </button>
            </div>
          </div>
        )}

        {/* Founder Admin Quick Shortcut */}
        {isFounderAdmin && (
          <div className="rounded-2xl border border-indigo-400/40 bg-indigo-950/35 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs sm:text-sm text-indigo-200">
              <ShieldCheck className="w-4 h-4 text-indigo-300 shrink-0" />
              <span>
                Signed in as Founder Administrator (<strong>{currentUser?.email}</strong>).
              </span>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className="px-3.5 py-1.5 rounded-lg bg-indigo-500 hover:bg-indigo-400 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap self-start sm:self-auto"
            >
              <span>Open Founder Admin Panel</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Top Partner Identity Header */}
        <div className="rounded-3xl border border-amber-500/30 bg-[#0B1120]/90 p-5 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5 min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em]">
              <span className="text-[#F5D076]">
                {activeProfile?.planTitle || 'Partner Workspace'}
              </span>
              <span className="text-slate-600">•</span>
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                  activeProfile?.status === 'active'
                    ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-300'
                    : 'bg-amber-500/15 border-amber-400/40 text-amber-300'
                }`}
              >
                <BadgeCheck className="w-3 h-3" />
                {activeProfile?.status === 'active' ? 'ACTIVE LICENSE' : 'PENDING ACTIVATION'}
              </span>
            </div>

            <h1 className="font-display text-2xl sm:text-3xl font-bold text-white truncate">
              {activeProfile?.displayName || 'TrueDeal Partner'}
            </h1>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-300 font-sans">
              <span className="inline-flex items-center gap-1.5">
                <Globe2 className="w-3.5 h-3.5 text-amber-400" />
                {activeProfile?.territory || 'Territory Pending Assignment'}
              </span>
              <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
                <Award className="w-3.5 h-3.5 text-amber-400" />
                {activeProfile?.certificateId === 'PENDING'
                  ? 'Cert ID: Pending'
                  : activeProfile?.certificateId}
              </span>
              <span className="inline-flex items-center gap-1.5 font-mono tabular-nums text-amber-200">
                <Link2 className="w-3.5 h-3.5 text-amber-400" />
                {activeProfile?.partnerCode}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('apply')}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-400 via-yellow-500 to-amber-500 text-slate-950 text-xs font-bold hover:brightness-110 transition-all cursor-pointer whitespace-nowrap"
            >
              Upgrade Tier
            </button>
            {currentUser && (
              <button
                type="button"
                onClick={onSignOut}
                className="px-3.5 py-2 rounded-xl border border-white/15 bg-white/5 hover:bg-rose-500/15 hover:border-rose-400/40 text-slate-200 hover:text-rose-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            )}
          </div>
        </div>

        {/* 4-Tab Bar */}
        <div
          role="tablist"
          aria-label="Partner Dashboard Sections"
          className="grid grid-cols-2 lg:grid-cols-4 gap-2 p-1.5 rounded-2xl border border-amber-500/20 bg-[#0B1120]/90"
        >
          {tabItems.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-[46px] px-3 py-2.5 rounded-xl font-sans text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  active
                    ? 'bg-gradient-to-r from-amber-400 via-yellow-500 to-amber-500 text-slate-950 shadow-[0_8px_20px_-8px_rgba(245,158,11,0.6)]'
                    : 'text-slate-300 hover:text-white hover:bg-white/[0.06]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="hidden xl:inline truncate">{tab.label}</span>
                <span className="xl:hidden truncate">{tab.shortLabel}</span>
              </button>
            );
          })}
        </div>

        {loadingData && (
          <div className="rounded-2xl border border-white/10 bg-[#0B1120]/80 p-8 flex items-center justify-center gap-3 text-sm text-amber-300">
            <Loader2 className="w-5 h-5 animate-spin" />
            <span>Syncing your encrypted Partner Workspace...</span>
          </div>
        )}

        {dataNotice && (
          <div className="rounded-xl border border-amber-500/35 bg-amber-950/35 px-4 py-3 text-xs text-amber-200 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{dataNotice}</span>
          </div>
        )}

        {/* TAB 1: EARNINGS & PAYOUT WALLET */}
        {!loadingData && activeTab === 'wallet' && (
          <div className="space-y-6">
            {/* 4 KPI Cards (tabular-nums) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                {
                  label: 'Total Lifetime Earned',
                  value: kpis.totalLifetime,
                  hint: 'Verified referrals + 15-portal deals',
                  icon: TrendingUp,
                  accent: 'text-[#F5D076]'
                },
                {
                  label: 'Available for Next Payout (Tue/Fri)',
                  value: kpis.availableNextCycle,
                  hint: 'Scheduled IMPS / SWIFT settlement',
                  icon: CalendarClock,
                  accent: 'text-emerald-300'
                },
                {
                  label: 'Direct Referral Earnings',
                  value: kpis.referralTotal,
                  hint: 'Verified franchise signups',
                  icon: Link2,
                  accent: 'text-amber-300'
                },
                {
                  label: '15-Portal Service Commissions',
                  value: kpis.serviceCommissionTotal,
                  hint: 'Approved Corporate Desk deals',
                  icon: Layers,
                  accent: 'text-sky-300'
                }
              ].map((card) => {
                const Icon = card.icon;
                return (
                  <div
                    key={card.label}
                    className="rounded-2xl border border-amber-500/25 bg-[#0B1120]/90 p-5 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        {card.label}
                      </span>
                      <Icon className={`w-4 h-4 shrink-0 ${card.accent}`} />
                    </div>
                    <div className={`font-sans text-2xl sm:text-3xl font-extrabold tabular-nums ${card.accent}`}>
                      {formatMoney(card.value, currency)}
                    </div>
                    <p className="text-[11px] text-slate-400">{card.hint}</p>
                  </div>
                );
              })}
            </div>

            {/* Payout Ledger Table */}
            <div className="rounded-2xl border border-amber-500/25 bg-[#0B1120]/90 overflow-hidden">
              <div className="px-5 py-4 border-b border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-lg font-bold text-white">
                    Tuesday &amp; Friday Payout Ledger
                  </h2>
                  <p className="text-xs text-slate-400">
                    Direct settlements via IMPS (India Bank / UPI) or SWIFT (International Wire).
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-300 bg-emerald-500/10 border border-emerald-400/30 rounded-full px-3 py-1 self-start sm:self-auto">
                  <CalendarClock className="w-3.5 h-3.5" />
                  Cycles: Every Tue &amp; Fri
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-sans">
                  <thead className="bg-[#060911] text-slate-400 uppercase tracking-wider text-[10px] border-b border-white/10">
                    <tr>
                      <th className="py-3 px-4">Date</th>
                      <th className="py-3 px-4">Amount</th>
                      <th className="py-3 px-4">Method (IMPS / SWIFT)</th>
                      <th className="py-3 px-4">Bank / UPI Ref (UTR)</th>
                      <th className="py-3 px-4 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.07]">
                    {activePayouts.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-8 px-4 text-center text-slate-400">
                          No payouts recorded yet. Share your referral link or log client deals across any of the 15 portals to start earning.
                        </td>
                      </tr>
                    ) : (
                      activePayouts.map((p) => (
                        <tr key={p.payoutId} className="hover:bg-white/[0.03]">
                          <td className="py-3.5 px-4 text-slate-200 whitespace-nowrap tabular-nums">
                            {formatDateShort(p.paidAt || p.scheduledDate)}
                            <span className="block text-[10px] text-slate-400">{p.cycleLabel}</span>
                          </td>
                          <td className="py-3.5 px-4 font-bold text-[#F5D076] tabular-nums whitespace-nowrap">
                            {formatMoney(p.amountINR, currency)}
                          </td>
                          <td className="py-3.5 px-4 text-slate-200 font-semibold whitespace-nowrap">
                            {p.method}
                          </td>
                          <td className="py-3.5 px-4 font-mono text-slate-300 tabular-nums whitespace-nowrap">
                            {p.utrRef || 'Awaiting Cycle UTR'}
                          </td>
                          <td className="py-3.5 px-4 text-right whitespace-nowrap">
                            <span
                              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                                p.status === 'Paid'
                                  ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-300'
                                  : 'bg-amber-500/15 border-amber-400/40 text-amber-300'
                              }`}
                            >
                              {p.status === 'Paid' ? (
                                <CheckCircle2 className="w-3 h-3" />
                              ) : (
                                <Clock className="w-3 h-3" />
                              )}
                              {p.status}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: REFERRAL LINK & NETWORK TRACKER */}
        {!loadingData && activeTab === 'referrals' && (
          <div className="space-y-6">
            <div className="rounded-2xl border border-amber-500/35 bg-[#0B1120]/90 p-5 sm:p-6 space-y-4">
              <div className="space-y-1">
                <h2 className="font-display text-lg sm:text-xl font-bold text-white">
                  Your Verified Partner Referral Link
                </h2>
                <p className="text-xs text-slate-300">
                  When any visitor clicks your link, <code className="text-amber-300">?ref={activeProfile?.partnerCode}</code> is saved in their browser for 30 days and attached automatically to Razorpay checkout.
                </p>
              </div>

              <div className="flex flex-col md:flex-row gap-3">
                <div className="flex-1 min-h-[48px] px-4 py-3 rounded-xl bg-[#060911] border border-amber-500/30 font-mono text-xs sm:text-sm text-[#F5D076] truncate flex items-center">
                  {referralUrl}
                </div>
                <button
                  type="button"
                  onClick={handleCopyReferral}
                  className="min-h-[48px] px-5 rounded-xl bg-gradient-to-r from-amber-400 via-yellow-500 to-amber-500 text-slate-950 text-xs sm:text-sm font-bold flex items-center justify-center gap-2 hover:brightness-110 cursor-pointer whitespace-nowrap"
                >
                  {copiedRef ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  <span>{copiedRef ? 'Copied Link' : 'Copy Link'}</span>
                </button>
                <a
                  href={whatsappShareUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[48px] px-5 rounded-xl bg-emerald-600/20 border border-emerald-400/50 text-emerald-200 hover:bg-emerald-600/30 text-xs sm:text-sm font-bold flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                >
                  <WhatsAppIcon className="w-4 h-4 text-emerald-300 shrink-0" />
                  <span>Share on WhatsApp</span>
                </a>
              </div>
            </div>

            {/* 8-Tier Exact Referral Payout Strip */}
            <div className="rounded-2xl border border-white/10 bg-[#0B1120]/80 p-5 space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <h3 className="font-sans text-xs font-bold uppercase tracking-[0.14em] text-[#F5D076]">
                  8-Tier Direct Referral Payout Schedule
                </h3>
                <span className="text-[11px] text-slate-400">Paid on verified Razorpay capture</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {EIGHT_TIER_REFERRAL_PAYOUTS.map((tier) => (
                  <div
                    key={tier.planId}
                    className="rounded-xl bg-[#060911] border border-white/10 p-3 space-y-1"
                  >
                    <div className="text-[11px] text-slate-300 font-semibold truncate">{tier.title}</div>
                    <div className="text-[10px] text-slate-500 tabular-nums">
                      Plan: {formatMoney(tier.feeINR, currency)}
                    </div>
                    <div className="text-sm font-extrabold text-emerald-300 tabular-nums">
                      Payout: {formatMoney(tier.payoutINR, currency)}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Referral Network Table */}
            <div className="rounded-2xl border border-amber-500/25 bg-[#0B1120]/90 overflow-hidden">
              <div className="px-5 py-4 border-b border-white/10">
                <h3 className="font-display text-lg font-bold text-white">Referred Partner Tracker</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-sans">
                  <thead className="bg-[#060911] text-slate-400 uppercase tracking-wider text-[10px] border-b border-white/10">
                    <tr>
                      <th className="py-3 px-4">Referred Partner</th>
                      <th className="py-3 px-4">Chosen Plan</th>
                      <th className="py-3 px-4">Plan Fee</th>
                      <th className="py-3 px-4">Your Payout</th>
                      <th className="py-3 px-4">Date</th>
                      <th className="py-3 px-4 text-right">Payout Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.07]">
                    {activeReferrals.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-8 px-4 text-center text-slate-400">
                          {currentUser && !currentUser.emailVerified
                            ? 'Verify your email address to display live referral ledger entries.'
                            : 'No referred signups attributed yet. Share your link on WhatsApp to start tracking.'}
                        </td>
                      </tr>
                    ) : (
                      activeReferrals.map((r) => (
                        <tr key={r.referralId} className="hover:bg-white/[0.03]">
                          <td className="py-3.5 px-4 font-semibold text-white whitespace-nowrap">
                            {r.referredName}
                          </td>
                          <td className="py-3.5 px-4 text-slate-200 whitespace-nowrap">{r.planTitle}</td>
                          <td className="py-3.5 px-4 text-slate-300 tabular-nums whitespace-nowrap">
                            {formatMoney(r.planFeeINR, currency)}
                          </td>
                          <td className="py-3.5 px-4 font-bold text-emerald-300 tabular-nums whitespace-nowrap">
                            {formatMoney(r.payoutINR, currency)}
                          </td>
                          <td className="py-3.5 px-4 text-slate-400 tabular-nums whitespace-nowrap">
                            {r.date}
                          </td>
                          <td className="py-3.5 px-4 text-right whitespace-nowrap">
                            <span
                              className={`inline-flex px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                                r.status === 'Paid'
                                  ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-300'
                                  : 'bg-amber-500/15 border-amber-400/40 text-amber-300'
                              }`}
                            >
                              {r.status}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: SUBMIT & TRACK CLIENT DEALS (ALL 15 PORTALS) */}
        {!loadingData && activeTab === 'deals' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Submit Client Deal Form */}
            <form
              onSubmit={handleSubmitDeal}
              className="lg:col-span-5 rounded-2xl border border-amber-500/30 bg-[#0B1120]/90 p-5 sm:p-6 space-y-4"
            >
              <div>
                <h2 className="font-display text-lg font-bold text-white">Submit Client Deal</h2>
                <p className="text-xs text-slate-400">
                  Route client inquiries across all 15 TrueDeal Global portals to our central fulfillment team.
                </p>
              </div>

              {dealFeedback && (
                <div
                  className={`rounded-xl border px-3.5 py-2.5 text-xs flex items-start gap-2 ${
                    dealFeedback.type === 'ok'
                      ? 'bg-emerald-950/40 border-emerald-400/40 text-emerald-200'
                      : 'bg-rose-950/40 border-rose-400/40 text-rose-200'
                  }`}
                >
                  {dealFeedback.type === 'ok' ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" />
                  ) : (
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
                  )}
                  <span>{dealFeedback.text}</span>
                </div>
              )}

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                  Select Portal (All 15 Portals)
                </label>
                <select
                  value={dealPortalId}
                  onChange={(e) => setDealPortalId(Number(e.target.value))}
                  className="w-full min-h-[44px] px-3 rounded-xl bg-[#060911] border border-white/15 text-xs sm:text-sm text-white focus:outline-none focus:border-amber-400"
                >
                  {PARTNER_DEAL_PORTALS.map((portal) => (
                    <option key={portal.id} value={portal.id}>
                      {portal.id}. {portal.name} ({portal.domain})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                  Client / Company Name
                </label>
                <input
                  type="text"
                  required
                  value={dealClientName}
                  onChange={(e) => setDealClientName(e.target.value)}
                  placeholder="e.g., Horizon Exports Pvt Ltd"
                  className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#060911] border border-white/15 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                    Client Phone / Email
                  </label>
                  <input
                    type="text"
                    required
                    value={dealClientContact}
                    onChange={(e) => setDealClientContact(e.target.value)}
                    placeholder="+91-98XXXXXX00"
                    className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#060911] border border-white/15 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                    Est. Deal Value (INR)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={dealEstimatedValue}
                    onChange={(e) => setDealEstimatedValue(e.target.value)}
                    placeholder="50000"
                    className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#060911] border border-white/15 text-sm tabular-nums text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                  Requirement Summary
                </label>
                <textarea
                  rows={3}
                  required
                  value={dealSummary}
                  onChange={(e) => setDealSummary(e.target.value)}
                  placeholder="Describe service scope, timeline, or number of applicants..."
                  className="w-full p-3.5 rounded-xl bg-[#060911] border border-white/15 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
                />
              </div>

              <button
                type="submit"
                disabled={dealBusy || isDemoMode}
                title={isDemoMode ? 'Disabled in Preview Mode — activate a license to submit live deals' : undefined}
                className="w-full min-h-[46px] rounded-xl bg-gradient-to-r from-amber-400 via-yellow-500 to-amber-500 text-slate-950 text-xs sm:text-sm font-bold flex items-center justify-center gap-2 hover:brightness-110 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {dealBusy ? <Loader2 className="w-4 h-4 animate-spin" /> : isDemoMode ? <Lock className="w-4 h-4" /> : <Send className="w-4 h-4" />}
                <span>{isDemoMode ? 'Read-Only in Preview Mode' : 'Submit Deal to Corporate Desk'}</span>
              </button>
            </form>

            {/* Live Deal Tracker List */}
            <div className="lg:col-span-7 rounded-2xl border border-amber-500/25 bg-[#0B1120]/90 overflow-hidden">
              <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between gap-2">
                <h2 className="font-display text-lg font-bold text-white">
                  Deal Fulfillment Tracker ({activeDeals.length})
                </h2>
                <span className="text-[11px] text-slate-400">3-Stage Live Progress</span>
              </div>

              <div className="divide-y divide-white/[0.08]">
                {activeDeals.length === 0 ? (
                  <div className="p-8 text-center text-xs text-slate-400">
                    No client deals submitted yet. Use the form to log your first inquiry across any of our 15 portals.
                  </div>
                ) : (
                  activeDeals.map((deal) => {
                    const stepIndex =
                      deal.status === 'Completed & Commission Credited'
                        ? 2
                        : deal.status === 'Corporate Desk Processing'
                          ? 1
                          : 0;
                    return (
                      <div key={deal.dealId} className="p-5 space-y-3">
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                          <div className="space-y-0.5 min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-bold text-sm text-white">{deal.clientName}</span>
                              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/10 text-amber-300">
                                {deal.dealId}
                              </span>
                            </div>
                            <div className="text-xs text-slate-400 flex flex-wrap items-center gap-2">
                              <span className="text-[#F5D076] font-semibold">{deal.portalName}</span>
                              <span>•</span>
                              <span className="inline-flex items-center gap-1">
                                {deal.portalDomain}
                                <ExternalLink className="w-3 h-3" />
                              </span>
                            </div>
                          </div>

                          <div className="text-left sm:text-right shrink-0">
                            <div className="text-[10px] uppercase tracking-wider text-slate-400">
                              Approved Commission
                            </div>
                            <div className="text-sm font-extrabold text-emerald-300 tabular-nums">
                              {deal.commissionINR > 0
                                ? formatMoney(deal.commissionINR, currency)
                                : 'Pending Review'}
                            </div>
                          </div>
                        </div>

                        <p className="text-xs text-slate-300 leading-relaxed">{deal.dealSummary}</p>

                        {/* 3-Step Visual Status Bar */}
                        <div className="grid grid-cols-3 gap-2 pt-1">
                          {[
                            'Submitted',
                            'Corporate Desk Processing',
                            'Completed & Commission Credited'
                          ].map((label, idx) => {
                            const reached = deal.status !== 'Declined' && stepIndex >= idx;
                            return (
                              <div
                                key={label}
                                className={`rounded-lg px-2.5 py-2 border text-[10px] font-bold leading-tight ${
                                  deal.status === 'Declined'
                                    ? 'bg-rose-950/30 border-rose-500/30 text-rose-300'
                                    : reached
                                      ? 'bg-emerald-500/15 border-emerald-400/45 text-emerald-200'
                                      : 'bg-[#060911] border-white/10 text-slate-500'
                                }`}
                              >
                                {idx + 1}. {label}
                              </div>
                            );
                          })}
                        </div>

                        {deal.adminNotes && (
                          <div className="text-[11px] text-amber-200 bg-amber-500/10 border border-amber-500/25 rounded-lg px-3 py-2">
                            Corporate Desk Note: {deal.adminNotes}
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: CERTIFICATE & BANK / SWIFT KYC */}
        {!loadingData && activeTab === 'kyc' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Certificate Credential Card */}
            <div className="lg:col-span-5 rounded-3xl border border-[#D4AF37]/45 bg-gradient-to-br from-[#0E1629] via-[#060911] to-[#111827] p-6 sm:p-7 space-y-5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#F5D076]">
                  <Award className="w-4 h-4 text-amber-400" />
                  Official Appointment
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 text-[10px] font-bold">
                  Lifetime Validity
                </span>
              </div>

              <div className="space-y-1">
                <div className="text-[11px] uppercase tracking-wider text-slate-400">
                  Authorized Partner
                </div>
                <div className="font-display text-2xl font-bold text-white">
                  {activeProfile?.displayName}
                </div>
                <div className="text-xs text-[#F5D076] font-semibold">
                  {activeProfile?.planTitle}
                </div>
              </div>

              <div className="rounded-xl bg-[#060911]/90 border border-amber-500/30 p-4 space-y-3 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <span className="block text-[10px] uppercase tracking-wider text-slate-400">
                      Certificate ID
                    </span>
                    <span className="font-mono font-bold text-sm text-white tabular-nums">
                      {activeProfile?.certificateId === 'PENDING'
                        ? 'Pending Founder Activation'
                        : activeProfile?.certificateId}
                    </span>
                  </div>
                  {activeProfile?.certificateId && activeProfile.certificateId !== 'PENDING' && (
                    <button
                      type="button"
                      onClick={handleCopyCert}
                      className="p-2 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/35 text-[#F5D076] cursor-pointer"
                      title="Copy Certificate ID"
                    >
                      {copiedCert ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    </button>
                  )}
                </div>

                <div>
                  <span className="block text-[10px] uppercase tracking-wider text-slate-400">
                    Assigned Territory
                  </span>
                  <span className="font-semibold text-slate-100">
                    {activeProfile?.territory || 'Unassigned — Pending Activation'}
                  </span>
                </div>

                <div>
                  <span className="block text-[10px] uppercase tracking-wider text-slate-400">
                    Public Registry Status
                  </span>
                  <span className="font-semibold text-emerald-300">
                    {activeProfile?.status === 'active'
                      ? 'Live & Verifiable on Homepage Registry'
                      : 'Pending Compliance & Founder Approval'}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onNavigate('plans')}
                className="w-full min-h-[44px] rounded-xl border border-amber-500/40 bg-white/[0.04] hover:bg-white/[0.08] text-slate-100 text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4 text-amber-400" />
                <span>Verify on Homepage Certificate Verifier</span>
              </button>
            </div>

            {/* IMPS / SWIFT Payout KYC Form */}
            <form
              onSubmit={handleSaveKyc}
              className="lg:col-span-7 rounded-2xl border border-amber-500/25 bg-[#0B1120]/90 p-6 sm:p-7 space-y-4"
            >
              <div>
                <h2 className="font-display text-lg font-bold text-white">
                  Bank / UPI (IMPS) &amp; International SWIFT KYC
                </h2>
                <p className="text-xs text-slate-400">
                  Private payout details are encrypted and visible strictly to you and authorized TrueDeal Global Finance Admins.
                </p>
              </div>

              {kycFeedback && (
                <div
                  className={`rounded-xl border px-3.5 py-2.5 text-xs flex items-start gap-2 ${
                    kycFeedback.type === 'ok'
                      ? 'bg-emerald-950/40 border-emerald-400/40 text-emerald-200'
                      : 'bg-rose-950/40 border-rose-400/40 text-rose-200'
                  }`}
                >
                  {kycFeedback.type === 'ok' ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" />
                  ) : (
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
                  )}
                  <span>{kycFeedback.text}</span>
                </div>
              )}

              {/* Method Toggle */}
              <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#060911] border border-white/10">
                <button
                  type="button"
                  onClick={() => setKycMethod('IMPS')}
                  className={`py-2.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                    kycMethod === 'IMPS'
                      ? 'bg-amber-500 text-slate-950'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  IMPS — India Bank / UPI
                </button>
                <button
                  type="button"
                  onClick={() => setKycMethod('SWIFT')}
                  className={`py-2.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                    kycMethod === 'SWIFT'
                      ? 'bg-amber-500 text-slate-950'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  SWIFT — International Wire
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                    Partner Display Name
                  </label>
                  <input
                    type="text"
                    required
                    value={kycDisplayName}
                    onChange={(e) => setKycDisplayName(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#060911] border border-white/15 text-sm text-white focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                    WhatsApp / Phone Number
                  </label>
                  <input
                    type="tel"
                    value={kycPhone}
                    onChange={(e) => setKycPhone(e.target.value)}
                    placeholder="+91-98XXXXXX10"
                    className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#060911] border border-white/15 text-sm tabular-nums text-white focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                    Account Holder Name
                  </label>
                  <input
                    type="text"
                    value={kycBankHolder}
                    onChange={(e) => setKycBankHolder(e.target.value)}
                    placeholder="As per bank record"
                    className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#060911] border border-white/15 text-sm text-white focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                    Bank Name
                  </label>
                  <div className="relative">
                    <Building2 className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={kycBankName}
                      onChange={(e) => setKycBankName(e.target.value)}
                      placeholder={kycMethod === 'IMPS' ? 'e.g., HDFC Bank' : 'e.g., Emirates NBD / HSBC'}
                      className="w-full min-h-[44px] pl-10 pr-3.5 rounded-xl bg-[#060911] border border-white/15 text-sm text-white focus:outline-none focus:border-amber-400"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                    {kycMethod === 'IMPS' ? 'Bank Account Number' : 'IBAN / Account Number'}
                  </label>
                  <input
                    type="text"
                    value={kycAccount}
                    onChange={(e) => setKycAccount(e.target.value)}
                    placeholder={kycMethod === 'IMPS' ? 'Account number' : 'AE07 0331 ...'}
                    className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#060911] border border-white/15 text-sm font-mono tabular-nums text-white focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                    {kycMethod === 'IMPS' ? 'IFSC Code' : 'SWIFT / BIC Code'}
                  </label>
                  <input
                    type="text"
                    value={kycIfscSwift}
                    onChange={(e) => setKycIfscSwift(e.target.value.toUpperCase())}
                    placeholder={kycMethod === 'IMPS' ? 'HDFC0001234' : 'EBILAEAD'}
                    className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#060911] border border-white/15 text-sm font-mono uppercase tabular-nums text-white focus:outline-none focus:border-amber-400"
                  />
                </div>

                {kycMethod === 'IMPS' ? (
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                      UPI ID (Optional)
                    </label>
                    <input
                      type="text"
                      value={kycUpiId}
                      onChange={(e) => setKycUpiId(e.target.value)}
                      placeholder="yourname@okaxis"
                      className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#060911] border border-white/15 text-sm text-white focus:outline-none focus:border-amber-400"
                    />
                  </div>
                ) : (
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                      Beneficiary Country
                    </label>
                    <input
                      type="text"
                      value={kycCountry}
                      onChange={(e) => setKycCountry(e.target.value)}
                      placeholder="UAE / UK / USA"
                      className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#060911] border border-white/15 text-sm text-white focus:outline-none focus:border-amber-400"
                    />
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={kycBusy || isDemoMode}
                title={isDemoMode ? 'Disabled in Preview Mode — activate a license to save live KYC details' : undefined}
                className="w-full sm:w-auto min-h-[46px] px-6 rounded-xl bg-gradient-to-r from-amber-400 via-yellow-500 to-amber-500 text-slate-950 text-xs sm:text-sm font-bold flex items-center justify-center gap-2 hover:brightness-110 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {kycBusy ? <Loader2 className="w-4 h-4 animate-spin" /> : isDemoMode ? <Lock className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
                <span>{isDemoMode ? 'Read-Only in Preview Mode' : 'Save Payout KYC Details'}</span>
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
