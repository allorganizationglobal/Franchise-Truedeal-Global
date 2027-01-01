import { useState, useRef, useEffect } from 'react';
import {
  Moon,
  Sun,
  Bell,
  Wifi,
  WifiOff,
  ChevronDown,
  UserCheck,
  Shield,
  FileCheck,
  Building,
  User,
  Globe,
  Phone,
  Mail,
  ShieldCheck,
  Menu,
  X,
  ArrowRight,
  Check,
  LogOut
} from 'lucide-react';
import { User as FirebaseUser } from 'firebase/auth';
import { isUserAdmin } from '../../services/firebase';
import { UserRole, AppNotification, Currency } from '../../types/franchise';
import { CURRENCY_LIST, CURRENCY_META } from '../../utils/currency';
import { WhatsAppIcon } from '../common/WhatsAppSupportWidget';
import { AnimatedBrandLogo } from '../common/AnimatedBrandLogo';
import { PWAInstallButton } from '../common/PWAInstallButton';
import { useLanguage } from '../../context/LanguageContext';

interface NavbarProps {
  currentTab: string;
  onSelectTab: (tab: string) => void;
  userRole: UserRole;
  onChangeRole: (role: UserRole) => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  isOffline: boolean;
  pendingSyncCount: number;
  onOpenSyncModal: () => void;
  onOpenEmailModal: () => void;
  notifications: AppNotification[];
  onOpenNotifications: () => void;
  unreadCount: number;
  currency: Currency;
  onToggleCurrency: (c: Currency) => void;
  currentUser?: FirebaseUser | null;
  onSignInGoogle?: () => void;
  onSignOut?: () => void;
}

export function Navbar({
  currentTab,
  onSelectTab,
  userRole,
  onChangeRole,
  darkMode,
  onToggleDarkMode,
  isOffline,
  pendingSyncCount,
  onOpenSyncModal,
  onOpenNotifications,
  unreadCount,
  currency,
  onToggleCurrency,
  currentUser,
  onSignInGoogle,
  onSignOut
}: NavbarProps) {
  const { language, setLanguage, t } = useLanguage();
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [topLangMenuOpen, setTopLangMenuOpen] = useState(false);
  const [desktopLangOpen, setDesktopLangOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [mobileCurrencyOpen, setMobileCurrencyOpen] = useState(false);

  const topLangRef = useRef<HTMLDivElement>(null);
  const desktopLangRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const moreMenuRef = useRef<HTMLDivElement>(null);
  const mobileCurrencyRef = useRef<HTMLDivElement>(null);

  const isAuthenticatedAdmin = Boolean(currentUser && isUserAdmin(currentUser.email));

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (topLangRef.current && !topLangRef.current.contains(e.target as Node)) {
        setTopLangMenuOpen(false);
      }
      if (desktopLangRef.current && !desktopLangRef.current.contains(e.target as Node)) {
        setDesktopLangOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target as Node)) {
        setMoreMenuOpen(false);
      }
      if (mobileCurrencyRef.current && !mobileCurrencyRef.current.contains(e.target as Node)) {
        setMobileCurrencyOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setTopLangMenuOpen(false);
        setDesktopLangOpen(false);
        setUserMenuOpen(false);
        setMoreMenuOpen(false);
        setMobileCurrencyOpen(false);
        setRoleMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const roles: { id: UserRole; label: string; desc: string; icon: any }[] = [
    { id: 'super_admin', label: 'Super Admin', desc: 'Full System, Security & Root Access', icon: Shield },
    { id: 'director', label: 'Franchise Director', desc: 'Territory Approval & Governance', icon: UserCheck },
    { id: 'compliance', label: 'Compliance Officer', desc: 'KYC Audits & Document Inspection', icon: FileCheck },
    { id: 'territory_manager', label: 'Territory Manager', desc: 'Regional Partner Coordinator', icon: Building },
    { id: 'applicant', label: 'Franchise Applicant', desc: 'Applicant Self-Service View', icon: User }
  ];

  const currentRoleObj = roles.find((r) => r.id === userRole) || roles[roles.length - 1];

  const handleNavClick = (tab: string) => {
    onSelectTab(tab);
    setMobileMenuOpen(false);
    setMoreMenuOpen(false);
  };

  const currencyPillLabel = (code: Currency): string => {
    switch (code) {
      case 'INR':
        return 'INR ₹';
      case 'USD':
        return 'USD $';
      case 'AED':
        return 'AED';
      case 'GBP':
        return 'GBP £';
      case 'EUR':
        return 'EUR €';
      default:
        return code;
    }
  };

  const isMoreActive =
    currentTab === 'tracker' ||
    currentTab === 'carrom' ||
    currentTab === 'about' ||
    currentTab === 'referral' ||
    currentTab === 'contact' ||
    (isAuthenticatedAdmin && (currentTab === 'admin' || currentTab === 'analytics'));

  return (
    <header className="sticky top-0 z-40 w-full shadow-xs">
      {/* Top Corporate International Utility Ribbon (Desktop xl+) */}
      <div className="hidden xl:block bg-[#060911] text-slate-200 border-b border-slate-800/80 py-2 px-4 lg:px-6 w-full">
        <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-xs">
          {/* Left: Global Partner Desk Hours */}
          <div className="flex items-center gap-1.5 text-amber-300 font-medium tracking-wide min-w-0 max-w-full mr-4">
            <ShieldCheck className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span className="truncate hidden sm:inline">
              Global Desk: 09:00–21:00 IST | 07:30–19:30 GST | 03:30–15:30 GMT
            </span>
            <span className="truncate sm:hidden font-semibold">TRUEDEAL GLOBAL</span>
          </div>

          {/* Center-right Contacts & Right Controls */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 shrink-0 ml-auto">
            {/* Contacts */}
            <div className="flex items-center gap-4 shrink-0">
              <a
                href="tel:+918091667890"
                className="inline-flex items-center gap-1.5 text-slate-200 hover:text-amber-300 transition-colors whitespace-nowrap shrink-0"
                title="International Partner Desk: +91-8091667890"
              >
                <Phone className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span className="font-mono font-semibold tabular-nums">+91-8091667890</span>
              </a>

              <a
                href="mailto:info@truedealglobal.com"
                className="hidden md:inline-flex items-center gap-1.5 text-slate-300 hover:text-amber-200 transition-colors whitespace-nowrap shrink-0"
                title="Corporate Email: info@truedealglobal.com"
              >
                <Mail className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span>info@truedealglobal.com</span>
              </a>
            </div>

            {/* Right Controls: Language + Currency Pills + Sync + Theme */}
            <div className="flex items-center gap-2 shrink-0">
              {/* Language Switcher Dropdown */}
              <div className="relative shrink-0" ref={topLangRef}>
                <button
                  type="button"
                  onClick={() => {
                    setTopLangMenuOpen(!topLangMenuOpen);
                    setDesktopLangOpen(false);
                    setRoleMenuOpen(false);
                    setMoreMenuOpen(false);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-900 border border-slate-700/80 text-xs font-semibold text-slate-200 hover:text-white hover:border-slate-500 transition-all cursor-pointer whitespace-nowrap"
                  title="Change Language"
                >
                  <Globe className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span>{language === 'hi' ? 'हिन्दी' : 'EN'}</span>
                  <ChevronDown className={`w-3 h-3 text-slate-400 transition-transform ${topLangMenuOpen ? 'rotate-180' : ''}`} />
                </button>

                {topLangMenuOpen && (
                  <div className="absolute right-0 mt-1.5 w-48 bg-slate-950/98 backdrop-blur-md border border-slate-800 rounded-xl shadow-2xl p-1.5 z-50 text-xs">
                    <div className="px-2.5 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-800">
                      {t('nav.selectLanguage')}
                    </div>
                    <div className="space-y-1 mt-1">
                      <button
                        type="button"
                        onClick={() => {
                          setLanguage('en');
                          setTopLangMenuOpen(false);
                        }}
                        className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-left transition-colors cursor-pointer ${
                          language === 'en'
                            ? 'bg-indigo-950/80 border border-indigo-700/70 text-indigo-200 font-bold'
                            : 'text-slate-300 hover:bg-slate-900'
                        }`}
                      >
                        <span>English</span>
                        {language === 'en' && <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setLanguage('hi');
                          setTopLangMenuOpen(false);
                        }}
                        className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-left transition-colors cursor-pointer ${
                          language === 'hi'
                            ? 'bg-indigo-950/80 border border-indigo-700/70 text-indigo-200 font-bold'
                            : 'text-slate-300 hover:bg-slate-900'
                        }`}
                      >
                        <span>हिन्दी (Hindi)</span>
                        {language === 'hi' && <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Multi-Currency Switcher Pills (INR ₹ | USD $ | AED | GBP £ | EUR €) */}
              <div
                role="group"
                aria-label="Select display currency"
                className="inline-flex items-center bg-white/[0.04] border border-amber-500/25 rounded-md p-0.5 text-[11px] shrink-0"
              >
                {CURRENCY_LIST.map((code) => {
                  const meta = CURRENCY_META[code];
                  const isActive = currency === code;
                  return (
                    <button
                      key={code}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => onToggleCurrency(code)}
                      className={`px-2 sm:px-2.5 py-1 rounded transition-all font-semibold cursor-pointer whitespace-nowrap shrink-0 leading-none ${
                        isActive
                          ? 'bg-amber-500 text-slate-950 font-bold'
                          : 'text-slate-300 hover:text-amber-200'
                      }`}
                      title={`${meta.label} — ${meta.regionHint}`}
                    >
                      <span className="hidden sm:inline">{currencyPillLabel(code)}</span>
                      <span className="sm:hidden">{code === 'AED' ? 'AED' : meta.symbol}</span>
                    </button>
                  );
                })}
              </div>

              {/* Sync indicator */}
              <button
                type="button"
                onClick={onOpenSyncModal}
                title={isOffline ? 'Offline Mode Active' : 'Connection & Sync Status'}
                className={`hidden sm:inline-flex items-center gap-1 p-1 rounded transition-colors cursor-pointer shrink-0 ${
                  isOffline
                    ? 'bg-amber-950/80 text-amber-300 border border-amber-800'
                    : 'text-slate-400 hover:text-emerald-400'
                }`}
              >
                {isOffline ? <WifiOff className="w-3.5 h-3.5 text-amber-400" /> : <Wifi className="w-3.5 h-3.5 text-emerald-400" />}
                {pendingSyncCount > 0 && (
                  <span className="bg-indigo-500 text-white px-1 rounded-full font-mono text-[9px]">
                    {pendingSyncCount}
                  </span>
                )}
              </button>

              {/* Theme Toggle */}
              <button
                type="button"
                onClick={onToggleDarkMode}
                className="p-1 text-slate-400 hover:text-white transition-colors cursor-pointer shrink-0"
                title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              >
                {darkMode ? <Sun className="w-3.5 h-3.5 text-amber-400" /> : <Moon className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar (Fixed h-20, zero wrapping or clipping) */}
      <div className="bg-white/95 dark:bg-[#060911]/95 backdrop-blur-xl border-b border-slate-200 dark:border-amber-500/20 w-full">
        <div className="max-w-[1440px] mx-auto px-4 lg:px-6 flex items-center justify-between gap-3 xl:gap-4 h-20">
          {/* Left Brand Block (uncropped 16:9 logo + compact wordmark) */}
          <button
            type="button"
            onClick={() => handleNavClick('plans')}
            className="flex items-center gap-2 text-left shrink-0 whitespace-nowrap group focus:outline-none cursor-pointer"
          >
            <AnimatedBrandLogo
              variant="compact"
              fit="contain"
              className="w-[64px] h-[36px] sm:w-[74px] sm:h-[42px] shrink-0 transition-transform duration-300 group-hover:scale-105"
              alt="TRUEDEAL GLOBAL OPC PVT LTD Logo"
            />
            <div className="flex flex-col leading-none shrink-0 whitespace-nowrap">
              <span className="font-display text-xs sm:text-[14px] font-bold tracking-normal text-slate-950 dark:bg-gradient-to-r dark:from-amber-200 dark:via-yellow-400 dark:to-amber-500 dark:bg-clip-text dark:text-transparent whitespace-nowrap">
                {t('brand.name')}
              </span>
              <span className="text-[9px] font-semibold text-slate-600 dark:text-slate-300 mt-1 whitespace-nowrap">
                {t('brand.type')} <span className="text-slate-400">·</span>{' '}
                <span className="text-amber-700 dark:text-amber-400">{t('brand.sub')}</span>
              </span>
            </div>
          </button>

          {/* Center Navigation Links (spacious at 1280px–1440px; Refer & Earn + Contact expand at 2xl) */}
          <nav
            aria-label="Primary Navigation"
            className="hidden xl:flex items-center gap-3 xl:gap-4 font-sans text-xs xl:text-[13px] font-semibold tracking-wide text-slate-700 dark:text-slate-200 whitespace-nowrap min-w-0"
          >
            {[
              { id: 'plans', label: t('nav.plans'), desktopOnly2xl: false },
              { id: 'pricing', label: language === 'hi' ? 'मूल्य' : 'Pricing', desktopOnly2xl: false },
              { id: 'ecosystem', label: language === 'hi' ? 'इकोसिस्टम' : 'Ecosystem', desktopOnly2xl: false },
              { id: 'testimonials', label: language === 'hi' ? 'पार्टनर कहानियां' : 'Partner Stories', desktopOnly2xl: false },
              { id: 'referral', label: language === 'hi' ? 'रेफर व कमाएं' : 'Refer & Earn', desktopOnly2xl: true },
              { id: 'contact', label: language === 'hi' ? 'संपर्क' : 'Contact', desktopOnly2xl: true }
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`${
                  item.desktopOnly2xl ? 'hidden 2xl:inline-flex' : 'inline-flex'
                } items-center hover:text-slate-950 dark:hover:text-white transition-colors relative py-1.5 cursor-pointer whitespace-nowrap shrink-0 ${
                  currentTab === item.id ? 'text-amber-700 dark:text-amber-400 font-bold' : ''
                }`}
              >
                <span>{item.label}</span>
                {currentTab === item.id && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-amber-500 rounded-full" />
                )}
              </button>
            ))}

            {/* More Dropdown (Refer & Earn + Contact below 2xl, plus Tracker, Royal Carrom, About, Admin/Analytics) */}
            <div className="relative shrink-0" ref={moreMenuRef}>
              <button
                type="button"
                aria-expanded={moreMenuOpen}
                onClick={() => {
                  setMoreMenuOpen(!moreMenuOpen);
                  setTopLangMenuOpen(false);
                  setRoleMenuOpen(false);
                }}
                className={`inline-flex items-center gap-1 py-1.5 hover:text-slate-950 dark:hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  isMoreActive ? 'text-amber-700 dark:text-amber-400 font-bold' : ''
                }`}
              >
                <span>{language === 'hi' ? 'अधिक' : 'More'}</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform ${moreMenuOpen ? 'rotate-180' : ''}`}
                />
              </button>

              {moreMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-[#060911]/98 backdrop-blur-xl border border-amber-500/30 rounded-xl shadow-2xl p-1.5 z-50 text-xs">
                  <button
                    type="button"
                    onClick={() => handleNavClick('referral')}
                    className={`2xl:hidden w-full flex items-center justify-between px-3 py-2 rounded-lg text-left transition-colors cursor-pointer font-semibold ${
                      currentTab === 'referral'
                        ? 'bg-amber-500/15 text-amber-300'
                        : 'text-slate-200 hover:bg-white/[0.08]'
                    }`}
                  >
                    <span>{language === 'hi' ? 'रेफर व कमाएं' : 'Refer & Earn'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNavClick('contact')}
                    className={`2xl:hidden w-full flex items-center justify-between px-3 py-2 rounded-lg text-left transition-colors cursor-pointer font-semibold ${
                      currentTab === 'contact'
                        ? 'bg-amber-500/15 text-amber-300'
                        : 'text-slate-200 hover:bg-white/[0.08]'
                    }`}
                  >
                    <span>{language === 'hi' ? 'संपर्क' : 'Contact'}</span>
                  </button>
                  <div className="2xl:hidden my-1 border-t border-white/10" />
                  <button
                    type="button"
                    onClick={() => handleNavClick('tracker')}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-left transition-colors cursor-pointer font-semibold ${
                      currentTab === 'tracker'
                        ? 'bg-amber-500/15 text-amber-300'
                        : 'text-slate-200 hover:bg-white/[0.08]'
                    }`}
                  >
                    <span>{t('nav.tracker')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNavClick('carrom')}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-left transition-colors cursor-pointer font-semibold ${
                      currentTab === 'carrom'
                        ? 'bg-amber-500/15 text-amber-300'
                        : 'text-slate-200 hover:bg-white/[0.08]'
                    }`}
                  >
                    <span>{language === 'hi' ? 'रॉयल कैरम' : 'Royal Carrom'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNavClick('about')}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-left transition-colors cursor-pointer font-semibold ${
                      currentTab === 'about'
                        ? 'bg-amber-500/15 text-amber-300'
                        : 'text-slate-200 hover:bg-white/[0.08]'
                    }`}
                  >
                    <span>{language === 'hi' ? 'हमारे बारे में' : 'About'}</span>
                  </button>

                  {isAuthenticatedAdmin && (
                    <div className="mt-1 pt-1 border-t border-white/10 space-y-0.5">
                      <button
                        type="button"
                        onClick={() => handleNavClick('admin')}
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-left transition-colors cursor-pointer font-semibold ${
                          currentTab === 'admin'
                            ? 'bg-indigo-500/20 text-indigo-200'
                            : 'text-indigo-300 hover:bg-indigo-950/60'
                        }`}
                      >
                        <span>{t('nav.admin')}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleNavClick('analytics')}
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-left transition-colors cursor-pointer font-semibold ${
                          currentTab === 'analytics'
                            ? 'bg-indigo-500/20 text-indigo-200'
                            : 'text-indigo-300 hover:bg-indigo-950/60'
                        }`}
                      >
                        <span>{t('nav.analytics')}</span>
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </nav>

          {/* Right Action Cluster */}
          <div className="shrink-0 flex items-center gap-2 sm:gap-2.5">
            {/* Compact Mobile/Tablet Install App Button (< 1280px) */}
            <PWAInstallButton variant="mobile-icon" />

            {/* Compact Mobile/Tablet Currency Switcher Pill (< 1280px) */}
            <div className="relative xl:hidden shrink-0" ref={mobileCurrencyRef}>
              <button
                type="button"
                aria-expanded={mobileCurrencyOpen}
                aria-label="Select display currency"
                onClick={() => setMobileCurrencyOpen((o) => !o)}
                className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl bg-[#060911] border border-amber-500/40 text-[#F5D076] text-xs font-mono font-bold whitespace-nowrap cursor-pointer"
              >
                <span>{currencyPillLabel(currency)}</span>
                <ChevronDown className={`w-3 h-3 text-amber-400 transition-transform ${mobileCurrencyOpen ? 'rotate-180' : ''}`} />
              </button>

              {mobileCurrencyOpen && (
                <div className="absolute right-0 mt-2 w-40 rounded-xl bg-[#060911]/98 backdrop-blur-xl border border-amber-500/35 shadow-2xl p-1.5 z-50 space-y-0.5">
                  {CURRENCY_LIST.map((code) => {
                    const isActive = currency === code;
                    return (
                      <button
                        key={code}
                        type="button"
                        onClick={() => {
                          onToggleCurrency(code);
                          setMobileCurrencyOpen(false);
                        }}
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-mono font-bold cursor-pointer ${
                          isActive
                            ? 'bg-gradient-to-r from-amber-400 via-yellow-500 to-amber-500 text-slate-950'
                            : 'text-slate-200 hover:bg-white/[0.08]'
                        }`}
                      >
                        <span>{currencyPillLabel(code)}</span>
                        {isActive && <Check className="w-3.5 h-3.5 text-slate-950 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Desktop Sign In / Authenticated Profile (xl+) */}
            <div className="hidden xl:flex items-center gap-2 shrink-0">
              {isAuthenticatedAdmin && (
                <button
                  type="button"
                  onClick={() => handleNavClick('admin')}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-full border text-[11px] font-bold tracking-wide transition-all cursor-pointer shrink-0 whitespace-nowrap ${
                    currentTab === 'admin'
                      ? 'border-[#D4AF37] bg-[#D4AF37]/20 text-[#F5D076]'
                      : 'border-[#D4AF37]/45 bg-[#060911] text-[#D4AF37] hover:border-[#D4AF37] hover:bg-amber-500/10'
                  }`}
                  title="Open Founder Admin Console (/admin)"
                >
                  <Shield className="w-3.5 h-3.5 shrink-0" />
                  <span>Founder Admin</span>
                </button>
              )}
              {currentUser ? (
                <div className="relative shrink-0" ref={userMenuRef}>
                  <button
                    type="button"
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className="flex items-center gap-1.5 p-1 sm:px-2.5 sm:py-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200 text-xs font-semibold hover:bg-emerald-500/20 transition-all cursor-pointer shrink-0 whitespace-nowrap"
                    title={currentUser.email || currentUser.displayName || 'Authenticated Account'}
                  >
                    {currentUser.photoURL ? (
                      <img
                        src={currentUser.photoURL}
                        alt={currentUser.displayName ? `${currentUser.displayName} profile avatar` : 'Authenticated user profile avatar'}
                        width={24}
                        height={24}
                        loading="lazy"
                        decoding="async"
                        className="w-6 h-6 rounded-full object-cover ring-1 ring-emerald-500 shrink-0"
                      />
                    ) : (
                      <div className="w-6 h-6 rounded-full bg-emerald-600 text-white font-bold text-[10px] flex items-center justify-center shrink-0">
                        {currentUser.displayName ? currentUser.displayName[0] : 'U'}
                      </div>
                    )}
                    <span className="max-w-[72px] truncate hidden 2xl:inline font-medium text-xs">
                      {currentUser.displayName?.split(' ')[0] || 'Account'}
                    </span>
                    <ChevronDown className="w-3 h-3 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  </button>

                  {userMenuOpen && (
                    <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl p-2 z-50 text-xs">
                      <div className="p-2.5 border-b border-slate-100 dark:border-slate-800 space-y-0.5">
                        <div className="font-bold text-slate-900 dark:text-slate-100 truncate">
                          {currentUser.displayName || 'Partner Account'}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono truncate">
                          {currentUser.email}
                        </div>
                        <div className="inline-flex items-center gap-1 text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold mt-1">
                          <ShieldCheck className="w-3 h-3" />
                          <span>{isAuthenticatedAdmin ? 'Authorized Administrator' : 'Google Verified Account'}</span>
                        </div>
                      </div>
                      <div className="pt-1.5 space-y-1">
                        <button
                          type="button"
                          onClick={() => {
                            handleNavClick('dashboard');
                            setUserMenuOpen(false);
                          }}
                          className="w-full flex items-center gap-2 p-2 rounded-xl text-left text-amber-700 dark:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/40 transition-colors cursor-pointer font-semibold"
                        >
                          <UserCheck className="w-3.5 h-3.5" />
                          <span>Open Partner Dashboard</span>
                        </button>
                        {isAuthenticatedAdmin && (
                          <button
                            type="button"
                            onClick={() => {
                              handleNavClick('admin');
                              setUserMenuOpen(false);
                            }}
                            className="w-full flex items-center gap-2 p-2 rounded-xl text-left text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 transition-colors cursor-pointer font-semibold"
                          >
                            <Shield className="w-3.5 h-3.5" />
                            <span>Open Admin Dashboard</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            onSignOut?.();
                            setUserMenuOpen(false);
                          }}
                          className="w-full flex items-center gap-2 p-2 rounded-xl text-left text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer font-semibold"
                        >
                          <LogOut className="w-3.5 h-3.5" />
                          <span>Sign Out</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => handleNavClick('dashboard')}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#D4AF37]/55 bg-[#060911] text-[#F5D076] text-xs font-bold hover:border-amber-300 hover:bg-amber-500/10 transition-all cursor-pointer shrink-0 whitespace-nowrap"
                  title="Partner Login & Sample Workspace Preview"
                >
                  <UserCheck className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span>{language === 'hi' ? 'पार्टनर लॉगिन' : 'Partner Login'}</span>
                </button>
              )}

              {/* Notifications Bell */}
              <button
                type="button"
                onClick={onOpenNotifications}
                className="relative p-2 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
                title="Notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full animate-pulse" />
                )}
              </button>

              {/* RBAC Role Switcher — RESTRICTED strictly to authenticated admins */}
              {isAuthenticatedAdmin && (
                <div className="relative hidden 2xl:block shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setRoleMenuOpen(!roleMenuOpen);
                      setDesktopLangOpen(false);
                      setTopLangMenuOpen(false);
                    }}
                    className="flex items-center gap-2 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-slate-800 dark:text-slate-200 text-xs font-semibold hover:border-slate-300 dark:hover:border-slate-600 transition-colors cursor-pointer"
                  >
                    <currentRoleObj.icon className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                    <span className="whitespace-nowrap">{currentRoleObj.label}</span>
                    <ChevronDown className="w-3 h-3 text-slate-400" />
                  </button>

                  {roleMenuOpen && (
                    <div className="absolute right-0 mt-2 w-72 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl p-2 z-50">
                      <div className="px-3 py-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 dark:border-slate-800">
                        {t('nav.switchRole')}
                      </div>
                      <div className="space-y-1 mt-1">
                        {roles.map((r) => (
                          <button
                            key={r.id}
                            type="button"
                            onClick={() => {
                              onChangeRole(r.id);
                              setRoleMenuOpen(false);
                            }}
                            className={`w-full flex items-center gap-3 px-3 py-2 text-xs rounded-xl text-left transition-colors cursor-pointer ${
                              userRole === r.id
                                ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 font-bold'
                                : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                            }`}
                          >
                            <r.icon className="w-4 h-4 shrink-0 text-indigo-500" />
                            <div>
                              <div className="font-bold text-slate-900 dark:text-slate-100">{r.label}</div>
                              <div className="text-[10px] text-slate-500 dark:text-slate-400 leading-tight">{r.desc}</div>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Sleek Obsidian & Gold PWA Install App Button (Desktop xl+) */}
              <PWAInstallButton variant="header" label="Install App" />

              {/* Primary Gold/Amber CTA Button (Desktop xl+) */}
              <button
                type="button"
                onClick={() => handleNavClick(isAuthenticatedAdmin && userRole !== 'applicant' ? 'admin' : 'apply')}
                className="px-3.5 py-2 rounded-full font-sans font-bold tracking-wide text-xs text-slate-950 bg-gradient-to-r from-amber-400 via-yellow-500 to-amber-500 hover:brightness-110 transition-all shadow-[0_6px_18px_-6px_rgba(245,158,11,0.65)] flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap"
              >
                <span className="whitespace-nowrap">
                  {isAuthenticatedAdmin && userRole !== 'applicant'
                    ? t('nav.ctaDirector')
                    : language === 'hi'
                      ? 'अभी आवेदन करें'
                      : 'Apply Now'}
                </span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" />
              </button>
            </div>

            {/* Mobile / Tablet Hamburger (< 1280px) */}
            <button
              type="button"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="xl:hidden p-2.5 text-slate-800 dark:text-slate-100 hover:text-amber-500 rounded-xl border border-slate-200 dark:border-amber-500/30 hover:bg-slate-100 dark:hover:bg-white/[0.08] transition-colors cursor-pointer shrink-0"
              title="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Sleek Obsidian Glass Mobile / Tablet Navigation Drawer (< 1280px) */}
        {mobileMenuOpen && (
          <div className="xl:hidden bg-[#060911]/98 backdrop-blur-xl border-b border-amber-500/25 px-4 pt-3 pb-6 space-y-4 max-h-[calc(100vh-5rem)] overflow-y-auto text-slate-200">
            {/* Mobile Primary Apply Now CTA */}
            <button
              type="button"
              onClick={() => handleNavClick(isAuthenticatedAdmin && userRole !== 'applicant' ? 'admin' : 'apply')}
              className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-gradient-to-r from-amber-400 via-yellow-500 to-amber-500 text-slate-950 font-sans font-bold tracking-wide text-sm flex items-center justify-center gap-2 shadow-lg cursor-pointer"
            >
              <span>
                {isAuthenticatedAdmin && userRole !== 'applicant'
                  ? t('nav.ctaDirector')
                  : language === 'hi'
                    ? 'अभी आवेदन करें'
                    : 'Apply Now'}
              </span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>

            {/* Mobile Drawer Partner Login / Dashboard Pill */}
            <button
              type="button"
              onClick={() => handleNavClick('dashboard')}
              className="w-full min-h-[44px] px-4 py-2.5 rounded-full border border-[#D4AF37]/55 bg-[#060911] text-[#F5D076] font-sans font-bold text-xs flex items-center justify-center gap-2 hover:bg-amber-500/10 cursor-pointer"
            >
              <UserCheck className="w-4 h-4 text-amber-400 shrink-0" />
              <span>
                {currentUser
                  ? language === 'hi'
                    ? 'पार्टनर डैशबोर्ड खोलें'
                    : 'Open Partner Dashboard'
                  : language === 'hi'
                    ? 'पार्टनर लॉगिन / डेमो'
                    : 'Partner Login / Preview'}
              </span>
            </button>

            {/* Mobile Drawer Founder Admin Direct Link */}
            {isAuthenticatedAdmin && (
              <button
                type="button"
                onClick={() => handleNavClick('admin')}
                className="w-full min-h-[44px] px-4 py-2.5 rounded-full border border-[#D4AF37]/60 bg-[#0B1120] text-[#F5D076] font-sans font-bold text-xs flex items-center justify-center gap-2 hover:bg-amber-500/15 cursor-pointer"
              >
                <Shield className="w-4 h-4 text-[#D4AF37] shrink-0" />
                <span>Founder Admin</span>
              </button>
            )}

            {/* Mobile Drawer PWA Install App Button */}
            <PWAInstallButton variant="mobile-drawer" label="Install App" />

            {/* Google Auth Status on Mobile */}
            <div className="p-3 rounded-xl bg-white/[0.05] border border-white/10 flex items-center justify-between">
              {currentUser ? (
                <div className="flex items-center justify-between w-full">
                  <div className="flex items-center gap-2.5">
                    {currentUser.photoURL ? (
                      <img
                        src={currentUser.photoURL}
                        alt={currentUser.displayName ? `${currentUser.displayName} profile avatar` : 'Authenticated user profile avatar'}
                        width={32}
                        height={32}
                        loading="lazy"
                        decoding="async"
                        className="w-8 h-8 rounded-full object-cover ring-1 ring-emerald-500"
                      />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-emerald-600 text-white font-bold text-xs flex items-center justify-center">
                        {currentUser.displayName ? currentUser.displayName[0] : 'U'}
                      </div>
                    )}
                    <div>
                      <div className="font-bold text-xs text-slate-900 dark:text-slate-100 truncate max-w-[150px]">
                        {currentUser.displayName || 'Account'}
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400 font-mono truncate max-w-[150px]">
                        {currentUser.email}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={onSignOut}
                    className="px-2.5 py-1 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg cursor-pointer"
                  >
                    Sign Out
                  </button>
                </div>
              ) : (
                <div className="flex items-center justify-between w-full">
                  <span className="text-xs text-slate-600 dark:text-slate-300 font-semibold">Applicant / Staff Sign In</span>
                  <button
                    type="button"
                    onClick={onSignInGoogle}
                    className="px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700 cursor-pointer"
                  >
                    Google Sign In
                  </button>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 gap-1 text-sm font-semibold">
              {[
                { id: 'plans', label: t('nav.plans') },
                { id: 'pricing', label: 'Pricing & Packages' },
                { id: 'ecosystem', label: language === 'hi' ? 'हमारा इकोसिस्टम (15 पोर्टल)' : 'Our Ecosystem (15 Portals)' },
                { id: 'testimonials', label: language === 'hi' ? 'पार्टनर कहानियां (50)' : 'Partner Stories (50)' },
                { id: 'carrom', label: language === 'hi' ? 'रॉयल कैरम प्रो खेलें' : 'TrueDeal Royal Carrom Pro' },
                { id: 'referral', label: language === 'hi' ? 'रेफर व कमाएं (10%)' : 'Refer & Earn (10%)' },
                { id: 'apply', label: t('nav.apply') },
                { id: 'tracker', label: t('nav.tracker') },
                { id: 'about', label: 'About Us' },
                { id: 'contact', label: 'Contact Us' },
                { id: 'refund', label: 'Refund Policy' },
                { id: 'terms', label: 'Terms & Conditions' }
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`px-3 py-2.5 rounded-lg text-left transition-colors cursor-pointer ${
                    currentTab === item.id
                      ? 'bg-amber-500/15 text-amber-300 font-bold'
                      : 'text-slate-200 hover:bg-white/[0.08]'
                  }`}
                >
                  {item.label}
                </button>
              ))}

              {isAuthenticatedAdmin && (
                <>
                  <button
                    type="button"
                    onClick={() => handleNavClick('admin')}
                    className="px-3 py-2.5 rounded-lg text-left hover:bg-white/[0.08] text-indigo-300 font-bold cursor-pointer"
                  >
                    {t('nav.admin')}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNavClick('analytics')}
                    className="px-3 py-2.5 rounded-lg text-left hover:bg-white/[0.08] text-indigo-300 font-bold cursor-pointer"
                  >
                    {t('nav.analytics')}
                  </button>
                </>
              )}
            </div>

            {/* Mobile Currency Selector */}
            <div className="pt-3 border-t border-white/10 space-y-2">
              <span className="text-[10px] font-bold text-slate-300 uppercase tracking-[0.18em] block">
                Display Currency (Indicative FX)
              </span>
              <div className="flex flex-wrap gap-1.5">
                {CURRENCY_LIST.map((code) => {
                  return (
                    <button
                      key={code}
                      type="button"
                      onClick={() => onToggleCurrency(code)}
                      className={`px-3 py-2 rounded-lg text-xs font-mono font-bold border transition-colors cursor-pointer ${
                        currency === code
                          ? 'bg-gradient-to-r from-amber-400 via-yellow-500 to-amber-500 border-amber-400 text-slate-950'
                          : 'bg-white/[0.05] border-white/15 text-slate-200 hover:border-amber-500/40'
                      }`}
                    >
                      {currencyPillLabel(code)}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Mobile Contact Quick Actions */}
            <div className="pt-3 border-t border-white/10 space-y-2">
              <span className="text-[10px] font-bold text-slate-300 uppercase tracking-[0.18em] block">Global Partner Desk</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                <a
                  href="tel:+918091667890"
                  className="flex items-center gap-2 p-2.5 rounded-lg bg-amber-500/10 text-amber-200 border border-amber-500/35 font-mono font-semibold tabular-nums"
                >
                  <Phone className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>+91-8091667890</span>
                </a>
                <a
                  href="mailto:info@truedealglobal.com"
                  className="flex items-center gap-2 p-2.5 rounded-lg bg-white/[0.05] text-slate-200 border border-white/15 font-semibold"
                >
                  <Mail className="w-4 h-4 text-amber-300 shrink-0" />
                  <span className="truncate">info@truedealglobal.com</span>
                </a>
              </div>
              <a
                href="https://wa.me/918091667890?text=Hello%20TRUEDEAL%20GLOBAL%20Team,%20I%20would%20like%20information%20about%20international%20franchise%20packages."
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 p-2.5 rounded-lg bg-emerald-600/20 text-emerald-200 border border-emerald-400/40 font-semibold text-xs"
              >
                <WhatsAppIcon className="w-4 h-4 text-emerald-300 shrink-0" />
                <span>WhatsApp Business Desk (+91-8091667890)</span>
              </a>
              <p className="text-[11px] text-slate-300">
                09:00–21:00 IST | 07:30–19:30 GST | 03:30–15:30 GMT
              </p>
            </div>

            {isAuthenticatedAdmin && (
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <span className="text-xs text-slate-500">Admin Role View:</span>
                <select
                  value={userRole}
                  onChange={(e) => onChangeRole(e.target.value as UserRole)}
                  className="text-xs font-semibold bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-800 dark:text-slate-200"
                >
                  {roles.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.label}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
