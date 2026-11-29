import crypto from 'node:crypto';
import { describe, expect, it } from 'vitest';
import {
  escapeHtml,
  getQuarterHourSlotKeyDouala,
  isWithinQuietHours,
  verifyWebhookHmac,
} from '../../server/app';
import { hmacPhoneCode, hmacPhoneNumber, resolveOtpPepper } from '../../server/config';
import { maskPhoneNumber, sanitizeLogValue, sanitizeStringForLogs } from '../../server/logger';
import { appendSmsStopNotice, SMS_MAX_LENGTH, SMS_STOP_NOTICE } from '../../server/services/reminderService';
import {
  BRAND_NAME,
  BRAND_NAME_ASCII,
  BRAND_SLUG,
  BRAND_TAGLINE,
  readStorageWithFallback,
  removeStorageWithFallback,
  SUPPORT_EMAIL,
  writeStorageKey,
} from '../../src/config/brand';
import {
  COUNTRY_LIST,
  getAllowedPrefixesForCountries,
  getCatalogEnabledCountries,
  getPaymentMethodsForCountry,
  resolveEnabledCountryCodes,
} from '../../src/config/countries';
import { buildDakarDemoDataset, buildPagnesDemoDataset } from '../../src/utils/demoData';
import { buildMonthlyReportPdf } from '../../src/utils/pdfGenerator';
import {
  formatFcfa,
  formatMoney,
  formatPercent,
  getCurrentDoualaMonth,
  getDaysOverdue,
  isValidCameroonPhone,
  isValidInternationalPhone,
  isValidPhoneForCountry,
  normalizeCameroonPhone,
  normalizePhone,
  pickEscalatedTone,
  renderTemplateMessage,
} from '../../src/utils/formatters';
import { formatPlanPrice, getPlanPrice, PLANS, UNLIMITED_QUOTA } from '../../src/utils/plans';
import { validateTemplateBody } from '../../src/utils/templateValidation';

describe('Formatters & validation téléphones (Africa/Douala)', () => {
  it('formate les montants FCFA avec espace insécable et sans décimales', () => {
    expect(formatFcfa(15000)).toBe('15\u00A0000\u00A0FCFA');
    expect(formatFcfa(0)).toBe('0\u00A0FCFA');
    expect(formatFcfa(1250499.6)).toBe('1\u00A0250\u00A0500\u00A0FCFA');
  });

  it('formate les pourcentages en français avec virgule et espace insécable', () => {
    expect(formatPercent(23)).toBe('23,0\u00A0%');
    expect(formatPercent(87.46)).toBe('87,5\u00A0%');
    expect(formatPercent(92, 0)).toBe('92\u00A0%');
  });

  it('normalise et valide les numéros camerounais et internationaux', () => {
    expect(normalizeCameroonPhone('677 12 34 56')).toBe('+237677123456');
    expect(normalizeCameroonPhone('00237 699-00-11-22')).toBe('+237699001122');
    expect(isValidCameroonPhone('+237677123456')).toBe(true);
    expect(isValidCameroonPhone('+237222123456')).toBe(true);
    expect(isValidCameroonPhone('+237123456789')).toBe(false);
    expect(isValidInternationalPhone('+33612345678')).toBe(true);
    expect(isValidInternationalPhone('677123456')).toBe(false);
  });

  it('calcule correctement les jours de retard et le mois courant à Douala', () => {
    expect(getDaysOverdue('2026-11-20', '2026-11-25')).toBe(5);
    expect(getDaysOverdue('2026-11-30', '2026-11-25')).toBe(-5);
    expect(getCurrentDoualaMonth(new Date('2026-11-30T23:30:00Z'))).toBe('2026-12'); // UTC+1 = 00h30 le 1er déc.
  });

  it('choisit le bon ton avec escalade automatique', () => {
    expect(pickEscalatedTone(0, true)).toBe('amical');
    expect(pickEscalatedTone(2, true)).toBe('amical');
    expect(pickEscalatedTone(5, true)).toBe('ferme');
    expect(pickEscalatedTone(11, true)).toBe('dernier_avis');
    expect(pickEscalatedTone(20, false)).toBe('amical');
  });

  it('interpole les variables dans un modèle de message', () => {
    const rendered = renderTemplateMessage(
      'Bonjour {nom}, solde {montant_restant} échéance {echeance} ({entreprise}) {lien_paiement}',
      {
        nom: 'Jean',
        montant_restant: 25000,
        echeance: '2026-11-25',
        entreprise: 'Boutique Étoile',
        lien_paiement: 'https://pay.test/123',
      }
    );
    expect(rendered).toContain('Bonjour Jean');
    expect(rendered).toContain('25\u00A0000\u00A0FCFA');
    expect(rendered).toContain('Boutique Étoile');
    expect(rendered).toContain('https://pay.test/123');
  });
});

describe('Validation des modèles de relance', () => {
  it('accepte un modèle conforme SMS et WhatsApp', () => {
    expect(
      validateTemplateBody(
        'Bonjour {nom}, merci de régler {montant_restant} avant le {echeance} pour {entreprise}. {lien_paiement}',
        'sms'
      ).ok
    ).toBe(true);
    expect(
      validateTemplateBody('Bonjour {nom}, merci pour votre confiance. {lien_paiement}', 'whatsapp').ok
    ).toBe(true);
  });

  it('refuse un dépassement de longueur (480 SMS, 1000 WhatsApp)', () => {
    expect(validateTemplateBody('A'.repeat(481), 'sms').ok).toBe(false);
    expect(validateTemplateBody('A'.repeat(481), 'whatsapp').ok).toBe(true);
    expect(validateTemplateBody('A'.repeat(1001), 'whatsapp').ok).toBe(false);
  });

  it('refuse les URLs externes autres que {lien_paiement}', () => {
    expect(validateTemplateBody('Bonjour {nom}, payez sur https://evil.cm/pay svp.', 'sms').ok).toBe(false);
    expect(validateTemplateBody('Bonjour {nom}, visitez www.arnaque.com merci.', 'whatsapp').ok).toBe(false);
    expect(validateTemplateBody('Bonjour {nom}, visitez boutique.cm/promo merci.', 'sms').ok).toBe(false);
  });

  it('refuse les mots d’intimidation insensibles à la casse et aux accents', () => {
    expect(validateTemplateBody('Bonjour {nom}, nous appelons la POLICE demain.', 'sms').ok).toBe(false);
    expect(validateTemplateBody('Bonjour {nom}, un huissier va arrêter votre compte.', 'whatsapp').ok).toBe(false);
    expect(validateTemplateBody('Bonjour {nom}, merci pour votre règlement rapide.', 'sms').ok).toBe(true);
  });

  it('refuse les variables non autorisées', () => {
    expect(validateTemplateBody('Bonjour {nom}, votre code est {secret_admin}.', 'sms').ok).toBe(false);
  });
});

describe('Vérification HMAC webhooks, HTML escape, fenêtres horaires et quotas', () => {
  it('vérifie la signature HMAC-SHA256 avec préfixe sha256= et hex brut', () => {
    const secret = 'super_webhook_secret';
    const rawBody = Buffer.from(JSON.stringify({ amount: 5000, debtId: 'd1' }), 'utf8');
    const hex = crypto.createHmac('sha256', secret).update(rawBody).digest('hex');

    expect(
      verifyWebhookHmac({ rawBody, signatureHeader: `sha256=${hex}`, secret, secretEnvName: 'S', isProduction: true }).ok
    ).toBe(true);
    expect(
      verifyWebhookHmac({ rawBody, signatureHeader: hex, secret, secretEnvName: 'S', isProduction: true }).ok
    ).toBe(true);
    expect(
      verifyWebhookHmac({ rawBody, signatureHeader: 'sha256=deadbeef', secret, secretEnvName: 'S', isProduction: true }).ok
    ).toBe(false);
    expect(
      verifyWebhookHmac({ rawBody, signatureHeader: undefined, secret, secretEnvName: 'S', isProduction: true }).ok
    ).toBe(false);
    expect(
      verifyWebhookHmac({ rawBody, signatureHeader: undefined, secret: '', secretEnvName: 'S', isProduction: true }).ok
    ).toBe(false);
    expect(
      verifyWebhookHmac({ rawBody, signatureHeader: undefined, secret: '', secretEnvName: 'S', isProduction: false }).ok
    ).toBe(true);
  });

  it('échappe les caractères HTML dangereux contre XSS', () => {
    expect(escapeHtml(`<script>alert("x")</script> & 'test'`)).toBe(
      '&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt; &amp; &#39;test&#39;'
    );
  });

  it('détecte correctement les heures calmes nocturnes et diurnes', () => {
    expect(isWithinQuietHours(21, 20, 7)).toBe(true);
    expect(isWithinQuietHours(6, 20, 7)).toBe(true);
    expect(isWithinQuietHours(10, 20, 7)).toBe(false);
    expect(isWithinQuietHours(13, 12, 14)).toBe(true);
  });

  it('calcule des créneaux de 15 minutes dans Africa/Douala', () => {
    const slot = getQuarterHourSlotKeyDouala(new Date('2026-11-25T10:19:00Z')); // 11h19 à Douala
    expect(slot).toBe('2026-11-25-11-15');
  });

  it('définit des quotas cohérents par forfait', () => {
    expect(PLANS.free.maxDebtors).toBe(5);
    expect(PLANS.free.whatsappEnabled).toBe(false);
    expect(PLANS.starter.maxRemindersPerDay).toBe(40);
    expect(PLANS.pro.whatsappEnabled).toBe(true);
    expect(PLANS.business.maxDebtors).toBe(UNLIMITED_QUOTA);
  });
});

describe('Mention STOP SMS & masquage PII dans les logs', () => {
  it('ajoute la mention STOP si absente et évite les doublons', () => {
    const withStop = appendSmsStopNotice('Bonjour Paul, solde 5 000 FCFA.');
    expect(withStop.endsWith(SMS_STOP_NOTICE)).toBe(true);
    expect(withStop.length).toBeLessThanOrEqual(SMS_MAX_LENGTH);

    const already = appendSmsStopNotice(`Bonjour Paul. ${SMS_STOP_NOTICE}`);
    expect(already.split('STOP').length - 1).toBe(1);

    const longInput = 'A'.repeat(475);
    const truncated = appendSmsStopNotice(longInput);
    expect(truncated.endsWith(SMS_STOP_NOTICE)).toBe(true);
    expect(truncated.length).toBeLessThanOrEqual(SMS_MAX_LENGTH);
  });

  it('masque les numéros de téléphone et les secrets dans les logs', () => {
    expect(maskPhoneNumber('+237677123456')).toBe('***456');
    expect(sanitizeStringForLogs('Envoi vers +237677123456 avec Bearer eyJhbGciOi.abc.def')).toBe(
      'Envoi vers ***456 avec Bearer [REDACTED]'
    );
    expect(
      sanitizeLogValue({
        phone: '+237699112233',
        customerPhone: '+237677445566',
        cronSecret: 'top-secret',
        nested: { apiKey: 'key-123', ok: true },
      })
    ).toEqual({
      phone: '***233',
      customerPhone: '***566',
      cronSecret: '[REDACTED]',
      nested: { apiKey: '[REDACTED]', ok: true },
    });
  });
});

describe('D1 — Helpers HMAC OTP & liste d’opposition', () => {
  it('exige OTP_PEPPER en production et calcule des empreintes HMAC déterministes', () => {
    expect(() =>
      resolveOtpPepper(
        {
          whatsappAccessToken: '',
          whatsappPhoneNumberId: '',
          whatsappWebhookVerifyToken: '',
          whatsappAppSecret: '',
          smsProviderUrl: '',
          smsApiKey: '',
          smsSenderId: 'Ekieh',
          paymentProviderUrl: '',
          paymentApiKey: '',
          paymentWebhookSecret: '',
          emailProviderApiKey: '',
          emailFromAddress: '',
          cronSecret: '',
          otpPepper: '',
          allowedPhonePrefixes: '+237',
          allowPlanChangeWithoutPayment: false,
          appBaseUrl: 'http://localhost:3000',
        },
        true
      )
    ).toThrow(/OTP_PEPPER/);

    const h1 = hmacPhoneNumber('pepper-1', '+237677123456');
    const h2 = hmacPhoneNumber('pepper-1', '+237677123456');
    const h3 = hmacPhoneNumber('pepper-2', '+237677123456');
    expect(h1).toBe(h2);
    expect(h1).not.toBe(h3);
    expect(h1).toHaveLength(64);

    const c1 = hmacPhoneCode('pepper-1', 'salt-abc', '654321');
    const c2 = hmacPhoneCode('pepper-1', 'salt-abc', '654322');
    expect(c1).toHaveLength(64);
    expect(c1).not.toBe(c2);
  });
});

describe('Configuration de marque, multi-pays, devises et démo Dakar', () => {
  it('centralise la marque Ékiéh, BRAND_NAME_ASCII strictement alphanumérique et lit les anciennes clés payreminder_* en repli', () => {
    expect(BRAND_NAME).toBe('Ékiéh');
    expect(BRAND_NAME.toLocaleUpperCase('fr-FR')).toBe('ÉKIÉH');
    expect(BRAND_NAME_ASCII).toBe('Ekieh');
    expect(BRAND_NAME_ASCII).toMatch(/^[A-Za-z0-9]+$/);
    expect(BRAND_NAME_ASCII.length).toBeLessThanOrEqual(11);
    expect(BRAND_SLUG).toBe('ekieh');
    expect(BRAND_SLUG).toMatch(/^[a-z0-9-]+$/);
    expect(BRAND_TAGLINE).toBe('Vos créances sous contrôle');
    expect(SUPPORT_EMAIL).toContain('@');

    const backing = new Map<string, string>([['payreminder_theme', 'dark']]);
    const mockStorage = {
      get length() {
        return backing.size;
      },
      clear: () => backing.clear(),
      getItem: (k: string) => backing.get(k) ?? null,
      key: (i: number) => Array.from(backing.keys())[i] ?? null,
      removeItem: (k: string) => {
        backing.delete(k);
      },
      setItem: (k: string, v: string) => {
        backing.set(k, v);
      },
    } as Storage;

    expect(readStorageWithFallback(mockStorage, 'theme')).toBe('dark');
    writeStorageKey(mockStorage, 'theme', 'light');
    expect(readStorageWithFallback(mockStorage, 'theme')).toBe('light');
    removeStorageWithFallback(mockStorage, 'theme');
    expect(readStorageWithFallback(mockStorage, 'theme')).toBeNull();
  });

  it('génère le rapport PDF de démonstration avec la mention "Ékiéh" et un nom de fichier ASCII', () => {
    const demo = buildPagnesDemoDataset('demo_user');
    const demoPayments = demo.payments.map((p, idx) => ({
      ...p,
      id: `pay_${idx}`,
      tenantId: 'demo_tenant',
      createdAt: p.paidAt,
    }));
    const demoDebts = demo.debts
      .filter((d) => d.status === 'en_retard')
      .map((d, idx) => ({
        ...d,
        id: `debt_${idx}`,
        tenantId: 'demo_tenant',
        createdAt: `${d.issuedAt}T08:00:00Z`,
        updatedAt: `${d.issuedAt}T08:00:00Z`,
      }));

    const { doc, filename, renderedText } = buildMonthlyReportPdf({
      tenant: {
        id: 'demo_tenant',
        name: demo.businessName,
        sector: demo.sector,
        country: demo.country,
        currency: demo.currency,
        timezone: demo.timezone,
        phone: demo.phone,
        email: 'demo@ekieh.cm',
        plan: 'pro',
        planStatus: 'active',
        subscriptionDate: '2026-11-01T00:00:00Z',
        maxDebtors: 500,
        maxRemindersPerMonth: 1000,
        maxRemindersPerDay: 150,
        remindersUsedThisMonth: 12,
        quotaResetMonth: '2026-11',
        quietHoursStart: 20,
        quietHoursEnd: 7,
        autoEscalate: true,
        fallbackToSms: true,
        ownerId: 'demo_user',
        createdAt: '2026-11-01T00:00:00Z',
        updatedAt: '2026-11-01T00:00:00Z',
      },
      monthLabel: 'novembre 2026',
      monthKey: '2026-11',
      totalDue: 250000,
      collectedThisMonth: 125000,
      recoveryRate: 33.3,
      overdueCount: demoDebts.length,
      remindersSent: demo.logs.length,
      payments: demoPayments,
      overdueDebts: demoDebts,
    });

    expect(filename).toBe('rapport-ekieh-2026-11.pdf');
    expect(renderedText).toContain('Ékiéh');
    const pdfRaw = doc.output('datauristring');
    expect(pdfRaw.startsWith('data:application/pdf')).toBe(true);
    const pageStream = (doc.internal.pages as unknown as string[][])[1]?.join('\n') || '';
    expect(pageStream).toMatch(/\\311ki\\351h|Ékiéh/);
  });

  it('modélise 12 pays africains dont CM, SN et CI actifs par défaut', () => {
    expect(COUNTRY_LIST).toHaveLength(12);
    expect(getCatalogEnabledCountries().map((c) => c.code)).toEqual(['CM', 'SN', 'CI']);
    expect(COUNTRY_LIST.filter((c) => !c.enabled)).toHaveLength(9);
    expect(resolveEnabledCountryCodes('CM,SN,INVALID')).toEqual(['CM', 'SN']);
    expect(getAllowedPrefixesForCountries(['CM', 'SN'])).toEqual(['+237', '+221']);
    expect(getPaymentMethodsForCountry('SN')).toContain('wave');
    expect(getPaymentMethodsForCountry('SN')).toContain('orange_money');
  });

  it('formate les montants multi-devises avec Intl.NumberFormat', () => {
    expect(formatMoney(15000, 'XAF', 'fr-FR')).toBe('15\u00A0000\u00A0FCFA');
    expect(formatMoney(15000, 'XOF', 'fr-FR')).toBe('15\u00A0000\u00A0F\u00A0CFA');
    expect(formatMoney(25000, 'NGN', 'en-NG')).toContain('25,000');
    expect(formatMoney(1200, 'GHS', 'en-GH')).toContain('1,200');
    expect(formatMoney(4500, 'KES', 'en-KE')).toContain('4,500');
  });

  it('normalise et valide les numéros pour CM, SN, CI, NG et KE', () => {
    expect(normalizePhone('677123456', 'CM')).toBe('+237677123456');
    expect(normalizePhone('77 123 45 67', 'SN')).toBe('+221771234567');
    expect(normalizePhone('07 01 23 45 67', 'CI')).toBe('+2250701234567');
    expect(normalizePhone('0803 123 4567', 'NG')).toBe('+2348031234567');
    expect(normalizePhone('0712 345 678', 'KE')).toBe('+254712345678');

    expect(isValidPhoneForCountry('+221771234567', 'SN')).toBe(true);
    expect(isValidPhoneForCountry('+2250701234567', 'CI')).toBe(true);
    expect(isValidPhoneForCountry('+2348031234567', 'NG')).toBe(true);
    expect(isValidPhoneForCountry('+254712345678', 'KE')).toBe(true);
    expect(isValidPhoneForCountry('+237677123456', 'SN')).toBe(false);
  });

  it('gère les tarifs par devise et le jeu de démonstration Boutique à Dakar', () => {
    expect(getPlanPrice('starter', 'XOF')).toBe(5000);
    expect(getPlanPrice('pro', 'XOF')).toBe(15000);
    expect(getPlanPrice('business', 'XOF')).toBe(35000);
    expect(getPlanPrice('starter', 'NGN')).toBeNull();
    expect(formatPlanPrice('pro', 'NGN')).toBe('À définir');

    const dakar = buildDakarDemoDataset('demo_user');
    expect(dakar.key).toBe('dakar');
    expect(dakar.country).toBe('SN');
    expect(dakar.currency).toBe('XOF');
    expect(dakar.timezone).toBe('Africa/Dakar');
    expect(dakar.debtors.every((d) => d.phone.startsWith('+221'))).toBe(true);
    expect(dakar.payments.some((p) => p.method === 'wave')).toBe(true);
  });
});


