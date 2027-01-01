import { useState, useEffect, FormEvent } from 'react';
import { User as FirebaseUser } from 'firebase/auth';
import {
  X,
  Lock,
  ShieldCheck,
  ArrowRight,
  Loader2,
  AlertCircle,
  CheckCircle2,
  MapPin,
  Mail,
  User,
  Phone,
  Tag,
  Video
} from 'lucide-react';
import { Currency, FranchisePlan } from '../../types/franchise';
import { formatConvertedPrice, INDICATIVE_FX_NOTICE } from '../../utils/currency';
import { getStoredReferralCode, setStoredReferralCode } from '../../utils/referralTracking';
import { getFirebaseIdToken } from '../../services/firebase';
import {
  activatePaidPartnerAfterPayment,
  createLeadRecord,
  savePendingPaidActivation
} from '../../services/partnerPortalService';
import { loadRazorpayCheckoutScript } from '../../utils/razorpayCheckout';
import { playApprovalSuccessSound } from '../../utils/audio';

interface QuickPayCheckoutDrawerProps {
  isOpen: boolean;
  plan: FranchisePlan | null;
  currency: Currency;
  currentUser: FirebaseUser | null;
  onClose: () => void;
  onPaymentUnlocked: () => void;
  onBookFounderCall?: (plan: FranchisePlan) => void;
}

const HIGH_TICKET_TIERS = new Set(['entrepreneur', 'retirement', 'enterprise', 'global']);

export function QuickPayCheckoutDrawer({
  isOpen,
  plan,
  currency,
  currentUser,
  onClose,
  onPaymentUnlocked,
  onBookFounderCall
}: QuickPayCheckoutDrawerProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [cityOrPin, setCityOrPin] = useState('');
  const [referralCode, setReferralCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successInfo, setSuccessInfo] = useState<{ paymentId: string; amountPaid: number } | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg(null);
    setStatusMsg(null);
    setSuccessInfo(null);
    if (currentUser) {
      if (!fullName && currentUser.displayName) setFullName(currentUser.displayName);
      if (!email && currentUser.email) setEmail(currentUser.email);
      if (!phone && currentUser.phoneNumber) setPhone(currentUser.phoneNumber);
    }
    const stored = getStoredReferralCode();
    if (stored) setReferralCode(stored);
  }, [isOpen, currentUser, plan?.id]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !busy) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, busy, onClose]);

  if (!isOpen || !plan) return null;

  const isMasterTier = HIGH_TICKET_TIERS.has(plan.tier) || plan.priceINR >= 99999;

  const handlePayNow = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setStatusMsg(null);

    const cleanName = fullName.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanPhone = phone.trim();
    const phoneDigits = cleanPhone.replace(/\D/g, '');
    const cleanCity = cityOrPin.trim();
    const cleanRef = referralCode.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 32);

    if (cleanName.length < 2) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (phoneDigits.length < 7 || phoneDigits.length > 15) {
      setErrorMsg('Please enter a valid WhatsApp number (7–15 digits).');
      return;
    }
    if (cleanCity.length < 2) {
      setErrorMsg('Please enter your preferred city or PIN/ZIP code.');
      return;
    }

    if (cleanRef.length >= 4) {
      setStoredReferralCode(cleanRef);
    }

    setBusy(true);
    setStatusMsg('Saving reservation & preparing secure Razorpay order...');

    const applicationId = `TDG-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;

    // STEP 1 (Strict Pay-First Separation): Always log pre-payment checkout strictly to `leads`
    const leadRecord = await createLeadRecord({
      fullName: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
      cityOrPin: cleanCity,
      planId: plan.id,
      planTitle: plan.title,
      amountINR: plan.priceINR,
      source: 'checkout_drawer',
      status: 'Unpaid Lead',
      referralCode: cleanRef || undefined,
      notes: `Checkout initiated for ${plan.title} (₹${plan.priceINR.toLocaleString('en-IN')}).`,
      userId: currentUser?.uid
    });

    try {
      const idToken = currentUser ? await getFirebaseIdToken() : null;
      const createHeaders: Record<string, string> = { 'Content-Type': 'application/json' };
      if (idToken) createHeaders.Authorization = `Bearer ${idToken}`;

      // STEP 2: Create authoritative server-side Razorpay order
      const createRes = await fetch('/api/create-order', {
        method: 'POST',
        headers: createHeaders,
        body: JSON.stringify({
          applicationId,
          planId: plan.id,
          paymentPurpose: 'franchise_deposit',
          applicantName: cleanName,
          email: cleanEmail,
          phone: cleanPhone,
          referralCode: cleanRef || undefined,
          termsAccepted: true,
          forceNewOrder: true
        })
      });

      const createData = await createRes.json().catch(() => null);
      if (!createRes.ok || !createData?.ok || !createData?.order?.id) {
        setErrorMsg(
          createData?.message ||
            'Unable to start Razorpay checkout right now. Your inquiry has been saved — please retry or reach our desk on WhatsApp.'
        );
        setBusy(false);
        setStatusMsg(null);
        return;
      }

      const order = createData.order;
      const pricing = createData.pricing;
      const checkoutToken = typeof createData.checkoutToken === 'string' ? createData.checkoutToken : undefined;
      const keyId = createData.keyId || createData.razorpayKeyId || import.meta.env.VITE_RAZORPAY_KEY_ID;

      const scriptLoaded = await loadRazorpayCheckoutScript();
      if (!scriptLoaded || typeof (window as any).Razorpay !== 'function') {
        setErrorMsg('Could not load Razorpay Checkout. Disable script blockers and try again.');
        setBusy(false);
        setStatusMsg(null);
        return;
      }

      setStatusMsg('Complete payment in the secure Razorpay window...');

      const rzp = new (window as any).Razorpay({
        key: keyId,
        amount: order.amount,
        currency: order.currency || 'INR',
        name: 'TRUEDEAL GLOBAL OPC PVT LTD',
        description: `${plan.title} — Lifetime Franchise License`,
        order_id: order.id,
        prefill: {
          name: cleanName,
          email: cleanEmail,
          contact: cleanPhone
        },
        notes: {
          applicationId,
          planId: plan.id,
          cityOrPin: cleanCity,
          leadId: leadRecord.leadId,
          ...(cleanRef ? { referralCode: cleanRef } : {})
        },
        theme: { color: '#D4AF37' },
        modal: {
          ondismiss: () => {
            setStatusMsg(null);
            setErrorMsg(
              'Checkout closed before payment completed. No partner account was created — you can safely retry anytime.'
            );
            setBusy(false);
          }
        },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          setStatusMsg('Verifying Razorpay payment & unlocking your Partner Dashboard...');
          setErrorMsg(null);

          try {
            const verifyHeaders: Record<string, string> = { 'Content-Type': 'application/json' };
            if (idToken) verifyHeaders.Authorization = `Bearer ${idToken}`;
            if (checkoutToken) verifyHeaders['X-Checkout-Token'] = checkoutToken;

            const verifyRes = await fetch('/api/verify-payment', {
              method: 'POST',
              headers: verifyHeaders,
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                applicationId,
                checkoutToken
              })
            });

            const verifyData = await verifyRes.json().catch(() => null);
            if (
              verifyRes.ok &&
              verifyData?.verified === true &&
              verifyData?.captured === true &&
              verifyData?.paymentStatus === 'CAPTURED'
            ) {
              const amountPaid = Number(
                verifyData?.paymentRecord?.finalAmountINR ?? pricing?.finalAmountINR ?? plan.priceINR
              );
              const activationPayload = {
                fullName: cleanName,
                email: cleanEmail,
                phone: cleanPhone,
                cityOrPin: cleanCity,
                planId: plan.id,
                planTitle: plan.title,
                tier: plan.tier,
                amountPaid,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpayOrderId: response.razorpay_order_id,
                referralCode: cleanRef || undefined,
                leadId: leadRecord.leadId,
                paidAt: new Date().toISOString()
              };

              // Save verified activation so guest payers unlock /dashboard immediately
              savePendingPaidActivation(activationPayload);

              // If already authenticated, create/activate the Firestore `partners/{uid}` record right now
              if (currentUser) {
                await activatePaidPartnerAfterPayment(currentUser, activationPayload);
              }

              playApprovalSuccessSound();
              setStatusMsg(null);
              setSuccessInfo({ paymentId: response.razorpay_payment_id, amountPaid });
              setBusy(false);

              window.setTimeout(() => {
                onPaymentUnlocked();
              }, 900);
            } else {
              setStatusMsg(null);
              setErrorMsg(
                verifyData?.message ||
                  `Payment ${response.razorpay_payment_id} is awaiting capture confirmation. Please do not pay again — our desk will verify and activate your partner profile.`
              );
              setBusy(false);
            }
          } catch {
            setStatusMsg(null);
            setErrorMsg(
              `Network interrupted while verifying ${response.razorpay_payment_id}. Do not pay twice — contact +91-8091667890 with this payment ID.`
            );
            setBusy(false);
          }
        }
      });

      rzp.on('payment.failed', (resp: any) => {
        setStatusMsg(null);
        setErrorMsg(
          resp?.error?.description ||
            'Payment was declined by your bank or UPI app. You can retry with another method.'
        );
        setBusy(false);
      });

      rzp.open();
    } catch {
      setStatusMsg(null);
      setErrorMsg('Connection error while starting Razorpay Checkout. Please retry.');
      setBusy(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-pay-drawer-title"
      className="fixed inset-0 z-[110] bg-black/75 backdrop-blur-sm flex justify-end"
      onClick={() => {
        if (!busy) onClose();
      }}
    >
      <div
        className="w-full max-w-md h-full bg-[#060911] border-l border-amber-500/35 text-slate-100 flex flex-col shadow-[0_0_60px_rgba(0,0,0,0.9)] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="p-6 border-b border-white/10 bg-[#0B1120] flex items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#F5D076]">
              <Lock className="w-3.5 h-3.5 text-amber-400" />
              <span>Fast 4-Field Secure Checkout</span>
            </div>
            <h2 id="quick-pay-drawer-title" className="font-display text-xl font-bold text-white">
              {plan.title}
            </h2>
            <p className="text-xs text-slate-400">{plan.territoryScope}</p>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            aria-label="Close checkout drawer"
            className="p-2 rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 text-slate-300 cursor-pointer disabled:opacity-50"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 p-6 space-y-5">
          {/* Price Summary */}
          <div className="rounded-2xl border border-amber-500/35 bg-[#0B1120]/90 p-4 flex items-center justify-between gap-3">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                One-Time Lifetime License
              </span>
              <span className="text-2xl font-extrabold font-mono tabular-nums text-[#F5D076]">
                ₹{plan.priceINR.toLocaleString('en-IN')}
              </span>
              {currency !== 'INR' && (
                <span className="block text-[10px] text-slate-400 mt-0.5 tabular-nums">
                  ≈ {formatConvertedPrice(plan.priceINR, currency, { includeCode: true })}
                </span>
              )}
            </div>
            <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 text-[10px] font-bold">
              Instant /dashboard Unlock
            </span>
          </div>

          {successInfo ? (
            <div className="rounded-2xl border border-emerald-400/50 bg-emerald-950/35 p-6 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h3 className="font-display text-lg font-bold text-white">
                Payment Verified — Welcome Partner!
              </h3>
              <p className="text-xs text-emerald-200 leading-relaxed tabular-nums">
                ₹{successInfo.amountPaid.toLocaleString('en-IN')} confirmed via Razorpay ({successInfo.paymentId}). Redirecting you to your unlocked Partner Dashboard...
              </p>
            </div>
          ) : (
            <form onSubmit={handlePayNow} className="space-y-4">
              {errorMsg && (
                <div className="flex items-start gap-2 rounded-xl border border-rose-500/40 bg-rose-950/45 px-3.5 py-2.5 text-xs text-rose-200">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {statusMsg && (
                <div className="flex items-center gap-2 rounded-xl border border-amber-500/40 bg-amber-950/35 px-3.5 py-2.5 text-xs text-amber-200">
                  <Loader2 className="w-4 h-4 animate-spin shrink-0 text-amber-400" />
                  <span>{statusMsg}</span>
                </div>
              )}

              {/* Field 1: Full Name */}
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-300 mb-1">
                  1. Full Name *
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Enter your full name"
                    className="w-full min-h-[46px] pl-10 pr-3.5 rounded-xl bg-[#0B1120] border border-white/15 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              {/* Field 2: Email */}
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-300 mb-1">
                  2. Email Address *
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@domain.com"
                    className="w-full min-h-[46px] pl-10 pr-3.5 rounded-xl bg-[#0B1120] border border-white/15 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              {/* Field 3: WhatsApp Number */}
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-300 mb-1">
                  3. WhatsApp Number *
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98XXXXXX10"
                    className="w-full min-h-[46px] pl-10 pr-3.5 rounded-xl bg-[#0B1120] border border-white/15 text-sm tabular-nums text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              {/* Field 4: Preferred City / PIN */}
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-300 mb-1">
                  4. Preferred City / PIN *
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={cityOrPin}
                    onChange={(e) => setCityOrPin(e.target.value)}
                    placeholder="e.g., Chandigarh / 160001"
                    className="w-full min-h-[46px] pl-10 pr-3.5 rounded-xl bg-[#0B1120] border border-white/15 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              {/* Optional Auto-Captured Referral Code */}
              <div className="rounded-xl bg-[#0B1120]/70 border border-white/10 p-3 flex items-center gap-2.5">
                <Tag className="w-4 h-4 text-amber-400 shrink-0" />
                <div className="flex-1 min-w-0">
                  <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    Referral Code (Auto-Applied if Present)
                  </label>
                  <input
                    type="text"
                    value={referralCode}
                    onChange={(e) => setReferralCode(e.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 32))}
                    placeholder="Optional (e.g., TDG-XXXXXX)"
                    className="w-full bg-transparent text-xs font-mono text-[#F5D076] placeholder:text-slate-500 focus:outline-none mt-0.5"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={busy}
                className="w-full min-h-[50px] rounded-xl bg-gradient-to-r from-amber-400 via-yellow-500 to-amber-500 hover:brightness-110 text-slate-950 text-sm font-extrabold flex items-center justify-center gap-2 shadow-[0_10px_28px_-8px_rgba(245,158,11,0.65)] transition-all cursor-pointer disabled:opacity-60"
              >
                {busy ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Lock className="w-4 h-4" />
                )}
                <span>
                  {busy
                    ? 'Processing...'
                    : `Pay ₹${plan.priceINR.toLocaleString('en-IN')} & Unlock Dashboard`}
                </span>
                {!busy && <ArrowRight className="w-4 h-4" />}
              </button>

              {isMasterTier && onBookFounderCall && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    onClose();
                    onBookFounderCall(plan);
                  }}
                  className="w-full min-h-[46px] rounded-xl border border-amber-500/45 bg-amber-500/10 hover:bg-amber-500/20 text-[#F5D076] text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Video className="w-4 h-4 text-amber-400" />
                  <span>Reserve Territory &amp; Book Founder Call (VIP Lead)</span>
                </button>
              )}

              <div className="flex items-start gap-2 text-[11px] text-slate-400 pt-1">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>
                  256-bit Razorpay Standard Checkout. Your active Partner Dashboard unlocks strictly after verified payment capture.{' '}
                  {currency !== 'INR' ? INDICATIVE_FX_NOTICE : ''}
                </span>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
