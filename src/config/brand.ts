/**
 * Configuration centralisée de la marque.
 * Modifier ce fichier permet de renommer la plateforme sur tout le client et le serveur.
 */
export const BRAND_NAME = 'Ékiéh';
export const BRAND_NAME_ASCII = 'Ekieh';
export const BRAND_SLUG = 'ekieh';
export const BRAND_DOMAIN = `${BRAND_SLUG}.cm`;
export const BRAND_TAGLINE = 'Vos créances sous contrôle';
export const BRAND_DESCRIPTION =
  'Automatisez le suivi des dettes clients et vos relances de paiement par WhatsApp et SMS pour votre commerce ou établissement en Afrique.';
export const SUPPORT_EMAIL = `contact@${BRAND_DOMAIN}`;
export const REPORTS_EMAIL = `rapports@${BRAND_DOMAIN}`;
export const APP_URL =
  (typeof process !== 'undefined' && process.env?.APP_URL) || `https://app.${BRAND_DOMAIN}`;

const LEGACY_BRAND_SLUG = 'payreminder';

export function storageKey(suffix: string): string {
  return `${BRAND_SLUG}_${suffix}`;
}

export function legacyStorageKey(suffix: string): string {
  return `${LEGACY_BRAND_SLUG}_${suffix}`;
}

/**
 * Lit une valeur depuis localStorage ou sessionStorage en conservant la compatibilité
 * avec les anciennes clés `payreminder_*` lors d'un futur changement de marque.
 */
export function readStorageWithFallback(storage: Storage, suffix: string): string | null {
  const current = storage.getItem(storageKey(suffix));
  if (current !== null) return current;
  const legacyKey = legacyStorageKey(suffix);
  if (legacyKey === storageKey(suffix)) return null;
  return storage.getItem(legacyKey);
}

export function writeStorageKey(storage: Storage, suffix: string, value: string): void {
  storage.setItem(storageKey(suffix), value);
}

export function removeStorageWithFallback(storage: Storage, suffix: string): void {
  storage.removeItem(storageKey(suffix));
  const legacyKey = legacyStorageKey(suffix);
  if (legacyKey !== storageKey(suffix)) {
    storage.removeItem(legacyKey);
  }
}
