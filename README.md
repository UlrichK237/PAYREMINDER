# Ékiéh (`ekieh`) — Suivi des dettes clients & relances automatisées (Afrique)

**Ékiéh** (*Vos créances sous contrôle*) est une plateforme SaaS multi-tenant en français conçue pour les commerçants, écoles et PME en **Afrique** (Cameroun, Sénégal, Côte d’Ivoire actifs par défaut ; catalogue de 12 pays modélisés avec devises `XAF`, `XOF`, `NGN`, `GHS`, `KES`). Elle permet de suivre les créances, automatiser les relances **WhatsApp** et **SMS**, encaisser par **Mobile Money** local (MTN MoMo, Orange Money, Wave, Moov Money, Airtel Money, M-Pesa) et éditer des reçus et rapports PDF.

> Configuration centralisée :
> - **Marque** : `src/config/brand.ts` et `server/config.ts` (`BRAND_NAME = "Ékiéh"`, `BRAND_NAME_ASCII = "Ekieh"` pour `SMS_SENDER_ID` <= 11 car., `BRAND_SLUG = "ekieh"` pour les exports, paquets et clés de stockage avec repli `payreminder_*`).
> - **Pays, devises, fuseaux & moyens de paiement** : `src/config/countries.ts` (contrôlé en production par `ENABLED_COUNTRIES`).

---

## Architecture globale

```
+----------------------------+        HTTPS (Bearer ID Token)       +-----------------------------------+
|   Navigateur (React SPA)   | -----------------------------------> |  Serveur Express (server/app.ts)  |
|   Vite + Tailwind + Auth   | <----------------------------------- |  Helmet · Rate Limit · Pino · HMAC|
+----------------------------+        JSON (sans clés API)          +-----------------------------------+
              |                                                                   |          |
              | SDK Client (règles Firestore strictes)                            |          |
              v                                                                   v          v
+--------------------------------------------------------+       +---------------------+  +-----------------------+
|              Firebase Auth & Firestore                 |       | Fournisseurs API    |  | Planificateur externe |
|  tenants/{tenantId}/(debtors, debts, payments, ...)    |       | WhatsApp Cloud API  |  | Cloud Scheduler / Cron|
|  tenantSecurity · auditLogs · billing · cronLocks      |       | Agrégateur SMS      |  | (x-cron-secret)       |
+--------------------------------------------------------+       | Mobile Money / Email|  +-----------------------+
                                                                 +---------------------+
```

---

## Prérequis & Installation

- **Node.js 22+**
- **Java 21+** (uniquement pour exécuter l'émulateur Firestore lors de `npm run test:rules`)

```bash
npm install
cp .env.example .env
```

---

## Variables d'environnement principales

Toutes les clés secrètes restent exclusivement côté serveur (aucun préfixe `VITE_` pour les secrets). Consultez [`.env.example`](.env.example) :

| Variable | Rôle |
| --- | --- |
| `FIREBASE_SERVICE_ACCOUNT_JSON` | Compte de service Firebase Admin JSON (sinon `applicationDefault()`) |
| `CRON_SECRET` | Secret obligatoire (`x-cron-secret`) pour les routes `/api/cron/*` et `/api/reports/send-monthly` |
| `ENABLED_COUNTRIES` | Liste des codes pays ISO actifs côté serveur (`CM` par défaut ; ex. `CM,SN,CI`) |
| `OTP_PEPPER`, `ALLOWED_PHONE_PREFIXES` | Secret HMAC-SHA256 (OTP & liste d'opposition `suppressions`, obligatoire en prod) et préfixes SMS autorisés (dérivés automatiquement de `ENABLED_COUNTRIES` si vide) |
| `WHATSAPP_ACCESS_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_APP_SECRET`, `WHATSAPP_WEBHOOK_VERIFY_TOKEN` | Envoi WhatsApp Cloud API + signature HMAC webhooks Meta |
| `SMS_PROVIDER_URL`, `SMS_API_KEY`, `SMS_SENDER_ID` | Agrégateur SMS multi-pays (repli automatique ou canal principal) |
| `PAYMENT_PROVIDER_URL`, `PAYMENT_API_KEY`, `PAYMENT_WEBHOOK_SECRET` | Génération de liens Mobile Money + signature HMAC webhooks paiement |
| `EMAIL_PROVIDER_API_KEY`, `EMAIL_FROM_ADDRESS` | Rapports mensuels et notifications cycle de vie abonnement |
| `SENTRY_DSN`, `VITE_SENTRY_DSN` | Observabilité Sentry optionnelle (serveur et navigateur) |

> Si les clés WhatsApp/SMS/Paiement sont laissées vides, l'application fonctionne automatiquement en **mode simulation** sans appel externe réel.

---

## Lancement

```bash
# Développement (Express + Vite middlewares sur le port 3000)
npm run dev

# Build production (client Vite)
npm run build

# Démarrage production
npm start
```

---

## Tests & Qualité

```bash
# Vérification TypeScript + lint des règles Firestore
npm run lint

# Tests unitaires et tests d'intégration API Express (Vitest + Supertest)
npm test

# Tests des règles de sécurité Firestore sur émulateur local (nécessite Java 21)
npm run test:rules

# Suite complète (lint + build + tests unitaires/API + tests règles Firestore)
npm run test:all
```

---

## Intégration continue

Le workflow GitHub Actions [`.github/workflows/ci.yml`](.github/workflows/ci.yml) exécute automatiquement à chaque `push` (branches `main`/`master`) et `pull_request` :

1. Installation des dépendances (`npm install --no-audit --no-fund`) avec **Node.js 22** et **Java 21 (Temurin)**.
2. Vérification statique TypeScript et règles Firestore (`npm run lint`).
3. Compilation du bundle de production (`npm run build`).
4. Exécution des tests unitaires et d'intégration API Express (`npm test`).
5. Exécution des tests des règles de sécurité Firestore sur l'émulateur local (`npm run test:rules`).

---

## Documentation complémentaire

- [Guide de déploiement & tâches planifiées](docs/DEPLOIEMENT.md)
- [Architecture de sécurité, routes & matrice Firestore](docs/SECURITE.md)

