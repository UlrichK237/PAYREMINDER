import type { PaymentMethod } from '../types/payreminder';

export type CountryCode =
  | 'CM'
  | 'SN'
  | 'CI'
  | 'BJ'
  | 'TG'
  | 'ML'
  | 'BF'
  | 'GA'
  | 'CG'
  | 'NG'
  | 'GH'
  | 'KE';

export type CurrencyCode = 'XAF' | 'XOF' | 'NGN' | 'GHS' | 'KES';

export interface CountryConfig {
  code: CountryCode;
  nameFr: string;
  nameEn: string;
  prefix: string;
  /** Expression régulière sur la partie nationale (après l'indicatif international, sans le '+' ni le préfixe pays). */
  nationalRegex: RegExp;
  /** Indique s'il faut retirer un 0 initial saisi localement avant de préfixer avec l'indicatif pays. */
  stripLeadingZero?: boolean;
  examplePhone: string;
  currency: CurrencyCode;
  timezone: string;
  paymentMethods: PaymentMethod[];
  enabled: boolean;
}

export const DEFAULT_COUNTRY_CODE: CountryCode = 'CM';
export const DEFAULT_CURRENCY_CODE: CurrencyCode = 'XAF';
export const DEFAULT_TIMEZONE = 'Africa/Douala';

export const COUNTRIES: Record<CountryCode, CountryConfig> = {
  CM: {
    code: 'CM',
    nameFr: 'Cameroun',
    nameEn: 'Cameroon',
    prefix: '+237',
    nationalRegex: /^[26][0-9]{8}$/,
    stripLeadingZero: false,
    examplePhone: '+237677123456',
    currency: 'XAF',
    timezone: 'Africa/Douala',
    paymentMethods: ['mtn_momo', 'orange_money'],
    enabled: true,
  },
  SN: {
    code: 'SN',
    nameFr: 'Sénégal',
    nameEn: 'Senegal',
    prefix: '+221',
    nationalRegex: /^[37][0-9]{8}$/,
    stripLeadingZero: false,
    examplePhone: '+221771234567',
    currency: 'XOF',
    timezone: 'Africa/Dakar',
    paymentMethods: ['wave', 'orange_money'],
    enabled: true,
  },
  CI: {
    code: 'CI',
    nameFr: 'Côte d’Ivoire',
    nameEn: 'Côte d’Ivoire',
    prefix: '+225',
    nationalRegex: /^(0[157]|2[157])[0-9]{8}$/,
    stripLeadingZero: false,
    examplePhone: '+2250701234567',
    currency: 'XOF',
    timezone: 'Africa/Abidjan',
    paymentMethods: ['wave', 'orange_money', 'mtn_momo', 'moov_money'],
    enabled: true,
  },
  BJ: {
    code: 'BJ',
    nameFr: 'Bénin',
    nameEn: 'Benin',
    prefix: '+229',
    nationalRegex: /^(01[0-9]{8}|[4569][0-9]{7})$/,
    stripLeadingZero: false,
    examplePhone: '+2290197123456',
    currency: 'XOF',
    timezone: 'Africa/Porto-Novo',
    paymentMethods: ['mtn_momo', 'moov_money'],
    enabled: false,
  },
  TG: {
    code: 'TG',
    nameFr: 'Togo',
    nameEn: 'Togo',
    prefix: '+228',
    nationalRegex: /^[279][0-9]{7}$/,
    stripLeadingZero: false,
    examplePhone: '+22890123456',
    currency: 'XOF',
    timezone: 'Africa/Lome',
    paymentMethods: ['moov_money'],
    enabled: false,
  },
  ML: {
    code: 'ML',
    nameFr: 'Mali',
    nameEn: 'Mali',
    prefix: '+223',
    nationalRegex: /^[256789][0-9]{7}$/,
    stripLeadingZero: false,
    examplePhone: '+22370123456',
    currency: 'XOF',
    timezone: 'Africa/Bamako',
    paymentMethods: ['orange_money', 'moov_money'],
    enabled: false,
  },
  BF: {
    code: 'BF',
    nameFr: 'Burkina Faso',
    nameEn: 'Burkina Faso',
    prefix: '+226',
    nationalRegex: /^[2567][0-9]{7}$/,
    stripLeadingZero: false,
    examplePhone: '+22670123456',
    currency: 'XOF',
    timezone: 'Africa/Ouagadougou',
    paymentMethods: ['orange_money', 'moov_money'],
    enabled: false,
  },
  GA: {
    code: 'GA',
    nameFr: 'Gabon',
    nameEn: 'Gabon',
    prefix: '+241',
    nationalRegex: /^0?[167][0-9]{6,7}$/,
    stripLeadingZero: false,
    examplePhone: '+241077123456',
    currency: 'XAF',
    timezone: 'Africa/Libreville',
    paymentMethods: ['airtel_money', 'moov_money'],
    enabled: false,
  },
  CG: {
    code: 'CG',
    nameFr: 'Congo',
    nameEn: 'Republic of the Congo',
    prefix: '+242',
    nationalRegex: /^0[456][0-9]{7}$/,
    stripLeadingZero: false,
    examplePhone: '+242061234567',
    currency: 'XAF',
    timezone: 'Africa/Brazzaville',
    paymentMethods: ['mtn_momo', 'airtel_money'],
    enabled: false,
  },
  NG: {
    code: 'NG',
    nameFr: 'Nigeria',
    nameEn: 'Nigeria',
    prefix: '+234',
    nationalRegex: /^[789][01][0-9]{8}$/,
    stripLeadingZero: true,
    examplePhone: '+2348031234567',
    currency: 'NGN',
    timezone: 'Africa/Lagos',
    paymentMethods: ['virement'],
    enabled: false,
  },
  GH: {
    code: 'GH',
    nameFr: 'Ghana',
    nameEn: 'Ghana',
    prefix: '+233',
    nationalRegex: /^[235][0-9]{8}$/,
    stripLeadingZero: true,
    examplePhone: '+233241234567',
    currency: 'GHS',
    timezone: 'Africa/Accra',
    paymentMethods: ['mtn_momo', 'airtel_money'],
    enabled: false,
  },
  KE: {
    code: 'KE',
    nameFr: 'Kenya',
    nameEn: 'Kenya',
    prefix: '+254',
    nationalRegex: /^[17][0-9]{8}$/,
    stripLeadingZero: true,
    examplePhone: '+254712345678',
    currency: 'KES',
    timezone: 'Africa/Nairobi',
    paymentMethods: ['mpesa', 'airtel_money'],
    enabled: false,
  },
};

export const COUNTRY_CODES: CountryCode[] = Object.keys(COUNTRIES) as CountryCode[];
export const COUNTRY_LIST: CountryConfig[] = COUNTRY_CODES.map((code) => COUNTRIES[code]);

export const SUPPORTED_CURRENCIES: CurrencyCode[] = ['XAF', 'XOF', 'NGN', 'GHS', 'KES'];

export function isValidCountryCode(value: unknown): value is CountryCode {
  return typeof value === 'string' && Object.prototype.hasOwnProperty.call(COUNTRIES, value);
}

export function isValidCurrencyCode(value: unknown): value is CurrencyCode {
  return typeof value === 'string' && (SUPPORTED_CURRENCIES as string[]).includes(value);
}

export function getCountryConfig(code?: string | null): CountryConfig {
  if (code && isValidCountryCode(code)) {
    return COUNTRIES[code];
  }
  return COUNTRIES[DEFAULT_COUNTRY_CODE];
}

/**
 * Retourne les pays activés par défaut dans le catalogue (CM, SN, CI).
 */
export function getCatalogEnabledCountries(): CountryConfig[] {
  return COUNTRY_LIST.filter((c) => c.enabled);
}

/**
 * Résout une liste de codes pays depuis une variable d'environnement (ex: "CM,SN,CI").
 * Si la valeur est absente ou invalide, retourne les pays correspondant au repli (défaut: ["CM"]).
 */
export function resolveEnabledCountryCodes(
  rawValue?: string | null,
  fallbackCodes: CountryCode[] = [DEFAULT_COUNTRY_CODE]
): CountryCode[] {
  if (rawValue && rawValue.trim()) {
    const parsed = rawValue
      .split(',')
      .map((part) => part.trim().toUpperCase())
      .filter((code): code is CountryCode => isValidCountryCode(code));
    if (parsed.length > 0) {
      return Array.from(new Set(parsed));
    }
  }
  return Array.from(new Set(fallbackCodes));
}

export function getEnabledCountries(rawValue?: string | null): CountryConfig[] {
  if (rawValue && rawValue.trim()) {
    return resolveEnabledCountryCodes(rawValue).map((code) => COUNTRIES[code]);
  }
  return getCatalogEnabledCountries();
}

export function getAllowedPrefixesForCountries(codes: CountryCode[]): string[] {
  return Array.from(new Set(codes.map((code) => COUNTRIES[code].prefix)));
}

/**
 * Retourne les méthodes de paiement pertinentes pour un pays donné
 * (méthodes locales + espèces + virement si pertinent + autre).
 */
export function getPaymentMethodsForCountry(countryCode?: string | null): PaymentMethod[] {
  const cfg = getCountryConfig(countryCode);
  return Array.from(new Set<PaymentMethod>(['especes', ...cfg.paymentMethods, 'autre']));
}
