export type PartnerStatus = 'pending_activation' | 'active' | 'suspended';
export type PayoutMethod = 'IMPS' | 'SWIFT';
export type PartnerDealStatus =
  | 'Submitted'
  | 'Corporate Desk Processing'
  | 'Completed & Commission Credited'
  | 'Declined';
export type PartnerPayoutStatus = 'Scheduled' | 'Paid';
export type PartnerPayoutSource = 'referral' | 'service_commission' | 'combined';

export type LeadStatus = 'Unpaid Lead' | 'VIP Lead' | 'Followed Up' | 'Converted' | 'Closed';
export type LeadSource = 'briefing_seat' | 'checkout_drawer' | 'vip_founder_call' | 'territory_inquiry';

export interface LeadRecord {
  leadId: string;
  fullName: string;
  email: string;
  phone: string;
  cityOrPin: string;
  planId?: string;
  planTitle?: string;
  amountINR?: number;
  source: LeadSource;
  status: LeadStatus;
  referralCode?: string;
  razorpayOrderId?: string;
  notes?: string;
  userId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PartnerProfile {
  uid: string;
  email: string;
  displayName: string;
  phone?: string;
  cityOrPin?: string;
  partnerCode: string;
  certificateId: string;
  territory?: string;
  planId?: string;
  planTitle?: string;
  tier?: string;
  paymentStatus?: 'Paid';
  paymentMethod?: 'RAZORPAY' | 'WIRE';
  amountPaid?: number;
  razorpayPaymentId?: string;
  razorpayOrderId?: string;
  referralCode?: string;
  leadId?: string;
  status: PartnerStatus;
  payoutMethod: PayoutMethod;
  bankHolderName?: string;
  bankName?: string;
  accountOrIban?: string;
  ifscOrSwift?: string;
  upiId?: string;
  country?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PendingPaidActivation {
  fullName: string;
  email: string;
  phone: string;
  cityOrPin: string;
  planId: string;
  planTitle: string;
  tier: string;
  amountPaid: number;
  razorpayPaymentId: string;
  razorpayOrderId: string;
  referralCode?: string;
  leadId?: string;
  paidAt: string;
}

export interface PublicCertificateRecord {
  certificateId: string;
  partnerName: string;
  territory: string;
  planTitle: string;
  scope: string;
  status: 'active' | 'revoked';
  issuedAt: string;
  updatedAt: string;
}

export interface PartnerDealRecord {
  dealId: string;
  partnerUid: string;
  partnerName: string;
  partnerCode: string;
  clientName: string;
  clientContact: string;
  portalId: number;
  portalName: string;
  portalDomain: string;
  dealSummary: string;
  estimatedValueINR: number;
  commissionINR: number;
  status: PartnerDealStatus;
  adminNotes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PartnerPayoutRecord {
  payoutId: string;
  partnerUid: string;
  partnerName: string;
  partnerCode: string;
  amountINR: number;
  method: PayoutMethod;
  utrRef?: string;
  sourceType: PartnerPayoutSource;
  cycleLabel: string;
  status: PartnerPayoutStatus;
  scheduledDate: string;
  paidAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PortalDealOption {
  id: number;
  name: string;
  domain: string;
  category: string;
}

/**
 * All 15 live TrueDeal Global portals for client deal submission & tracking.
 * Note: Portal 15 uses compliant "Occult Sciences & Vastu" wording.
 */
export const PARTNER_DEAL_PORTALS: PortalDealOption[] = [
  { id: 1, name: 'Cybersecurity & VAPT', domain: 'cybersecurity.truedealglobal.com', category: 'Tech & Security' },
  { id: 2, name: '50+ Country Visas', domain: 'visa.truedealglobal.com', category: 'Global Mobility' },
  { id: 3, name: 'Overseas Jobs & Recruitment', domain: 'overseasjob.truedealglobal.com', category: 'Global Mobility' },
  { id: 4, name: 'Tour & Travel Desk', domain: 'tourandtravel.truedealglobal.com', category: 'Travel' },
  { id: 5, name: 'Corporate Legal Services', domain: 'legals.truedealglobal.com', category: 'Legal' },
  { id: 6, name: 'ISO & Quality Certification', domain: 'certification.truedealglobal.com', category: 'Compliance' },
  { id: 7, name: '3D Branding & Ad Studio', domain: 'branding.truedealglobal.com', category: 'Creative' },
  { id: 8, name: 'B2B & D2C E-Commerce', domain: 'ecommerce.truedealglobal.com', category: 'Commerce' },
  { id: 9, name: 'Trading Signals & Analytics', domain: 'signals.truedealglobal.com', category: 'Markets' },
  { id: 10, name: 'Gaming Studio Hub', domain: 'games.truedealglobal.com', category: 'Interactive' },
  { id: 11, name: 'Live 100 Years Wellness', domain: 'live100years.truedealglobal.com', category: 'Wellness' },
  { id: 12, name: 'Occult Sciences & Vastu', domain: 'occult.truedealglobal.com', category: 'Traditional Advisory' },
  { id: 13, name: 'AI Voice & TTS Studio', domain: 'tts.truedealglobal.com', category: 'AI & Media' },
  { id: 14, name: 'Corporate HQ Enterprise Desk', domain: 'truedealglobal.com', category: 'Enterprise' },
  { id: 15, name: 'Franchise Expansion Network', domain: 'franchise.truedealglobal.com', category: 'Franchise' }
];

/**
 * Exact 8-tier referral payout reference (10% verified direct referral payout rounded to rupee).
 */
export const EIGHT_TIER_REFERRAL_PAYOUTS = [
  { planId: 'plan_basic', title: 'Basic Plan (Starter)', feeINR: 2500, payoutINR: 250 },
  { planId: 'plan_standard', title: 'Standard Plan', feeINR: 4999, payoutINR: 500 },
  { planId: 'plan_corporate', title: 'Corporate Plan', feeINR: 14999, payoutINR: 1500 },
  { planId: 'plan_platinum', title: 'Platinum Plan', feeINR: 49999, payoutINR: 5000 },
  { planId: 'plan_entrepreneur', title: 'Entrepreneur Plan (State)', feeINR: 99999, payoutINR: 10000 },
  { planId: 'plan_retirement', title: 'Legacy / Retirement Plan', feeINR: 149999, payoutINR: 15000 },
  { planId: 'plan_enterprise', title: 'National / Enterprise Plan', feeINR: 499999, payoutINR: 50000 },
  { planId: 'plan_global', title: 'Global Master Plan', feeINR: 999999, payoutINR: 100000 }
] as const;

/**
 * Read-only sample workspace shown exclusively when a prospective buyer clicks
 * "Preview Sample Partner Workspace" (clearly labeled SAMPLE PREVIEW).
 */
export const SAMPLE_PARTNER_PROFILE: PartnerProfile = {
  uid: 'sample-partner-demo',
  email: 'sample.partner@truedealglobal.com',
  displayName: 'Geetanjali Thakur (Sample)',
  phone: '+91-98XXXXXX10',
  partnerCode: 'TDG-SAMPLE-2027',
  certificateId: 'TDG-FRAN-2027-DEMO',
  territory: 'Delhi NCR — North Zone (Sample)',
  planId: 'plan_platinum',
  planTitle: 'Platinum Master Partner',
  status: 'active',
  payoutMethod: 'IMPS',
  bankHolderName: 'Sample Partner Holdings',
  bankName: 'HDFC Bank (Demo)',
  accountOrIban: 'XXXX-XXXX-4829',
  ifscOrSwift: 'HDFC0001234',
  upiId: 'partner.demo@okaxis',
  country: 'India',
  createdAt: '2026-11-15T10:00:00.000Z',
  updatedAt: '2027-01-01T09:00:00.000Z'
};

export const SAMPLE_PARTNER_PAYOUTS: PartnerPayoutRecord[] = [
  {
    payoutId: 'PAY-DEMO-104',
    partnerUid: 'sample-partner-demo',
    partnerName: 'Geetanjali Thakur (Sample)',
    partnerCode: 'TDG-SAMPLE-2027',
    amountINR: 24500,
    method: 'IMPS',
    utrRef: 'IMPS500129884210',
    sourceType: 'combined',
    cycleLabel: 'Tue Payout Cycle',
    status: 'Scheduled',
    scheduledDate: '2027-01-05',
    createdAt: '2027-01-01T08:00:00.000Z',
    updatedAt: '2027-01-01T08:00:00.000Z'
  },
  {
    payoutId: 'PAY-DEMO-103',
    partnerUid: 'sample-partner-demo',
    partnerName: 'Geetanjali Thakur (Sample)',
    partnerCode: 'TDG-SAMPLE-2027',
    amountINR: 38250,
    method: 'IMPS',
    utrRef: 'IMPS436201945112',
    sourceType: 'service_commission',
    cycleLabel: 'Fri Payout Cycle',
    status: 'Paid',
    scheduledDate: '2026-12-29',
    paidAt: '2026-12-29T16:40:00.000Z',
    createdAt: '2026-12-28T09:00:00.000Z',
    updatedAt: '2026-12-29T16:40:00.000Z'
  },
  {
    payoutId: 'PAY-DEMO-102',
    partnerUid: 'sample-partner-demo',
    partnerName: 'Geetanjali Thakur (Sample)',
    partnerCode: 'TDG-SAMPLE-2027',
    amountINR: 15000,
    method: 'SWIFT',
    utrRef: 'SWIFTINBB26122288',
    sourceType: 'referral',
    cycleLabel: 'Tue Payout Cycle',
    status: 'Paid',
    scheduledDate: '2026-12-22',
    paidAt: '2026-12-22T14:15:00.000Z',
    createdAt: '2026-12-20T10:00:00.000Z',
    updatedAt: '2026-12-22T14:15:00.000Z'
  }
];

export const SAMPLE_PARTNER_REFERRALS = [
  {
    referralId: 'REF-DEMO-1',
    referredName: 'Rohan Malhotra',
    planTitle: 'Basic Plan (Starter)',
    planFeeINR: 2500,
    payoutINR: 250,
    date: '2026-12-30',
    status: 'Scheduled' as const
  },
  {
    referralId: 'REF-DEMO-2',
    referredName: 'Ananya Deshmukh',
    planTitle: 'Standard Plan',
    planFeeINR: 4999,
    payoutINR: 500,
    date: '2026-12-26',
    status: 'Paid' as const
  },
  {
    referralId: 'REF-DEMO-3',
    referredName: 'Vikramjit Gill',
    planTitle: 'Corporate Plan',
    planFeeINR: 14999,
    payoutINR: 1500,
    date: '2026-12-19',
    status: 'Paid' as const
  },
  {
    referralId: 'REF-DEMO-4',
    referredName: 'Meera Nair (Dubai)',
    planTitle: 'Platinum Plan',
    planFeeINR: 49999,
    payoutINR: 5000,
    date: '2026-12-12',
    status: 'Paid' as const
  },
  {
    referralId: 'REF-DEMO-5',
    referredName: 'Global Ventures LLC',
    planTitle: 'Global Master Plan',
    planFeeINR: 999999,
    payoutINR: 100000,
    date: '2026-11-28',
    status: 'Paid' as const
  }
];

export const SAMPLE_PARTNER_DEALS: PartnerDealRecord[] = [
  {
    dealId: 'DEAL-DEMO-301',
    partnerUid: 'sample-partner-demo',
    partnerName: 'Geetanjali Thakur (Sample)',
    partnerCode: 'TDG-SAMPLE-2027',
    clientName: 'Apex FinTech Pvt Ltd',
    clientContact: 'cto@apexfintech.example',
    portalId: 1,
    portalName: 'Cybersecurity & VAPT',
    portalDomain: 'cybersecurity.truedealglobal.com',
    dealSummary: 'Web & API VAPT security audit with executive remediation report.',
    estimatedValueINR: 85000,
    commissionINR: 25500,
    status: 'Completed & Commission Credited',
    createdAt: '2026-12-14T11:30:00.000Z',
    updatedAt: '2026-12-27T17:00:00.000Z'
  },
  {
    dealId: 'DEAL-DEMO-302',
    partnerUid: 'sample-partner-demo',
    partnerName: 'Geetanjali Thakur (Sample)',
    partnerCode: 'TDG-SAMPLE-2027',
    clientName: 'Karanbir Singh Family',
    clientContact: '+91-98XXXXXX44',
    portalId: 2,
    portalName: '50+ Country Visas',
    portalDomain: 'visa.truedealglobal.com',
    dealSummary: 'Schengen tourist visa file preparation for 4 travelers.',
    estimatedValueINR: 36000,
    commissionINR: 9000,
    status: 'Corporate Desk Processing',
    createdAt: '2026-12-28T09:15:00.000Z',
    updatedAt: '2026-12-30T12:10:00.000Z'
  },
  {
    dealId: 'DEAL-DEMO-303',
    partnerUid: 'sample-partner-demo',
    partnerName: 'Geetanjali Thakur (Sample)',
    partnerCode: 'TDG-SAMPLE-2027',
    clientName: 'Nova Meditech Supplies',
    clientContact: 'ops@novameditech.example',
    portalId: 6,
    portalName: 'ISO & Quality Certification',
    portalDomain: 'certification.truedealglobal.com',
    dealSummary: 'ISO 9001 & 27001 readiness documentation audit pack.',
    estimatedValueINR: 45000,
    commissionINR: 0,
    status: 'Submitted',
    createdAt: '2027-01-01T07:45:00.000Z',
    updatedAt: '2027-01-01T07:45:00.000Z'
  }
];
