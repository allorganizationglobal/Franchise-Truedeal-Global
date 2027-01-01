import { useState, useEffect } from 'react';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import {
  auth,
  signInWithGoogle,
  signOutUser,
  isUserAdmin,
  fetchApplicationsFromFirestore,
  fetchMyApplicationsFromFirestore
} from './services/firebase';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { FranchisePlansView } from './components/portal/FranchisePlansView';
import { ApplicationWizard } from './components/portal/ApplicationWizard';
import { ApplicantStatusTracker } from './components/portal/ApplicantStatusTracker';
import { PaymentResultView } from './components/portal/PaymentResultView';
import { ReferralProgramPage } from './components/portal/ReferralProgramPage';
import { PartnerDashboardPage } from './components/portal/PartnerDashboardPage';
import { EcosystemPage } from './components/portal/EcosystemPage';
import { RoyalCarromGame } from './games/carrom/RoyalCarromGame';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { AnalyticsView } from './components/admin/AnalyticsView';
import { ApiDocsView } from './components/docs/ApiDocsView';
import { ContactUsPage } from './components/legal/ContactUsPage';
import { PricingTransparencyPage } from './components/legal/PricingTransparencyPage';
import {
  AboutUsPage,
  TermsPage,
  PrivacyPolicyPage,
  RefundPolicyPage,
  CancellationPolicyPage,
  FranchiseTermsPage,
  GrievanceRedressalPage,
  DeliveryPolicyPage,
  EarningsDisclosurePage,
  KycAmlPolicyPage
} from './components/legal/LegalPages';
import { SyncStatusMonitorModal } from './components/common/SyncStatusMonitorModal';
import { EmailPreviewModal } from './components/common/EmailPreviewModal';
import { NotificationsDrawer } from './components/common/NotificationsDrawer';
import { PaymentModal } from './components/common/PaymentModal';
import { WhatsAppSupportWidget } from './components/common/WhatsAppSupportWidget';
import { GlobalDiscoveryCallModal, DiscoveryCallPreset } from './components/common/GlobalDiscoveryCallModal';
import { GlobalProspectusModal } from './components/common/GlobalProspectusModal';
import { CookieConsentBanner } from './components/common/CookieConsentBanner';
import { NewYear2027Bar, NewYear2027Overlay } from './components/common/NewYear2027Experience';
import { FreeSampleFlyerBar } from './components/portal/HighTrustConversionModules';
import { FranchiseStorageService, getPlanById } from './services/storage';
import { NotificationService } from './services/notificationService';
import { updateDocumentSeo } from './utils/seo';
import { captureReferralFromUrl, getStoredReferralCode } from './utils/referralTracking';
import { UserRole, AppNotification, EmailNotification, SyncQueueItem, Currency, FranchiseApplication } from './types/franchise';

const PATH_TO_TAB: Record<string, string> = {
  '/': 'plans',
  '/plans': 'plans',
  '/pricing': 'pricing',
  '/packages': 'pricing',
  '/apply': 'apply',
  '/tracker': 'tracker',
  '/dashboard': 'dashboard',
  '/partner-dashboard': 'dashboard',
  '/partner-login': 'dashboard',
  '/referral': 'referral',
  '/refer': 'referral',
  '/ecosystem': 'ecosystem',
  '/group-companies': 'ecosystem',
  '/companies': 'ecosystem',
  '/universe': 'ecosystem',
  '/about': 'about',
  '/about-us': 'about',
  '/contact': 'contact',
  '/contact-us': 'contact',
  '/terms': 'terms',
  '/terms-and-conditions': 'terms',
  '/privacy': 'privacy',
  '/privacy-policy': 'privacy',
  '/refund': 'refund',
  '/refund-policy': 'refund',
  '/cancellation': 'cancellation',
  '/cancellation-policy': 'cancellation',
  '/franchise-terms': 'franchise-terms',
  '/franchise-agreement': 'franchise-terms',
  '/grievance': 'grievance',
  '/grievance-redressal': 'grievance',
  '/delivery': 'delivery',
  '/delivery-policy': 'delivery',
  '/shipping-policy': 'delivery',
  '/earnings-disclosure': 'earnings-disclosure',
  '/risk-disclosure': 'earnings-disclosure',
  '/kyc-aml': 'kyc-aml',
  '/kyc': 'kyc-aml',
  '/carrom': 'carrom',
  '/royal-carrom': 'carrom',
  '/games': 'carrom',
  '/play': 'carrom',
  '/admin': 'admin',
  '/analytics': 'analytics',
  '/api-docs': 'api',
  '/api': 'api',
  '/payment-result': 'payment-result'
};

const TAB_TO_PATH: Record<string, string> = {
  plans: '/',
  pricing: '/pricing',
  apply: '/apply',
  tracker: '/tracker',
  dashboard: '/dashboard',
  referral: '/referral',
  ecosystem: '/ecosystem',
  carrom: '/carrom',
  about: '/about',
  contact: '/contact',
  terms: '/terms',
  privacy: '/privacy-policy',
  refund: '/refund-policy',
  cancellation: '/cancellation-policy',
  'franchise-terms': '/franchise-terms',
  grievance: '/grievance-redressal',
  delivery: '/delivery-policy',
  'earnings-disclosure': '/earnings-disclosure',
  'kyc-aml': '/kyc-aml',
  admin: '/admin',
  analytics: '/analytics',
  api: '/api-docs',
  'payment-result': '/payment-result'
};

const VALID_TABS = new Set(Object.keys(TAB_TO_PATH));

function isGamesSubdomain(): boolean {
  if (typeof window === 'undefined') return false;
  return window.location.hostname.toLowerCase().includes('games.truedealglobal.com');
}

function getTabFromLocation(): string {
  if (typeof window === 'undefined') return 'plans';

  const cleanPath = window.location.pathname.replace(/\/+$/, '').toLowerCase() || '/';
  if (cleanPath !== '/' && PATH_TO_TAB[cleanPath]) {
    return PATH_TO_TAB[cleanPath];
  }

  const hash = window.location.hash.replace(/^#\/?/, '').toLowerCase();
  if (hash) {
    if (VALID_TABS.has(hash)) return hash;
    if (PATH_TO_TAB[`/${hash}`]) return PATH_TO_TAB[`/${hash}`];
  }

  if (isGamesSubdomain()) {
    return 'carrom';
  }

  return 'plans';
}

export default function App() {
  const [currentTab, setCurrentTab] = useState<string>(getTabFromLocation);
  const [userRole, setUserRole] = useState<UserRole>('applicant');
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [currency, setCurrency] = useState<Currency>(() => {
    if (typeof window === 'undefined') return 'INR';
    return (localStorage.getItem('truedeal_currency') as Currency) || 'INR';
  });
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return (
      localStorage.getItem('truedeal_theme') === 'dark' ||
      (!('truedeal_theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)
    );
  });

  const [isOffline, setIsOffline] = useState<boolean>(() => FranchiseStorageService.isSimulatedOffline());
  const [selectedAppId, setSelectedAppId] = useState<string>('TDG-2026-104');
  const [wizardPlanId, setWizardPlanId] = useState<string>('plan_standard');

  // Modals state
  const [isSyncModalOpen, setIsSyncModalOpen] = useState(false);
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);
  const [isNotifDrawerOpen, setIsNotifDrawerOpen] = useState(false);
  const [quickPayApp, setQuickPayApp] = useState<FranchiseApplication | null>(null);
  const [authErrorBanner, setAuthErrorBanner] = useState<string | null>(null);
  const [discoveryModalOpen, setDiscoveryModalOpen] = useState(false);
  const [discoveryPreset, setDiscoveryPreset] = useState<DiscoveryCallPreset | null>(null);
  const [prospectusOpen, setProspectusOpen] = useState(false);
  const [cookiePrefsOpen, setCookiePrefsOpen] = useState(false);
  const [cookieBannerVisible, setCookieBannerVisible] = useState(false);
  const [fireworksBurstKey, setFireworksBurstKey] = useState(0);

  const handleScrollToTerritoryChecker = () => {
    if (currentTab !== 'plans') {
      handleNavigate('plans');
      window.setTimeout(() => {
        document.getElementById('territory-checker')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 150);
      return;
    }
    document.getElementById('territory-checker')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleOpenDiscoveryCall = (preset?: DiscoveryCallPreset) => {
    setDiscoveryPreset(preset || null);
    setDiscoveryModalOpen(true);
  };

  // Live collections
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [emails, setEmails] = useState<EmailNotification[]>([]);
  const [syncQueue, setSyncQueue] = useState<SyncQueueItem[]>([]);

  const handleNavigate = (tab: string) => {
    const resolved = VALID_TABS.has(tab) ? tab : PATH_TO_TAB[`/${tab}`] || 'plans';
    setCurrentTab(resolved);
    if (typeof window !== 'undefined') {
      const targetPath = TAB_TO_PATH[resolved] || '/';
      if (window.location.pathname !== targetPath || window.location.hash) {
        window.history.pushState({ tab: resolved }, '', targetPath);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Sync SEO metadata on tab changes
  useEffect(() => {
    updateDocumentSeo(currentTab);
  }, [currentTab]);

  // Listen to browser back/forward and hash changes
  useEffect(() => {
    const handleRouteChange = () => {
      setCurrentTab(getTabFromLocation());
    };
    window.addEventListener('popstate', handleRouteChange);
    window.addEventListener('hashchange', handleRouteChange);
    return () => {
      window.removeEventListener('popstate', handleRouteChange);
      window.removeEventListener('hashchange', handleRouteChange);
    };
  }, []);

  // Apply dark mode class
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('truedeal_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('truedeal_theme', 'light');
    }
  }, [darkMode]);

  // Persist currency choice
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('truedeal_currency', currency);
    }
  }, [currency]);

  // Load initial stores, capture ?ref=CODE attribution for 30 days, & listen to network events
  useEffect(() => {
    captureReferralFromUrl();
    FranchiseStorageService.init();
    refreshAllData();

    const handleOnline = () => {
      if (!FranchiseStorageService.isSimulatedOffline()) {
        setIsOffline(false);
        FranchiseStorageService.processSyncQueue().then(() => refreshAllData());
      }
    };

    const handleOffline = () => {
      setIsOffline(true);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Firebase Authentication State Listener & Live Database Hydration
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      if (user && isUserAdmin(user.email)) {
        const lowerEmail = (user.email || '').toLowerCase();
        setUserRole(
          lowerEmail === 'allorganizationglobal@gmail.com' || lowerEmail === 'director@truedealglobal.com'
            ? 'super_admin'
            : 'director'
        );
        try {
          const remoteApps = await fetchApplicationsFromFirestore();
          if (remoteApps && remoteApps.length > 0) {
            remoteApps.forEach((app) => FranchiseStorageService.saveApplication(app, false));
            refreshAllData();
          }
        } catch (err) {
          console.warn('Could not sync remote Firestore applications:', err);
        }
      } else {
        setUserRole('applicant');
        if (user?.uid) {
          try {
            const myApps = await fetchMyApplicationsFromFirestore(user.uid);
            if (myApps && myApps.length > 0) {
              myApps.forEach((app) => FranchiseStorageService.saveApplication(app, false));
              refreshAllData();
            }
          } catch (err) {
            console.warn('Could not sync applicant Firestore applications:', err);
          }
        }
      }
    });
    return () => unsubscribe();
  }, []);

  const handleSignInGoogle = async (): Promise<{ ok: boolean; error?: string }> => {
    setAuthErrorBanner(null);
    try {
      const user = await signInWithGoogle();
      if (user) {
        NotificationService.addNotification(
          'Signed In Successfully',
          `Welcome back, ${user.displayName || user.email || 'Authorized Partner'}.`,
          'success'
        );
        refreshAllData();
        return { ok: true };
      }
      return { ok: false };
    } catch (err: any) {
      const code = err?.code || '';
      const msg = err?.message || 'Google Sign-In could not be completed. Please try again.';
      if (!code.includes('popup-closed') && !msg.includes('popup-closed')) {
        setAuthErrorBanner(msg);
        NotificationService.addNotification(
          'Sign-In Notice',
          msg,
          'warning'
        );
        return { ok: false, error: msg };
      }
      return { ok: false };
    }
  };

  const handleSignOut = async () => {
    try {
      await signOutUser();
      setUserRole('applicant');
      NotificationService.addNotification('Signed Out', 'You have successfully signed out.', 'info');
      refreshAllData();
    } catch (err) {
      console.warn('Sign-out warning:', err);
    }
  };

  const refreshAllData = () => {
    setNotifications(NotificationService.getNotifications());
    setEmails(NotificationService.getEmails());
    setSyncQueue(FranchiseStorageService.getSyncQueue());
  };

  const handleToggleOffline = (val: boolean) => {
    FranchiseStorageService.setSimulatedOffline(val);
    setIsOffline(val);
    if (!val) {
      FranchiseStorageService.processSyncQueue().then(() => refreshAllData());
    }
  };

  const handleRoleChange = (nextRole: UserRole) => {
    if (currentUser && isUserAdmin(currentUser.email)) {
      setUserRole(nextRole);
    } else {
      setUserRole('applicant');
    }
  };

  /**
   * Direct Razorpay Checkout launcher from Franchise Plans & Pricing pages.
   * Reuses an existing unpaid application for the signed-in user & plan, or creates
   * a real PAYMENT_PENDING application reference ID so Razorpay order binding is authentic.
   */
  const handleQuickPayRazorpay = (planId: string) => {
    const plan = getPlanById(planId) || FranchiseStorageService.getPlans()[0];
    if (!plan) return;
    const apps = FranchiseStorageService.getApplications();
    const userEmail = currentUser?.email?.toLowerCase();
    const userUid = currentUser?.uid;

    const existingUnpaid = apps.find(
      (a) =>
        a.planId === plan.id &&
        a.paymentStatus !== 'CAPTURED' &&
        a.paymentStatus !== 'SUCCESS' &&
        ((userUid && a.userId === userUid) ||
          (userEmail && a.applicant.email.toLowerCase() === userEmail))
    );

    const activeReferralCode = getStoredReferralCode() || undefined;

    if (existingUnpaid) {
      const enriched =
        activeReferralCode && !existingUnpaid.referralCode
          ? { ...existingUnpaid, referralCode: activeReferralCode }
          : existingUnpaid;
      setSelectedAppId(enriched.id);
      setQuickPayApp(enriched);
      return;
    }

    const nowIso = new Date().toISOString();
    const generatedId = `TDG-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;
    const newApp: FranchiseApplication = {
      id: generatedId,
      userId: currentUser?.uid,
      createdAt: nowIso,
      updatedAt: nowIso,
      applicant: {
        fullName: currentUser?.displayName || '',
        email: currentUser?.email || '',
        phone: '',
        companyName: '',
        country: 'India',
        stateProvince: 'Uttar Pradesh',
        city: 'Ghaziabad',
        postalCode: '201001',
        entityType: 'individual'
      },
      financials: {
        liquidCapital: plan.priceINR,
        netWorth: plan.priceINR * 2,
        creditScoreTier: '700_749',
        fundingSource: 'cash_savings'
      },
      planId: plan.id,
      amount: plan.priceINR,
      paymentStatus: 'PAYMENT_PENDING',
      referralCode: activeReferralCode,
      territoryRequested: 'India — Primary Territory',
      preferredStartDate: nowIso.slice(0, 10),
      operationalExperienceYears: 1,
      businessBackgroundSummary: `Direct Razorpay Checkout registration for ${plan.title}.`,
      status: 'PAYMENT_PENDING',
      automatedEvaluation: {
        score: 75,
        liquidityStatus: 'pass',
        netWorthStatus: 'pass',
        creditStatus: 'pass',
        territoryAvailable: true,
        backgroundCheckPassed: true,
        preliminaryVerdict: 'manual_review_required',
        reasons: ['Initiated via direct Razorpay Checkout; pending manual KYC & agreement execution.'],
        calculatedAt: nowIso
      },
      documents: [],
      payments: [],
      reviewNotes: []
    };

    FranchiseStorageService.saveApplication(newApp);
    setSelectedAppId(newApp.id);
    setQuickPayApp(newApp);
    refreshAllData();
  };

  const unreadNotifsCount = notifications.filter((n) => !n.read).length;

  // Full-screen luxury VIP arena for TrueDeal Royal Carrom Pro (/carrom or games.truedealglobal.com)
  if (currentTab === 'carrom') {
    return (
      <RoyalCarromGame
        onBackToPortal={isGamesSubdomain() ? undefined : () => handleNavigate('plans')}
      />
    );
  }

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-hidden flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-200">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[200] focus:px-4 focus:py-2.5 focus:rounded-xl focus:bg-amber-500 focus:text-slate-950 focus:font-bold focus:text-sm focus:shadow-2xl focus:outline-none"
      >
        Skip to main content
      </a>
      {/* Offline Banner when in offline mode */}
      {isOffline && (
        <div className="bg-amber-500 text-slate-950 px-4 py-1.5 text-xs font-semibold text-center flex items-center justify-center gap-2">
          <span>
            Offline Operation Active: Changes will be stored locally and queued for synchronization when reconnected.
          </span>
          <button
            type="button"
            onClick={() => handleToggleOffline(false)}
            className="underline hover:text-white transition-colors cursor-pointer"
          >
            Re-connect
          </button>
        </div>
      )}

      {/* Top Festive New Year 2027 Founders' Edition Announcement Bar */}
      <NewYear2027Bar
        onClaim={handleScrollToTerritoryChecker}
        onReplay={() => setFireworksBurstKey((k) => k + 1)}
      />

      {/* Top Navbar */}
      <Navbar
        currentTab={currentTab}
        onSelectTab={handleNavigate}
        userRole={userRole}
        onChangeRole={handleRoleChange}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode(!darkMode)}
        isOffline={isOffline}
        pendingSyncCount={syncQueue.length}
        onOpenSyncModal={() => setIsSyncModalOpen(true)}
        onOpenEmailModal={() => setIsEmailModalOpen(true)}
        notifications={notifications}
        onOpenNotifications={() => setIsNotifDrawerOpen(true)}
        unreadCount={unreadNotifsCount}
        currency={currency}
        onToggleCurrency={setCurrency}
        currentUser={currentUser}
        onSignInGoogle={handleSignInGoogle}
        onSignOut={handleSignOut}
      />

      {/* Visible Google Sign-In Notice Banner (e.g., unauthorized custom domain or blocked popup) */}
      {authErrorBanner && (
        <div className="bg-amber-50 dark:bg-amber-950/60 border-b border-amber-200 dark:border-amber-800 px-4 py-2.5 text-xs text-amber-950 dark:text-amber-200">
          <div className="max-w-7xl mx-auto flex items-start justify-between gap-3">
            <span className="leading-relaxed font-medium">{authErrorBanner}</span>
            <button
              type="button"
              onClick={() => setAuthErrorBanner(null)}
              className="shrink-0 font-bold underline hover:text-amber-700 dark:hover:text-white cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* Main Viewport Content */}
      <main id="main-content" tabIndex={-1} className="flex-1 w-full max-w-full overflow-x-hidden focus:outline-none">
        {currentTab === 'plans' && (
          <FranchisePlansView
            currency={currency}
            onToggleCurrency={setCurrency}
            onNavigate={handleNavigate}
            onQuickPayRazorpay={handleQuickPayRazorpay}
            onOpenDiscoveryCall={handleOpenDiscoveryCall}
            onOpenProspectus={() => setProspectusOpen(true)}
            onSelectPlan={(planId) => {
              setWizardPlanId(planId);
              handleNavigate('apply');
            }}
          />
        )}

        {currentTab === 'pricing' && (
          <PricingTransparencyPage
            currency={currency}
            onToggleCurrency={setCurrency}
            onNavigate={handleNavigate}
            onQuickPayRazorpay={handleQuickPayRazorpay}
            onOpenDiscoveryCall={handleOpenDiscoveryCall}
            onSelectPlan={(planId) => {
              setWizardPlanId(planId);
              handleNavigate('apply');
            }}
          />
        )}

        {currentTab === 'apply' && (
          <ApplicationWizard
            initialPlanId={wizardPlanId}
            currency={currency}
            onToggleCurrency={setCurrency}
            currentUser={currentUser}
            onSignInGoogle={handleSignInGoogle}
            onNavigate={handleNavigate}
            onApplicationCreated={(newApp) => {
              setSelectedAppId(newApp.id);
              refreshAllData();
            }}
            onNavigateToTracker={(appId) => {
              setSelectedAppId(appId);
              handleNavigate('tracker');
              refreshAllData();
            }}
          />
        )}

        {currentTab === 'tracker' && (
          <ApplicantStatusTracker
            applicationId={selectedAppId}
            onRefresh={refreshAllData}
            onSelectApplication={setSelectedAppId}
            currentUser={currentUser}
            onSignInGoogle={handleSignInGoogle}
            onNavigate={handleNavigate}
            userRole={userRole}
          />
        )}

        {currentTab === 'payment-result' && (
          <PaymentResultView
            currentUser={currentUser}
            onSignInGoogle={handleSignInGoogle}
            onNavigate={handleNavigate}
            onRefresh={refreshAllData}
            onNavigateToTracker={(appId) => {
              setSelectedAppId(appId);
              handleNavigate('tracker');
              refreshAllData();
            }}
          />
        )}

        {currentTab === 'dashboard' && (
          <PartnerDashboardPage
            currentUser={currentUser}
            currency={currency}
            onSignInGoogle={handleSignInGoogle}
            onSignOut={handleSignOut}
            onNavigate={handleNavigate}
          />
        )}

        {currentTab === 'referral' && (
          <ReferralProgramPage currentUser={currentUser} currency={currency} onNavigate={handleNavigate} />
        )}

        {currentTab === 'ecosystem' && <EcosystemPage onNavigate={handleNavigate} />}

        {currentTab === 'about' && <AboutUsPage onNavigate={handleNavigate} />}
        {currentTab === 'contact' && <ContactUsPage onNavigate={handleNavigate} />}
        {currentTab === 'terms' && <TermsPage onNavigate={handleNavigate} />}
        {currentTab === 'privacy' && <PrivacyPolicyPage onNavigate={handleNavigate} />}
        {currentTab === 'refund' && <RefundPolicyPage onNavigate={handleNavigate} />}
        {currentTab === 'cancellation' && <CancellationPolicyPage onNavigate={handleNavigate} />}
        {currentTab === 'franchise-terms' && <FranchiseTermsPage onNavigate={handleNavigate} />}
        {currentTab === 'grievance' && <GrievanceRedressalPage onNavigate={handleNavigate} />}
        {currentTab === 'delivery' && <DeliveryPolicyPage onNavigate={handleNavigate} />}
        {currentTab === 'earnings-disclosure' && <EarningsDisclosurePage onNavigate={handleNavigate} />}
        {currentTab === 'kyc-aml' && <KycAmlPolicyPage onNavigate={handleNavigate} />}

        {currentTab === 'admin' && (
          <AdminDashboard
            userRole={userRole}
            currentUser={currentUser}
            onSignInGoogle={handleSignInGoogle}
            onRefresh={refreshAllData}
            onSelectApplication={(id) => {
              setSelectedAppId(id);
              handleNavigate('tracker');
            }}
          />
        )}

        {currentTab === 'analytics' && (
          <AnalyticsView currentUser={currentUser} onSignInGoogle={handleSignInGoogle} />
        )}

        {currentTab === 'api' && (
          <ApiDocsView currentUser={currentUser} onSignInGoogle={handleSignInGoogle} />
        )}
      </main>

      {/* Enterprise Global Footer with All Required Legal & Transparency Links */}
      <Footer
        currency={currency}
        onSelectTab={handleNavigate}
        onOpenEmailModal={() => setIsEmailModalOpen(true)}
        onOpenSyncModal={() => setIsSyncModalOpen(true)}
        onOpenDiscoveryCall={handleOpenDiscoveryCall}
        onOpenCookiePreferences={() => setCookiePrefsOpen(true)}
        emailsCount={emails.length}
        syncQueueCount={syncQueue.length}
        flushTop={currentTab === 'ecosystem'}
      />

      {/* Modals & Drawers */}
      <SyncStatusMonitorModal
        isOpen={isSyncModalOpen}
        onClose={() => setIsSyncModalOpen(false)}
        isOffline={isOffline}
        onToggleOffline={handleToggleOffline}
        syncQueue={syncQueue}
        onSyncComplete={refreshAllData}
      />

      <EmailPreviewModal
        isOpen={isEmailModalOpen}
        onClose={() => setIsEmailModalOpen(false)}
        emails={emails}
      />

      <NotificationsDrawer
        isOpen={isNotifDrawerOpen}
        onClose={() => setIsNotifDrawerOpen(false)}
        notifications={notifications}
        onRefresh={refreshAllData}
        onOpenEmails={() => setIsEmailModalOpen(true)}
        onNavigateToApp={(appId) => {
          setSelectedAppId(appId);
          handleNavigate('tracker');
        }}
      />

      {/* Direct Razorpay Express Checkout Modal (from Plans / Pricing cards) */}
      {quickPayApp && (
        <PaymentModal
          isOpen={true}
          onClose={() => setQuickPayApp(null)}
          application={
            currentUser && !quickPayApp.userId
              ? {
                  ...quickPayApp,
                  userId: currentUser.uid,
                  applicant: {
                    ...quickPayApp.applicant,
                    fullName: currentUser.displayName || quickPayApp.applicant.fullName,
                    email: currentUser.email || quickPayApp.applicant.email
                  }
                }
              : quickPayApp
          }
          paymentType="franchise_deposit"
          amount={getPlanById(quickPayApp.planId)?.priceINR ?? quickPayApp.amount ?? 4999}
          currency="INR"
          currentUser={currentUser}
          onSignInGoogle={handleSignInGoogle}
          onNavigate={handleNavigate}
          onPaymentSuccess={() => {
            refreshAllData();
          }}
        />
      )}

      {/* Global Executive Discovery Call Booking Modal */}
      <GlobalDiscoveryCallModal
        isOpen={discoveryModalOpen}
        onClose={() => setDiscoveryModalOpen(false)}
        currency={currency}
        preset={discoveryPreset}
      />

      {/* 2026 Printable / Downloadable Global Franchise Prospectus */}
      <GlobalProspectusModal
        isOpen={prospectusOpen}
        onClose={() => setProspectusOpen(false)}
        currency={currency}
        onOpenDiscoveryCall={handleOpenDiscoveryCall}
      />

      {/* GDPR / UK GDPR Cookie Consent Banner */}
      <CookieConsentBanner
        onNavigate={handleNavigate}
        forceOpen={cookiePrefsOpen}
        onDismissForce={() => setCookiePrefsOpen(false)}
        onVisibilityChange={setCookieBannerVisible}
      />

      {/* Dismissible Free Custom Sample Flyer Sticky Lead Bar */}
      <FreeSampleFlyerBar
        visible={currentTab === 'plans' || currentTab === 'pricing'}
        cookieBannerVisible={cookieBannerVisible}
      />

      {/* Instant WhatsApp & Helpline Floating Connector */}
      <WhatsAppSupportWidget cookieBannerVisible={cookieBannerVisible} />

      {/* Client-side Only New Year 2027 Executive Welcome Overlay & Fireworks Replay Layer */}
      <NewYear2027Overlay
        onCheckTerritories={handleScrollToTerritoryChecker}
        burstKey={fireworksBurstKey}
      />
    </div>
  );
}
