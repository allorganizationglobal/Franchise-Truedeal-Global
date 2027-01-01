import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  setDoc,
  updateDoc,
  where
} from 'firebase/firestore';
import {
  createUserWithEmailAndPassword,
  RecaptchaVerifier,
  signInWithEmailAndPassword,
  signInWithPhoneNumber,
  ConfirmationResult,
  updateProfile,
  User as FirebaseUser
} from 'firebase/auth';
import { auth, db, handleFirestoreError, OperationType } from './firebase';
import {
  PartnerDealRecord,
  PartnerDealStatus,
  PartnerPayoutRecord,
  PartnerProfile,
  PayoutMethod,
  PublicCertificateRecord
} from '../types/partner';
import { ReferralAttributionRecord } from '../types/franchise';

/**
 * Generates a deterministic clean uppercase partner referral code from UID.
 */
export function generatePartnerCode(uid: string): string {
  const clean = uid.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 6) || 'PARTNR';
  return `TDG-${clean}`;
}

export function normalizeCertificateId(raw: string): string {
  return String(raw || '')
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, '')
    .slice(0, 40);
}

/**
 * Firebase Email/Password sign-in & sign-up helpers (gracefully explains if provider is not enabled yet).
 */
export async function signInPartnerWithEmail(email: string, password: string): Promise<FirebaseUser> {
  try {
    const res = await signInWithEmailAndPassword(auth, email.trim(), password);
    return res.user;
  } catch (err: any) {
    const code = err?.code || '';
    if (code === 'auth/operation-not-allowed') {
      throw new Error(
        'Email/Password sign-in is not yet enabled in Firebase Console → Authentication → Sign-in method. Please use Google Sign-In or Preview Sample Partner Workspace for now.'
      );
    }
    if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
      throw new Error('Invalid email or password. Create a partner account or sign in with Google.');
    }
    throw new Error(err?.message || 'Unable to sign in with email and password.');
  }
}

export async function registerPartnerWithEmail(
  email: string,
  password: string,
  fullName: string
): Promise<FirebaseUser> {
  try {
    const res = await createUserWithEmailAndPassword(auth, email.trim(), password);
    if (fullName.trim()) {
      await updateProfile(res.user, { displayName: fullName.trim().slice(0, 120) });
    }
    return res.user;
  } catch (err: any) {
    const code = err?.code || '';
    if (code === 'auth/operation-not-allowed') {
      throw new Error(
        'Email/Password registration is not yet enabled in Firebase Console → Authentication → Sign-in method. Please use Google Sign-In right now.'
      );
    }
    if (code === 'auth/email-already-in-use') {
      throw new Error('This email already has an account. Switch to Sign In instead.');
    }
    if (code === 'auth/weak-password') {
      throw new Error('Please choose a password with at least 6 characters.');
    }
    throw new Error(err?.message || 'Unable to register partner account.');
  }
}

/**
 * Firebase Phone OTP helpers using invisible reCAPTCHA container.
 */
export async function sendPartnerOtp(
  phoneE164: string,
  containerId: string
): Promise<ConfirmationResult> {
  try {
    const existing = (window as any).__tdgRecaptchaVerifier as RecaptchaVerifier | undefined;
    if (existing) {
      try {
        existing.clear();
      } catch {
        // ignore cleanup error
      }
    }
    const verifier = new RecaptchaVerifier(auth, containerId, { size: 'invisible' });
    (window as any).__tdgRecaptchaVerifier = verifier;
    return await signInWithPhoneNumber(auth, phoneE164.trim(), verifier);
  } catch (err: any) {
    const code = err?.code || '';
    if (code === 'auth/operation-not-allowed' || code === 'auth/captcha-check-failed') {
      throw new Error(
        'Phone OTP sign-in is not yet enabled in Firebase Console → Authentication → Sign-in method (Phone). Use Google Sign-In or Preview Sample Partner Workspace.'
      );
    }
    throw new Error(err?.message || 'Could not send OTP. Verify the number includes country code (e.g., +9198XXXXXXXX).');
  }
}

/* -------------------------------------------------------------------------- */
/* Partner Profile CRUD (`partner_profiles/{uid}`)                             */
/* -------------------------------------------------------------------------- */

export async function getOrCreatePartnerProfile(user: FirebaseUser): Promise<PartnerProfile> {
  const ref = doc(db, 'partner_profiles', user.uid);
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      return snap.data() as PartnerProfile;
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, `partner_profiles/${user.uid}`);
  }

  const nowIso = new Date().toISOString();
  const profile: PartnerProfile = {
    uid: user.uid,
    email: (user.email || `${user.uid}@phone.truedealglobal.local`).toLowerCase().slice(0, 160),
    displayName: (user.displayName || user.phoneNumber || 'TrueDeal Partner').slice(0, 120),
    phone: (user.phoneNumber || '').slice(0, 32),
    partnerCode: generatePartnerCode(user.uid),
    certificateId: 'PENDING',
    territory: 'Unassigned — Pending Activation',
    planId: 'plan_standard',
    planTitle: 'Pending Plan Verification',
    status: 'pending_activation',
    payoutMethod: 'IMPS',
    bankHolderName: '',
    bankName: '',
    accountOrIban: '',
    ifscOrSwift: '',
    upiId: '',
    country: 'India',
    createdAt: nowIso,
    updatedAt: nowIso
  };

  try {
    await setDoc(ref, profile);
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `partner_profiles/${user.uid}`);
  }
  return profile;
}

export async function savePartnerKycDetails(
  uid: string,
  payload: {
    displayName: string;
    phone: string;
    payoutMethod: PayoutMethod;
    bankHolderName: string;
    bankName: string;
    accountOrIban: string;
    ifscOrSwift: string;
    upiId: string;
    country: string;
  }
): Promise<string> {
  const updatedAt = new Date().toISOString();
  const ref = doc(db, 'partner_profiles', uid);
  try {
    await updateDoc(ref, {
      displayName: payload.displayName.trim().slice(0, 120) || 'TrueDeal Partner',
      phone: payload.phone.trim().slice(0, 32),
      payoutMethod: payload.payoutMethod,
      bankHolderName: payload.bankHolderName.trim().slice(0, 120),
      bankName: payload.bankName.trim().slice(0, 120),
      accountOrIban: payload.accountOrIban.trim().slice(0, 64),
      ifscOrSwift: payload.ifscOrSwift.trim().toUpperCase().slice(0, 32),
      upiId: payload.upiId.trim().slice(0, 100),
      country: payload.country.trim().slice(0, 80),
      updatedAt
    });
    return updatedAt;
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `partner_profiles/${uid}`);
    throw err;
  }
}

export async function fetchAllPartnerProfilesAdmin(): Promise<PartnerProfile[]> {
  try {
    const snap = await getDocs(query(collection(db, 'partner_profiles'), limit(150)));
    const items: PartnerProfile[] = [];
    snap.forEach((d) => items.push(d.data() as PartnerProfile));
    return items.sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'partner_profiles');
    return [];
  }
}

/**
 * Founder Admin activates a partner's TDG-FRAN-2027-XXXX Certificate ID & locks territory,
 * synchronizing directly with the public non-PII `public_certificates/{certificateId}` registry
 * verified by the homepage Certificate Verifier.
 */
export async function activatePartnerCertificateAdmin(params: {
  partner: PartnerProfile;
  certificateId: string;
  territory: string;
  planTitle: string;
  status: 'active' | 'pending_activation' | 'suspended';
}): Promise<{ partner: PartnerProfile; cert: PublicCertificateRecord }> {
  const cleanCertId = normalizeCertificateId(params.certificateId);
  if (!cleanCertId || cleanCertId.length < 4) {
    throw new Error('Certificate ID must be at least 4 characters (e.g., TDG-FRAN-2027-1042).');
  }
  const nowIso = new Date().toISOString();
  const territory = params.territory.trim().slice(0, 160) || 'India / Global Territory';
  const planTitle = params.planTitle.trim().slice(0, 120) || 'Official Franchise Partner';

  const updatedPartner: PartnerProfile = {
    ...params.partner,
    certificateId: cleanCertId,
    territory,
    planTitle,
    status: params.status,
    updatedAt: nowIso
  };

  try {
    await updateDoc(doc(db, 'partner_profiles', params.partner.uid), {
      certificateId: cleanCertId,
      territory,
      planTitle,
      status: params.status,
      updatedAt: nowIso
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `partner_profiles/${params.partner.uid}`);
    throw err;
  }

  const certRecord: PublicCertificateRecord = {
    certificateId: cleanCertId,
    partnerName: params.partner.displayName.slice(0, 120),
    territory,
    planTitle,
    scope: 'Authorized Across All 15 TrueDeal Global Portals',
    status: params.status === 'active' ? 'active' : 'revoked',
    issuedAt: nowIso,
    updatedAt: nowIso
  };

  try {
    await setDoc(doc(db, 'public_certificates', cleanCertId), certRecord);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `public_certificates/${cleanCertId}`);
    throw err;
  }

  return { partner: updatedPartner, cert: certRecord };
}

/**
 * Public non-PII certificate lookup for the homepage Certificate Verifier.
 */
export async function verifyPublicCertificateById(
  rawCertificateId: string
): Promise<PublicCertificateRecord | null> {
  const cleanId = normalizeCertificateId(rawCertificateId);
  if (!cleanId || cleanId.length < 4) return null;
  try {
    const snap = await getDoc(doc(db, 'public_certificates', cleanId));
    if (!snap.exists()) return null;
    const data = snap.data() as PublicCertificateRecord;
    return data.status === 'active' ? data : null;
  } catch {
    return null;
  }
}

/* -------------------------------------------------------------------------- */
/* Partner Client Deals across all 15 Portals (`partner_deals/{dealId}`)       */
/* -------------------------------------------------------------------------- */

export async function createPartnerDeal(params: {
  partner: PartnerProfile;
  clientName: string;
  clientContact: string;
  portalId: number;
  portalName: string;
  portalDomain: string;
  dealSummary: string;
  estimatedValueINR: number;
}): Promise<PartnerDealRecord> {
  const nowIso = new Date().toISOString();
  const dealId = `DEAL-${Date.now().toString().slice(-8)}-${Math.floor(10 + Math.random() * 89)}`;

  const deal: PartnerDealRecord = {
    dealId,
    partnerUid: params.partner.uid,
    partnerName: params.partner.displayName.slice(0, 120),
    partnerCode: params.partner.partnerCode,
    clientName: params.clientName.trim().slice(0, 120),
    clientContact: params.clientContact.trim().slice(0, 120),
    portalId: params.portalId,
    portalName: params.portalName.slice(0, 120),
    portalDomain: params.portalDomain.slice(0, 120),
    dealSummary: params.dealSummary.trim().slice(0, 1000),
    estimatedValueINR: Math.max(0, Math.min(100000000, Math.round(params.estimatedValueINR || 0))),
    commissionINR: 0, // Strictly zero until approved by Founder Admin
    status: 'Submitted',
    createdAt: nowIso,
    updatedAt: nowIso
  };

  try {
    await setDoc(doc(db, 'partner_deals', dealId), deal);
    return deal;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `partner_deals/${dealId}`);
    throw err;
  }
}

export async function fetchMyPartnerDeals(partnerUid: string): Promise<PartnerDealRecord[]> {
  if (!partnerUid) return [];
  try {
    const q = query(
      collection(db, 'partner_deals'),
      where('partnerUid', '==', partnerUid),
      limit(100)
    );
    const snap = await getDocs(q);
    const items: PartnerDealRecord[] = [];
    snap.forEach((d) => items.push(d.data() as PartnerDealRecord));
    return items.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'partner_deals');
    return [];
  }
}

export async function fetchAllPartnerDealsAdmin(): Promise<PartnerDealRecord[]> {
  try {
    const snap = await getDocs(query(collection(db, 'partner_deals'), limit(150)));
    const items: PartnerDealRecord[] = [];
    snap.forEach((d) => items.push(d.data() as PartnerDealRecord));
    return items.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'partner_deals');
    return [];
  }
}

export async function updatePartnerDealAdmin(params: {
  dealId: string;
  status: PartnerDealStatus;
  commissionINR: number;
  adminNotes?: string;
}): Promise<string> {
  const updatedAt = new Date().toISOString();
  try {
    await updateDoc(doc(db, 'partner_deals', params.dealId), {
      status: params.status,
      commissionINR: Math.max(0, Math.min(10000000, Math.round(params.commissionINR || 0))),
      adminNotes: (params.adminNotes || '').trim().slice(0, 500),
      updatedAt
    });
    return updatedAt;
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `partner_deals/${params.dealId}`);
    throw err;
  }
}

/* -------------------------------------------------------------------------- */
/* Partner Payout Wallet & Tuesday/Friday Ledger (`partner_payouts`)           */
/* -------------------------------------------------------------------------- */

export async function fetchMyPartnerPayouts(partnerUid: string): Promise<PartnerPayoutRecord[]> {
  if (!partnerUid) return [];
  try {
    const q = query(
      collection(db, 'partner_payouts'),
      where('partnerUid', '==', partnerUid),
      limit(100)
    );
    const snap = await getDocs(q);
    const items: PartnerPayoutRecord[] = [];
    snap.forEach((d) => items.push(d.data() as PartnerPayoutRecord));
    return items.sort((a, b) => (b.scheduledDate || b.createdAt).localeCompare(a.scheduledDate || a.createdAt));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'partner_payouts');
    return [];
  }
}

export async function fetchMyReferralsByEmail(email?: string | null): Promise<ReferralAttributionRecord[]> {
  if (!email) return [];
  try {
    const q = query(
      collection(db, 'referrals'),
      where('referrerEmail', '==', email.toLowerCase().trim()),
      limit(100)
    );
    const snap = await getDocs(q);
    const items: ReferralAttributionRecord[] = [];
    snap.forEach((d) => items.push(d.data() as ReferralAttributionRecord));
    return items.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'referrals');
    return [];
  }
}

export async function fetchAllPartnerPayoutsAdmin(): Promise<PartnerPayoutRecord[]> {
  try {
    const snap = await getDocs(query(collection(db, 'partner_payouts'), limit(150)));
    const items: PartnerPayoutRecord[] = [];
    snap.forEach((d) => items.push(d.data() as PartnerPayoutRecord));
    return items.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'partner_payouts');
    return [];
  }
}

export async function createPartnerPayoutAdmin(params: {
  partnerUid: string;
  partnerName: string;
  partnerCode: string;
  amountINR: number;
  method: PayoutMethod;
  sourceType: 'referral' | 'service_commission' | 'combined';
  cycleLabel: string;
  scheduledDate: string;
  status: 'Scheduled' | 'Paid';
  utrRef?: string;
}): Promise<PartnerPayoutRecord> {
  const nowIso = new Date().toISOString();
  const payoutId = `PAY-${Date.now().toString().slice(-8)}-${Math.floor(10 + Math.random() * 89)}`;
  const record: PartnerPayoutRecord = {
    payoutId,
    partnerUid: params.partnerUid,
    partnerName: params.partnerName.slice(0, 120),
    partnerCode: params.partnerCode.slice(0, 32),
    amountINR: Math.max(1, Math.round(params.amountINR)),
    method: params.method,
    utrRef: (params.utrRef || '').trim().slice(0, 80),
    sourceType: params.sourceType,
    cycleLabel: params.cycleLabel.trim().slice(0, 80) || 'Tue Payout Cycle',
    status: params.status,
    scheduledDate: params.scheduledDate || nowIso.slice(0, 10),
    ...(params.status === 'Paid' ? { paidAt: nowIso } : {}),
    createdAt: nowIso,
    updatedAt: nowIso
  };
  try {
    await setDoc(doc(db, 'partner_payouts', payoutId), record);
    return record;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `partner_payouts/${payoutId}`);
    throw err;
  }
}

export async function markPartnerPayoutPaidAdmin(
  payoutId: string,
  utrRef: string
): Promise<{ paidAt: string; updatedAt: string }> {
  const nowIso = new Date().toISOString();
  const cleanUtr = utrRef.trim().slice(0, 80);
  if (!cleanUtr) {
    throw new Error('Please enter the IMPS/SWIFT UTR reference number.');
  }
  try {
    await updateDoc(doc(db, 'partner_payouts', payoutId), {
      status: 'Paid',
      utrRef: cleanUtr,
      paidAt: nowIso,
      updatedAt: nowIso
    });
    return { paidAt: nowIso, updatedAt: nowIso };
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `partner_payouts/${payoutId}`);
    throw err;
  }
}
