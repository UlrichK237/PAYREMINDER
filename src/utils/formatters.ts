import {
  COUNTRIES,
  DEFAULT_COUNTRY_CODE,
  DEFAULT_CURRENCY_CODE,
  DEFAULT_TIMEZONE,
  getCountryConfig,
  type CountryCode,
  type CurrencyCode,
} from '../config/countries';
import type { Debt, DebtStatus, PaymentMethod, Tone } from '../types/payreminder';

export const DOUALA_TIMEZONE = DEFAULT_TIMEZONE;

/**
 * Formate un montant entier dans la devise spécifiée avec Intl.NumberFormat.
 * Utilise zéro décimale pour les devises sans centimes courants (XAF, XOF).
 */
export function formatMoney(
  amount: number,
  currency: CurrencyCode = DEFAULT_CURRENCY_CODE,
  locale?: string
): string {
  const safe = Math.round(Number.isFinite(amount) ? amount : 0);
  const resolvedLocale =
    locale ??
    (typeof window !== 'undefined' && typeof navigator !== 'undefined' && navigator.language
      ? navigator.language
      : 'fr-FR');
  const zeroDecimals = currency === 'XAF' || currency === 'XOF';
  const formatted = new Intl.NumberFormat(resolvedLocale, {
    style: 'currency',
    currency,
    minimumFractionDigits: zeroDecimals ? 0 : 0,
    maximumFractionDigits: zeroDecimals ? 0 : 0,
  }).format(safe);

  // Normalise l'espace fine insécable (\u202F) en espace insécable standard (\u00A0) pour un rendu uniforme.
  return formatted.replace(/\u202F/g, '\u00A0');
}

/**
 * Alias de compatibilité pour le formatage explicite en FCFA (XAF).
 * Exemple : 15000 -> "15 000 FCFA"
 */
export function formatFcfa(amount: number): string {
  return formatMoney(amount, 'XAF', 'fr-FR');
}

/**
 * Formate un pourcentage (valeur 0..100) en français avec virgule et espace insécable avant %.
 * Exemple : 23 -> "23,0 %", 87.46 -> "87,5 %"
 */
export function formatPercent(value: number, digits = 1): string {
  const safe = Number.isFinite(value) ? value : 0;
  return new Intl.NumberFormat('fr-FR', {
    style: 'percent',
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(safe / 100);
}

/**
 * Retourne la date du jour au format YYYY-MM-DD dans un fuseau IANA donné.
 */
export function getTodayInTimezone(timezone: string = DEFAULT_TIMEZONE, now = new Date()): string {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: timezone || DEFAULT_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  return formatter.format(now);
}

export function getTodayDoualaDate(now = new Date()): string {
  return getTodayInTimezone(DOUALA_TIMEZONE, now);
}

/**
 * Retourne le mois courant au format YYYY-MM dans un fuseau IANA donné.
 */
export function getCurrentMonthInTimezone(timezone: string = DEFAULT_TIMEZONE, now = new Date()): string {
  return getTodayInTimezone(timezone, now).slice(0, 7);
}

export function getCurrentDoualaMonth(now = new Date()): string {
  return getTodayDoualaDate(now).slice(0, 7);
}

/**
 * Retourne l'heure courante (0-23) dans un fuseau IANA donné.
 */
export function getCurrentHourInTimezone(timezone: string = DEFAULT_TIMEZONE, now = new Date()): number {
  const parts = new Intl.DateTimeFormat('fr-FR', {
    timeZone: timezone || DEFAULT_TIMEZONE,
    hour: '2-digit',
    hour12: false,
  }).formatToParts(now);
  const hourPart = parts.find((p) => p.type === 'hour')?.value ?? '12';
  return parseInt(hourPart, 10) % 24;
}

export function getCurrentDoualaHour(now = new Date()): number {
  return getCurrentHourInTimezone(DOUALA_TIMEZONE, now);
}

/**
 * Formate une date ISO ou YYYY-MM-DD en français lisible (ex: "24 nov. 2026").
 */
export function formatDateFr(dateStr: string, timezone: string = DEFAULT_TIMEZONE): string {
  if (!dateStr) return '—';
  const normalized = dateStr.length === 10 ? `${dateStr}T12:00:00Z` : dateStr;
  const d = new Date(normalized);
  if (Number.isNaN(d.getTime())) return dateStr;
  return new Intl.DateTimeFormat('fr-FR', {
    timeZone: timezone || DEFAULT_TIMEZONE,
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(d);
}

/**
 * Formate une date + heure complète dans le fuseau spécifié.
 */
export function formatDateTimeFr(dateStr: string, timezone: string = DEFAULT_TIMEZONE): string {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return new Intl.DateTimeFormat('fr-FR', {
    timeZone: timezone || DEFAULT_TIMEZONE,
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(d);
}

/**
 * Calcule le nombre de jours de retard par rapport à la date de référence.
 * Positif = en retard de N jours. Négatif = échéance dans N jours.
 */
export function getDaysOverdue(dueDate: string, referenceDate = getTodayDoualaDate()): number {
  const due = new Date(`${dueDate}T00:00:00Z`).getTime();
  const ref = new Date(`${referenceDate}T00:00:00Z`).getTime();
  if (Number.isNaN(due) || Number.isNaN(ref)) return 0;
  return Math.floor((ref - due) / (1000 * 60 * 60 * 24));
}

/**
 * Calcule le statut effectif d'une dette selon le montant restant et la date d'échéance.
 */
export function computeDebtStatus(
  debt: Pick<Debt, 'initialAmount' | 'remainingAmount' | 'dueDate' | 'status'>,
  referenceDate = getTodayDoualaDate()
): DebtStatus {
  if (debt.status === 'annulee') return 'annulee';
  if (debt.remainingAmount <= 0) return 'payee';
  const daysOverdue = getDaysOverdue(debt.dueDate, referenceDate);
  if (daysOverdue > 0) return 'en_retard';
  if (debt.remainingAmount < debt.initialAmount) return 'partiellement_payee';
  return 'en_cours';
}

/**
 * Normalise un numéro de téléphone vers le format E.164 pour le pays indiqué (défaut: CM).
 * Préserve les numéros déjà saisis avec un autre indicatif international '+' valide.
 */
export function normalizePhone(input: string, country: CountryCode = DEFAULT_COUNTRY_CODE): string {
  const cleaned = input.replace(/[\s\-().]/g, '');
  if (!cleaned) return '';

  const cfg = getCountryConfig(country);
  const digitsPrefix = cfg.prefix.slice(1); // ex: "237"

  // Déjà au format +...
  if (cleaned.startsWith('+')) {
    return cleaned;
  }

  // Format 00<indicatif>...
  if (cleaned.startsWith('00') && cleaned.length > 4) {
    return `+${cleaned.slice(2)}`;
  }

  // Format <indicatif><national> sans '+'
  if (cleaned.startsWith(digitsPrefix)) {
    const rest = cleaned.slice(digitsPrefix.length);
    if (cfg.nationalRegex.test(rest)) {
      return `${cfg.prefix}${rest}`;
    }
  }

  // Format national avec éventuel 0 initial à retirer (NG, GH, KE)
  const localCandidate =
    cfg.stripLeadingZero && cleaned.startsWith('0') ? cleaned.slice(1) : cleaned;
  if (cfg.nationalRegex.test(localCandidate)) {
    return `${cfg.prefix}${localCandidate}`;
  }

  return cleaned;
}

/**
 * Alias de compatibilité : normalise un numéro camerounais vers +237XXXXXXXXX.
 */
export function normalizeCameroonPhone(input: string): string {
  return normalizePhone(input, 'CM');
}

/**
 * Valide un numéro au format E.164 international (+[1-9][0-9]{7,15}).
 */
export function isValidInternationalPhone(phone: string): boolean {
  return /^\+[1-9][0-9]{7,15}$/.test(phone);
}

/**
 * Valide spécifiquement un numéro E.164 selon les règles nationales du pays donné.
 */
export function isValidPhoneForCountry(
  phone: string,
  country: CountryCode = DEFAULT_COUNTRY_CODE
): boolean {
  const cfg = COUNTRIES[country] || COUNTRIES[DEFAULT_COUNTRY_CODE];
  if (!phone.startsWith(cfg.prefix)) return false;
  const nationalPart = phone.slice(cfg.prefix.length);
  return cfg.nationalRegex.test(nationalPart);
}

/**
 * Alias de compatibilité : valide un numéro camerounais (+237 + 9 chiffres commençant par 6 ou 2).
 */
export function isValidCameroonPhone(phone: string): boolean {
  return isValidPhoneForCountry(phone, 'CM');
}

/**
 * Interpole les variables d'un modèle de relance.
 */
export function renderTemplateMessage(
  templateBody: string,
  vars: {
    nom: string;
    montant_restant: number;
    echeance: string;
    entreprise: string;
    lien_paiement?: string;
  },
  options?: {
    currency?: CurrencyCode;
    timezone?: string;
    locale?: string;
  }
): string {
  const currency = options?.currency ?? DEFAULT_CURRENCY_CODE;
  const timezone = options?.timezone ?? DEFAULT_TIMEZONE;
  const locale = options?.locale ?? 'fr-FR';

  let msg = templateBody
    .replace(/\{nom\}/g, vars.nom)
    .replace(/\{montant_restant\}/g, formatMoney(vars.montant_restant, currency, locale))
    .replace(/\{echeance\}/g, formatDateFr(vars.echeance, timezone))
    .replace(/\{entreprise\}/g, vars.entreprise);

  if (vars.lien_paiement && !msg.includes(vars.lien_paiement)) {
    msg += ` Régler par Mobile Money : ${vars.lien_paiement}`;
  }
  return msg;
}

/**
 * Détermine automatiquement le ton de relance selon le retard (escalade automatique).
 */
export function pickEscalatedTone(daysOverdue: number, autoEscalate: boolean): Tone {
  if (!autoEscalate || daysOverdue <= 2) return 'amical';
  if (daysOverdue <= 10) return 'ferme';
  return 'dernier_avis';
}

export const DEBT_STATUS_LABELS: Record<DebtStatus, string> = {
  en_cours: 'En cours',
  partiellement_payee: 'Partiellement payée',
  payee: 'Soldée',
  en_retard: 'En retard',
  annulee: 'Annulée',
};

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  especes: 'Espèces',
  mtn_momo: 'MTN MoMo',
  orange_money: 'Orange Money',
  wave: 'Wave',
  moov_money: 'Moov Money',
  airtel_money: 'Airtel Money',
  mpesa: 'M-Pesa',
  virement: 'Virement bancaire',
  autre: 'Autre',
};

export const TONE_LABELS: Record<Tone, string> = {
  amical: 'Amical',
  ferme: 'Ferme',
  dernier_avis: 'Dernier avis',
};
