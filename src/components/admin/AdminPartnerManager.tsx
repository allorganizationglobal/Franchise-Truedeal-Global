import { useState, useEffect, useMemo, FormEvent } from 'react';
import {
  Users,
  Award,
  Briefcase,
  Wallet,
  Search,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Loader2,
  CalendarClock,
  ShieldCheck,
  Gift,
  UserPlus,
  MessageCircle,
  ExternalLink,
  BadgeCheck
} from 'lucide-react';
import {
  LeadRecord,
  LeadStatus,
  PartnerDealRecord,
  PartnerDealStatus,
  PartnerPayoutRecord,
  PartnerPayoutSource,
  PartnerProfile,
  PayoutMethod
} from '../../types/partner';
import {
  activatePartnerCertificateAdmin,
  convertLeadToPaidPartnerAdmin,
  createPartnerPayoutAdmin,
  fetchAllLeadsAdmin,
  fetchAllPartnerDealsAdmin,
  fetchAllPartnerPayoutsAdmin,
  fetchAllPartnerProfilesAdmin,
  markPartnerPayoutPaidAdmin,
  updateLeadStatusAdmin,
  updatePartnerDealAdmin
} from '../../services/partnerPortalService';

interface AdminPartnerManagerProps {
  onOpenReferralPayouts?: () => void;
}

type PrimaryTab = 'paid_partners' | 'unpaid_leads';
type PartnerSubView = 'directory' | 'deals' | 'payouts';
type LeadFilter = 'all' | 'vip' | 'checkout' | 'briefing' | 'followed_up' | 'converted';

const LEAD_SOURCE_LABEL: Record<string, string> = {
  checkout_drawer: 'Abandoned Checkout',
  briefing_seat: 'Briefing Seat',
  vip_founder_call: 'VIP Founder Call',
  territory_inquiry: 'Territory Inquiry'
};

function buildLeadWhatsAppUrl(lead: LeadRecord): string {
  const digits = (lead.phone || '').replace(/\D/g, '');
  const cleanDigits = digits.length === 10 ? `91${digits}` : digits;
  const planLine = lead.planTitle
    ? ` for the ${lead.planTitle}${lead.amountINR ? ` (₹${lead.amountINR.toLocaleString('en-IN')})` : ''}`
    : '';
  const text =
    lead.status === 'VIP Lead'
      ? `Hello ${lead.fullName}, this is the Founder Desk at TRUEDEAL GLOBAL. Following up on your VIP Territory & Master Franchise inquiry${planLine} (${lead.cityOrPin}). What time works best for a quick 1-on-1 Zoom/WhatsApp call?`
      : `Hello ${lead.fullName}, this is the Partner Desk at TRUEDEAL GLOBAL. We saw your registration${planLine} (${lead.cityOrPin}) and are ready to help you activate your territory & Partner Dashboard. Do you have any questions before completing payment?`;
  return cleanDigits.length >= 7
    ? `https://wa.me/${cleanDigits}?text=${encodeURIComponent(text)}`
    : `https://wa.me/918091667890?text=${encodeURIComponent(text)}`;
}

export function AdminPartnerManager({ onOpenReferralPayouts }: AdminPartnerManagerProps) {
  const [primaryTab, setPrimaryTab] = useState<PrimaryTab>('paid_partners');
  const [partnerSubView, setPartnerSubView] = useState<PartnerSubView>('directory');
  const [leadFilter, setLeadFilter] = useState<LeadFilter>('all');

  const [loading, setLoading] = useState(true);
  const [partners, setPartners] = useState<PartnerProfile[]>([]);
  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [deals, setDeals] = useState<PartnerDealRecord[]>([]);
  const [payouts, setPayouts] = useState<PartnerPayoutRecord[]>([]);
  const [search, setSearch] = useState('');
  const [leadSearch, setLeadSearch] = useState('');
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Certificate Activator modal state
  const [editingPartner, setEditingPartner] = useState<PartnerProfile | null>(null);
  const [certIdDraft, setCertIdDraft] = useState('');
  const [territoryDraft, setTerritoryDraft] = useState('');
  const [planTitleDraft, setPlanTitleDraft] = useState('');
  const [statusDraft, setStatusDraft] = useState<'active' | 'pending_activation' | 'suspended'>('active');
  const [savingCert, setSavingCert] = useState(false);

  // Convert Lead -> Paid Partner (Wire Transfer Approval) modal state
  const [convertingLead, setConvertingLead] = useState<LeadRecord | null>(null);
  const [wireRefDraft, setWireRefDraft] = useState('');
  const [wireAmountDraft, setWireAmountDraft] = useState('');
  const [wirePlanTitleDraft, setWirePlanTitleDraft] = useState('');
  const [wireTierDraft, setWireTierDraft] = useState('standard');
  const [convertingBusy, setConvertingBusy] = useState(false);

  // Deal editor state
  const [editingDeal, setEditingDeal] = useState<PartnerDealRecord | null>(null);
  const [dealStatusDraft, setDealStatusDraft] = useState<PartnerDealStatus>('Corporate Desk Processing');
  const [dealCommissionDraft, setDealCommissionDraft] = useState('');
  const [dealNotesDraft, setDealNotesDraft] = useState('');
  const [savingDeal, setSavingDeal] = useState(false);

  // Create payout form state
  const [payoutPartnerUid, setPayoutPartnerUid] = useState('');
  const [payoutAmount, setPayoutAmount] = useState('');
  const [payoutMethod, setPayoutMethod] = useState<PayoutMethod>('IMPS');
  const [payoutSource, setPayoutSource] = useState<PartnerPayoutSource>('combined');
  const [payoutCycle, setPayoutCycle] = useState('Tue Payout Cycle');
  const [payoutDate, setPayoutDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [payoutUtr, setPayoutUtr] = useState('');
  const [creatingPayout, setCreatingPayout] = useState(false);

  // Mark paid modal state
  const [markingPaid, setMarkingPaid] = useState<PartnerPayoutRecord | null>(null);
  const [markUtrInput, setMarkUtrInput] = useState('');
  const [markingBusy, setMarkingBusy] = useState(false);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [pList, lList, dList, payList] = await Promise.all([
        fetchAllPartnerProfilesAdmin(),
        fetchAllLeadsAdmin(),
        fetchAllPartnerDealsAdmin(),
        fetchAllPartnerPayoutsAdmin()
      ]);
      setPartners(pList);
      setLeads(lList);
      setDeals(dList);
      setPayouts(payList);
      if (pList.length > 0 && !payoutPartnerUid) {
        setPayoutPartnerUid(pList[0].uid);
      }
    } catch (err: any) {
      setNotice({ type: 'err', text: err?.message || 'Failed to load partner & lead records.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const filteredPartners = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return partners;
    return partners.filter(
      (p) =>
        p.displayName.toLowerCase().includes(q) ||
        p.email.toLowerCase().includes(q) ||
        p.partnerCode.toLowerCase().includes(q) ||
        (p.certificateId || '').toLowerCase().includes(q) ||
        (p.territory || '').toLowerCase().includes(q) ||
        (p.razorpayPaymentId || '').toLowerCase().includes(q)
    );
  }, [partners, search]);

  const filteredLeads = useMemo(() => {
    const q = leadSearch.trim().toLowerCase();
    return leads.filter((l) => {
      if (leadFilter === 'vip' && l.status !== 'VIP Lead') return false;
      if (leadFilter === 'checkout' && l.source !== 'checkout_drawer') return false;
      if (leadFilter === 'briefing' && l.source !== 'briefing_seat') return false;
      if (leadFilter === 'followed_up' && l.status !== 'Followed Up') return false;
      if (leadFilter === 'converted' && l.status !== 'Converted') return false;
      if (!q) return true;
      return (
        l.fullName.toLowerCase().includes(q) ||
        l.email.toLowerCase().includes(q) ||
        l.phone.toLowerCase().includes(q) ||
        l.cityOrPin.toLowerCase().includes(q) ||
        (l.planTitle || '').toLowerCase().includes(q)
      );
    });
  }, [leads, leadFilter, leadSearch]);

  const unpaidLeadsCount = useMemo(
    () => leads.filter((l) => l.status !== 'Converted' && l.status !== 'Closed').length,
    [leads]
  );

  const openCertModal = (partner: PartnerProfile) => {
    setEditingPartner(partner);
    setCertIdDraft(
      partner.certificateId && partner.certificateId !== 'PENDING'
        ? partner.certificateId
        : `TDG-FRAN-2027-${Math.floor(1000 + Math.random() * 8999)}`
    );
    setTerritoryDraft(partner.territory || partner.cityOrPin || '');
    setPlanTitleDraft(partner.planTitle || 'Standard Franchise Partner');
    setStatusDraft(partner.status === 'suspended' ? 'suspended' : 'active');
  };

  const handleActivateCert = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingPartner) return;
    setSavingCert(true);
    setNotice(null);
    try {
      const { partner: updated } = await activatePartnerCertificateAdmin({
        partner: editingPartner,
        certificateId: certIdDraft,
        territory: territoryDraft,
        planTitle: planTitleDraft,
        status: statusDraft
      });
      setPartners((prev) => prev.map((p) => (p.uid === updated.uid ? updated : p)));
      setEditingPartner(null);
      setNotice({
        type: 'ok',
        text: `Certificate ${updated.certificateId} synced to partner profile and live homepage Certificate Verifier.`
      });
    } catch (err: any) {
      setNotice({ type: 'err', text: err?.message || 'Certificate activation failed.' });
    } finally {
      setSavingCert(false);
    }
  };

  const handleMarkLeadStatus = async (lead: LeadRecord, nextStatus: LeadStatus) => {
    setNotice(null);
    try {
      const updatedAt = await updateLeadStatusAdmin(lead.leadId, nextStatus);
      setLeads((prev) =>
        prev.map((l) => (l.leadId === lead.leadId ? { ...l, status: nextStatus, updatedAt } : l))
      );
      setNotice({ type: 'ok', text: `Lead ${lead.fullName} marked as "${nextStatus}".` });
    } catch (err: any) {
      setNotice({ type: 'err', text: err?.message || 'Could not update lead status.' });
    }
  };

  const openConvertLeadModal = (lead: LeadRecord) => {
    setConvertingLead(lead);
    setWireRefDraft('');
    setWireAmountDraft(String(lead.amountINR || 4999));
    setWirePlanTitleDraft(lead.planTitle || 'Standard Franchise Partner');
    setWireTierDraft(lead.amountINR && lead.amountINR >= 99999 ? 'global' : 'standard');
  };

  const handleConvertLead = async (e: FormEvent) => {
    e.preventDefault();
    if (!convertingLead) return;
    setConvertingBusy(true);
    setNotice(null);
    try {
      const createdPartner = await convertLeadToPaidPartnerAdmin({
        lead: convertingLead,
        wireRef: wireRefDraft,
        amountINR: Number(wireAmountDraft) || 0,
        planTitle: wirePlanTitleDraft,
        tier: wireTierDraft
      });
      setPartners((prev) => [createdPartner, ...prev]);
      setLeads((prev) =>
        prev.map((l) =>
          l.leadId === convertingLead.leadId
            ? { ...l, status: 'Converted', updatedAt: createdPartner.updatedAt }
            : l
        )
      );
      setConvertingLead(null);
      setPrimaryTab('paid_partners');
      setPartnerSubView('directory');
      setNotice({
        type: 'ok',
        text: `Wire transfer approved! ${createdPartner.displayName} promoted to Paid Franchise Partners (Ref: ${createdPartner.razorpayPaymentId}).`
      });
    } catch (err: any) {
      setNotice({ type: 'err', text: err?.message || 'Could not promote lead to paid partner.' });
    } finally {
      setConvertingBusy(false);
    }
  };

  const openDealModal = (deal: PartnerDealRecord) => {
    setEditingDeal(deal);
    setDealStatusDraft(deal.status);
    setDealCommissionDraft(String(deal.commissionINR || 0));
    setDealNotesDraft(deal.adminNotes || '');
  };

  const handleSaveDeal = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingDeal) return;
    setSavingDeal(true);
    setNotice(null);
    try {
      const comm = Math.max(0, Number(dealCommissionDraft) || 0);
      const updatedAt = await updatePartnerDealAdmin({
        dealId: editingDeal.dealId,
        status: dealStatusDraft,
        commissionINR: comm,
        adminNotes: dealNotesDraft
      });
      setDeals((prev) =>
        prev.map((d) =>
          d.dealId === editingDeal.dealId
            ? { ...d, status: dealStatusDraft, commissionINR: comm, adminNotes: dealNotesDraft, updatedAt }
            : d
        )
      );
      setEditingDeal(null);
      setNotice({ type: 'ok', text: `Deal ${editingDeal.dealId} updated (₹${comm.toLocaleString('en-IN')}).` });
    } catch (err: any) {
      setNotice({ type: 'err', text: err?.message || 'Deal update failed.' });
    } finally {
      setSavingDeal(false);
    }
  };

  const handleScheduleFromDeal = (deal: PartnerDealRecord) => {
    setPayoutPartnerUid(deal.partnerUid);
    setPayoutAmount(String(deal.commissionINR || ''));
    setPayoutSource('service_commission');
    setPrimaryTab('paid_partners');
    setPartnerSubView('payouts');
  };

  const handleCreatePayout = async (e: FormEvent) => {
    e.preventDefault();
    const target = partners.find((p) => p.uid === payoutPartnerUid);
    if (!target) {
      setNotice({ type: 'err', text: 'Select a verified paid partner before scheduling a payout.' });
      return;
    }
    const amt = Number(payoutAmount);
    if (!Number.isFinite(amt) || amt <= 0) {
      setNotice({ type: 'err', text: 'Enter a positive INR payout amount.' });
      return;
    }
    setCreatingPayout(true);
    setNotice(null);
    try {
      const created = await createPartnerPayoutAdmin({
        partnerUid: target.uid,
        partnerName: target.displayName,
        partnerCode: target.partnerCode,
        amountINR: amt,
        method: payoutMethod,
        sourceType: payoutSource,
        cycleLabel: payoutCycle,
        scheduledDate: payoutDate,
        status: payoutUtr.trim() ? 'Paid' : 'Scheduled',
        utrRef: payoutUtr.trim()
      });
      setPayouts((prev) => [created, ...prev]);
      setPayoutAmount('');
      setPayoutUtr('');
      setNotice({
        type: 'ok',
        text: `Payout ${created.payoutId} (₹${created.amountINR.toLocaleString('en-IN')}) created as ${created.status}.`
      });
    } catch (err: any) {
      setNotice({ type: 'err', text: err?.message || 'Failed to schedule payout.' });
    } finally {
      setCreatingPayout(false);
    }
  };

  const handleConfirmMarkPaid = async (e: FormEvent) => {
    e.preventDefault();
    if (!markingPaid) return;
    setMarkingBusy(true);
    setNotice(null);
    try {
      const res = await markPartnerPayoutPaidAdmin(markingPaid.payoutId, markUtrInput);
      setPayouts((prev) =>
        prev.map((p) =>
          p.payoutId === markingPaid.payoutId
            ? { ...p, status: 'Paid', utrRef: markUtrInput.trim(), paidAt: res.paidAt, updatedAt: res.updatedAt }
            : p
        )
      );
      setMarkingPaid(null);
      setMarkUtrInput('');
      setNotice({ type: 'ok', text: `Payout ${markingPaid.payoutId} marked Paid with UTR ${markUtrInput.trim()}.` });
    } catch (err: any) {
      setNotice({ type: 'err', text: err?.message || 'Unable to mark payout paid.' });
    } finally {
      setMarkingBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Strict 2-Tab Primary Navigation */}
      <div className="rounded-2xl border border-amber-500/30 bg-[#060911] p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#F5D076]">
              <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
              <span>Pay-First Founder Control Panel</span>
            </div>
            <h2 className="font-display text-xl font-bold text-white">
              Paid Partners vs. Unpaid Leads &amp; Abandoned Checkouts
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {onOpenReferralPayouts && (
              <button
                type="button"
                onClick={onOpenReferralPayouts}
                className="px-3.5 py-2 rounded-xl bg-emerald-500/15 border border-emerald-400/35 text-emerald-200 text-xs font-bold flex items-center gap-1.5 hover:bg-emerald-500/25 cursor-pointer"
              >
                <Gift className="w-3.5 h-3.5" />
                <span>Referral Credits</span>
              </button>
            )}
            <button
              type="button"
              onClick={loadAll}
              className="p-2 rounded-xl bg-white/5 border border-white/15 text-slate-200 hover:text-amber-300 cursor-pointer"
              title="Refresh Partners & Leads"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* TWO CLEAN PRIMARY TABS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
          <button
            type="button"
            onClick={() => setPrimaryTab('paid_partners')}
            className={`min-h-[48px] px-4 py-3 rounded-xl text-xs sm:text-sm font-extrabold flex items-center justify-between gap-2 transition-all cursor-pointer ${
              primaryTab === 'paid_partners'
                ? 'bg-gradient-to-r from-amber-400 via-yellow-500 to-amber-500 text-slate-950 shadow-[0_8px_24px_-8px_rgba(245,158,11,0.55)]'
                : 'bg-[#0B1120] border border-white/15 text-slate-200 hover:border-amber-400/50'
            }`}
          >
            <span className="inline-flex items-center gap-2">
              <BadgeCheck className="w-4 h-4 shrink-0" />
              <span>Paid Franchise Partners</span>
            </span>
            <span
              className={`px-2 py-0.5 rounded-full text-[11px] font-mono tabular-nums ${
                primaryTab === 'paid_partners'
                  ? 'bg-slate-950/20 text-slate-950'
                  : 'bg-emerald-500/20 text-emerald-300'
              }`}
            >
              {partners.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setPrimaryTab('unpaid_leads')}
            className={`min-h-[48px] px-4 py-3 rounded-xl text-xs sm:text-sm font-extrabold flex items-center justify-between gap-2 transition-all cursor-pointer ${
              primaryTab === 'unpaid_leads'
                ? 'bg-gradient-to-r from-amber-400 via-yellow-500 to-amber-500 text-slate-950 shadow-[0_8px_24px_-8px_rgba(245,158,11,0.55)]'
                : 'bg-[#0B1120] border border-white/15 text-slate-200 hover:border-amber-400/50'
            }`}
          >
            <span className="inline-flex items-center gap-2">
              <UserPlus className="w-4 h-4 shrink-0" />
              <span>Unpaid Leads &amp; Abandoned Checkouts</span>
            </span>
            <span
              className={`px-2 py-0.5 rounded-full text-[11px] font-mono tabular-nums ${
                primaryTab === 'unpaid_leads'
                  ? 'bg-slate-950/20 text-slate-950'
                  : 'bg-amber-500/20 text-amber-300'
              }`}
            >
              {unpaidLeadsCount} open
            </span>
          </button>
        </div>
      </div>

      {notice && (
        <div
          className={`rounded-xl border px-4 py-3 text-xs flex items-center gap-2 ${
            notice.type === 'ok'
              ? 'bg-emerald-950/50 border-emerald-400/40 text-emerald-200'
              : 'bg-rose-950/50 border-rose-400/40 text-rose-200'
          }`}
        >
          {notice.type === 'ok' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
          )}
          <span>{notice.text}</span>
        </div>
      )}

      {loading ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 flex items-center justify-center gap-2 text-sm text-slate-500">
          <Loader2 className="w-5 h-5 animate-spin text-amber-500" />
          <span>Loading verified paid partners and unpaid leads...</span>
        </div>
      ) : primaryTab === 'paid_partners' ? (
        /* ================================================================== */
        /* TAB 1: PAID FRANCHISE PARTNERS (`partners`)                        */
        /* ================================================================== */
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'directory' as PartnerSubView, label: `Paid Partners (${partners.length})`, icon: Users },
              { id: 'deals' as PartnerSubView, label: `Client Deals (${deals.length})`, icon: Briefcase },
              { id: 'payouts' as PartnerSubView, label: `Tue/Fri Payouts (${payouts.length})`, icon: Wallet }
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setPartnerSubView(item.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
                    partnerSubView === item.id
                      ? 'bg-slate-900 dark:bg-amber-500/20 border border-amber-400/60 text-white dark:text-[#F5D076]'
                      : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-amber-400/40'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          {partnerSubView === 'directory' && (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm">
              <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search paid partner, payment ID, cert ID, territory..."
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-amber-500"
                  />
                </div>
                <span className="text-xs text-emerald-700 dark:text-emerald-300 font-semibold">
                  Showing verified Paid partners only (unpaid signups live in Tab 2).
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 uppercase text-[10px]">
                    <tr>
                      <th className="py-3 px-4">Partner</th>
                      <th className="py-3 px-4">Verified Payment</th>
                      <th className="py-3 px-4">Certificate ID</th>
                      <th className="py-3 px-4">Territory &amp; Plan</th>
                      <th className="py-3 px-4">Payout KYC</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                    {filteredPartners.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-8 px-4 text-center text-slate-500">
                          No verified paid partners yet. Partners appear here automatically after Razorpay payment succeeds or when you approve a wire transfer in the Unpaid Leads tab.
                        </td>
                      </tr>
                    ) : (
                      filteredPartners.map((p) => (
                        <tr key={p.uid} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                          <td className="py-3 px-4">
                            <div className="font-bold text-slate-900 dark:text-white">{p.displayName}</div>
                            <div className="text-[11px] text-slate-500 font-mono">{p.email}</div>
                            <div className="text-[10px] font-mono text-amber-600 dark:text-amber-400">{p.partnerCode}</div>
                          </td>
                          <td className="py-3 px-4">
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold tabular-nums">
                              Paid · ₹{(p.amountPaid || 0).toLocaleString('en-IN')}
                            </span>
                            <div className="text-[10px] font-mono text-slate-500 mt-0.5">
                              {p.paymentMethod || 'RAZORPAY'}: {p.razorpayPaymentId || '—'}
                            </div>
                          </td>
                          <td className="py-3 px-4 font-mono tabular-nums font-bold text-slate-800 dark:text-slate-200">
                            {p.certificateId}
                          </td>
                          <td className="py-3 px-4">
                            <div className="text-slate-800 dark:text-slate-200 font-medium">
                              {p.territory || p.cityOrPin || 'Unassigned'}
                            </div>
                            <div className="text-[11px] text-slate-500">{p.planTitle || '—'}</div>
                          </td>
                          <td className="py-3 px-4">
                            <span className="font-semibold text-slate-700 dark:text-slate-300">
                              {p.payoutMethod}
                            </span>
                            <div className="text-[10px] text-slate-500 font-mono truncate max-w-[140px]">
                              {p.upiId || p.ifscOrSwift || 'Not saved'}
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <span
                              className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                p.status === 'active'
                                  ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                                  : p.status === 'suspended'
                                    ? 'bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300'
                                    : 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300'
                              }`}
                            >
                              {p.status}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => openCertModal(p)}
                              className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Award className="w-3.5 h-3.5" />
                              <span>Activate / Lock</span>
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {partnerSubView === 'deals' && (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800 text-slate-500 uppercase text-[10px]">
                    <tr>
                      <th className="py-3 px-4">Deal &amp; Portal</th>
                      <th className="py-3 px-4">Partner</th>
                      <th className="py-3 px-4">Client</th>
                      <th className="py-3 px-4">Est. Value</th>
                      <th className="py-3 px-4">Approved Comm.</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                    {deals.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-8 px-4 text-center text-slate-500">
                          No partner client deals submitted yet.
                        </td>
                      </tr>
                    ) : (
                      deals.map((deal) => (
                        <tr key={deal.dealId} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                          <td className="py-3 px-4">
                            <div className="font-bold text-slate-900 dark:text-white">{deal.portalName}</div>
                            <div className="text-[10px] font-mono text-slate-500">{deal.dealId}</div>
                          </td>
                          <td className="py-3 px-4">
                            <div className="font-semibold text-slate-800 dark:text-slate-200">{deal.partnerName}</div>
                            <div className="text-[10px] font-mono text-amber-600 dark:text-amber-400">{deal.partnerCode}</div>
                          </td>
                          <td className="py-3 px-4">
                            <div className="font-semibold text-slate-900 dark:text-slate-100">{deal.clientName}</div>
                            <div className="text-[10px] text-slate-500">{deal.clientContact}</div>
                          </td>
                          <td className="py-3 px-4 tabular-nums text-slate-700 dark:text-slate-300">
                            ₹{(deal.estimatedValueINR || 0).toLocaleString('en-IN')}
                          </td>
                          <td className="py-3 px-4 tabular-nums font-bold text-emerald-700 dark:text-emerald-300">
                            ₹{(deal.commissionINR || 0).toLocaleString('en-IN')}
                          </td>
                          <td className="py-3 px-4 text-[11px] font-semibold text-slate-700 dark:text-slate-200">
                            {deal.status}
                          </td>
                          <td className="py-3 px-4 text-right whitespace-nowrap space-x-1.5">
                            <button
                              type="button"
                              onClick={() => openDealModal(deal)}
                              className="px-2.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-bold cursor-pointer"
                            >
                              Update
                            </button>
                            {deal.commissionINR > 0 && (
                              <button
                                type="button"
                                onClick={() => handleScheduleFromDeal(deal)}
                                className="px-2.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-[11px] font-bold cursor-pointer"
                              >
                                Schedule Payout
                              </button>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {partnerSubView === 'payouts' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <form
                onSubmit={handleCreatePayout}
                className="lg:col-span-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3.5 shadow-sm"
              >
                <div className="flex items-center gap-2 font-bold text-sm text-slate-900 dark:text-white">
                  <CalendarClock className="w-4 h-4 text-amber-500" />
                  <span>Create / Schedule Tue–Fri Payout</span>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Select Verified Partner
                  </label>
                  <select
                    value={payoutPartnerUid}
                    onChange={(e) => setPayoutPartnerUid(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
                  >
                    {partners.length === 0 ? (
                      <option value="">No paid partners yet</option>
                    ) : (
                      partners.map((p) => (
                        <option key={p.uid} value={p.uid}>
                          {p.displayName} ({p.partnerCode})
                        </option>
                      ))
                    )}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                      Amount (INR)
                    </label>
                    <input
                      type="number"
                      min={1}
                      required
                      value={payoutAmount}
                      onChange={(e) => setPayoutAmount(e.target.value)}
                      placeholder="15000"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs tabular-nums text-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                      Method
                    </label>
                    <select
                      value={payoutMethod}
                      onChange={(e) => setPayoutMethod(e.target.value as PayoutMethod)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
                    >
                      <option value="IMPS">IMPS</option>
                      <option value="SWIFT">SWIFT</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                      Source Type
                    </label>
                    <select
                      value={payoutSource}
                      onChange={(e) => setPayoutSource(e.target.value as PartnerPayoutSource)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
                    >
                      <option value="combined">Combined</option>
                      <option value="referral">Referral</option>
                      <option value="service_commission">Service Comm.</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                      Cycle Date
                    </label>
                    <input
                      type="date"
                      value={payoutDate}
                      onChange={(e) => setPayoutDate(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Cycle Label
                  </label>
                  <select
                    value={payoutCycle}
                    onChange={(e) => setPayoutCycle(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
                  >
                    <option value="Tue Payout Cycle">Tue Payout Cycle</option>
                    <option value="Fri Payout Cycle">Fri Payout Cycle</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    UTR Ref (optional — marks Paid immediately)
                  </label>
                  <input
                    type="text"
                    value={payoutUtr}
                    onChange={(e) => setPayoutUtr(e.target.value)}
                    placeholder="IMPS500129884210"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-mono text-slate-900 dark:text-white"
                  />
                </div>

                <button
                  type="submit"
                  disabled={creatingPayout || partners.length === 0}
                  className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold cursor-pointer disabled:opacity-50"
                >
                  {creatingPayout ? 'Saving...' : payoutUtr.trim() ? 'Record Paid Payout' : 'Schedule Payout'}
                </button>
              </form>

              <div className="lg:col-span-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800 text-slate-500 uppercase text-[10px]">
                      <tr>
                        <th className="py-3 px-4">Partner</th>
                        <th className="py-3 px-4">Amount</th>
                        <th className="py-3 px-4">Method &amp; Cycle</th>
                        <th className="py-3 px-4">UTR Ref</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                      {payouts.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="py-8 px-4 text-center text-slate-500">
                            No partner payouts created yet.
                          </td>
                        </tr>
                      ) : (
                        payouts.map((p) => (
                          <tr key={p.payoutId} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                            <td className="py-3 px-4">
                              <div className="font-bold text-slate-900 dark:text-white">{p.partnerName}</div>
                              <div className="text-[10px] font-mono text-slate-500">{p.partnerCode}</div>
                            </td>
                            <td className="py-3 px-4 font-bold tabular-nums text-emerald-700 dark:text-emerald-300">
                              ₹{p.amountINR.toLocaleString('en-IN')}
                            </td>
                            <td className="py-3 px-4">
                              <div className="font-semibold text-slate-800 dark:text-slate-200">{p.method}</div>
                              <div className="text-[10px] text-slate-500">{p.cycleLabel} · {p.scheduledDate}</div>
                            </td>
                            <td className="py-3 px-4 font-mono text-[11px] text-slate-600 dark:text-slate-300">
                              {p.utrRef || '—'}
                            </td>
                            <td className="py-3 px-4">
                              <span
                                className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                  p.status === 'Paid'
                                    ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                                    : 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300'
                                }`}
                              >
                                {p.status}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-right whitespace-nowrap">
                              {p.status !== 'Paid' && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setMarkingPaid(p);
                                    setMarkUtrInput('');
                                  }}
                                  className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold cursor-pointer"
                                >
                                  Mark Paid
                                </button>
                              )}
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
        </div>
      ) : (
        /* ================================================================== */
        /* TAB 2: UNPAID LEADS & ABANDONED CHECKOUTS (`leads`)                */
        /* ================================================================== */
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm">
          <div className="p-4 border-b border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={leadSearch}
                  onChange={(e) => setLeadSearch(e.target.value)}
                  placeholder="Search lead name, email, WhatsApp, city, plan..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-amber-500"
                />
              </div>
              <span className="text-xs text-amber-700 dark:text-amber-300 font-semibold">
                Follow up on WhatsApp or manually approve a wire transfer to promote to Paid Partners.
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'all', label: `All (${leads.length})` },
                  { id: 'vip', label: `VIP Leads (${leads.filter((l) => l.status === 'VIP Lead').length})` },
                  {
                    id: 'checkout',
                    label: `Unpaid Checkouts (${leads.filter((l) => l.source === 'checkout_drawer').length})`
                  },
                  {
                    id: 'briefing',
                    label: `Briefing Seats (${leads.filter((l) => l.source === 'briefing_seat').length})`
                  },
                  {
                    id: 'followed_up',
                    label: `Followed Up (${leads.filter((l) => l.status === 'Followed Up').length})`
                  },
                  {
                    id: 'converted',
                    label: `Converted (${leads.filter((l) => l.status === 'Converted').length})`
                  }
                ] as { id: LeadFilter; label: string }[]
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setLeadFilter(f.id)}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer transition-colors ${
                    leadFilter === f.id
                      ? 'bg-amber-500 text-slate-950'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 uppercase text-[10px]">
                <tr>
                  <th className="py-3 px-4">Lead Contact</th>
                  <th className="py-3 px-4">City / PIN</th>
                  <th className="py-3 px-4">Plan &amp; Source</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Follow-Up &amp; Promotion Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                {filteredLeads.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 px-4 text-center text-slate-500">
                      No leads match this filter yet.
                    </td>
                  </tr>
                ) : (
                  filteredLeads.map((lead) => (
                    <tr key={lead.leadId} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                      <td className="py-3 px-4">
                        <div className="font-bold text-slate-900 dark:text-white">{lead.fullName}</div>
                        <div className="text-[11px] font-mono text-slate-500">{lead.email}</div>
                        <div className="text-[11px] font-mono tabular-nums text-emerald-700 dark:text-emerald-300">
                          {lead.phone}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-slate-700 dark:text-slate-200 font-medium">
                        {lead.cityOrPin}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-semibold text-slate-900 dark:text-white">
                          {lead.planTitle || 'General Inquiry'}
                          {lead.amountINR ? ` · ₹${lead.amountINR.toLocaleString('en-IN')}` : ''}
                        </div>
                        <div className="text-[10px] text-slate-500">
                          {LEAD_SOURCE_LABEL[lead.source] || lead.source}
                          {lead.referralCode ? ` · Ref: ${lead.referralCode}` : ''}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            lead.status === 'VIP Lead'
                              ? 'bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300'
                              : lead.status === 'Converted'
                                ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                                : lead.status === 'Followed Up'
                                  ? 'bg-sky-100 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300'
                                  : 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300'
                          }`}
                        >
                          {lead.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap space-x-1.5">
                        <a
                          href={buildLeadWhatsAppUrl(lead)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold transition-colors"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>Follow Up on WhatsApp</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                        {lead.status !== 'Followed Up' && lead.status !== 'Converted' && (
                          <button
                            type="button"
                            onClick={() => handleMarkLeadStatus(lead, 'Followed Up')}
                            className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-[11px] font-semibold cursor-pointer"
                          >
                            Mark Followed Up
                          </button>
                        )}
                        {lead.status !== 'Converted' && (
                          <button
                            type="button"
                            onClick={() => openConvertLeadModal(lead)}
                            className="px-2.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-[11px] font-bold cursor-pointer"
                          >
                            Approve Wire &amp; Activate
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODAL: APPROVE WIRE TRANSFER & CONVERT LEAD TO PAID PARTNER */}
      {convertingLead && (
        <div className="fixed inset-0 z-[120] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleConvertLead}
            className="w-full max-w-md rounded-2xl border border-emerald-500/40 bg-[#0B1120] p-6 space-y-4 text-slate-100"
          >
            <h3 className="font-display text-lg font-bold text-emerald-300">
              Approve Wire &amp; Activate Partner
            </h3>
            <p className="text-xs text-slate-300">
              Promoting <strong className="text-white">{convertingLead.fullName}</strong> ({convertingLead.email}) from <code className="text-amber-300">leads</code> to verified <code className="text-emerald-300">partners</code>.
            </p>
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                Bank Wire / UTR / SWIFT Reference *
              </label>
              <input
                type="text"
                required
                minLength={4}
                value={wireRefDraft}
                onChange={(e) => setWireRefDraft(e.target.value)}
                placeholder="e.g., UTR50192837461"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#060911] border border-white/15 text-sm font-mono text-white"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                  Amount Received (INR) *
                </label>
                <input
                  type="number"
                  min={100}
                  required
                  value={wireAmountDraft}
                  onChange={(e) => setWireAmountDraft(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#060911] border border-white/15 text-sm tabular-nums text-white"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                  Tier Key
                </label>
                <select
                  value={wireTierDraft}
                  onChange={(e) => setWireTierDraft(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-[#060911] border border-white/15 text-sm text-white"
                >
                  <option value="basic">basic</option>
                  <option value="standard">standard</option>
                  <option value="corporate">corporate</option>
                  <option value="platinum">platinum</option>
                  <option value="entrepreneur">entrepreneur</option>
                  <option value="retirement">retirement</option>
                  <option value="enterprise">enterprise</option>
                  <option value="global">global</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                Plan Title *
              </label>
              <input
                type="text"
                required
                value={wirePlanTitleDraft}
                onChange={(e) => setWirePlanTitleDraft(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#060911] border border-white/15 text-sm text-white"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConvertingLead(null)}
                className="px-4 py-2 rounded-xl border border-white/15 text-xs font-semibold text-slate-300 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={convertingBusy}
                className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold cursor-pointer disabled:opacity-60"
              >
                {convertingBusy ? 'Activating...' : 'Approve & Promote to Paid Partner'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: ACTIVATE CERTIFICATE & LOCK TERRITORY */}
      {editingPartner && (
        <div className="fixed inset-0 z-[120] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleActivateCert}
            className="w-full max-w-md rounded-2xl border border-amber-500/40 bg-[#0B1120] p-6 space-y-4 text-slate-100"
          >
            <h3 className="font-display text-lg font-bold text-[#F5D076]">
              Activate Certificate &amp; Territory
            </h3>
            <p className="text-xs text-slate-400">
              Partner: <strong className="text-white">{editingPartner.displayName}</strong> ({editingPartner.email})
            </p>
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                Certificate ID (syncs to Homepage Verifier)
              </label>
              <input
                type="text"
                required
                value={certIdDraft}
                onChange={(e) => setCertIdDraft(e.target.value.toUpperCase())}
                placeholder="TDG-FRAN-2027-1042"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#060911] border border-white/15 text-sm font-mono text-white"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                Locked Territory
              </label>
              <input
                type="text"
                required
                value={territoryDraft}
                onChange={(e) => setTerritoryDraft(e.target.value)}
                placeholder="e.g., Chandigarh — District Rights"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#060911] border border-white/15 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                Plan Title
              </label>
              <input
                type="text"
                required
                value={planTitleDraft}
                onChange={(e) => setPlanTitleDraft(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#060911] border border-white/15 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                License Status
              </label>
              <select
                value={statusDraft}
                onChange={(e) => setStatusDraft(e.target.value as any)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#060911] border border-white/15 text-sm text-white"
              >
                <option value="active">Active (Verifiable Publicly)</option>
                <option value="pending_activation">Pending Activation</option>
                <option value="suspended">Suspended / Revoked</option>
              </select>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingPartner(null)}
                className="px-4 py-2 rounded-xl border border-white/15 text-xs font-semibold text-slate-300 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingCert}
                className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold cursor-pointer disabled:opacity-60"
              >
                {savingCert ? 'Activating...' : 'Save & Sync Registry'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: UPDATE DEAL COMMISSION */}
      {editingDeal && (
        <div className="fixed inset-0 z-[120] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveDeal}
            className="w-full max-w-md rounded-2xl border border-amber-500/40 bg-[#0B1120] p-6 space-y-4 text-slate-100"
          >
            <h3 className="font-display text-lg font-bold text-[#F5D076]">
              Update Deal &amp; Commission
            </h3>
            <p className="text-xs text-slate-400">
              {editingDeal.clientName} · {editingDeal.portalName}
            </p>
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                Status
              </label>
              <select
                value={dealStatusDraft}
                onChange={(e) => setDealStatusDraft(e.target.value as PartnerDealStatus)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#060911] border border-white/15 text-sm text-white"
              >
                <option value="Submitted">Submitted</option>
                <option value="Corporate Desk Processing">Corporate Desk Processing</option>
                <option value="Completed & Commission Credited">Completed &amp; Commission Credited</option>
                <option value="Declined">Declined</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                Approved Commission (INR)
              </label>
              <input
                type="number"
                min={0}
                value={dealCommissionDraft}
                onChange={(e) => setDealCommissionDraft(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#060911] border border-white/15 text-sm tabular-nums text-white"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                Corporate Desk Notes
              </label>
              <textarea
                rows={3}
                value={dealNotesDraft}
                onChange={(e) => setDealNotesDraft(e.target.value)}
                className="w-full p-3 rounded-xl bg-[#060911] border border-white/15 text-xs text-white"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingDeal(null)}
                className="px-4 py-2 rounded-xl border border-white/15 text-xs font-semibold text-slate-300 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingDeal}
                className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold cursor-pointer disabled:opacity-60"
              >
                {savingDeal ? 'Saving...' : 'Save Deal Update'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: MARK PAYOUT PAID WITH UTR */}
      {markingPaid && (
        <div className="fixed inset-0 z-[120] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleConfirmMarkPaid}
            className="w-full max-w-md rounded-2xl border border-emerald-500/40 bg-[#0B1120] p-6 space-y-4 text-slate-100"
          >
            <h3 className="font-display text-lg font-bold text-emerald-300">
              Mark Payout as Paid
            </h3>
            <p className="text-xs text-slate-300">
              {markingPaid.partnerName} · <strong className="tabular-nums">₹{markingPaid.amountINR.toLocaleString('en-IN')}</strong> ({markingPaid.method})
            </p>
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                IMPS / SWIFT UTR Reference Number
              </label>
              <input
                type="text"
                required
                value={markUtrInput}
                onChange={(e) => setMarkUtrInput(e.target.value)}
                placeholder="e.g., IMPS500129884210"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#060911] border border-white/15 text-sm font-mono text-white"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setMarkingPaid(null)}
                className="px-4 py-2 rounded-xl border border-white/15 text-xs font-semibold text-slate-300 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={markingBusy}
                className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold cursor-pointer disabled:opacity-60"
              >
                {markingBusy ? 'Updating...' : 'Confirm Paid & Save UTR'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
