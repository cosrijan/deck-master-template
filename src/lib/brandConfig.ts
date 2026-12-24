import React, { createContext, useContext, useEffect, useState } from 'react';

export interface BrandTokens {
  primary: string;
  hover: string;
  fg: '#FFFFFF' | '#111827';
  soft: string;
  accentText: string;
  softDark: string;
  primaryRgb: string;
  accentTextRgb: string;
}

export interface BrandConfig {
  company: string;
  shortName: string;
  city: string;
  phone: string;
  telHref: string;
  accent: string;
  tokens: BrandTokens;
  isPreview: boolean;
  rawSearch: string;
}

export const DEFAULT_ACCENT = '#8A3E12';

export const DEFAULT_BRAND_RAW = {
  company: 'Timberline Deck & Patio',
  city: 'Austin, TX',
  phone: '(512) 555-0194',
  accent: DEFAULT_ACCENT,
};

/**
 * Trim whitespace, strip `<` and `>`, and enforce max character length.
 */
export function sanitizeText(value: string | null | undefined, maxLen: number): string {
  if (!value) return '';
  return value.replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, maxLen);
}

/**
 * Strip trailing legal suffixes (LLC, Inc., Co., Corp., Company, Ltd.) to derive shortName.
 */
export function deriveShortName(company: string): string {
  const cleaned = company.trim();
  const stripped = cleaned
    .replace(/(?:,?\s+(?:LLC|Inc\.?|Co\.?|Corp\.?|Company|Ltd\.?))+\s*$/i, '')
    .trim();
  return stripped || cleaned;
}

/**
 * Strip non-digits and construct a clickable North American / E.164 tel: URI.
 */
export function buildTelHref(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (!digits) return 'tel:+15125550194';
  if (digits.length === 10) return `tel:+1${digits}`;
  if (digits.length === 11 && digits.startsWith('1')) return `tel:+${digits}`;
  return `tel:+${digits}`;
}

/**
 * WCAG 2.1 relative luminance for a 6-digit hex string (#RRGGBB).
 */
export function getRelativeLuminance(hex: string): number {
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;

  const toLinear = (c: number) =>
    c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);

  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

/**
 * Validate 6-character hex (with or without leading `#`) and enforce WCAG luminance guardrail:
 * Reject if luminance > 0.78 (too light) or < 0.02 (near pure black).
 */
export function validateAccentHex(rawAccent: string | null | undefined): string {
  if (!rawAccent) return DEFAULT_ACCENT;
  const cleaned = rawAccent.trim().replace(/^#/, '');
  if (!/^[0-9a-fA-F]{6}$/.test(cleaned)) return DEFAULT_ACCENT;

  const normalized = `#${cleaned.toUpperCase()}`;
  const luminance = getRelativeLuminance(normalized);
  if (luminance > 0.78 || luminance < 0.02) {
    return DEFAULT_ACCENT;
  }
  return normalized;
}

/**
 * Lighten a 6-digit hex color until it achieves >= 0.36 relative luminance
 * (~6.8:1+ WCAG contrast against dark #161B22 / #0E1116 surfaces) while preserving hue.
 */
export function computeDarkReadableAccent(hex: string): string {
  if (getRelativeLuminance(hex) >= 0.36) return hex;

  const r0 = parseInt(hex.slice(1, 3), 16);
  const g0 = parseInt(hex.slice(3, 5), 16);
  const b0 = parseInt(hex.slice(5, 7), 16);

  let lo = 0;
  let hi = 1;
  let best = hex;

  for (let i = 0; i < 14; i++) {
    const mid = (lo + hi) / 2;
    const r = Math.round(r0 + (248 - r0) * mid);
    const g = Math.round(g0 + (250 - g0) * mid);
    const b = Math.round(b0 + (252 - b0) * mid);
    const candidate = `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b
      .toString(16)
      .padStart(2, '0')}`.toUpperCase();

    if (getRelativeLuminance(candidate) >= 0.36) {
      best = candidate;
      hi = mid;
    } else {
      lo = mid;
    }
  }

  return best;
}

/**
 * Compute hover shade (12% darker), WCAG foreground contrast color, 12% alpha soft tint,
 * and dark-mode readable accent text + soft tint tokens.
 */
export function computeBrandTokens(hex: string): BrandTokens {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);

  const darken = (channel: number) =>
    Math.max(0, Math.min(255, Math.round(channel * 0.88)))
      .toString(16)
      .padStart(2, '0')
      .toUpperCase();

  const hover = `#${darken(r)}${darken(g)}${darken(b)}`;

  const lum = getRelativeLuminance(hex);
  const contrastWithWhite = (1.0 + 0.05) / (lum + 0.05);
  const darkLum = getRelativeLuminance('#111827');
  const contrastWithDark = (lum + 0.05) / (darkLum + 0.05);
  const fg: '#FFFFFF' | '#111827' = contrastWithWhite >= contrastWithDark ? '#FFFFFF' : '#111827';

  const soft = `rgba(${r}, ${g}, ${b}, 0.12)`;

  const accentText = computeDarkReadableAccent(hex);
  const rt = parseInt(accentText.slice(1, 3), 16);
  const gt = parseInt(accentText.slice(3, 5), 16);
  const bt = parseInt(accentText.slice(5, 7), 16);
  const softDark = `rgba(${rt}, ${gt}, ${bt}, 0.16)`;

  return {
    primary: hex,
    hover,
    fg,
    soft,
    accentText,
    softDark,
    primaryRgb: `${r}, ${g}, ${b}`,
    accentTextRgb: `${rt}, ${gt}, ${bt}`,
  };
}

export function createDefaultBrandConfig(): BrandConfig {
  const tokens = computeBrandTokens(DEFAULT_BRAND_RAW.accent);
  return {
    company: DEFAULT_BRAND_RAW.company,
    shortName: deriveShortName(DEFAULT_BRAND_RAW.company),
    city: DEFAULT_BRAND_RAW.city,
    phone: DEFAULT_BRAND_RAW.phone,
    telHref: buildTelHref(DEFAULT_BRAND_RAW.phone),
    accent: DEFAULT_BRAND_RAW.accent,
    tokens,
    isPreview: false,
    rawSearch: '',
  };
}

/**
 * Pure parser for URL query parameters (`company`/`name`, `city`, `phone`, `accent`, `preview=1`).
 */
export function parseBrandFromSearch(search: string): BrandConfig {
  const params = new URLSearchParams(search);

  const rawCompany = params.get('company') ?? params.get('name');
  const company = sanitizeText(rawCompany, 55) || DEFAULT_BRAND_RAW.company;
  const shortName = deriveShortName(company);

  const city = sanitizeText(params.get('city'), 45) || DEFAULT_BRAND_RAW.city;
  const phone = sanitizeText(params.get('phone'), 25) || DEFAULT_BRAND_RAW.phone;
  const telHref = buildTelHref(phone);

  const accent = validateAccentHex(params.get('accent'));
  const tokens = computeBrandTokens(accent);

  const isPreview = params.get('preview') === '1';

  return {
    company,
    shortName,
    city,
    phone,
    telHref,
    accent,
    tokens,
    isPreview,
    rawSearch: search,
  };
}

const DEFAULT_BRAND = createDefaultBrandConfig();
const BrandContext = createContext<BrandConfig>(DEFAULT_BRAND);

export function BrandProvider({ children }: { children: React.ReactNode }) {
  // Always initialize with SSR-safe defaults so initial client render matches static HTML 1:1
  const [brand, setBrand] = useState<BrandConfig>(DEFAULT_BRAND);

  useEffect(() => {
    const syncFromUrl = () => {
      const parsed = parseBrandFromSearch(window.location.search);
      setBrand(parsed);

      const root = document.documentElement;
      root.style.setProperty('--brand-primary', parsed.tokens.primary);
      root.style.setProperty('--brand-primary-hover', parsed.tokens.hover);
      root.style.setProperty('--brand-primary-fg', parsed.tokens.fg);
      root.style.setProperty('--brand-primary-soft', parsed.tokens.soft);
      root.style.setProperty('--brand-accent-text', parsed.tokens.accentText);
      root.style.setProperty('--brand-primary-soft-dark', parsed.tokens.softDark);
      root.style.setProperty('--brand-primary-rgb', parsed.tokens.primaryRgb);
      root.style.setProperty('--brand-accent-text-rgb', parsed.tokens.accentTextRgb);

      if (parsed.isPreview) {
        root.setAttribute('data-preview', '1');
      } else {
        root.removeAttribute('data-preview');
      }
    };

    syncFromUrl();
    window.addEventListener('popstate', syncFromUrl);
    return () => window.removeEventListener('popstate', syncFromUrl);
  }, []);

  return React.createElement(BrandContext.Provider, { value: brand }, children);
}

export function useBrand(): BrandConfig {
  return useContext(BrandContext);
}

/**
 * Update document.title dynamically on the client whenever route or brand changes.
 */
export function usePageTitle(pageSegment?: string) {
  const { company, city } = useBrand();

  useEffect(() => {
    if (pageSegment) {
      document.title = `${pageSegment} | ${company} — ${city}`;
    } else {
      document.title = `${company} | Custom Decks, Patios & Pergolas in ${city}`;
    }
  }, [company, city, pageSegment]);
}
