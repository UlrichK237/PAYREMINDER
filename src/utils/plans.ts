import { DEFAULT_CURRENCY_CODE, type CurrencyCode } from '../config/countries';
import type { PlanDefinition, PlanId } from '../types/payreminder';
import { formatMoney } from './formatters';

export const UNLIMITED_QUOTA = 999999;

export const PLANS: Record<PlanId, PlanDefinition> = {
  free: {
    id: 'free',
    name: 'Gratuit',
    audience: 'Pour démarrer et tester',
    priceFcfa: 0,
    pricesByCurrency: {
      XAF: 0,
      XOF: 0,
      NGN: 0,
      GHS: 0,
      KES: 0,
    },
    maxDebtors: 5,
    maxRemindersPerMonth: 30,
    maxRemindersPerDay: 10,
    whatsappEnabled: false,
    reportsEnabled: false,
    multiUserEnabled: false,
    highlights: [
      'Jusqu’à 5 débiteurs actifs',
      '30 relances SMS par mois',
      'Reçus de paiement PDF',
      '1 seul utilisateur',
    ],
  },
  starter: {
    id: 'starter',
    name: 'Starter',
    audience: 'Pour petits commerces et boutiques',
    priceFcfa: 5000,
    pricesByCurrency: {
      XAF: 5000,
      XOF: 5000,
      NGN: null,
      GHS: null,
      KES: null,
    },
    maxDebtors: 50,
    maxRemindersPerMonth: 200,
    maxRemindersPerDay: 40,
    whatsappEnabled: false,
    reportsEnabled: false,
    multiUserEnabled: false,
    highlights: [
      'Jusqu’à 50 débiteurs actifs',
      '200 relances SMS par mois',
      'Import CSV / Excel des clients',
      'Liens de paiement Mobile Money',
    ],
  },
  pro: {
    id: 'pro',
    name: 'Pro',
    audience: 'Pour commerces établis et écoles',
    priceFcfa: 15000,
    pricesByCurrency: {
      XAF: 15000,
      XOF: 15000,
      NGN: null,
      GHS: null,
      KES: null,
    },
    maxDebtors: 500,
    maxRemindersPerMonth: 1000,
    maxRemindersPerDay: 150,
    whatsappEnabled: true,
    reportsEnabled: true,
    multiUserEnabled: false,
    highlights: [
      'Jusqu’à 500 débiteurs actifs',
      '1 000 relances WhatsApp & SMS / mois',
      'Repli automatique WhatsApp vers SMS',
      'Rapports mensuels PDF & email auto',
    ],
  },
  business: {
    id: 'business',
    name: 'Business',
    audience: 'Pour réseaux, grossistes et groupes scolaires',
    priceFcfa: 35000,
    pricesByCurrency: {
      XAF: 35000,
      XOF: 35000,
      NGN: null,
      GHS: null,
      KES: null,
    },
    maxDebtors: UNLIMITED_QUOTA,
    maxRemindersPerMonth: UNLIMITED_QUOTA,
    maxRemindersPerDay: 500,
    whatsappEnabled: true,
    reportsEnabled: true,
    multiUserEnabled: true,
    highlights: [
      'Débiteurs illimités',
      'Relances WhatsApp & SMS illimitées',
      'Multi-utilisateurs (équipe & caissiers)',
      'Support prioritaire & webhooks dédiés',
    ],
  },
};

export const PLAN_ORDER: PlanId[] = ['free', 'starter', 'pro', 'business'];

export function getPlanPrice(planId: PlanId, currency: CurrencyCode = DEFAULT_CURRENCY_CODE): number | null {
  const plan = PLANS[planId];
  return plan.pricesByCurrency[currency] ?? null;
}

export function formatPlanPrice(
  planId: PlanId,
  currency: CurrencyCode = DEFAULT_CURRENCY_CODE,
  locale?: string
): string {
  const price = getPlanPrice(planId, currency);
  if (price === null) {
    return 'À définir';
  }
  return formatMoney(price, currency, locale);
}

export function formatQuotaValue(value: number): string {
  return value >= UNLIMITED_QUOTA ? 'Illimité' : value.toLocaleString('fr-FR').replace(/\s/g, '\u00A0');
}
