import { useState, useEffect } from 'react';
import {
  ArrowRight,
  Globe,
  TrendingUp,
  Shield,
  Sparkles,
  Calculator,
  Briefcase,
  Check,
  ChevronDown,
  ChevronUp,
  Star,
  MapPin,
  ExternalLink,
  DollarSign,
  Award,
  Zap,
  Building,
  FileText,
  X,
  ShieldCheck,
  CheckCircle2,
  Copy,
  QrCode,
  Phone,
  Mail,
  CreditCard,
  Lock,
  CalendarClock,
  Landmark,
  FileSpreadsheet,
  Video
} from 'lucide-react';
import { FranchiseStorageService } from '../../services/storage';
import { calculateFeeBreakdownINR } from '../../config/complianceConfig';
import { TERRITORY_MATRIX_ROWS } from '../common/GlobalProspectusModal';
import { AnimatedBrandLogo } from '../common/AnimatedBrandLogo';
import {
  CURRENCY_LIST,
  CURRENCY_META,
  INDICATIVE_FX_NOTICE,
  formatConvertedPrice
} from '../../utils/currency';
import { Currency } from '../../types/franchise';
import { SuccessStoriesSection } from './SuccessStoriesSection';
import { CorporateVideoBriefingSection } from './CorporateVideoBriefingSection';
import { OfficialFranchiseCredentialsSection } from './OfficialFranchiseCredentialsSection';
import { TerritoryAvailabilityChecker } from './TerritoryAvailabilityChecker';
import {
  LiveBriefingStrip,
  FoundingPartnerPrivilegesSection,
  MonthlyIncomeBlueprintsSection,
  DayOneLaunchPackSection
} from './ConversionModules2027';
import {
  FranchisePlanMatcherQuiz,
  CorporateDeliverablesSection,
  PayoutLedgerVisualizerSection
} from './TrustConversionModules';
import {
  FirstClientPitchGenerator,
  ExpandableEightTierMatrix,
  CorporateLeadershipVault
} from './HighTrustConversionModules';
import { PartnerRoiCalculatorSection } from './PartnerRoiCalculatorSection';
import { OnboardingRoadmapSection } from './OnboardingRoadmapSection';
import { EcosystemExplorerSection } from './EcosystemExplorerSection';
import { ExecutiveFaqSection } from './ExecutiveFaqSection';
import { WhatsAppIcon } from '../common/WhatsAppSupportWidget';
import { useLanguage } from '../../context/LanguageContext';

interface FranchisePlansViewProps {
  currency: Currency;
  onToggleCurrency: (c: Currency) => void;
  onSelectPlan: (planId: string) => void;
  onQuickPayRazorpay?: (planId: string) => void;
  onNavigate?: (tab: string) => void;
  onOpenDiscoveryCall?: (preset?: { territory?: string; tier?: string }) => void;
  onOpenProspectus?: () => void;
}

export function FranchisePlansView({
  currency,
  onToggleCurrency,
  onSelectPlan,
  onQuickPayRazorpay,
  onNavigate,
  onOpenDiscoveryCall,
  onOpenProspectus
}: FranchisePlansViewProps) {
  const { language } = useLanguage();
  const plans = FranchiseStorageService.getPlans();
  const complianceConfig = FranchiseStorageService.getComplianceConfig();
  const [selectedPlanId, setSelectedPlanId] = useState<string>('plan_standard');
  const [filterCategory, setFilterCategory] = useState<'all' | 'starter' | 'growth' | 'authority' | 'master'>('all');
  const [razorpayStatus, setRazorpayStatus] = useState<{ configured: boolean; mode: 'test' | 'live' } | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/payments/razorpay/status?mode=config')
      .then((res) => res.json())
      .then((data) => {
        if (active && data?.config) {
          setRazorpayStatus({
            configured: Boolean(data.config.configured),
            mode: data.config.mode === 'live' ? 'live' : 'test'
          });
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  // Compliance-Safe Illustrative Partner Revenue Estimator (No Guarantee)
  type EstimatorTerritory = 'gcc' | 'na_uk' | 'india' | 'global_master';
  const [estimatorTerritory, setEstimatorTerritory] = useState<EstimatorTerritory>('gcc');
  const [cyberClients, setCyberClients] = useState<number>(2);
  const [jobsClients, setJobsClients] = useState<number>(4);
  const [visaClients, setVisaClients] = useState<number>(6);
  const [ecomClients, setEcomClients] = useState<number>(3);

  // Legal Document Preview Lightbox
  const [previewDoc, setPreviewDoc] = useState<{ title: string; image: string; desc: string } | null>(null);
  const [copiedBankField, setCopiedBankField] = useState<string | null>(null);

  // FAQ Accordion State
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);

  // Filter plans based on category
  const filteredPlans = plans.filter((p) => {
    if (filterCategory === 'starter') return p.tier === 'basic' || p.tier === 'standard';
    if (filterCategory === 'growth') return p.tier === 'corporate' || p.tier === 'platinum';
    if (filterCategory === 'authority') return p.tier === 'entrepreneur' || p.tier === 'retirement';
    if (filterCategory === 'master') return p.tier === 'enterprise' || p.tier === 'global';
    return true;
  });

  // Illustrative partner unit economics (base net margin per client in INR)
  const territoryMultipliers: Record<EstimatorTerritory, { label: string; factor: number; sharePct: number }> = {
    gcc: { label: 'GCC / Middle East Hub (Dubai / UAE)', factor: 1.45, sharePct: 45 },
    na_uk: { label: 'North America & UK Desk (USA / Canada / London)', factor: 1.65, sharePct: 50 },
    india: { label: 'India & South Asia Regional Hub', factor: 1.0, sharePct: 35 },
    global_master: { label: 'Global Master Franchise (Country Exclusive)', factor: 1.8, sharePct: 65 }
  };
  const activeTerritoryModel = territoryMultipliers[estimatorTerritory];

  const unitEconomicsINR = {
    cyber: Math.round(cyberClients * 75000 * activeTerritoryModel.factor * (activeTerritoryModel.sharePct / 100)),
    jobs: Math.round(jobsClients * 28000 * activeTerritoryModel.factor * (activeTerritoryModel.sharePct / 100)),
    visa: Math.round(visaClients * 14000 * activeTerritoryModel.factor * (activeTerritoryModel.sharePct / 100)),
    ecom: Math.round(ecomClients * 22000 * activeTerritoryModel.factor * (activeTerritoryModel.sharePct / 100))
  };
  const monthlyEarningsINR =
    unitEconomicsINR.cyber + unitEconomicsINR.jobs + unitEconomicsINR.visa + unitEconomicsINR.ecom;
  const yearlyEarningsINR = monthlyEarningsINR * 12;

  const faqs = language === 'hi' ? [
    {
      q: 'क्या भारत से बाहर का कोई व्यक्ति ट्रूडील ग्लोबल फ़्रैंचाइज़ी योजना से जुड़ सकता है?',
      a: 'हाँ, बिल्कुल! TrueDeal Global का मुख्यालय गाजियाबाद (एनसीआर), भारत में स्थित है, लेकिन हमारा फ़्रैंचाइज़ी नेटवर्क पूर्णतः अंतर्राष्ट्रीय है। हम संयुक्त राज्य अमेरिका (टेक्सास), संयुक्त अरब अमीरात (दुबई), ऑस्ट्रेलिया (मेलबर्न), कनाडा, सिंगापुर, यूके और यूरोप भर में सेवाएं प्रदान करते हैं। कोई भी व्यक्ति दुनिया में कहीं से भी जुड़ सकता है।'
    },
    {
      q: 'यूएस डॉलर (USD) चुनने पर 10% अतिरिक्त दर क्यों लागू होती है?',
      a: 'हमारा आधार फ़्रैंचाइज़ी शुल्क घरेलू भारतीय भागीदारों के लिए भारतीय रुपये (INR) में निर्धारित है। जब आप अमेरिकी डॉलर (USD) चुनते हैं, तो यह वर्तमान विदेशी मुद्रा दर पर +10% अंतर्राष्ट्रीय दर के साथ तय होता है, जिससे सीमा-पार बैंकिंग और अंतर्राष्ट्रीय नियामक अनुपालन सुचारू रूप से पूरा होता है।'
    },
    {
      q: 'ट्रूडील फ़्रैंचाइज़ी के रूप में मैं किन व्यावसायिक सेवाओं को बेच और प्रमोट कर सकता हूँ?',
      a: 'आपकी चुनी हुई योजना के आधार पर आपको 20 से 50+ बहु-उद्योग क्षेत्रों के अधिकार मिलते हैं। इनमें कस्टम वेबसाइट व ऐप डेवलपमेंट, डिजिटल मार्केटिंग व एसईओ, घरेलू व अंतर्राष्ट्रीय टूर पैकेज, वीज़ा कंसल्टेंसी, रियल एस्टेट ब्रोकरेज, ई-कॉमर्स, मीडिया व म्यूजिक रिकॉर्डिंग, और कॉलेज एडमिशन शामिल हैं।'
    },
    {
      q: 'क्या फ़्रैंचाइज़ी चलाने के लिए तकनीकी ज्ञान या पिछले अनुभव की आवश्यकता है?',
      a: 'किसी भी तकनीकी या पूर्व अनुभव की आवश्यकता नहीं है! TrueDeal Global एक संपूर्ण टर्नकी समाधान प्रदाता है। आप केवल ग्राहक पूछताछ उत्पन्न करते हैं, और हमारी विशेष बैकएंड टीम सभी प्रोजेक्ट्स को पूरा करती है। आप प्रति सप्ताह दो बार अपना कमीशन प्राप्त करते हैं।'
    },
    {
      q: 'कमीशन और रेफरल बोनस का भुगतान कितनी बार किया जाता है?',
      a: 'सभी फ़्रैंचाइज़ी कमीशन (10% से 85% तक) और 20% प्रत्यक्ष सब-फ़्रैंचाइज़ी रेफरल बोनस सप्ताह में दो बार सीधे आपके बैंक खाते में स्थानांतरित किए जाते हैं।'
    }
  ] : [
    {
      q: 'Can anyone join the TrueDeal Global Franchise Plan from outside India?',
      a: 'Absolutely! While TrueDeal Global is proudly headquartered in Ghaziabad, India, our franchise network is truly international. We cater to prospective franchisees and corporate clients in the United States, United Arab Emirates (Dubai), Australia (Melbourne), Canada (Edmonton), Singapore, United Kingdom, and across Europe. Anyone around the world can register and operate a franchise remotely or locally.'
    },
    {
      q: 'Why is there a 10% rate increase when selecting USD currency?',
      a: 'Our base franchise joining fee is denominated in Indian Rupees (INR) for domestic partners. When you select US Dollars (USD), the fee is calculated at the current live forex rate (1 USD ≈ ₹87.5) with an additional 10% international rate. This nominal markup covers multi-currency cross-border banking fees, international KYC/AML regulatory processing, foreign wire settlements, and global territory registration.'
    },
    {
      q: 'What business services can I promote and sell as a TRUEDEAL GLOBAL Franchisee?',
      a: 'Depending on your chosen package and signed Franchise Agreement, you gain commercial rights across approved service verticals including Custom Web & Mobile App Development, Digital Marketing & SEO, Domestic & International Travel Packages, Visa Documentation Assistance, Real Estate Advisory, E-Commerce Setup, Media & Video Production, Book Publishing, Corporate Events, and Education Counseling.'
    },
    {
      q: 'Does submitting an application guarantee franchise approval or fixed income?',
      a: 'No. Every franchise application undergoes manual KYC, document, and territory review by TRUEDEAL GLOBAL OPC PVT LTD. Commission rates apply strictly to verified, realized client orders under a signed Franchise Agreement; no fixed salary or guaranteed return is offered.'
    },
    {
      q: 'What is the refund and cancellation process if my application is not approved?',
      a: 'Online application submission carries ₹0 application fee. If any booking or franchise fee is paid and your application is declined by TRUEDEAL GLOBAL, or cancelled in writing prior to portal activation and agreement execution, it is handled under our published Refund Policy and processed to the original payment source within 7–10 business days upon approval.'
    }
  ];

  return (
    <div className="space-y-20 py-8 max-w-7xl mx-auto px-4 lg:px-6">
      {/* Hero Section */}
      <div className="text-center max-w-4xl mx-auto space-y-6">
        {/* Animated 3D Brand Crest Showcase (Full Uncropped Frame) */}
        <div className="flex justify-center pt-1 px-2">
          <AnimatedBrandLogo
            variant="rounded"
            fit="contain"
            glow
            className="w-full max-w-[340px] sm:max-w-[520px] lg:max-w-[600px] aspect-video"
            alt="TRUEDEAL GLOBAL Official Animated 3D Brand Crest"
          />
        </div>

        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 font-sans text-xs font-semibold uppercase tracking-[0.15em] text-indigo-700 dark:text-indigo-300 shadow-xs">
          <Globe className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
          <span>
            {language === 'hi'
              ? 'ट्रूडील ग्लोबल ओपीसी प्रा. लि. · आधिकारिक फ़्रैंचाइज़ी पोर्टल'
              : 'TRUEDEAL GLOBAL OPC PVT LTD · Official Franchise Portal'}
          </span>
        </div>

        <h1 className="font-display text-3xl sm:text-5xl lg:text-6xl font-bold leading-[1.28] sm:leading-[1.22] tracking-normal text-slate-900 dark:text-white text-center">
          {language === 'hi' ? (
            <>
              <span className="block">अपनी आधिकारिक</span>
              <span className="inline-block mt-1 pb-1.5 bg-gradient-to-r from-amber-600 via-amber-500 to-yellow-600 dark:from-amber-200 dark:via-yellow-400 dark:to-amber-500 bg-clip-text text-transparent">
                फ़्रैंचाइज़ी योजना
              </span>{' '}
              <span className="inline-block">चुनें</span>
            </>
          ) : (
            <>
              <span className="block">Global Institutional</span>
              <span className="block mt-1 sm:mt-2 pb-1.5 bg-gradient-to-r from-amber-600 via-amber-500 to-yellow-600 dark:from-amber-200 dark:via-yellow-400 dark:to-amber-500 bg-clip-text text-transparent">
                Franchise Portal
              </span>
            </>
          )}
        </h1>

        <p className="font-sans text-sm sm:text-base font-normal text-slate-700 dark:text-slate-200 leading-relaxed max-w-3xl mx-auto text-balance">
          {language === 'hi'
            ? 'पारदर्शी INR शुल्क, शून्य वार्षिक रॉयल्टी और केंद्रीकृत बैकएंड सेवा वितरण के साथ स्वीकृत बिज़नेस सेवाओं की फ़्रैंचाइज़ी साझेदारी प्राप्त करें। आवेदन के बाद मैनुअल सत्यापन और लिखित अनुबंध अनिवार्य है।'
            : 'Designed for international partners across UAE/GCC, USA, UK, Canada, Europe, and Australia. Monetize 15 interconnected TrueDeal Global portals with centralized fulfillment, zero recurring royalty, and transparent multi-currency settlement.'}
        </p>

        {/* Executive Hero Stat Callouts */}
        <div className="mx-auto grid max-w-2xl grid-cols-3 divide-x divide-amber-500/25 rounded-2xl border border-amber-500/30 bg-[#060911] px-2 py-4 sm:px-6 sm:py-5 shadow-[0_18px_50px_-20px_rgba(0,0,0,0.7)]">
          <div className="px-2 text-center">
            <div className="font-display text-2xl sm:text-3xl font-bold tracking-tight bg-gradient-to-r from-amber-200 via-yellow-400 to-amber-500 bg-clip-text text-transparent">
              15+
            </div>
            <div className="mt-1 font-sans text-[10px] sm:text-xs font-semibold uppercase tracking-[0.12em] sm:tracking-[0.15em] text-slate-200">
              {language === 'hi' ? 'ग्लोबल पोर्टल्स' : 'Global Portals'}
            </div>
          </div>
          <div className="px-2 text-center">
            <div className="font-display text-2xl sm:text-3xl font-bold tracking-tight bg-gradient-to-r from-amber-200 via-yellow-400 to-amber-500 bg-clip-text text-transparent">
              50+
            </div>
            <div className="mt-1 font-sans text-[10px] sm:text-xs font-semibold uppercase tracking-[0.12em] sm:tracking-[0.15em] text-slate-200">
              {language === 'hi' ? 'एंटरप्राइज़ सेवाएं' : 'Business Services'}
            </div>
          </div>
          <div className="px-2 text-center">
            <div className="font-display text-2xl sm:text-3xl font-bold tracking-tight tabular-nums whitespace-nowrap bg-gradient-to-r from-amber-200 via-yellow-400 to-amber-500 bg-clip-text text-transparent">
              {formatConvertedPrice(2500, currency)}
            </div>
            <div className="mt-1 font-sans text-[10px] sm:text-xs font-semibold uppercase tracking-[0.12em] sm:tracking-[0.15em] text-slate-200">
              {language === 'hi' ? 'प्रारंभिक प्रवेश' : 'Starting Entry'}
            </div>
          </div>
        </div>

        {onNavigate && (
          <div className="flex flex-wrap items-center justify-center gap-3 text-xs font-semibold">
            <button
              type="button"
              onClick={() => onNavigate('pricing')}
              className="px-4 py-2 rounded-xl bg-[#060911] dark:bg-amber-500 text-amber-200 dark:text-slate-950 border border-amber-500/40 hover:opacity-90 transition-opacity cursor-pointer"
            >
              Full Pricing &amp; Tax Schedule
            </button>
            <button
              type="button"
              onClick={() => onNavigate('franchise-terms')}
              className="px-4 py-2 rounded-xl border border-slate-300 dark:border-amber-500/25 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/[0.06] cursor-pointer"
            >
              Master Franchise Terms &amp; SLA
            </button>
            <button
              type="button"
              onClick={() => onNavigate('kyc-aml')}
              className="px-4 py-2 rounded-xl border border-slate-300 dark:border-amber-500/25 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/[0.06] cursor-pointer"
            >
              KYC/AML Compliance
            </button>
          </div>
        )}

        {/* Dual Executive Conversion CTAs + Prospectus Download */}
        <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-3 pt-1">
          {onOpenDiscoveryCall && (
            <button
              type="button"
              onClick={() => onOpenDiscoveryCall()}
              className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-amber-400 via-yellow-500 to-amber-500 hover:brightness-110 text-slate-950 text-sm font-bold tracking-wide shadow-[0_10px_30px_rgba(212,175,55,0.22)] transition-all cursor-pointer"
            >
              <CalendarClock className="w-4 h-4 shrink-0 text-slate-950" />
              <span>Schedule 1-on-1 Executive Discovery Call</span>
            </button>
          )}
          <a
            href="https://wa.me/918091667890?text=Hello%20TrueDeal%20Global%20Partner%20Desk,%20I%20am%20interested%20in%20exploring%20an%20international%20franchise."
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold tracking-wide shadow-lg transition-all cursor-pointer"
          >
            <WhatsAppIcon className="w-4 h-4 shrink-0" />
            <span>WhatsApp Business Desk</span>
          </a>
          {onOpenProspectus && (
            <button
              type="button"
              onClick={onOpenProspectus}
              className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#060911]/90 hover:bg-[#0D1322] text-[#F5D076] border border-[#D4AF37]/50 text-sm font-bold tracking-wide transition-all cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4 shrink-0 text-amber-400" />
              <span>Download 2026 Global Franchise Prospectus</span>
            </button>
          )}
        </div>

        {/* 5-Currency Switcher & Indicative FX Notice */}
        <div className="pt-2 flex flex-col items-center gap-2.5 w-full">
          <div
            role="group"
            aria-label="Choose franchise fee display currency"
            className="flex flex-wrap items-center justify-center gap-1.5 p-1.5 bg-[#060911] rounded-2xl border border-amber-500/25 shadow-lg w-full sm:w-auto"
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
                  className={`py-2 px-3.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'bg-amber-500 text-slate-950 shadow-[0_0_20px_rgba(245,158,11,0.3)]'
                      : 'text-slate-300 hover:bg-white/[0.06] hover:text-amber-200'
                  }`}
                >
                  {meta.label}
                </button>
              );
            })}
          </div>

          <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 font-medium text-center max-w-2xl">
            {INDICATIVE_FX_NOTICE}{' '}
            {currency !== 'INR' && (
              <span className="text-amber-600 dark:text-amber-300 font-semibold">
                Showing indicative {CURRENCY_META[currency].label} equivalents (base fee denominated in INR).
              </span>
            )}
          </p>
        </div>

        {/* Category Filters */}
        <div className="flex flex-wrap items-center justify-center gap-2 pt-3">
          {[
            { id: 'all', label: language === 'hi' ? 'सभी 8 आधिकारिक योजनाएं' : 'All 8 Official Plans' },
            { id: 'starter', label: language === 'hi' ? 'स्टार्टर (बेसिक व स्टैंडर्ड)' : 'Starter (Basic & Standard)' },
            { id: 'growth', label: language === 'hi' ? 'कॉर्पोरेट और प्लैटिनम' : 'Corporate & Platinum' },
            { id: 'authority', label: language === 'hi' ? 'आंत्रप्रेन्योर और उत्तराधिकार' : 'Entrepreneur & Legacy' },
            { id: 'master', label: language === 'hi' ? 'एंटरप्राइज और ग्लोबल' : 'Enterprise & Global' },
          ].map(f => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilterCategory(f.id as any)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                filterCategory === f.id
                  ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 bg-slate-100/70 dark:bg-slate-800/50'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Official Razorpay Online Payment Gateway Strip */}
        <div className="mt-4 p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-indigo-600/10 via-sky-500/10 to-emerald-500/10 dark:from-indigo-950/60 dark:via-slate-900 dark:to-emerald-950/40 border border-indigo-200 dark:border-indigo-800/80 flex flex-col md:flex-row items-center justify-between gap-4 text-left shadow-xs">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0 shadow-sm">
              <CreditCard className="w-5 h-5" />
            </div>
            <div className="space-y-0.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-black text-slate-900 dark:text-white">
                  Razorpay Standard Web Checkout Enabled
                </span>
                <span
                  className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded uppercase ${
                    razorpayStatus?.mode === 'live'
                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                      : 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300'
                  }`}
                >
                  {razorpayStatus?.configured
                    ? razorpayStatus.mode === 'live'
                      ? 'LIVE GATEWAY ACTIVE'
                      : 'TEST MODE ACTIVE'
                    : 'RAZORPAY SECURED'}
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                Pay securely via <strong>UPI, Debit/Credit Cards, NetBanking &amp; Wallets</strong> powered by official Razorpay
                Checkout with server-side HMAC-SHA256 verification and instant receipt generation.
              </p>
            </div>
          </div>
          {onQuickPayRazorpay && (
            <button
              type="button"
              onClick={() => onQuickPayRazorpay(selectedPlanId || 'plan_standard')}
              className="w-full md:w-auto shrink-0 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Pay Now via Razorpay</span>
            </button>
          )}
        </div>
      </div>

      {/* Module A: Live Founder Discovery Briefing Seat Reservation Strip */}
      <LiveBriefingStrip />

      {/* Official Corporate & Franchise Video Briefing Section */}
      <CorporateVideoBriefingSection />

      {/* Module B: New Year 2027 Founding Partner Privileges (First 100 Territories) */}
      <FoundingPartnerPrivilegesSection />

      {/* Module 1: Live Global Territory Availability Checker */}
      <TerritoryAvailabilityChecker
        onScrollToPlans={() =>
          document.getElementById('plans-catalog')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
        }
      />

      {/* Module 2: Interactive Partner Commission & ROI Calculator */}
      <PartnerRoiCalculatorSection
        currency={currency}
        onScrollToPlans={() =>
          document.getElementById('plans-catalog')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
        }
      />

      {/* Module 3: Streamlined 3-Step 48-Hour Partner Onboarding Roadmap */}
      <OnboardingRoadmapSection
        currency={currency}
        onScrollToPlans={() =>
          document.getElementById('plans-catalog')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
        }
      />

      {/* Module C: 3 Real Monthly Income & Profit Blueprints */}
      <MonthlyIncomeBlueprintsSection currency={currency} />

      {/* Interactive 30-Second Franchise Plan Matcher Quiz */}
      <FranchisePlanMatcherQuiz
        currency={currency}
        plans={plans}
        onSelectPlan={(planId) => {
          setSelectedPlanId(planId);
          onSelectPlan(planId);
        }}
      />

      {/* 8 Official TrueDeal Global Franchise Plan Cards Grid - Perfectly Justified for Mobile, Tablet, Laptop, and Desktop */}
      <div id="plans-catalog" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch scroll-mt-24">
        {filteredPlans.map((plan) => {
          const isSelected = selectedPlanId === plan.id;
          const displayPrice = formatConvertedPrice(plan.priceINR, currency);
          const altPrice =
            currency === 'INR'
              ? formatConvertedPrice(plan.priceINR, 'USD', { includeCode: true })
              : `₹${plan.priceINR.toLocaleString('en-IN')} INR`;

          return (
            <div
              key={plan.id}
              className={`relative flex flex-col justify-between p-6 rounded-2xl border-t-4 ${plan.color || 'border-indigo-600'} bg-white dark:bg-[#002244] border-x border-b border-slate-200 dark:border-white/10 shadow-lg hover:-translate-y-1.5 transition-all duration-300 group`}
            >
              {plan.label && (
                <div className={`absolute -top-3.5 left-1/2 -translate-x-1/2 ${plan.labelColor || 'bg-indigo-600'} text-white text-[10px] font-extrabold uppercase px-3.5 py-1 rounded-full shadow-md whitespace-nowrap tracking-wider`}>
                  {plan.label}
                </div>
              )}

              <div>
                {/* Header */}
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-2 mt-1">
                  <span className="font-bold text-indigo-600 dark:text-indigo-400">{plan.badge}</span>
                  <span className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400">{plan.validity}</span>
                </div>

                <h3 className="font-sans text-xl font-semibold text-slate-900 dark:text-white mb-1.5">
                  {plan.title}
                </h3>
                <p className="font-sans text-sm font-normal text-slate-600 dark:text-slate-200 mb-4 min-h-[40px] leading-relaxed">
                  {plan.subtitle}
                </p>

                {/* Price Display */}
                <div className="p-3.5 bg-slate-50 dark:bg-white/5 rounded-xl border border-slate-100 dark:border-white/10 mb-4 space-y-1">
                  <span className="text-[10px] text-slate-500 dark:text-gray-400 uppercase tracking-wider block font-semibold">
                    {language === 'hi' ? 'फ़्रैंचाइज़ी प्रवेश शुल्क' : 'Franchise Joining Fee'}
                  </span>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="text-2xl sm:text-[26px] font-bold font-mono tabular-nums whitespace-nowrap text-slate-900 dark:text-white">
                      {displayPrice}
                    </span>
                    <span className="text-[11px] text-slate-600 dark:text-slate-300 font-mono tabular-nums whitespace-nowrap">
                      {altPrice}
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-gray-400 flex items-center justify-between pt-1">
                    <span>
                      {currency === 'INR'
                        ? calculateFeeBreakdownINR(plan.priceINR, complianceConfig).isGstPendingConfirmation
                          ? 'One-time INR fee (GST TBC)'
                          : calculateFeeBreakdownINR(plan.priceINR, complianceConfig).gstLabel
                        : INDICATIVE_FX_NOTICE}
                    </span>
                  </div>
                </div>

                {/* Highlights */}
                <div className="space-y-2 mb-5 text-xs">
                  <div className="p-2.5 bg-slate-100/70 dark:bg-[#001a33] rounded-lg space-y-1">
                    <div className="flex justify-between">
                      <span className="text-slate-500 dark:text-gray-400">{language === 'hi' ? 'कमीशन दर:' : 'Commission:'}</span>
                      <span className="font-bold text-emerald-600 dark:text-emerald-400">{plan.commissionRate}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500 dark:text-gray-400">{language === 'hi' ? 'रेफरल बोनस:' : 'Referral Bonus:'}</span>
                      <span className="font-bold text-indigo-600 dark:text-indigo-300">{plan.referralBonus}</span>
                    </div>
                  </div>

                  <span className="text-[11px] font-bold text-slate-500 dark:text-gray-300 uppercase tracking-wider block pt-2">
                    {language === 'hi' ? 'शामिल विशेषताएं:' : 'Included Features:'}
                  </span>
                  <ul className="space-y-1.5 text-slate-700 dark:text-slate-200">
                    {plan.features.map((feat, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-xs">
                        <Check className="w-3.5 h-3.5 text-emerald-500 dark:text-emerald-400 shrink-0 mt-0.5" />
                        <span className="leading-tight">{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Pay-First Checkout & VIP Master Founder Call Buttons */}
              <div className="pt-2 space-y-2">
                {(() => {
                  const isMasterTier =
                    plan.tier === 'entrepreneur' ||
                    plan.tier === 'retirement' ||
                    plan.tier === 'enterprise' ||
                    plan.tier === 'global' ||
                    plan.priceINR >= 99999;
                  return isMasterTier ? (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedPlanId(plan.id);
                          if (onQuickPayRazorpay) {
                            onQuickPayRazorpay(plan.id);
                          } else {
                            onSelectPlan(plan.id);
                          }
                        }}
                        className={`w-full py-2.5 px-4 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-2 shadow-sm text-white ${
                          plan.btnColor || 'bg-amber-600'
                        } hover:brightness-110 active:scale-[0.98] cursor-pointer`}
                      >
                        <Lock className="w-3.5 h-3.5" />
                        <span>{language === 'hi' ? 'ऑनलाइन भुगतान करें' : 'Pay Online Now'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedPlanId(plan.id);
                          if (onOpenDiscoveryCall) {
                            onOpenDiscoveryCall({
                              tier: `${plan.title} (₹${plan.priceINR.toLocaleString('en-IN')})`
                            });
                          } else {
                            onSelectPlan(plan.id);
                          }
                        }}
                        className="w-full py-2 px-3 text-[11px] font-bold rounded-xl border border-amber-500/50 bg-amber-500/10 text-amber-800 dark:text-[#F5D076] hover:bg-amber-500/20 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <CalendarClock className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          {language === 'hi'
                            ? 'क्षेत्र आरक्षित करें व कॉल बुक करें'
                            : 'Reserve Territory & Book Founder Call'}
                        </span>
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedPlanId(plan.id);
                          if (onQuickPayRazorpay) {
                            onQuickPayRazorpay(plan.id);
                          } else {
                            onSelectPlan(plan.id);
                          }
                        }}
                        className={`w-full py-2.5 px-4 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-2 shadow-sm text-white ${
                          plan.btnColor || 'bg-indigo-600'
                        } hover:brightness-110 active:scale-[0.98] cursor-pointer`}
                      >
                        <Lock className="w-3.5 h-3.5" />
                        <span>
                          {language === 'hi'
                            ? 'भुगतान करें व डैशबोर्ड खोलें →'
                            : 'Pay Now & Unlock Dashboard →'}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedPlanId(plan.id);
                          onSelectPlan(plan.id);
                        }}
                        className="w-full py-1.5 px-3 text-[11px] font-semibold rounded-xl border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.06] transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <span>{language === 'hi' ? 'पूर्ण आवेदन फ़ॉर्म भरें' : 'Or Submit Full Application'}</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </>
                  );
                })()}
              </div>
            </div>
          );
        })}
      </div>

      {/* Expandable Compare All 8 Lifetime Franchise Tiers Matrix */}
      <ExpandableEightTierMatrix
        plans={plans}
        currency={currency}
        onSelectPlan={(planId) => {
          setSelectedPlanId(planId);
          onSelectPlan(planId);
        }}
      />

      {/* Module D: Day-1 Partner Launch Pack & Corporate Deal-Closing Support */}
      <DayOneLaunchPackSection />

      {/* Official Franchise Credentials & Certificate of Appointment */}
      <OfficialFranchiseCredentialsSection
        onNavigate={onNavigate}
        onSelectApply={() => onSelectPlan(selectedPlanId || 'plan_standard')}
      />

      {/* 2. Global Franchise Expansion Models (Ultra-Luxury Obsidian & Metallic Gold) */}
      <section
        id="global-expansion"
        className="relative overflow-hidden rounded-3xl border border-amber-500/25 border-t-amber-400/50 bg-[radial-gradient(ellipse_at_top,rgba(245,158,11,0.12),transparent_55%),#060911] p-6 text-slate-100 shadow-2xl sm:p-10 lg:p-12 scroll-mt-24"
      >

        <div className="relative z-10 max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/35 bg-amber-500/10 px-3.5 py-1 font-sans text-xs font-semibold uppercase tracking-[0.15em] text-amber-300">
            <Globe className="h-3.5 w-3.5 text-amber-400 shrink-0" />
            <span>UAE / GCC · USA · UK · Canada · Europe · Australia</span>
          </div>
          <h2 className="font-display text-2xl font-bold leading-[1.28] tracking-normal text-white sm:text-4xl [text-wrap:balance]">
            Global Franchise{' '}
            <span className="inline-block pb-1 bg-gradient-to-r from-amber-200 via-yellow-400 to-amber-500 bg-clip-text text-transparent">
              Expansion Models
            </span>
          </h2>
          <p className="font-sans text-sm font-normal leading-relaxed text-slate-200 sm:text-base">
            Structured territory partnerships built for international investors, B2B consultancies, and regional operators seeking centralized fulfillment from TRUEDEAL GLOBAL OPC PVT LTD.
          </p>
        </div>

        <div className="relative z-10 mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {[
            {
              title: 'GCC & Middle East (Dubai / UAE Hub)',
              region: 'UAE, Saudi Arabia, Qatar, Oman, Kuwait & Bahrain',
              tierPreset: 'GCC & Middle East Hub (Dubai / UAE)',
              summary:
                'High-margin B2B cybersecurity consulting, executive overseas recruitment, visa & corporate setup services.',
              highlights: [
                'Enterprise VAPT & Cloud Security Advisory',
                'Executive Overseas Recruitment Desk',
                'Corporate Setup, Visa & Licensing Support'
              ],
              settlement: 'AED / USD SWIFT Wire & Corporate Invoice'
            },
            {
              title: 'North America & UK (USA, Canada, London)',
              region: 'United States, Canada, United Kingdom & Western Europe',
              tierPreset: 'North America & UK Partner Desk',
              summary:
                'White-label IT & SOC subcontracting, 3D branding/digital marketing, and cross-border B2B commerce.',
              highlights: [
                'White-Label IT Engineering & SOC Delivery',
                '3D Branding, AI Voice & Performance Marketing',
                'Cross-Border B2B Wholesale & D2C Commerce'
              ],
              settlement: 'USD / GBP / EUR Card & International Wire'
            },
            {
              title: 'Global Master Franchise (Country / Regional Exclusivity)',
              region: 'Full Country or Multi-Region Exclusive Rights',
              tierPreset: 'Global Master Franchise (Country / Regional)',
              summary:
                'Full territorial rights across all 15 TrueDeal Global portals with dedicated onboarding and central backend fulfillment.',
              highlights: [
                'Exclusive Rights Across All 15 Group Portals',
                'Sub-Franchise Licensing & Partner Network',
                'Dedicated Executive Onboarding & Central Delivery'
              ],
              settlement: `Indicative Entry: ${formatConvertedPrice(999999, currency, { includeCode: true })}`
            }
          ].map((model) => (
            <div
              key={model.title}
              className="group flex flex-col justify-between rounded-2xl border border-amber-500/20 bg-white/[0.03] p-6 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1.5 hover:border-amber-400/60 hover:bg-white/[0.055] hover:shadow-[0_20px_45px_-15px_rgba(245,158,11,0.22)]"
            >
              <div>
                <div className="text-[11px] font-semibold text-amber-300">{model.region}</div>
                <h3 className="mt-2 text-lg font-bold tracking-tight text-white">{model.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-slate-300">{model.summary}</p>
                <ul className="mt-5 space-y-2 text-xs text-slate-200">
                  {model.highlights.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 space-y-3 border-t border-white/10 pt-4">
                <div className="text-[11px] font-mono text-slate-400">{model.settlement}</div>
                <button
                  type="button"
                  onClick={() =>
                    onOpenDiscoveryCall
                      ? onOpenDiscoveryCall({ territory: model.region, tier: model.tierPreset })
                      : onSelectPlan('plan_global')
                  }
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-2.5 text-xs font-bold text-amber-300 transition-all hover:border-amber-400 hover:bg-amber-500 hover:text-slate-950"
                >
                  <Video className="h-3.5 w-3.5" />
                  <span>Schedule Executive Call</span>
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* International Payment & Settlement Options Strip */}
        <div className="relative z-10 mt-8 grid grid-cols-1 gap-3 border-t border-white/10 pt-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: Landmark, title: 'SWIFT / International Wire', desc: 'Direct cross-border transfer to corporate bank account' },
            { icon: FileSpreadsheet, title: 'Corporate Invoice Billing', desc: 'Proforma & tax invoices issued for legal entities' },
            { icon: CreditCard, title: 'International Cards', desc: 'Major global credit & debit card settlement support' },
            { icon: ShieldCheck, title: 'Bank of Baroda Corporate A/C', desc: 'Verified domestic NEFT, IMPS, RTGS & Razorpay INR' }
          ].map((rail) => (
            <div
              key={rail.title}
              className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/[0.025] p-3.5"
            >
              <rail.icon className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
              <div>
                <div className="text-xs font-bold text-white">{rail.title}</div>
                <div className="mt-0.5 text-[11px] leading-snug text-slate-400">{rail.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3.5. Interactive 15-Portal Ecosystem & Territory Exclusivity Matrix */}
      <section className="rounded-3xl border border-[#D4AF37]/25 bg-[#060911] p-6 text-slate-100 shadow-2xl space-y-10 sm:p-8 lg:p-10">
        {/* Interactive 15-Portal Global Ecosystem & Partner Revenue Explorer */}
        <EcosystemExplorerSection
          onOpenFullEcosystem={onNavigate ? () => onNavigate('ecosystem') : undefined}
        />

        {/* Territory Rights & Tier Comparison Matrix */}
        <div className="space-y-4 border-t border-white/10 pt-8">
          <div className="space-y-1">
            <div className="font-sans text-xs font-semibold uppercase tracking-[0.15em] text-[#D4AF37]">
              Institutional Comparison
            </div>
            <h3 className="font-sans text-xl font-semibold tracking-tight text-white sm:text-2xl">
              Territory Rights &amp; Tier Comparison Matrix
            </h3>
            <p className="text-xs text-slate-400">
              Compare white-label authority, account governance, inbound lead routing, and cross-border SWIFT billing across all four partner tiers.
            </p>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-[#D4AF37]/25 bg-white/[0.02]">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-[#D4AF37]/25 bg-[#0d1424] text-[11px] font-bold uppercase tracking-wider text-[#F5D076]">
                  <th className="px-4 py-3.5">Capability / Governance</th>
                  <th className="px-4 py-3.5">Entry / Digital<span className="block font-mono text-[10px] font-normal text-slate-400">₹2,500 – ₹4,999</span></th>
                  <th className="px-4 py-3.5">Regional / City<span className="block font-mono text-[10px] font-normal text-slate-400">₹14,999 – ₹49,999</span></th>
                  <th className="px-4 py-3.5">National Master<span className="block font-mono text-[10px] font-normal text-slate-400">₹99,999 – ₹4,99,999</span></th>
                  <th className="px-4 py-3.5 text-white">Global Plan<span className="block font-mono text-[10px] font-normal text-amber-300">{formatConvertedPrice(999999, currency)}</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] text-xs text-slate-300">
                {TERRITORY_MATRIX_ROWS.map((row) => (
                  <tr key={row.feature} className="transition-colors hover:bg-white/[0.02]">
                    <td className="px-4 py-3 font-semibold text-white whitespace-nowrap">{row.feature}</td>
                    <td className="px-4 py-3">{row.entry}</td>
                    <td className="px-4 py-3">{row.regional}</td>
                    <td className="px-4 py-3">{row.national}</td>
                    <td className="px-4 py-3 font-semibold text-[#F5D076]">{row.global}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Interactive First-Client WhatsApp Pitch Generator */}
      <FirstClientPitchGenerator
        onActivateLicense={() => {
          onSelectPlan(selectedPlanId || 'plan_standard');
        }}
      />

      {/* Inside the Corporate Desk: Sample Client Deliverables (4-Column Specimen Grid) */}
      <CorporateDeliverablesSection />

      {/* Transparent Twice-Weekly IMPS & SWIFT Payout Ledger Visualizer */}
      <PayoutLedgerVisualizerSection currency={currency} />

      {/* 4. Compliance-Safe Illustrative Partner Commission Simulator */}
      <div
        id="calculator"
        className="rounded-3xl border border-[#D4AF37]/30 bg-[#060911] p-5 text-slate-100 shadow-2xl space-y-8 sm:p-8 lg:p-10 scroll-mt-24"
      >
        <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-6 md:flex-row md:items-center">
          <div>
            <div className="mb-1 inline-flex items-center gap-2 font-sans text-xs font-semibold uppercase tracking-[0.15em] text-[#D4AF37]">
              <Calculator className="h-4 w-4" />
              <span>Unit Economics Simulator</span>
            </div>
            <h2 className="font-display text-2xl font-bold leading-[1.28] tracking-normal text-white sm:text-4xl">
              Illustrative Partner{' '}
              <span className="inline-block pb-1 bg-gradient-to-r from-amber-200 via-yellow-400 to-amber-500 bg-clip-text text-transparent">
                Commission Simulator
              </span>
            </h2>
            <p className="mt-1 max-w-2xl font-sans text-sm font-normal text-slate-200 sm:text-base leading-relaxed">
              Adjust monthly deals closed across Cybersecurity, Overseas Recruitment, Visa Consulting, and E-Commerce to model illustrative partner margin.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start md:self-auto">
            <div className="rounded-xl border border-[#D4AF37]/30 bg-white/[0.04] px-3.5 py-2 text-xs font-bold text-amber-300 font-mono">
              {CURRENCY_META[currency].label}
            </div>
            {onOpenProspectus && (
              <button
                type="button"
                onClick={onOpenProspectus}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-amber-500 px-3.5 py-2 text-xs font-bold text-slate-950 transition-colors hover:bg-amber-400 whitespace-nowrap"
              >
                <FileSpreadsheet className="h-3.5 w-3.5" />
                <span>2026 Prospectus</span>
              </button>
            )}
          </div>
        </div>

        {/* Territory Selector */}
        <div className="space-y-2.5">
          <div className="text-xs font-semibold text-slate-300">Select Territory Type</div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {(
              [
                { id: 'gcc', label: 'GCC / Middle East Hub' },
                { id: 'na_uk', label: 'North America / UK Desk' },
                { id: 'india', label: 'India / South Asia Hub' },
                { id: 'global_master', label: 'Global Master Territory' }
              ] as { id: EstimatorTerritory; label: string }[]
            ).map((opt) => {
              const active = estimatorTerritory === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setEstimatorTerritory(opt.id)}
                  className={`cursor-pointer rounded-xl border px-3.5 py-2.5 text-left text-xs font-bold transition-all ${
                    active
                      ? 'border-amber-400 bg-amber-500 text-slate-950 shadow-[0_0_18px_rgba(245,158,11,0.28)]'
                      : 'border-white/15 bg-white/[0.03] text-slate-300 hover:border-amber-500/40 hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-3">
          {/* 4 Vertical Volume Sliders */}
          <div className="space-y-5 lg:col-span-2">
            {[
              {
                label: 'Cybersecurity Clients (VAPT / SOC Advisory)',
                value: cyberClients,
                setter: setCyberClients,
                max: 15,
                amount: unitEconomicsINR.cyber
              },
              {
                label: 'Overseas Jobs Placements (Executive Recruitment)',
                value: jobsClients,
                setter: setJobsClients,
                max: 25,
                amount: unitEconomicsINR.jobs
              },
              {
                label: 'Visa & Immigration Files (Work / Business Permits)',
                value: visaClients,
                setter: setVisaClients,
                max: 40,
                amount: unitEconomicsINR.visa
              },
              {
                label: 'E-Commerce Orders & Storefront Accounts',
                value: ecomClients,
                setter: setEcomClients,
                max: 30,
                amount: unitEconomicsINR.ecom
              }
            ].map((slider) => (
              <div key={slider.label}>
                <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-slate-200">{slider.label}</span>
                  <div className="flex items-center gap-3 font-mono tabular-nums">
                    <span className="text-amber-300">{slider.value}/mo</span>
                    <span className="text-slate-400">
                      {formatConvertedPrice(slider.amount, currency)}
                    </span>
                  </div>
                </div>
                <input
                  type="range"
                  min={0}
                  max={slider.max}
                  value={slider.value}
                  onChange={(e) => slider.setter(parseInt(e.target.value, 10) || 0)}
                  className="w-full cursor-pointer accent-amber-500"
                />
              </div>
            ))}
          </div>

          {/* Projection Summary Card */}
          <div className="space-y-5 rounded-2xl border border-amber-500/30 bg-white/[0.04] p-6 text-center backdrop-blur-xl">
            <span className="block text-[11px] font-bold uppercase tracking-widest text-amber-400">
              Illustrative Projection
            </span>

            <div>
              <span className="mb-1 block text-[11px] text-slate-400">
                Estimated Monthly Partner Margin
              </span>
              <span className="block font-mono text-3xl font-black tabular-nums text-white sm:text-4xl">
                {formatConvertedPrice(monthlyEarningsINR, currency)}
              </span>
            </div>

            <div className="border-t border-white/10 pt-3">
              <span className="mb-1 block text-[11px] text-slate-400">
                Annualized Illustrative Run Rate
              </span>
              <span className="block font-mono text-xl font-bold tabular-nums text-amber-300 sm:text-2xl">
                {formatConvertedPrice(yearlyEarningsINR, currency)}
              </span>
            </div>

            <div className="space-y-2 pt-1">
              <button
                type="button"
                onClick={() =>
                  onOpenDiscoveryCall
                    ? onOpenDiscoveryCall({ territory: activeTerritoryModel.label })
                    : onSelectPlan('plan_global')
                }
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-xs font-bold text-slate-950 transition-all hover:bg-amber-400"
              >
                <CalendarClock className="h-3.5 w-3.5" />
                <span>Review Economics on Call</span>
              </button>
              {currency !== 'INR' && (
                <p className="text-[10px] text-slate-400">{INDICATIVE_FX_NOTICE}</p>
              )}
            </div>
          </div>
        </div>

        {/* Mandatory Compliance Disclaimer Directly Below Calculator */}
        <div className="flex flex-col gap-2 rounded-xl border border-amber-500/25 bg-amber-500/[0.06] p-4 text-xs leading-relaxed text-amber-100/90 sm:flex-row sm:items-center sm:justify-between">
          <p>
            Figures shown are illustrative unit-economics projections based on active service margins and do not constitute guaranteed earnings. Actual results vary by territory, execution, and market demand.
          </p>
          {onNavigate && (
            <button
              type="button"
              onClick={() => onNavigate('earnings-disclosure')}
              className="shrink-0 cursor-pointer whitespace-nowrap font-semibold text-amber-300 underline hover:text-amber-200"
            >
              Earnings &amp; Risk Disclosure
            </button>
          )}
        </div>
      </div>

      {/* 20+ High-Demand Multi-Industry Services */}
      <div className="p-8 sm:p-10 bg-[#001a33] text-white rounded-3xl shadow-xl border border-white/10 space-y-8">
        <div className="max-w-3xl space-y-2">
          <div className="inline-flex items-center gap-2 font-sans text-xs font-semibold text-amber-400 uppercase tracking-[0.15em]">
            <Briefcase className="w-4 h-4" />
            <span>Multi-Industry Portfolio</span>
          </div>
          <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-white">
            One TrueDeal Franchise · 20+ Business Verticals to Monetize
          </h2>
          <p className="font-sans text-sm sm:text-base font-normal text-slate-200 leading-relaxed">
            TrueDeal Global franchisees can sell and earn commissions across multiple high-demand industries without needing prior technical expertise. Our backend teams execute the deliverables while you earn twice-weekly payouts.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
          {[
            { title: 'Web Development & IT', desc: 'Custom Websites, Mobile Apps & ERP' },
            { title: 'Digital Marketing & SEO', desc: 'Social Media, Ads, Content & PR' },
            { title: 'Tours, Travel & Visas', desc: 'Domestic & International Packages' },
            { title: 'Real Estate Advisory', desc: 'Commercial & Residential Services' },
            { title: 'Import & Export Support', desc: 'B2B Sourcing & Trade Facilitation' },
            { title: 'Education & Admissions', desc: 'School & University Counseling' },
            { title: 'Photography & Shoot', desc: 'Studio Production & Video Editing' },
            { title: 'Media & Audio Studio', desc: 'Corporate Audio & Brand Production' },
            { title: 'E-Commerce Setup', desc: 'Online Storefronts & Catalog Ops' },
            { title: 'Book Publishing', desc: 'Editorial, Print & ISBN Support' },
            { title: 'Hospitality & Events', desc: 'Corporate Conferences & Events' },
            { title: 'Job Consultancy & HR', desc: 'Recruitment & Placement Solutions' }
          ].map((srv, idx) => (
            <div key={idx} className="p-4 bg-white/5 border border-white/10 rounded-xl space-y-1 hover:bg-white/10 transition-colors">
              <div className="font-bold text-amber-300 text-xs">{srv.title}</div>
              <div className="text-[11px] text-gray-300 leading-tight">{srv.desc}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Global Offices Presence */}
      <div className="p-8 sm:p-10 bg-slate-100 dark:bg-[#002244] rounded-3xl border border-slate-200 dark:border-white/10 shadow-lg space-y-6">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <div className="inline-flex items-center gap-2 font-sans text-xs font-semibold text-indigo-600 dark:text-indigo-400 uppercase tracking-[0.15em]">
            <Building className="w-4 h-4" />
            <span>Worldwide Corporate Footprint</span>
          </div>
          <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
            Headquartered in India · Operating Across 6 Countries
          </h2>
          <p className="font-sans text-sm sm:text-base font-normal text-slate-600 dark:text-slate-200 leading-relaxed">
            TrueDeal Global operates physical headquarters and international representation desks to support partners worldwide.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 text-center">
          {[
            { city: 'Ghaziabad, India', label: 'Global Corporate HQ', flag: '🇮🇳' },
            { city: 'Mumbai & Delhi', label: 'Zonal Regional Desks', flag: '🇮🇳' },
            { city: 'Dubai, UAE', label: 'Middle East Hub', flag: '🇦🇪' },
            { city: 'Melbourne, Australia', label: 'APAC Operations', flag: '🇦🇺' },
            { city: 'Texas, USA', label: 'North America Desk', flag: '🇺🇸' },
            { city: 'Edmonton & Singapore', label: 'Cross-Border Partners', flag: '🇨🇦' }
          ].map((loc, idx) => (
            <div key={idx} className="p-4 bg-white dark:bg-white/5 rounded-2xl border border-slate-200 dark:border-white/10 shadow-xs space-y-1">
              <span className="text-2xl block">{loc.flag}</span>
              <span className="font-bold text-xs text-slate-900 dark:text-white block">{loc.city}</span>
              <span className="text-[10px] text-slate-500 dark:text-gray-400 block">{loc.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Executive Franchise & Payout FAQ Accordion */}
      <ExecutiveFaqSection />

      {/* Instant Consultation & Direct Advisory Lounge */}
      <div className="relative overflow-hidden max-w-7xl mx-auto rounded-3xl border border-amber-500/30 border-t-amber-400/55 bg-[radial-gradient(circle_at_right,rgba(245,158,11,0.10),transparent_45%),linear-gradient(135deg,#0B1120,#060911,#0F172A)] p-8 md:p-12 shadow-[0_20px_60px_rgba(0,0,0,0.65)]">

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* LEFT COLUMN: Editorial Headline & Advisory Summary */}
          <div className="lg:col-span-6 space-y-4 text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 font-sans text-xs font-semibold tracking-[0.15em] uppercase sm:whitespace-nowrap">
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse shrink-0" />
              <span>Direct Franchise Support &amp; WhatsApp Desk</span>
            </div>

            <h3 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-white leading-tight max-w-lg text-balance">
              Need Guidance Choosing Your Franchise Plan?
            </h3>

            <p className="font-sans text-slate-200 font-normal text-sm sm:text-base leading-relaxed max-w-xl">
              Connect directly with our senior corporate advisory team via WhatsApp, executive
              discovery call, phone, or email. Our global desk typically responds within 5 minutes.
            </p>
          </div>

          {/* RIGHT COLUMN: Symmetrical 2x2 Executive Action Grid */}
          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {/* 1. Primary Gold Button: Schedule 1-on-1 Discovery Call */}
            <button
              type="button"
              onClick={() => (onOpenDiscoveryCall ? onOpenDiscoveryCall() : onNavigate?.('contact'))}
              className="w-full min-h-[48px] flex items-center justify-center gap-2.5 bg-gradient-to-r from-amber-400 via-yellow-500 to-amber-500 text-slate-950 font-bold tracking-wide text-sm rounded-xl px-5 py-3.5 shadow-lg hover:brightness-110 transition-all cursor-pointer text-center"
            >
              <CalendarClock className="w-4 h-4 shrink-0" />
              <span>Schedule 1-on-1 Discovery Call</span>
            </button>

            {/* 2. Primary WhatsApp Button */}
            <a
              href="https://wa.me/918091667890"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full flex items-center justify-center gap-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold tracking-wide text-sm rounded-xl px-5 py-3.5 shadow-lg transition-all text-center"
            >
              <WhatsAppIcon className="w-4 h-4 shrink-0 text-white" />
              <span>WhatsApp Business Desk</span>
            </a>

            {/* 3. Direct Phone Pill Card (Official Number) */}
            <a
              href="tel:+918091667890"
              className="w-full flex items-center gap-3.5 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-amber-500/40 rounded-xl px-4 py-3 text-white transition-all group"
            >
              <div className="w-9 h-9 rounded-lg bg-amber-500/15 border border-amber-500/30 flex items-center justify-center shrink-0">
                <Phone className="w-4 h-4 text-amber-400" />
              </div>
              <div className="min-w-0 text-left">
                <span className="block font-mono font-bold text-sm text-white group-hover:text-amber-200 transition-colors tabular-nums truncate">
                  +91-8091667890
                </span>
                <span className="block text-[11px] text-slate-400 font-medium">
                  Instant Corporate Desk
                </span>
              </div>
            </a>

            {/* 4. Official Email Pill Card */}
            <a
              href="mailto:info@truedealglobal.com"
              className="w-full flex items-center gap-3.5 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-amber-500/40 rounded-xl px-4 py-3 text-white transition-all group"
            >
              <div className="w-9 h-9 rounded-lg bg-amber-500/15 border border-amber-500/30 flex items-center justify-center shrink-0">
                <Mail className="w-4 h-4 text-amber-300" />
              </div>
              <div className="min-w-0 text-left">
                <span className="block font-bold text-sm text-white group-hover:text-amber-200 transition-colors truncate">
                  info@truedealglobal.com
                </span>
                <span className="block text-[11px] text-slate-400 font-medium">
                  Corporate &amp; Master Inquiries
                </span>
              </div>
            </a>
          </div>
        </div>
      </div>

      {/* Transparent 5-Stage Onboarding Workflow */}
      <SuccessStoriesSection
        currency={currency}
        onSelectPlan={onSelectPlan}
        onNavigate={onNavigate}
      />

      {/* Verified Legal Documents, Certificates & Corporate Banking Showcase */}
      <div className="space-y-8">
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
            <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>Official Government Registrations & Verified Compliance</span>
          </div>
          <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
            Company Legals, Certificates &amp; Banking Credentials
          </h2>
          <p className="font-sans text-sm sm:text-base font-normal text-slate-600 dark:text-slate-200 leading-relaxed">
            TrueDeal Global operates under full statutory registration with the Ministry of Corporate Affairs (MCA), DPIIT Startup India, and MSME Government of India. Click any document below to inspect in high resolution.
          </p>
        </div>

        {/* Official Bank Account & QR Code Banner */}
        <div className="p-6 sm:p-8 bg-gradient-to-r from-orange-500/10 via-amber-500/10 to-indigo-500/10 dark:from-orange-950/40 dark:via-amber-950/30 dark:to-indigo-950/40 rounded-3xl border border-orange-200 dark:border-orange-800/60 shadow-lg">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
            <div className="space-y-3 max-w-xl text-center lg:text-left">
              <div className="inline-flex items-center gap-2 text-xs font-bold text-orange-600 dark:text-orange-400 uppercase tracking-wider">
                <Building className="w-4 h-4" />
                <span>Official Corporate Current Account</span>
              </div>
              <h3 className="text-2xl font-black text-slate-900 dark:text-slate-100">
                TRUEDEAL GLOBAL OPC PVT LTD
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                Online franchise package payments are processed securely via our official <strong>Razorpay Standard Web Checkout</strong>{' '}
                (UPI, Cards, NetBanking, Wallets) with server-side HMAC verification, or via direct transfer to our verified Bank of Baroda corporate current account.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs text-left">
                <div className="p-3 bg-white dark:bg-slate-900/80 rounded-xl border border-orange-200/80 dark:border-slate-800">
                  <span className="text-[10px] text-slate-400 block font-medium">Bank Name:</span>
                  <span className="font-bold text-slate-900 dark:text-slate-100 text-sm">BANK OF BARODA</span>
                </div>
                <div className="p-3 bg-white dark:bg-slate-900/80 rounded-xl border border-orange-200/80 dark:border-slate-800">
                  <span className="text-[10px] text-slate-400 block font-medium">Account Type:</span>
                  <span className="font-bold text-orange-600 dark:text-orange-400 text-sm">CURRENT ACCOUNT</span>
                </div>
                <div className="p-3 bg-white dark:bg-slate-900/80 rounded-xl border border-orange-200/80 dark:border-slate-800">
                  <span className="text-[10px] text-slate-400 block font-medium">Account Number:</span>
                  <div className="flex items-center justify-between font-mono font-bold text-slate-900 dark:text-slate-100 text-sm">
                    <span>26290200001514</span>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText('26290200001514');
                        setCopiedBankField('ac');
                        setTimeout(() => setCopiedBankField(null), 2500);
                      }}
                      className="text-orange-600 hover:text-orange-700"
                      title="Copy Account Number"
                    >
                      {copiedBankField === 'ac' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
                <div className="p-3 bg-white dark:bg-slate-900/80 rounded-xl border border-orange-200/80 dark:border-slate-800">
                  <span className="text-[10px] text-slate-400 block font-medium">IFSC Code:</span>
                  <div className="flex items-center justify-between font-mono font-bold text-slate-900 dark:text-slate-100 text-sm">
                    <span>BARB0NOIDAX</span>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText('BARB0NOIDAX');
                        setCopiedBankField('ifsc');
                        setTimeout(() => setCopiedBankField(null), 2500);
                      }}
                      className="text-orange-600 hover:text-orange-700"
                      title="Copy IFSC Code"
                    >
                      {copiedBankField === 'ifsc' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                  <span className="text-[10px] text-amber-600 dark:text-amber-400 font-sans block mt-0.5">
                    (5th Letter is Zero) · Noida Main Branch
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-col items-center shrink-0">
              <div
                onClick={() =>
                  setPreviewDoc({
                    title: 'Bank of Baroda Corporate UPI QR',
                    image: '/assets/opt/bank_of_baroda_qr.webp',
                    desc: 'Official Current Account QR for TRUEDEAL GLOBAL OPC PVT LTD (A/C: 26290200001514, IFSC: BARB0NOIDAX)'
                  })
                }
                className="cursor-pointer group relative p-3 bg-white dark:bg-slate-900 rounded-2xl shadow-md border-2 border-orange-500/40 hover:border-orange-500 transition-all hover:scale-105"
              >
                <img
                  src="/assets/opt/bank_of_baroda_qr.webp"
                  srcSet="/assets/opt/bank_of_baroda_qr-sm.webp 390w, /assets/opt/bank_of_baroda_qr.webp 420w"
                  sizes="176px"
                  width={390}
                  height={420}
                  loading="lazy"
                  decoding="async"
                  alt="TRUEDEAL GLOBAL OPC PVT LTD Bank of Baroda Corporate Current Account UPI QR Code"
                  className="w-44 h-44 object-contain rounded-xl"
                />
                <div className="absolute inset-0 bg-slate-950/40 opacity-0 group-hover:opacity-100 transition-opacity rounded-2xl flex items-center justify-center text-white text-xs font-bold gap-1.5 backdrop-blur-[2px]">
                  <QrCode className="w-4 h-4" />
                  <span>Click to Zoom QR</span>
                </div>
              </div>
              <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 mt-2">
                Bank of Baroda UPI QR
              </span>
            </div>
          </div>
        </div>

        {/* Grid of Legal Certificates & Documents */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            {
              title: 'Startup India Recognition',
              badge: 'DPIIT Certified',
              image: '/assets/opt/cert_startup_india.webp',
              srcSet: '/assets/opt/cert_startup_india-sm.webp 420w, /assets/opt/cert_startup_india.webp 610w',
              width: 610,
              height: 432,
              alt: 'DPIIT Startup India Certificate of Recognition for TRUEDEAL GLOBAL OPC PVT LTD',
              desc: 'Official Certificate of Recognition granted by Department for Promotion of Industry and Internal Trade (DPIIT), Govt. of India.'
            },
            {
              title: 'Udyam MSME Registration',
              badge: 'Govt. of India MSME',
              image: '/assets/opt/cert_udyam_msme.webp',
              srcSet: '/assets/opt/cert_udyam_msme-sm.webp 420w, /assets/opt/cert_udyam_msme.webp 790w',
              width: 790,
              height: 793,
              alt: 'Government of India Udyam MSME Enterprise Registration Certificate for TRUEDEAL GLOBAL',
              desc: 'Ministry of Micro, Small and Medium Enterprises official Udyam enterprise certificate for TrueDeal Global.'
            },
            {
              title: 'Permanent Account Number (PAN)',
              badge: 'Income Tax Dept.',
              image: '/assets/opt/cert_pan_card.webp',
              srcSet: '/assets/opt/cert_pan_card-sm.webp 420w, /assets/opt/cert_pan_card.webp 641w',
              width: 641,
              height: 205,
              alt: 'Official Income Tax Department Corporate PAN Card for TRUEDEAL GLOBAL OPC PVT LTD',
              desc: 'Official Government of India PAN Card registered under corporate entity TRUEDEAL GLOBAL OPC PVT LTD.'
            },
            {
              title: 'e-MOA (Memorandum of Association)',
              badge: 'MCA Registered',
              image: '/assets/opt/cert_e_moa.webp',
              srcSet: '/assets/opt/cert_e_moa-sm.webp 420w, /assets/opt/cert_e_moa.webp 808w',
              width: 808,
              height: 609,
              alt: 'MCA Registered e-MOA Memorandum of Association for TRUEDEAL GLOBAL OPC PVT LTD',
              desc: 'Official Electronic Memorandum of Association under Companies Act 2013 registered with Registrar of Companies (ROC).'
            },
            {
              title: 'e-AOA (Articles of Association)',
              badge: 'MCA Registered',
              image: '/assets/opt/cert_e_aoa.webp',
              srcSet: '/assets/opt/cert_e_aoa-sm.webp 420w, /assets/opt/cert_e_aoa.webp 812w',
              width: 812,
              height: 688,
              alt: 'MCA Registered e-AOA Articles of Association for TRUEDEAL GLOBAL OPC PVT LTD',
              desc: 'Articles of Association regulating commercial operations, governance, and franchise authority of the company.'
            },
            {
              title: 'Bank of Baroda Corporate Gateway',
              badge: 'Verified Current A/C',
              image: '/assets/opt/bank_of_baroda_qr.webp',
              srcSet: '/assets/opt/bank_of_baroda_qr-sm.webp 390w, /assets/opt/bank_of_baroda_qr.webp 420w',
              width: 390,
              height: 420,
              alt: 'Bank of Baroda Corporate Current Account Merchant UPI QR Code for TRUEDEAL GLOBAL',
              desc: 'Certified Merchant Banking UPI QR Code for instantaneous onboarding fee clearance and territory locks.'
            }
          ].map((cert, idx) => (
            <div
              key={idx}
              onClick={() => setPreviewDoc(cert)}
              className="group cursor-pointer bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden hover:border-indigo-500 dark:hover:border-indigo-500 shadow-sm hover:shadow-xl transition-all flex flex-col justify-between"
            >
              <div className="relative aspect-[4/3] bg-slate-100 dark:bg-slate-800/60 overflow-hidden flex items-center justify-center p-3">
                <img
                  src={cert.image}
                  srcSet={cert.srcSet}
                  sizes="(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 360px"
                  width={cert.width}
                  height={cert.height}
                  loading="lazy"
                  decoding="async"
                  alt={cert.alt}
                  className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute top-3 left-3 bg-black/70 backdrop-blur-md text-amber-300 text-[10px] font-bold px-2 py-0.5 rounded-full border border-amber-400/30">
                  {cert.badge}
                </div>
                <div className="absolute inset-0 bg-indigo-950/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-bold gap-1.5 backdrop-blur-[1px]">
                  <ExternalLink className="w-4 h-4" />
                  <span>Click to View High-Res</span>
                </div>
              </div>

              <div className="p-4 space-y-1.5 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                    {cert.title}
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed mt-1">
                    {cert.desc}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] font-semibold text-indigo-600 dark:text-indigo-400">
                  <span>Verify Document</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Frequently Asked Questions Accordion */}
      <div id="faq" className="max-w-4xl mx-auto space-y-4 scroll-mt-24">
        <div className="text-center space-y-2 mb-6">
          <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
            Frequently Asked Questions
          </h2>
          <p className="font-sans text-sm sm:text-base font-normal text-slate-600 dark:text-slate-200 leading-relaxed">
            Everything you need to know about joining TrueDeal Global Franchise worldwide.
          </p>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, idx) => {
            const isOpen = expandedFaq === idx;
            return (
              <div
                key={idx}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden transition-all shadow-xs"
              >
                <button
                  type="button"
                  onClick={() => setExpandedFaq(isOpen ? null : idx)}
                  className="w-full p-5 text-left flex items-center justify-between gap-4 font-bold text-sm text-slate-900 dark:text-slate-100 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                >
                  <span>{faq.q}</span>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 shrink-0 text-slate-400" />
                  ) : (
                    <ChevronDown className="w-4 h-4 shrink-0 text-slate-400" />
                  )}
                </button>
                {isOpen && (
                  <div className="px-5 pb-5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed border-t border-slate-100 dark:border-slate-800 pt-3">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Document Preview Lightbox Modal */}
      {previewDoc && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in"
          onClick={() => setPreviewDoc(null)}
        >
          <div
            className="relative w-full max-w-3xl bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl p-6 overflow-hidden max-h-[90vh] flex flex-col"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-emerald-500" />
                  <span>{previewDoc.title}</span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{previewDoc.desc}</p>
              </div>
              <button
                onClick={() => setPreviewDoc(null)}
                className="p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="my-4 flex-1 overflow-auto rounded-2xl bg-slate-100 dark:bg-slate-950 p-4 flex items-center justify-center">
              <img
                src={previewDoc.image}
                width={820}
                height={615}
                loading="lazy"
                decoding="async"
                alt={`High-resolution preview of ${previewDoc.title} for TRUEDEAL GLOBAL OPC PVT LTD`}
                className="max-h-[65vh] w-auto object-contain rounded-lg shadow-lg"
              />
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
              <span className="text-slate-500 font-mono">
                Entity: TRUEDEAL GLOBAL OPC PVT LTD · MCA & Govt. of India Verified
              </span>
              <button
                onClick={() => setPreviewDoc(null)}
                className="py-2 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl text-xs"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Corporate Leadership & Compliance Vault (Directly Above Footer) */}
      <CorporateLeadershipVault />
    </div>
  );
}
