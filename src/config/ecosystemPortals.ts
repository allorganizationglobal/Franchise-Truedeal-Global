export type EcosystemCategoryId =
  | 'all'
  | 'corporate_legal'
  | 'tech_ai_gaming'
  | 'mobility_travel'
  | 'commerce_franchise'
  | 'wellness_lifestyle';

export interface EcosystemCategoryOption {
  id: EcosystemCategoryId;
  label: string;
}

export type EcosystemIconKey =
  | 'building'
  | 'network'
  | 'shopping'
  | 'shield'
  | 'trending'
  | 'gamepad'
  | 'mic'
  | 'layers'
  | 'scale'
  | 'award'
  | 'briefcase'
  | 'passport'
  | 'plane'
  | 'heart'
  | 'compass';

export interface EcosystemPortal {
  id: number;
  indexLabel: string;
  title: string;
  url: string;
  domain: string;
  category: Exclude<EcosystemCategoryId, 'all'>;
  categoryLabel: string;
  tag: string;
  description: string;
  services: string[];
  icon: EcosystemIconKey;
}

export const ECOSYSTEM_CATEGORIES: EcosystemCategoryOption[] = [
  { id: 'all', label: 'All Portals (15)' },
  { id: 'corporate_legal', label: 'Corporate & Legal' },
  { id: 'tech_ai_gaming', label: 'Tech, AI & Gaming' },
  { id: 'mobility_travel', label: 'Global Mobility & Travel' },
  { id: 'commerce_franchise', label: 'Commerce & Franchise' },
  { id: 'wellness_lifestyle', label: 'Wellness & Lifestyle' }
];

export const ECOSYSTEM_PORTALS: EcosystemPortal[] = [
  {
    id: 1,
    indexLabel: '01',
    title: 'TrueDeal Global Corporate',
    url: 'https://truedealglobal.com/',
    domain: 'truedealglobal.com',
    category: 'corporate_legal',
    categoryLabel: 'Corporate & Legal',
    tag: 'Corporate HQ',
    description:
      'Central corporate headquarters uniting 50+ B2B consulting, multi-industry management, and enterprise growth solutions under one roof.',
    services: ['Enterprise Consulting', '50+ B2B Solutions', 'Global Alliances'],
    icon: 'building'
  },
  {
    id: 2,
    indexLabel: '02',
    title: 'TrueDeal Franchise Network',
    url: 'https://franchise.truedealglobal.com/',
    domain: 'franchise.truedealglobal.com',
    category: 'commerce_franchise',
    categoryLabel: 'Commerce & Franchise',
    tag: 'Franchise & Expansion',
    description:
      'Turnkey business ownership models empowering entrepreneurs and regional partners to launch and scale multi-vertical TrueDeal hubs.',
    services: ['Master Franchises', 'Partner Onboarding', 'Multi-Revenue Streams'],
    icon: 'network'
  },
  {
    id: 3,
    indexLabel: '03',
    title: 'TrueDeal E-Commerce',
    url: 'https://ecommerce.truedealglobal.com/',
    domain: 'ecommerce.truedealglobal.com',
    category: 'commerce_franchise',
    categoryLabel: 'Commerce & Franchise',
    tag: 'B2B & Retail Commerce',
    description:
      'High-volume wholesale and retail digital marketplace offering curated consumer goods, electronics, gym equipment, and lifestyle products.',
    services: ['B2B Wholesale', 'D2C Retail Store', 'Global Product Supply'],
    icon: 'shopping'
  },
  {
    id: 4,
    indexLabel: '04',
    title: 'TrueDeal Cybersecurity',
    url: 'https://cybersecurity.truedealglobal.com/',
    domain: 'cybersecurity.truedealglobal.com',
    category: 'tech_ai_gaming',
    categoryLabel: 'Tech, AI & Gaming',
    tag: 'Cyber Defense',
    description:
      'Enterprise-grade digital protection safeguarding cloud networks, web applications, and sensitive corporate data against modern cyber threats.',
    services: ['VAPT & Security Audits', 'Threat Monitoring', 'Data Protection'],
    icon: 'shield'
  },
  {
    id: 5,
    indexLabel: '05',
    title: 'TrueDeal Signals',
    url: 'https://signals.truedealglobal.com/',
    domain: 'signals.truedealglobal.com',
    category: 'tech_ai_gaming',
    categoryLabel: 'Tech, AI & Gaming',
    tag: 'Market Intelligence',
    description:
      'Precision market analytics, real-time trading alerts, and technical research built to support data-driven financial decisions.',
    services: ['Real-Time Alerts', 'Market Analytics', 'Trading Insights'],
    icon: 'trending'
  },
  {
    id: 6,
    indexLabel: '06',
    title: 'TrueDeal Games Studio',
    url: 'https://games.truedealglobal.com/',
    domain: 'games.truedealglobal.com',
    category: 'tech_ai_gaming',
    categoryLabel: 'Tech, AI & Gaming',
    tag: 'Gaming & Interactive',
    description:
      'Creative gaming hub building engaging browser, casual, and mobile games alongside interactive gamification experiences.',
    services: ['Casual & Web Games', 'Game Development', 'Interactive Entertainment'],
    icon: 'gamepad'
  },
  {
    id: 7,
    indexLabel: '07',
    title: 'TrueDeal TTS (AI Voice)',
    url: 'https://tts.truedealglobal.com/',
    domain: 'tts.truedealglobal.com',
    category: 'tech_ai_gaming',
    categoryLabel: 'Tech, AI & Gaming',
    tag: 'AI Voice & Audio',
    description:
      'Next-generation Text-to-Speech platform transforming written scripts into lifelike multilingual voiceovers for creators and businesses.',
    services: ['AI Voice Synthesis', 'Multilingual Audio', 'Studio Narration'],
    icon: 'mic'
  },
  {
    id: 8,
    indexLabel: '08',
    title: 'TrueDeal 3D Branding',
    url: 'https://branding.truedealglobal.com/',
    domain: 'branding.truedealglobal.com',
    category: 'corporate_legal',
    categoryLabel: 'Corporate & Legal',
    tag: 'Brand & Design Studio',
    description:
      'Full-service creative agency crafting iconic brand identities, 3D logos, packaging, and high-converting digital marketing campaigns.',
    services: ['Brand Identity', '3D Visuals & Logos', 'Digital Marketing'],
    icon: 'layers'
  },
  {
    id: 9,
    indexLabel: '09',
    title: 'TrueDeal Legal Services',
    url: 'https://legals.truedealglobal.com/',
    domain: 'legals.truedealglobal.com',
    category: 'corporate_legal',
    categoryLabel: 'Corporate & Legal',
    tag: 'Legal & Compliance',
    description:
      'Dedicated corporate legal advisory handling business incorporation, trademark/IP protection, contracts, and statutory compliance.',
    services: ['Company Registration', 'Trademark & IP', 'Legal Documentation'],
    icon: 'scale'
  },
  {
    id: 10,
    indexLabel: '10',
    title: 'TrueDeal Certification',
    url: 'https://certification.truedealglobal.com/',
    domain: 'certification.truedealglobal.com',
    category: 'corporate_legal',
    categoryLabel: 'Corporate & Legal',
    tag: 'Standards & Accreditation',
    description:
      'Global quality assurance and regulatory accreditation portal assisting businesses in securing ISO and international compliance credentials.',
    services: ['ISO Certifications', 'Quality Audits', 'Compliance Standards'],
    icon: 'award'
  },
  {
    id: 11,
    indexLabel: '11',
    title: 'TrueDeal Overseas Jobs',
    url: 'https://overseasjob.truedealglobal.com/',
    domain: 'overseasjob.truedealglobal.com',
    category: 'mobility_travel',
    categoryLabel: 'Global Mobility & Travel',
    tag: 'Global Careers',
    description:
      'International talent recruitment portal connecting skilled professionals with verified overseas employers across global markets.',
    services: ['International Hiring', 'Verified Employers', 'Global Job Placement'],
    icon: 'briefcase'
  },
  {
    id: 12,
    indexLabel: '12',
    title: 'TrueDeal Visa Services',
    url: 'https://visa.truedealglobal.com/',
    domain: 'visa.truedealglobal.com',
    category: 'mobility_travel',
    categoryLabel: 'Global Mobility & Travel',
    tag: 'Immigration & Visas',
    description:
      'Streamlined global visa assistance for work permits, business travel, tourist visas, and international immigration documentation.',
    services: ['Work & Business Visas', 'Tourist Permits', 'Embassy Documentation'],
    icon: 'passport'
  },
  {
    id: 13,
    indexLabel: '13',
    title: 'TrueDeal Tour & Travel',
    url: 'https://tourandtravel.truedealglobal.com/',
    domain: 'tourandtravel.truedealglobal.com',
    category: 'mobility_travel',
    categoryLabel: 'Global Mobility & Travel',
    tag: 'Luxury & Corporate Travel',
    description:
      'Curated domestic and international holiday itineraries, corporate travel management, flight ticketing, and luxury hotel bookings.',
    services: ['Holiday Packages', 'Corporate Travel', 'Flights & Hotels'],
    icon: 'plane'
  },
  {
    id: 14,
    indexLabel: '14',
    title: 'Live 100 Years',
    url: 'https://live100years.truedealglobal.com/',
    domain: 'live100years.truedealglobal.com',
    category: 'wellness_lifestyle',
    categoryLabel: 'Wellness & Lifestyle',
    tag: 'Health & Longevity',
    description:
      'Holistic longevity, preventive fitness, nutrition coaching, and vitality programs engineered for a healthier, longer life.',
    services: ['Longevity Coaching', 'Fitness & Nutrition', 'Wellness Programs'],
    icon: 'heart'
  },
  {
    id: 15,
    indexLabel: '15',
    title: 'TrueDeal Occult Sciences',
    url: 'https://occult.truedealglobal.com/',
    domain: 'occult.truedealglobal.com',
    category: 'wellness_lifestyle',
    categoryLabel: 'Wellness & Lifestyle',
    tag: 'Spiritual & Occult Sciences',
    description:
      'Authentic Vedic astrology, Vastu Shastra consultations, numerology, and spiritual wellness guidance for personal and business harmony.',
    services: ['Astrology & Numerology', 'Vastu Consultation', 'Spiritual Guidance'],
    icon: 'compass'
  }
];
