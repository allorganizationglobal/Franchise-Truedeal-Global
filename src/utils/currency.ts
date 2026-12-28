import { Currency } from '../types/franchise';

export interface CurrencyConfig {
  code: Currency;
  symbol: string;
  label: string;
  shortLabel: string;
  locale: string;
  /** Indicative INR value per 1 unit of this currency */
  inrPerUnit: number;
  /** Cross-border FX markup applied to non-INR reference conversions */
  internationalMarkupPct: number;
  regionHint: string;
}

export const INDICATIVE_FX_NOTICE =
  'Indicative conversion; settled via international card or SWIFT corporate wire.';

export const CURRENCY_LIST: Currency[] = ['INR', 'USD', 'AED', 'GBP', 'EUR'];

export const CURRENCY_META: Record<Currency, CurrencyConfig> = {
  INR: {
    code: 'INR',
    symbol: '₹',
    label: 'INR (₹)',
    shortLabel: 'INR',
    locale: 'en-IN',
    inrPerUnit: 1,
    internationalMarkupPct: 0,
    regionHint: 'Domestic India'
  },
  USD: {
    code: 'USD',
    symbol: '$',
    label: 'USD ($)',
    shortLabel: 'USD',
    locale: 'en-US',
    inrPerUnit: 87.5,
    internationalMarkupPct: 10,
    regionHint: 'USA & Global'
  },
  AED: {
    code: 'AED',
    symbol: 'د.إ',
    label: 'AED (د.إ)',
    shortLabel: 'AED',
    locale: 'en-AE',
    inrPerUnit: 23.82,
    internationalMarkupPct: 10,
    regionHint: 'UAE & GCC'
  },
  GBP: {
    code: 'GBP',
    symbol: '£',
    label: 'GBP (£)',
    shortLabel: 'GBP',
    locale: 'en-GB',
    inrPerUnit: 110.5,
    internationalMarkupPct: 10,
    regionHint: 'United Kingdom'
  },
  EUR: {
    code: 'EUR',
    symbol: '€',
    label: 'EUR (€)',
    shortLabel: 'EUR',
    locale: 'en-IE',
    inrPerUnit: 95.0,
    internationalMarkupPct: 10,
    regionHint: 'Europe'
  }
};

export function getCurrencySymbol(currency: Currency): string {
  return CURRENCY_META[currency]?.symbol || '₹';
}

/**
 * Converts an authoritative INR amount into a clean rounded figure in the target currency.
 * Keeps INR exact and uses rounded whole numbers for international display clarity.
 */
export function convertINRToCurrency(inrAmount: number, currency: Currency): number {
  if (!Number.isFinite(inrAmount)) return 0;
  if (currency === 'INR') return Math.round(inrAmount);

  const meta = CURRENCY_META[currency];
  if (!meta) return Math.round(inrAmount);

  const raw = (inrAmount / meta.inrPerUnit) * (1 + meta.internationalMarkupPct / 100);
  // Clean executive rounding while staying faithful for small tiers
  if (raw >= 10000) return Math.round(raw / 50) * 50;
  if (raw >= 1000) return Math.round(raw / 10) * 10;
  return Math.round(raw);
}

/**
 * Formats an authoritative INR amount in the chosen display currency.
 */
export function formatConvertedPrice(
  inrAmount: number,
  currency: Currency,
  options?: { includeCode?: boolean }
): string {
  const meta = CURRENCY_META[currency] || CURRENCY_META.INR;
  const converted = convertINRToCurrency(inrAmount, currency);
  const formattedNumber = converted.toLocaleString(meta.locale);

  if (currency === 'AED') {
    const core = `AED ${formattedNumber}`;
    return options?.includeCode ? `${core} (${meta.symbol})` : `${meta.symbol} ${formattedNumber}`;
  }

  const core = `${meta.symbol}${formattedNumber}`;
  return options?.includeCode ? `${core} ${meta.code}` : core;
}
