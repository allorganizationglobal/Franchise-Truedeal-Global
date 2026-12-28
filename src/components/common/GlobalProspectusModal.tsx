import { useEffect } from 'react';
import {
  X,
  Printer,
  Download,
  CalendarClock,
  ShieldCheck,
  Globe,
  Landmark,
  ExternalLink
} from 'lucide-react';
import { FranchiseStorageService } from '../../services/storage';
import { ECOSYSTEM_PORTALS } from '../../config/ecosystemPortals';
import {
  CURRENCY_META,
  INDICATIVE_FX_NOTICE,
  formatConvertedPrice
} from '../../utils/currency';
import { calculateReferralCommissionINR } from '../../utils/referralTracking';
import { Currency } from '../../types/franchise';

interface GlobalProspectusModalProps {
  isOpen: boolean;
  onClose: () => void;
  currency: Currency;
  onOpenDiscoveryCall?: (preset?: { territory?: string; tier?: string }) => void;
}

const TERRITORY_MATRIX_ROWS = [
  {
    feature: 'Ecosystem Portal Monetization',
    entry: 'Core Digital Catalog',
    regional: '10+ Priority Verticals',
    national: 'All 15 Group Portals',
    global: 'All 15 Portals (Full Rights)'
  },
  {
    feature: 'Territory Exclusivity',
    entry: 'Non-Exclusive',
    regional: 'City / Metro Cluster',
    national: 'Country / State Master',
    global: 'Multi-Region Global Rights'
  },
  {
    feature: 'White-Label Brand Rights',
    entry: 'Authorized Reseller',
    regional: 'Co-Branded Desk',
    national: 'Custom White-Label Suite',
    global: 'Full Enterprise White-Label'
  },
  {
    feature: 'Dedicated Account Manager',
    entry: 'Shared Partner Desk',
    regional: 'Regional Coordinator',
    national: 'Senior Key Account Lead',
    global: 'Executive Director Liaison'
  },
  {
    feature: 'Inbound Lead Routing',
    entry: 'Self-Sourced',
    regional: 'City Campaign Share',
    national: 'Priority National Routing',
    global: 'Global Overflow & Enterprise'
  },
  {
    feature: 'Cross-Border SWIFT Wire Billing',
    entry: 'Card / Razorpay',
    regional: 'Card / Wire Invoicing',
    national: 'Corporate SWIFT & LC',
    global: 'Dedicated Multi-Currency Desk'
  },
  {
    feature: 'Direct Sub-Franchise Referral',
    entry: '10% Base Fee',
    regional: '10% Base Fee',
    national: '10% Base Fee',
    global: '10% Base Fee (₹1,00,000)'
  }
];

export function GlobalProspectusModal({
  isOpen,
  onClose,
  currency,
  onOpenDiscoveryCall
}: GlobalProspectusModalProps) {
  const plans = FranchiseStorageService.getPlans();
  const config = FranchiseStorageService.getComplianceConfig();

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadHtml = () => {
    const planRows = plans
      .map((p) => {
        const refInr = calculateReferralCommissionINR(p.priceINR);
        return `<tr>
          <td><strong>${p.title}</strong><br/><span style="color:#64748b;font-size:11px">${p.territoryScope || ''}</span></td>
          <td style="text-align:right;font-family:monospace">₹${p.priceINR.toLocaleString('en-IN')}</td>
          <td style="text-align:right;font-family:monospace">${formatConvertedPrice(p.priceINR, currency, { includeCode: true })}</td>
          <td style="text-align:right;font-family:monospace">10% (${formatConvertedPrice(refInr, currency)})</td>
        </tr>`;
      })
      .join('');

    const portalItems = ECOSYSTEM_PORTALS.map(
      (portal) =>
        `<div style="border:1px solid #e2e8f0;padding:8px 10px;border-radius:6px;font-size:11px"><strong>${portal.indexLabel}. ${portal.title}</strong><br/><span style="color:#64748b">${portal.domain}</span></div>`
    ).join('');

    const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"/>
<title>TRUEDEAL GLOBAL — 2026 Global Franchise Prospectus</title>
<style>
  body { font-family: Georgia, serif; color: #0f172a; margin: 32px auto; max-width: 900px; line-height: 1.5; }
  h1, h2 { color: #060911; }
  .eyebrow { font-family: system-ui, sans-serif; font-size: 11px; letter-spacing: 0.14em; text-transform: uppercase; color: #b45309; font-weight: 700; }
  .meta { font-family: system-ui, sans-serif; font-size: 12px; color: #475569; margin-bottom: 24px; }
  table { width: 100%; border-collapse: collapse; margin: 16px 0 24px; font-family: system-ui, sans-serif; font-size: 12px; }
  th, td { border-bottom: 1px solid #e2e8f0; padding: 9px 10px; text-align: left; }
  th { background: #060911; color: #f5d076; font-size: 11px; text-transform: uppercase; letter-spacing: 0.06em; }
  .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; font-family: system-ui, sans-serif; }
  .note { background: #fffbeb; border: 1px solid #fcd34d; padding: 12px; border-radius: 8px; font-family: system-ui, sans-serif; font-size: 11px; color: #78350f; margin-top: 20px; }
</style>
</head>
<body>
  <div class="eyebrow">Private Banking & Global Consulting Edition</div>
  <h1>2026 Global Franchise Investment Prospectus</h1>
  <div class="meta">
    <strong>TRUEDEAL GLOBAL OPC PVT LTD</strong> · DDA Sheds, Okhla Phase – 1, New Delhi, India<br/>
    info@truedealglobal.com · franchise@truedealglobal.com · +91-8091667890 · https://businessfranchise.truedealglobal.com/
  </div>

  <h2>1. Lifetime Franchise Plans & Referral Schedule (${CURRENCY_META[currency].label})</h2>
  <table>
    <thead>
      <tr>
        <th>Package Tier</th>
        <th style="text-align:right">Base Fee (INR)</th>
        <th style="text-align:right">Indicative (${currency})</th>
        <th style="text-align:right">Referral Payout</th>
      </tr>
    </thead>
    <tbody>${planRows}</tbody>
  </table>
  <p style="font-family:system-ui,sans-serif;font-size:11px;color:#475569">${INDICATIVE_FX_NOTICE}</p>

  <h2>2. 15-Portal Global Ecosystem Portfolio</h2>
  <div class="grid">${portalItems}</div>

  <h2>3. Settlement & Corporate Banking Credentials</h2>
  <p style="font-family:system-ui,sans-serif;font-size:12px">
    <strong>Beneficiary:</strong> ${config.bankDetails.beneficiaryName}<br/>
    <strong>Bank:</strong> ${config.bankDetails.bankName} (${config.bankDetails.accountType}) — ${config.bankDetails.branchName}<br/>
    <strong>Account No:</strong> ${config.bankDetails.accountNumber} · <strong>IFSC:</strong> ${config.bankDetails.ifscCode}<br/>
    <strong>International Settlement:</strong> Visa, Mastercard, Amex, Razorpay International &amp; SWIFT Corporate Wire Invoice.
  </p>

  <div class="note">
    <strong>Earnings &amp; Risk Disclosure:</strong> All illustrative margins, projections, and unit-economics models represent non-guaranteed commercial scenarios. Actual outcomes vary by territory, execution, and market demand. Formal franchise rights activate strictly following KYC/AML verification and signed agreement execution.
  </div>
</body>
</html>`;

    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'TrueDeal-Global-2026-Franchise-Prospectus.html';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#04060c]/88 backdrop-blur-md p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="2026 Global Franchise Prospectus"
      onClick={onClose}
    >
      <div
        className="official-receipt-printable relative w-full max-w-5xl max-h-[92vh] overflow-y-auto rounded-3xl border border-amber-500/35 bg-[#080c16] text-slate-100 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky Executive Action Header */}
        <div className="no-print sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 border-b border-amber-500/20 bg-[#080c16]/95 px-5 py-4 backdrop-blur-md sm:px-8">
          <div>
            <div className="text-[11px] font-semibold tracking-wider text-amber-400">
              Institutional Investor Dossier
            </div>
            <h2
              className="text-lg font-bold text-white sm:text-xl"
              style={{ fontFamily: '"Cinzel", Georgia, serif' }}
            >
              2026 Global Franchise Prospectus
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 transition-colors hover:bg-amber-400 whitespace-nowrap"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Print / Save PDF</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadHtml}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-amber-500/35 bg-white/[0.04] px-4 py-2 text-xs font-semibold text-amber-200 transition-colors hover:bg-amber-500/10 whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download Prospectus</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close prospectus"
              className="cursor-pointer rounded-xl border border-white/10 bg-white/[0.04] p-2 text-slate-400 hover:border-amber-500/40 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Printable Executive Summary Sheet */}
        <div className="space-y-8 p-6 sm:p-8 lg:p-10">
          {/* Executive Cover Band */}
          <div className="flex flex-col justify-between gap-6 border-b border-amber-500/20 pb-6 md:flex-row md:items-end">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-amber-400">
                <Globe className="h-4 w-4" />
                <span>UAE/GCC · USA · UK · Canada · Europe · Australia</span>
              </div>
              <h1
                className="text-2xl font-bold tracking-wide text-white sm:text-3xl"
                style={{ fontFamily: '"Cinzel", Georgia, serif' }}
              >
                TRUEDEAL GLOBAL OPC PVT LTD
              </h1>
              <p className="text-xs leading-relaxed text-slate-300 sm:text-sm">
                Turnkey multi-vertical global franchise architecture spanning 15 specialized digital portals with centralized corporate fulfillment, zero annual royalty, and multi-currency cross-border settlement.
              </p>
            </div>
            <div className="shrink-0 space-y-1 text-left text-xs text-slate-300 md:text-right font-mono tabular-nums">
              <div className="font-sans font-bold text-amber-300">Global Partner Desk</div>
              <div>+91-8091667890</div>
              <div>info@truedealglobal.com</div>
              <div className="font-sans text-[11px] text-slate-400">
                DDA Sheds, Okhla Phase – 1, New Delhi
              </div>
            </div>
          </div>

          {/* 1. All 8 Lifetime Franchise Plans Table */}
          <section className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3
                className="text-lg font-bold text-amber-200"
                style={{ fontFamily: '"Cinzel", Georgia, serif' }}
              >
                01. Lifetime Franchise Investment Tiers
              </h3>
              <span className="text-[11px] text-slate-400 font-mono">
                Active Display: {CURRENCY_META[currency].label}
              </span>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-white/10">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-amber-500/20 bg-[#0d1424] text-[11px] font-bold uppercase tracking-wider text-amber-300">
                    <th className="px-4 py-3">Franchise Tier</th>
                    <th className="px-4 py-3 text-right">Base Fee (INR)</th>
                    <th className="px-4 py-3 text-right">Indicative ({currency})</th>
                    <th className="px-4 py-3 text-right">10% Referral Payout</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06] tabular-nums font-mono">
                  {plans.map((p) => {
                    const refINR = calculateReferralCommissionINR(p.priceINR);
                    return (
                      <tr key={p.id} className="hover:bg-white/[0.02]">
                        <td className="px-4 py-2.5 font-sans">
                          <div className="font-semibold text-white">{p.title}</div>
                          <div className="text-[11px] text-slate-400">{p.territoryScope}</div>
                        </td>
                        <td className="px-4 py-2.5 text-right text-slate-200 whitespace-nowrap">
                          ₹{p.priceINR.toLocaleString('en-IN')}
                        </td>
                        <td className="px-4 py-2.5 text-right font-semibold text-amber-300 whitespace-nowrap">
                          {formatConvertedPrice(p.priceINR, currency)}
                        </td>
                        <td className="px-4 py-2.5 text-right text-emerald-300 whitespace-nowrap">
                          {formatConvertedPrice(refINR, currency)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p className="text-[11px] text-slate-400">{INDICATIVE_FX_NOTICE}</p>
          </section>

          {/* 2. Territory Rights & Tier Comparison Matrix */}
          <section className="space-y-3">
            <h3
              className="text-lg font-bold text-amber-200"
              style={{ fontFamily: '"Cinzel", Georgia, serif' }}
            >
              02. Territory Rights &amp; Partner Governance
            </h3>
            <div className="overflow-x-auto rounded-2xl border border-white/10">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-amber-500/20 bg-[#0d1424] text-[10px] font-bold uppercase tracking-wider text-amber-300">
                    <th className="px-3.5 py-2.5">Capability</th>
                    <th className="px-3.5 py-2.5">Entry / Digital</th>
                    <th className="px-3.5 py-2.5">Regional / City</th>
                    <th className="px-3.5 py-2.5">National Master</th>
                    <th className="px-3.5 py-2.5 text-white">Global Plan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06] text-slate-300">
                  {TERRITORY_MATRIX_ROWS.map((row) => (
                    <tr key={row.feature}>
                      <td className="px-3.5 py-2.5 font-semibold text-white whitespace-nowrap">{row.feature}</td>
                      <td className="px-3.5 py-2.5">{row.entry}</td>
                      <td className="px-3.5 py-2.5">{row.regional}</td>
                      <td className="px-3.5 py-2.5">{row.national}</td>
                      <td className="px-3.5 py-2.5 font-semibold text-amber-200">{row.global}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* 3. All 15 TrueDeal Global Ecosystem Portals */}
          <section className="space-y-3">
            <h3
              className="text-lg font-bold text-amber-200"
              style={{ fontFamily: '"Cinzel", Georgia, serif' }}
            >
              03. Interconnected 15-Portal Ecosystem
            </h3>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 text-xs">
              {ECOSYSTEM_PORTALS.map((portal) => (
                <a
                  key={portal.id}
                  href={portal.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5 hover:border-amber-500/40"
                >
                  <div className="min-w-0">
                    <div className="font-semibold text-white truncate">
                      {portal.indexLabel}. {portal.title}
                    </div>
                    <div className="text-[10px] text-slate-400 truncate">{portal.domain}</div>
                  </div>
                  <ExternalLink className="h-3 w-3 shrink-0 text-amber-400/70" />
                </a>
              ))}
            </div>
          </section>

          {/* 4. Corporate Settlement & Compliance Footer */}
          <div className="grid grid-cols-1 gap-4 rounded-2xl border border-amber-500/20 bg-white/[0.02] p-5 text-xs md:grid-cols-2">
            <div className="space-y-1.5">
              <div className="flex items-center gap-1.5 font-bold text-amber-300">
                <Landmark className="h-4 w-4" />
                <span>Corporate Settlement &amp; SWIFT Wire</span>
              </div>
              <p className="text-slate-300">
                Beneficiary: <strong className="text-white">{config.bankDetails.beneficiaryName}</strong>
              </p>
              <p className="font-mono text-slate-300">
                {config.bankDetails.bankName} · A/C {config.bankDetails.accountNumber} · IFSC {config.bankDetails.ifscCode}
              </p>
              <p className="text-[11px] text-slate-400">
                Visa, Mastercard, Amex, Razorpay International &amp; SWIFT Corporate Wire Invoice available.
              </p>
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center gap-1.5 font-bold text-emerald-300">
                <ShieldCheck className="h-4 w-4" />
                <span>Compliance &amp; Risk Disclosure</span>
              </div>
              <p className="text-[11px] leading-relaxed text-slate-300">
                No fixed salary or guaranteed return is represented. All franchise onboarding requires KYC/AML compliance verification and written agreement execution. Illustrative margins depend on local market demand and execution.
              </p>
            </div>
          </div>

          {onOpenDiscoveryCall && (
            <div className="no-print flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
              <p className="text-xs text-slate-400">
                Ready to discuss country exclusivity or corporate white-label rights?
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenDiscoveryCall({ tier: 'Global Master Franchise (Country / Regional)' });
                }}
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-amber-500 px-5 py-2.5 text-xs font-bold text-slate-950 transition-colors hover:bg-amber-400"
              >
                <CalendarClock className="h-4 w-4" />
                <span>Schedule 1-on-1 Executive Discovery Call</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export { TERRITORY_MATRIX_ROWS };
