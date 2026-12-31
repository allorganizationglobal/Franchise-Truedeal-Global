import { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  AlertCircle,
  FileText,
  CreditCard,
  ShieldCheck,
  Download,
  Upload,
  Lock,
  ArrowRight,
  ExternalLink,
  PenTool,
  Printer,
  Sparkles,
  RefreshCw,
  X
} from 'lucide-react';
import { FranchiseApplication, DocumentUpload, PaymentRecord, UserRole } from '../../types/franchise';
import { convertINRToCurrency, getCurrencySymbol } from '../../utils/currency';
import { FRANCHISE_PLANS, getPlanById, FranchiseStorageService } from '../../services/storage';
import { NotificationService } from '../../services/notificationService';
import { BiometricPromptModal } from '../common/BiometricPromptModal';
import { PaymentModal } from '../common/PaymentModal';
import { OfficialReceiptCard } from '../common/OfficialReceiptCard';
import { DocumentViewerModal } from '../common/DocumentViewerModal';
import { playApprovalSuccessSound } from '../../utils/audio';
import confetti from 'canvas-confetti';
import { User as FirebaseUser } from 'firebase/auth';
import { isUserAdmin, getFirebaseIdToken } from '../../services/firebase';

interface ApplicantStatusTrackerProps {
  applicationId: string;
  onRefresh: () => void;
  onSelectApplication: (id: string) => void;
  currentUser?: FirebaseUser | null;
  onSignInGoogle?: () => void;
  onNavigate?: (tab: string) => void;
  userRole?: UserRole;
}

export function ApplicantStatusTracker({
  applicationId,
  onRefresh,
  onSelectApplication,
  currentUser,
  onSignInGoogle,
  onNavigate,
  userRole = 'applicant'
}: ApplicantStatusTrackerProps) {
  const applications = FranchiseStorageService.getApplications();
  const currentApp = applications.find(a => a.id === applicationId) || applications[0];

  const [activeTab, setActiveTab] = useState<'timeline' | 'documents' | 'contract' | 'payments'>('timeline');
  const [showBiometricModal, setShowBiometricModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedReceiptPayment, setSelectedReceiptPayment] = useState<PaymentRecord | null>(null);
  const [selectedDocForView, setSelectedDocForView] = useState<DocumentUpload | null>(null);
  const [signingContract, setSigningContract] = useState(false);
  const [syncingRazorpay, setSyncingRazorpay] = useState(false);
  
  // Verification Gate States
  const [unlockEmailOrPhone, setUnlockEmailOrPhone] = useState('');
  const [unlockId, setUnlockId] = useState(currentApp?.id || '');
  const [unlockError, setUnlockError] = useState<string | null>(null);
  const [sessionUnlocked, setSessionUnlocked] = useState<boolean>(() => {
    if (!currentApp) return false;
    return typeof window !== 'undefined' && sessionStorage.getItem('tdg_auth_' + currentApp.id) === 'true';
  });

  const [searchId, setSearchId] = useState('');
  const [searchEmailOrPhone, setSearchEmailOrPhone] = useState('');
  const [searchError, setSearchError] = useState<string | null>(null);

  if (!currentApp) {
    return (
      <div className="max-w-4xl mx-auto py-12 px-4 text-center">
        <p className="text-sm text-slate-500">No active applications found. Please submit an application.</p>
      </div>
    );
  }

  // Authorization Evaluation
  const isAdmin = (userRole && userRole !== 'applicant') || (currentUser && isUserAdmin(currentUser.email));
  const isOwner = currentUser && currentUser.email && currentApp.applicant.email.toLowerCase() === currentUser.email.toLowerCase();
  const hasAccess = isAdmin || isOwner || sessionUnlocked;

  const plan = getPlanById(currentApp.planId) || FRANCHISE_PLANS.find(p => p.id === currentApp.planId) || FRANCHISE_PLANS[0];
  const appCurrency = currentApp.currency || 'INR';
  const depositAmount = convertINRToCurrency(plan.priceINR, appCurrency);
  const currencySymbol = getCurrencySymbol(appCurrency);

  // Milestone Stages
  const stages = [
    { key: 'submitted', label: 'Application Filed', desc: 'Received & Queued' },
    { key: 'automated_verified', label: 'Automated Scoring', desc: `${currentApp.automatedEvaluation.score}/100 Score` },
    { key: 'compliance_review', label: 'Compliance & Background', desc: 'AML / KYC Audit' },
    { key: 'approved', label: 'Executive Approval', desc: 'Board LOI Granted' },
    { key: 'contract_issued', label: 'Contract Sign-Off', desc: 'FDD Agreement' },
    { key: 'deposit_paid', label: 'License Escrow', desc: 'Deposit Cleared' },
    { key: 'onboarded', label: 'Active Partner', desc: 'Turnkey Launch' },
  ];

  const getStageIndex = (status: FranchiseApplication['status']) => {
    switch (status) {
      case 'draft': return -1;
      case 'PAYMENT_PENDING':
      case 'submitted': return 0;
      case 'automated_verified': return 1;
      case 'compliance_review': return 2;
      case 'approved': return 3;
      case 'contract_issued': return 4;
      case 'deposit_paid': return 5;
      case 'onboarded': return 6;
      default: return 1;
    }
  };

  const hasVerifiedSuccessPayment =
    currentApp.paymentStatus === 'SUCCESS' ||
    currentApp.paymentStatus === 'CAPTURED' ||
    currentApp.payments.some(
      (p) => p.payuStatus === 'SUCCESS' || p.payuStatus === 'CAPTURED' || p.status === 'completed'
    );

  const getCustomerPaymentStatusInfo = (rawStatus?: string, legacyStatus?: PaymentRecord['status']) => {
    const code = (rawStatus || '').toUpperCase();
    if (code === 'CAPTURED' || code === 'SUCCESS' || (!code && legacyStatus === 'completed')) {
      return {
        label: 'Payment Successful',
        badgeClass: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300',
        nextStep:
          'Payment is verified and captured. Franchise approval is reviewed separately by our compliance team — track your application milestones above.',
        verified: true,
        canRetry: false
      };
    }
    if (code === 'REFUNDED') {
      return {
        label: 'Refund Processed',
        badgeClass: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300',
        nextStep: 'Your refund has been processed by Razorpay / accounts. Please allow 5–7 business days for bank credit.',
        verified: false,
        canRetry: false
      };
    }
    if (code === 'REFUND_INITIATED' || code === 'REFUND_PENDING') {
      return {
        label: 'Refund Initiated',
        badgeClass: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300',
        nextStep: 'Your refund has been initiated and is being processed.',
        verified: false,
        canRetry: false
      };
    }
    if (code === 'CANCELLED') {
      return {
        label: 'Payment Cancelled',
        badgeClass: 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300',
        nextStep: 'Checkout was closed before completing payment. Click "Retry Payment via Razorpay" when ready.',
        verified: false,
        canRetry: true
      };
    }
    if (code === 'FAILED' || code === 'EXPIRED' || (!code && legacyStatus === 'failed')) {
      return {
        label: 'Payment Failed',
        badgeClass: 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300',
        nextStep: 'Your previous payment attempt did not succeed. Click "Retry Payment via Razorpay" to create a fresh order.',
        verified: false,
        canRetry: true
      };
    }
    return {
      label: 'Payment Pending Verification',
      badgeClass: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300',
      nextStep:
        code === 'AUTHORIZED'
          ? 'Your payment is authorized by the bank and awaiting final capture confirmation. Do not pay twice — click Refresh Payment Status shortly.'
          : 'Complete your Razorpay payment or wait for verification confirmation if you already paid.',
      verified: false,
      canRetry: code !== 'AUTHORIZED' && code !== 'VERIFICATION_REQUIRED'
    };
  };

  const getStoredGuestOrderSession = (): { orderId: string; checkoutToken: string } | null => {
    if (typeof window === 'undefined' || !currentApp) return null;
    try {
      const raw = sessionStorage.getItem(`tdg_rzp_latest_app_${currentApp.id}`);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed?.orderId && parsed?.checkoutToken) {
        return { orderId: String(parsed.orderId), checkoutToken: String(parsed.checkoutToken) };
      }
    } catch {
      // Ignore malformed cache
    }
    return null;
  };

  const canSyncRazorpayStatus = Boolean(currentUser || getStoredGuestOrderSession());

  const handleSyncRazorpayStatus = async () => {
    const guestSession = getStoredGuestOrderSession();
    if (!currentUser && !guestSession) {
      NotificationService.addNotification(
        'Sign-In Required',
        'Sign in with Google or initiate a Razorpay order from this browser to refresh live server status.',
        'warning'
      );
      return;
    }
    setSyncingRazorpay(true);
    try {
      const idToken = currentUser ? await getFirebaseIdToken() : null;
      const headers: Record<string, string> = {};
      let queryUrl = `/api/payments/razorpay/status?applicationId=${encodeURIComponent(currentApp.id)}`;

      if (idToken) {
        headers.Authorization = `Bearer ${idToken}`;
      } else if (guestSession) {
        headers['X-Checkout-Token'] = guestSession.checkoutToken;
        queryUrl = `/api/payments/razorpay/status?orderId=${encodeURIComponent(guestSession.orderId)}`;
      } else {
        return;
      }

      const res = await fetch(queryUrl, { headers });
      const data = await res.json().catch(() => null);
      const serverPayments = Array.isArray(data?.payments)
        ? data.payments
        : data?.payment
        ? [data.payment]
        : null;

      if (res.ok && data?.ok && serverPayments) {
        for (const sp of serverPayments) {
          const mappedStatus: PaymentRecord['status'] =
            sp.paymentStatus === 'CAPTURED'
              ? 'completed'
              : sp.paymentStatus === 'FAILED' || sp.paymentStatus === 'CANCELLED'
              ? 'failed'
              : sp.paymentStatus === 'REFUNDED' || sp.paymentStatus === 'REFUND_INITIATED'
              ? 'refunded'
              : 'processing';
          FranchiseStorageService.addPayment(currentApp.id, {
            id: sp.paymentRecordId || `rzp_${sp.razorpayOrderId}`,
            applicationId: currentApp.id,
            type: sp.paymentPurpose || 'franchise_deposit',
            amount: sp.finalAmountINR,
            currency: 'INR',
            method: 'razorpay',
            gateway: 'razorpay',
            status: mappedStatus,
            payuStatus: sp.paymentStatus,
            razorpayOrderId: sp.razorpayOrderId,
            razorpayPaymentId: sp.razorpayPaymentId,
            txnId: sp.razorpayOrderId,
            transactionHash: sp.razorpayPaymentId || sp.razorpayOrderId,
            referenceCode: sp.razorpayPaymentId || sp.razorpayOrderId,
            timestamp: sp.paymentTimestamp || sp.updatedAt || sp.createdAt,
            receiptNumber: sp.receiptNumber || 'PENDING-RAZORPAY-VERIFICATION',
            billingName: sp.applicantName,
            baseAmount: sp.baseAmountINR,
            gstAmount: sp.gstAmountINR,
            totalWithGst: sp.finalAmountINR,
            signatureVerified: Boolean(sp.signatureVerified),
            captureStatus: sp.captureStatus,
            refundStatus: sp.refundStatus,
            refundId: sp.refundId,
            paymentMethodDetails: sp.paymentMethodDetails,
            failureReason: sp.failureReason
          });
        }
        NotificationService.addNotification(
          'Payment Status Synced',
          serverPayments.length > 0
            ? `Synced ${serverPayments.length} server-verified Razorpay payment record(s).`
            : 'No server-side Razorpay orders found yet for this application.',
          'info',
          currentApp.id
        );
        onRefresh();
      }
    } catch {
      NotificationService.addNotification('Sync Failed', 'Unable to reach Razorpay status endpoint.', 'error');
    } finally {
      setSyncingRazorpay(false);
    }
  };

  const latestPayment = currentApp.payments.length > 0
    ? [...currentApp.payments].sort((a, b) => b.timestamp.localeCompare(a.timestamp))[0]
    : null;
  const summaryPaymentInfo = latestPayment
    ? getCustomerPaymentStatusInfo(latestPayment.payuStatus, latestPayment.status)
    : getCustomerPaymentStatusInfo(currentApp.paymentStatus, undefined);

  const currentStageIdx = getStageIndex(currentApp.status);

  // Digital Sign Contract with Biometric verification
  const handleSignContract = () => {
    setShowBiometricModal(true);
  };

  const handleBiometricSuccess = () => {
    setShowBiometricModal(false);
    setSigningContract(true);

    setTimeout(() => {
      setSigningContract(false);
      FranchiseStorageService.updateApplicationStatus(
        currentApp.id,
        'contract_issued',
        currentApp.applicant.email,
        'applicant',
        'Franchise Disclosure Document & Agreement electronically countersigned with biometric authorization.',
        true
      );
      NotificationService.addNotification(
        'Franchise Agreement Signed',
        `Contract for ${currentApp.territoryRequested} signed with biometric authorization.`,
        'success',
        currentApp.id
      );
      playApprovalSuccessSound();
      try {
        confetti({ particleCount: 70, spread: 60, origin: { y: 0.6 } });
      } catch {}
      onRefresh();
    }, 800);
  };

  // Secure Applicant Gate: Block unauthorized public enumeration
  if (!hasAccess) {
    const handleVerifyAccess = (e: React.FormEvent) => {
      e.preventDefault();
      setUnlockError(null);
      const targetId = unlockId.trim();
      const targetContact = unlockEmailOrPhone.trim().toLowerCase();

      if (!targetId || !targetContact) {
        setUnlockError('Please provide both your Application Reference ID and registered email or phone.');
        return;
      }

      const targetApp = applications.find(a => a.id.toLowerCase() === targetId.toLowerCase());
      if (!targetApp) {
        setUnlockError('Application Reference ID not found. Please check your confirmation receipt or register a new plan.');
        return;
      }

      const emailMatches = targetApp.applicant.email.toLowerCase() === targetContact;
      const cleanPhoneInput = targetContact.replace(/[^0-9]/g, '');
      const cleanAppPhone = targetApp.applicant.phone.replace(/[^0-9]/g, '');
      const phoneMatches = cleanPhoneInput.length >= 6 && cleanAppPhone.includes(cleanPhoneInput);

      if (emailMatches || phoneMatches) {
        sessionStorage.setItem('tdg_auth_' + targetApp.id, 'true');
        setSessionUnlocked(true);
        onSelectApplication(targetApp.id);
        NotificationService.addNotification('Identity Verified', `Access granted to record ${targetApp.id}`, 'success');
      } else {
        setUnlockError('Authentication mismatch: The email or phone number does not match the applicant on file.');
      }
    };

    return (
      <div className="max-w-xl mx-auto py-12 px-4 animate-fade-in">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-xl p-6 sm:p-8 space-y-6">
          <div className="text-center space-y-3">
            <div className="w-14 h-14 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mx-auto shadow-sm">
              <Lock className="w-7 h-7" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">
                Secure Applicant Verification
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">
                To protect confidential applicant KYC documents, financial statements, and onboarding records, please verify your ownership.
              </p>
            </div>
          </div>

          <form onSubmit={handleVerifyAccess} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Application Reference ID
              </label>
              <input
                type="text"
                required
                placeholder="e.g. TDG-2026-104"
                value={unlockId}
                onChange={e => {
                  setUnlockId(e.target.value);
                  if (unlockError) setUnlockError(null);
                }}
                className="w-full px-3.5 py-2.5 text-xs font-mono bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Registered Email Address or Phone Number
              </label>
              <input
                type="text"
                required
                placeholder="e.g. applicant@truedealpartner.com or +91 98765 43210"
                value={unlockEmailOrPhone}
                onChange={e => {
                  setUnlockEmailOrPhone(e.target.value);
                  if (unlockError) setUnlockError(null);
                }}
                className="w-full px-3.5 py-2.5 text-xs bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            {unlockError && (
              <div className="p-3 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 rounded-xl text-xs text-rose-700 dark:text-rose-300 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
                <span>{unlockError}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs transition-colors shadow-md flex items-center justify-center gap-2 cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Verify & Access Onboarding Status</span>
            </button>
          </form>

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 text-center">
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              Need assistance retrieving your Reference ID? Contact{' '}
              <a
                href="https://wa.me/918091667890?text=Hello%20TrueDeal%20Support,%20I%20need%20help%20tracking%20my%20Franchise%20Application."
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
              >
                WhatsApp Helpdesk (+91 80916 67890)
              </a>
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto py-8 px-4 sm:px-6 space-y-8">
      {/* Top Application Switcher Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-1">
            <span className="font-semibold text-indigo-600 dark:text-indigo-400">Portal Tracking</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono">{currentApp.id}</span>
            <span aria-hidden="true">·</span>
            <span>{currentApp.territoryRequested}</span>
          </div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            {currentApp.applicant.fullName} · {plan.title}
          </h1>
        </div>

        {/* Secure Application Ref ID Lookup */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2">
          <div className="flex items-center gap-1.5">
            <input
              type="text"
              placeholder="Enter Ref ID (e.g. TDG-2026-104)"
              value={searchId}
              onChange={e => {
                setSearchId(e.target.value);
                if (searchError) setSearchError(null);
              }}
              onKeyDown={e => {
                if (e.key === 'Enter' && searchId.trim()) {
                  const found = applications.find(a => a.id.toLowerCase() === searchId.trim().toLowerCase());
                  if (found) {
                    onSelectApplication(found.id);
                    setSearchError(null);
                  } else {
                    setSearchError('Reference ID not found');
                  }
                }
              }}
              className="px-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200 focus:outline-none w-52 font-mono"
            />
            <button
              type="button"
              onClick={() => {
                if (!searchId.trim()) return;
                const found = applications.find(a => a.id.toLowerCase() === searchId.trim().toLowerCase());
                if (found) {
                  onSelectApplication(found.id);
                  setSearchError(null);
                } else {
                  setSearchError('Reference ID not found');
                }
              }}
              className="px-3 py-1.5 text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors cursor-pointer"
            >
              Track
            </button>
          </div>
          {searchError && (
            <span className="text-[10px] text-rose-500 font-semibold">{searchError}</span>
          )}
        </div>
      </div>

      {/* Multi-Stage Visual Onboarding Pipeline */}
      <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            Onboarding Lifecycle Status
          </h3>
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 capitalize">
            Current Stage: {currentApp.status.replace(/_/g, ' ')}
          </span>
        </div>

        <div className="overflow-x-auto pb-2">
          <div className="flex items-center justify-between min-w-[650px] relative">
            {/* Background connecting bar */}
            <div className="absolute top-4 left-6 right-6 h-0.5 bg-slate-200 dark:bg-slate-800 -z-0" />
            <div
              className="absolute top-4 left-6 h-0.5 bg-emerald-500 transition-all duration-500 -z-0"
              style={{ width: `${Math.max(0, (currentStageIdx / (stages.length - 1)) * 100)}%` }}
            />

            {stages.map((st, idx) => {
              const isPast = idx < currentStageIdx;
              const isCurrent = idx === currentStageIdx;
              return (
                <div key={st.key} className="flex flex-col items-center text-center relative z-10 w-24">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                      isPast
                        ? 'bg-emerald-500 text-white shadow-sm'
                        : isCurrent
                        ? 'bg-indigo-600 text-white ring-4 ring-indigo-100 dark:ring-indigo-950/60'
                        : 'bg-white dark:bg-slate-800 text-slate-400 border-2 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {isPast ? <CheckCircle2 className="w-4 h-4" /> : idx + 1}
                  </div>
                  <span className={`text-[11px] font-semibold mt-2 whitespace-nowrap ${
                    isCurrent ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-700 dark:text-slate-300'
                  }`}>
                    {st.label}
                  </span>
                  <span className="text-[10px] text-slate-400 mt-0.5 truncate max-w-[90px]">
                    {st.desc}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 gap-6 text-sm font-medium">
        <button
          type="button"
          onClick={() => setActiveTab('timeline')}
          className={`pb-3 border-b-2 transition-colors ${
            activeTab === 'timeline'
              ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400 font-semibold'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          Overview & Audit Notes
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('documents')}
          className={`pb-3 border-b-2 transition-colors flex items-center gap-1.5 ${
            activeTab === 'documents'
              ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400 font-semibold'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <span>Encrypted Document Vault</span>
          <span className="text-[11px] font-mono px-1.5 py-0.2 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
            {currentApp.documents.length}
          </span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('contract')}
          className={`pb-3 border-b-2 transition-colors ${
            activeTab === 'contract'
              ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400 font-semibold'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          Franchise Agreement & LOI
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('payments')}
          className={`pb-3 border-b-2 transition-colors flex items-center gap-1.5 ${
            activeTab === 'payments'
              ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400 font-semibold'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <span>Payment Ledger & Deposit</span>
          <span className="text-[11px] font-mono px-1.5 py-0.2 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
            {currentApp.payments.length}
          </span>
        </button>
      </div>

      {/* TAB CONTENT: Overview */}
      {activeTab === 'timeline' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-6">
            {/* Automated Evaluation Summary Card */}
            <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  Automated Rule Engine Scorecard
                </h3>
                <span className="text-xl font-bold font-mono text-emerald-600 dark:text-emerald-400">
                  {currentApp.automatedEvaluation.score}/100
                </span>
              </div>

              <div className="grid grid-cols-3 gap-3 text-xs">
                <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl">
                  <span className="text-slate-400 block text-[11px]">Liquidity</span>
                  <span className="font-semibold text-emerald-600 capitalize">
                    {currentApp.automatedEvaluation.liquidityStatus}
                  </span>
                </div>
                <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl">
                  <span className="text-slate-400 block text-[11px]">Net Worth</span>
                  <span className="font-semibold text-emerald-600 capitalize">
                    {currentApp.automatedEvaluation.netWorthStatus}
                  </span>
                </div>
                <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl">
                  <span className="text-slate-400 block text-[11px]">Territory Conflict</span>
                  <span className="font-semibold text-emerald-600">None (Clear)</span>
                </div>
              </div>

              <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300 pt-2 border-t border-slate-100 dark:border-slate-800">
                {currentApp.automatedEvaluation.reasons.map((r, idx) => (
                  <li key={idx} className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    <span>{r}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Director Review Notes */}
            <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm space-y-4">
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Franchise Director & Legal Audit Feed
              </h3>

              {currentApp.reviewNotes.length === 0 ? (
                <p className="text-xs text-slate-400 py-3">No officer review notes recorded yet.</p>
              ) : (
                <div className="space-y-3">
                  {currentApp.reviewNotes.map(note => (
                    <div
                      key={note.id}
                      className="p-3.5 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-800 text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-semibold text-slate-900 dark:text-slate-100">
                          {note.authorName} ({note.authorRole.toUpperCase()})
                        </span>
                        <span className="text-slate-400">
                          {new Date(note.timestamp).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{note.text}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Quick Actions & Next Steps */}
          <div className="lg:col-span-5 space-y-6">
            <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm space-y-4">
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Recommended Next Actions
              </h3>

              {/* Action 1: Sign Contract */}
              {currentApp.status === 'approved' && !currentApp.contractSignedAt && (
                <div className="p-4 bg-indigo-50 dark:bg-indigo-950/40 rounded-xl border border-indigo-200 dark:border-indigo-800 space-y-3">
                  <div className="flex items-start gap-2.5">
                    <PenTool className="w-4 h-4 text-indigo-600 mt-0.5 shrink-0" />
                    <div>
                      <span className="text-xs font-bold text-indigo-950 dark:text-indigo-200 block">
                        Sign Franchise Agreement
                      </span>
                      <span className="text-[11px] text-indigo-800 dark:text-indigo-300 leading-tight block">
                        Executive committee approved your application. Countersign with biometric passkey.
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('contract')}
                    className="w-full py-2 px-3 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg transition-colors"
                  >
                    Review & Countersign Agreement
                  </button>
                </div>
              )}

              {/* Action 2: Fund Escrow Deposit */}
              {(currentApp.status === 'contract_issued' || currentApp.status === 'approved') &&
                !currentApp.payments.some(p => p.type === 'franchise_deposit') && (
                  <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 rounded-xl border border-emerald-200 dark:border-emerald-800 space-y-3">
                    <div className="flex items-start gap-2.5">
                      <CreditCard className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                      <div>
                        <span className="text-xs font-bold text-emerald-950 dark:text-emerald-200 block">
                          Fund Initial Franchise License Joining Fee
                        </span>
                        <span className="text-[11px] text-emerald-800 dark:text-emerald-300 leading-tight block">
                          Joining fee: {currencySymbol}{depositAmount.toLocaleString()} {appCurrency} (Razorpay Standard Checkout: UPI, Cards, NetBanking, Wallets or Bank of Baroda IMPS).
                        </span>
                      </div>
                    </div>

                    <div className="p-2.5 bg-white/80 dark:bg-slate-900/80 rounded-lg border border-emerald-200/60 dark:border-emerald-800/60 text-[11px] space-y-1">
                      <div className="font-semibold text-slate-800 dark:text-slate-200">
                        Beneficiary: TRUEDEAL GLOBAL OPC PVT LTD
                      </div>
                      <div className="text-slate-600 dark:text-slate-400 font-mono text-[10px]">
                        RAZORPAY STANDARD CHECKOUT · BANK OF BARODA A/C: 26290200001514
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setShowPaymentModal(true)}
                        className="flex-1 py-2 px-3 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                      >
                        Pay via Razorpay ({currencySymbol}{depositAmount.toLocaleString()} {appCurrency})
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowPaymentModal(true)}
                        className="py-2 px-3 bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                      >
                        Bank / UPI
                      </button>
                    </div>
                  </div>
                )}

              {/* Application Details Summary */}
              <div className="space-y-2 text-xs text-slate-600 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800">
                <div className="flex justify-between">
                  <span>Liquid Capital:</span>
                  <span className="font-mono text-slate-900 dark:text-slate-100">${currentApp.financials.liquidCapital.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>Target Start:</span>
                  <span className="text-slate-900 dark:text-slate-100">{currentApp.preferredStartDate}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span>Biometric Verified:</span>
                  <div className="flex items-center gap-2">
                    {currentApp.applicantBiometricEnrollment?.facePhotoUrl && (
                      <img
                        src={currentApp.applicantBiometricEnrollment.facePhotoUrl}
                        alt="Applicant Biometric Portrait"
                        loading="lazy"
                        decoding="async"
                        className="w-6 h-6 rounded-full object-cover border border-emerald-500 shadow-sm"
                      />
                    )}
                    <span className={`font-semibold ${currentApp.biometricApprovalVerified || currentApp.applicantBiometricEnrollment?.enrolled ? 'text-emerald-600' : 'text-slate-400'}`}>
                      {currentApp.applicantBiometricEnrollment?.enrolled
                        ? `Enrolled (${currentApp.applicantBiometricEnrollment.modality === 'face_id' ? 'Webcam Face ID' : 'Touch ID'})`
                        : currentApp.biometricApprovalVerified ? 'Yes (Passkey Verified)' : 'Pending signature'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT: Documents */}
      {activeTab === 'documents' && (
        <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Submitted Encrypted Document Vault
              </h3>
              <p className="text-xs text-slate-500">
                Protected by client-side AES-GCM-256 and SHA-256 cryptographic checksums.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {currentApp.documents.map(doc => (
              <div
                key={doc.id}
                className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 space-y-3"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                      <FileText className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate max-w-[180px]">
                        {doc.name}
                      </h4>
                      <span className="text-[10px] text-slate-400 capitalize">{doc.type.replace('_', ' ')}</span>
                    </div>
                  </div>

                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded capitalize ${
                    doc.status === 'verified'
                      ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                      : 'bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300'
                  }`}>
                    {doc.status.replace('_', ' ')}
                  </span>
                </div>

                <div className="font-mono text-[10px] text-slate-500 dark:text-slate-400 truncate">
                  SHA-256: {doc.cipherChecksum}
                </div>

                <div className="flex gap-2 pt-1 border-t border-slate-200 dark:border-slate-700">
                  <button
                    type="button"
                    onClick={() => setSelectedDocForView(doc)}
                    className="flex-1 py-1.5 text-xs font-semibold bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-200 rounded border border-slate-200 dark:border-slate-600 hover:bg-slate-50 text-center"
                  >
                    Decrypt & Inspect
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB CONTENT: Contract */}
      {activeTab === 'contract' && (
        <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Official TrueDeal Global Franchise Agreement & FDD
              </h3>
              <p className="text-xs text-slate-500">
                Legal franchise rights contract for {currentApp.territoryRequested}
              </p>
            </div>
            {currentApp.contractSignedAt && (
              <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                Signed on {new Date(currentApp.contractSignedAt).toLocaleDateString()}
              </span>
            )}
          </div>

          {/* Legal Agreement Document Container */}
          <div className="p-6 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200 dark:border-slate-800 space-y-4 text-xs text-slate-700 dark:text-slate-300 max-h-96 overflow-y-auto leading-relaxed">
            <h4 className="text-base font-bold text-slate-900 dark:text-slate-100 text-center pb-2 border-b border-slate-200 dark:border-slate-700">
              TRUEDEAL GLOBAL FRANCHISE OPERATING AGREEMENT
            </h4>
            <p>
              This Master/Unit Franchise Agreement (the "Agreement") is executed between <strong>TrueDeal Global Holdings</strong> ("Franchisor") and <strong>{currentApp.applicant.fullName}</strong> representing <strong>{currentApp.applicant.companyName || 'Individual Entity'}</strong> ("Franchisee").
            </p>
            <p>
              <strong>1. GRANT OF FRANCHISE & TERRITORY:</strong> Franchisor grants Franchisee the exclusive rights to operate and develop TrueDeal Global retail and digital franchise operations within the designated territory of <strong>{currentApp.territoryRequested}</strong>.
            </p>
            <p>
              <strong>2. TERM & VALIDITY:</strong> The primary term of this license shall be <strong>{plan.validity}</strong>, granting operational franchise authority subject to standard compliance standards.
            </p>
            <p>
              <strong>3. COMMISSIONS & REFERRAL BONUSES:</strong> Franchisee shall receive continuing payouts of <strong>{plan.commissionRate}</strong> on gross fulfilled service revenues and a direct bonus of <strong>{plan.referralBonus}</strong>.
            </p>
            <p>
              <strong>4. DISCLOSURE RECEIPT & ESCROW:</strong> Both parties acknowledge receipt of the Franchise Disclosure Document (FDD) in compliance with international commercial regulations and franchise operating guidelines.
            </p>
          </div>

          {/* Signature Action */}
          {!currentApp.contractSignedAt ? (
            <div className="p-4 bg-indigo-50 dark:bg-indigo-950/40 rounded-xl border border-indigo-200 dark:border-indigo-800 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <span className="text-xs font-bold text-indigo-950 dark:text-indigo-200 block">
                  Biometric Countersignature Required
                </span>
                <span className="text-[11px] text-indigo-800 dark:text-indigo-300">
                  Authenticate via Touch ID / Face ID / Passkey to seal this agreement.
                </span>
              </div>
              <button
                type="button"
                onClick={handleSignContract}
                className="py-2.5 px-5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl transition-all shadow-sm whitespace-nowrap flex items-center gap-2"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Countersign with Biometrics</span>
              </button>
            </div>
          ) : (
            <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 rounded-xl border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-800 dark:text-emerald-200 flex items-center justify-between">
              <div>
                <span className="font-bold block">Agreement Electronically Sealed & Executed</span>
                <span className="text-[11px] text-emerald-700 dark:text-emerald-300">
                  Biometric Passkey Validation Timestamp: {new Date(currentApp.contractSignedAt).toLocaleString()}
                </span>
              </div>
              <span className="text-xs font-mono font-bold">LEGAL STATUS: ACTIVE</span>
            </div>
          )}
        </div>
      )}

      {/* TAB CONTENT: Payments */}
      {activeTab === 'payments' && (
        <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Razorpay &amp; Franchise Payment Tracker
              </h3>
              <p className="text-xs text-slate-500">
                Official receipts are issued strictly after server-side Razorpay capture verification or corporate bank reconciliation.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0 flex-wrap">
              {canSyncRazorpayStatus && (
                <button
                  type="button"
                  disabled={syncingRazorpay}
                  onClick={handleSyncRazorpayStatus}
                  className="py-2 px-3 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-200 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${syncingRazorpay ? 'animate-spin' : ''}`} />
                  <span>Refresh Status</span>
                </button>
              )}
              {!hasVerifiedSuccessPayment && (
                <button
                  type="button"
                  onClick={() => setShowPaymentModal(true)}
                  className="py-2 px-3.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <CreditCard className="w-3.5 h-3.5" />
                  <span>
                    {currentApp.payments.some(
                      (p) =>
                        p.status === 'failed' ||
                        p.payuStatus === 'FAILED' ||
                        p.payuStatus === 'CANCELLED'
                    )
                      ? 'Retry Payment via Razorpay'
                      : 'Pay Now via Razorpay'}
                  </span>
                </button>
              )}
            </div>
          </div>

          {/* Authoritative Customer Payment & Application Status Summary Card */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            <div>
              <span className="text-[10px] uppercase tracking-wider text-slate-400 block">Application Reference</span>
              <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400">{currentApp.id}</span>
              <span className="text-[11px] text-slate-500 block">{plan.title}</span>
            </div>
            <div>
              <span className="text-[10px] uppercase tracking-wider text-slate-400 block">Application Status (Separate)</span>
              <span className="font-bold text-slate-900 dark:text-slate-100 capitalize">
                {currentApp.status.replace(/_/g, ' ')}
              </span>
              <span className="text-[10px] text-slate-400 block">Reviewed independently by Admin</span>
            </div>
            <div>
              <span className="text-[10px] uppercase tracking-wider text-slate-400 block">Payment Status</span>
              <span className={`inline-block mt-0.5 text-[10px] font-bold px-2 py-0.5 rounded-full ${summaryPaymentInfo.badgeClass}`}>
                {summaryPaymentInfo.label}
              </span>
              {latestPayment?.razorpayPaymentId && (
                <span className="text-[10px] font-mono text-slate-500 block mt-0.5">
                  ID: {latestPayment.razorpayPaymentId}
                </span>
              )}
            </div>
            <div>
              <span className="text-[10px] uppercase tracking-wider text-slate-400 block">Package Amount</span>
              <span className="font-mono font-bold text-slate-900 dark:text-slate-100">
                ₹{(latestPayment?.amount || plan.priceINR).toLocaleString('en-IN')} INR
              </span>
              <span className="text-[10px] text-slate-400 block">
                {latestPayment ? new Date(latestPayment.timestamp).toLocaleDateString('en-IN') : 'Awaiting payment'}
              </span>
            </div>
            <div className="sm:col-span-2 lg:col-span-4 pt-2 border-t border-slate-200 dark:border-slate-700 text-[11px] text-slate-600 dark:text-slate-300">
              <strong>Next Steps:</strong> {summaryPaymentInfo.nextStep}
            </div>
          </div>

          {currentApp.payments.length === 0 ? (
            <div className="p-6 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-center space-y-2 text-xs text-slate-500">
              <p>No payments have been initiated for application <span className="font-mono font-bold">{currentApp.id}</span> yet.</p>
              <button
                type="button"
                onClick={() => setShowPaymentModal(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold cursor-pointer"
              >
                <CreditCard className="w-3.5 h-3.5" />
                <span>Pay Now via Razorpay (₹{plan.priceINR.toLocaleString('en-IN')} INR)</span>
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {currentApp.payments.map(pay => {
                const statusInfo = getCustomerPaymentStatusInfo(pay.payuStatus, pay.status);
                const sym = pay.currency === 'USD' ? '$' : '₹';

                return (
                  <div
                    key={pay.id}
                    className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                  >
                    <div className="space-y-1">
                      <div className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2 flex-wrap">
                        <span className="capitalize">{pay.type.replace('_', ' ')}</span>
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${statusInfo.badgeClass}`}>
                          {statusInfo.label}
                        </span>
                        {pay.payuStatus && (
                          <span className="text-[10px] font-mono text-slate-400">({pay.payuStatus})</span>
                        )}
                      </div>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400 font-mono block">
                        {statusInfo.verified ? `Receipt: ${pay.receiptNumber} · ` : ''}
                        {pay.razorpayPaymentId ? `Razorpay Payment: ${pay.razorpayPaymentId} · ` : ''}
                        {pay.razorpayOrderId
                          ? `Order: ${pay.razorpayOrderId}`
                          : `Ref/Txn: ${pay.txnId || pay.referenceCode}`} ·{' '}
                        {new Date(pay.timestamp).toLocaleDateString('en-IN')}
                      </span>
                      {pay.failureReason && !statusInfo.verified && (
                        <span className="text-[11px] text-rose-600 dark:text-rose-400 block">
                          {pay.failureReason}
                        </span>
                      )}
                    </div>

                    <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2">
                      <div className="text-right">
                        <span className="text-base font-bold font-mono text-slate-900 dark:text-slate-100 block">
                          {sym}{pay.amount.toLocaleString('en-IN')} {pay.currency}
                        </span>
                        <span className="text-[11px] text-slate-400 capitalize">
                          {pay.paymentMethodDetails || pay.method.replace(/_/g, ' ')}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        {statusInfo.verified && (
                          <button
                            type="button"
                            onClick={() => setSelectedReceiptPayment(pay)}
                            className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
                          >
                            <Printer className="w-3 h-3" />
                            <span>View Receipt</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Biometric Prompt Modal */}
      {showBiometricModal && (
        <BiometricPromptModal
          isOpen={showBiometricModal}
          onClose={() => setShowBiometricModal(false)}
          onSuccess={handleBiometricSuccess}
          title="Sign TrueDeal Franchise Agreement"
          description="Use your device Touch ID, Face ID, or Passkey to electronically execute and seal the franchise operating agreement."
        />
      )}

      {/* Payment Modal — stays open after payment so applicant can inspect, print, or download the verified receipt */}
      {showPaymentModal && (
        <PaymentModal
          isOpen={showPaymentModal}
          onClose={() => setShowPaymentModal(false)}
          application={currentApp}
          paymentType="franchise_deposit"
          amount={depositAmount}
          currency={appCurrency}
          currentUser={currentUser}
          onSignInGoogle={onSignInGoogle}
          onNavigate={onNavigate}
          onPaymentSuccess={() => {
            onRefresh();
          }}
        />
      )}

      {/* Official Verified Payment Receipt Modal */}
      {selectedReceiptPayment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm">
          <div className="relative w-full max-w-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl p-6 sm:p-7 max-h-[92vh] overflow-y-auto">
            <button
              type="button"
              onClick={() => setSelectedReceiptPayment(null)}
              className="no-print absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors cursor-pointer"
              aria-label="Close receipt modal"
            >
              <X className="w-5 h-5" />
            </button>
            <OfficialReceiptCard
              receipt={{
                receiptNumber: selectedReceiptPayment.receiptNumber,
                applicationId: currentApp.id,
                applicantName: selectedReceiptPayment.billingName || currentApp.applicant.fullName,
                applicantEmail: currentApp.applicant.email,
                applicantPhone: currentApp.applicant.phone,
                planId: currentApp.planId,
                planTitle: plan.title,
                amountINR: selectedReceiptPayment.amount,
                baseAmountINR: selectedReceiptPayment.baseAmount,
                gstAmountINR: selectedReceiptPayment.gstAmount,
                razorpayOrderId: selectedReceiptPayment.razorpayOrderId,
                razorpayPaymentId: selectedReceiptPayment.razorpayPaymentId,
                referenceCode: selectedReceiptPayment.referenceCode,
                paymentMethodDetails: selectedReceiptPayment.paymentMethodDetails,
                timestamp: selectedReceiptPayment.timestamp,
                signatureVerified: selectedReceiptPayment.signatureVerified,
                gateway: selectedReceiptPayment.gateway
              }}
              onClose={() => setSelectedReceiptPayment(null)}
              closeLabel="Close Receipt"
            />
          </div>
        </div>
      )}

      {/* Document Viewer Modal */}
      {selectedDocForView && (
        <DocumentViewerModal
          isOpen={!!selectedDocForView}
          onClose={() => setSelectedDocForView(null)}
          document={selectedDocForView}
          applicantName={currentApp.applicant.fullName}
          userRole="applicant"
        />
      )}
    </div>
  );
}
