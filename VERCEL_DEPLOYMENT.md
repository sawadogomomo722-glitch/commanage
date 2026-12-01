# Déploiement Vercel — Guide Complet

Ce guide couvre le déploiement de Social AI Manager sur Vercel : configuration, variables d'environnement, Cron Jobs, Edge Functions, et domaines personnalisés.

---

## 📋 Prérequis

- Compte **Vercel** : [vercel.com](https://vercel.com)
- Repository Git (GitHub, GitLab, Bitbucket)
- Projet **Supabase** configuré (voir [SUPABASE_SETUP.md](SUPABASE_SETUP.md))
- App **Meta Developer** configurée (voir [META_DEVELOPER_SETUP.md](META_DEVELOPER_SETUP.md))

---

## 🚀 Étape 1 : Importer le Projet

### 1.1 Via Dashboard Vercel

1. Aller sur [vercel.com/dashboard](https://vercel.com/dashboard) → **"Add New Project"**
2. **Import Git Repository** : Sélectionner votre repo `social-ai-manager`
3. Vercel détecte **Next.js** automatiquement
4. **Configure Project** :
   - **Framework Preset** : Next.js (auto)
   - **Root Directory** : `./` (racine)
   - **Build Command** : `npm run build` (auto)
   - **Output Directory** : `.next` (auto)
   - **Install Command** : `npm install` (auto)
5. **Environment Variables** : Voir section 2 ci-dessous
6. Cliquer **"Deploy"**

### 1.2 Via Vercel CLI

```bash
# Installation
npm i -g vercel

# Login
vercel login

# Déployer depuis le dossier projet
cd social-ai-manager
vercel

# Pour production
vercel --prod
```

---

## 🔧 Étape 2 : Variables d'Environnement

### 2.1 Configuration dans Vercel

**Settings → Environment Variables** → Ajouter pour **Production**, **Preview**, **Development** :

#### Variables Obligatoires (Toutes environnements)

| Variable | Description | Exemple |
|----------|-------------|---------|
| `NEXT_PUBLIC_APP_URL` | URL production | `https://socialaimanager.vercel.app` |
| `NEXT_PUBLIC_APP_NAME` | Nom affiché | `Social AI Manager` |
| `NEXT_PUBLIC_SUPABASE_URL` | URL Supabase | `https://abcxyz.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Clé anonyme Supabase | `eyJhbGciOiJIUzI1NiIs...` |
| `SUPABASE_SERVICE_ROLE_KEY` | Clé service (secret!) | `eyJhbGciOiJIUzI1NiIs...` |
| `JWT_SECRET` | Secret JWT (32+ chars) | `openssl rand -base64 32` |
| `META_APP_ID` | ID App Meta | `123456789012345` |
| `META_APP_SECRET` | Secret App Meta | `abcdef1234567890abcdef1234567890` |
| `ENCRYPTION_KEY` | Clé chiffrement 32 bytes | `openssl rand -base64 32` |
| `OWNER_EMAIL` | Email propriétaire | `admin@votre-domaine.com` |
| `AI_PROVIDER` | `openai` \| `anthropic` \| `demo` | `demo` |
| `CRON_SECRET` | Secret endpoints cron | `openssl rand -base64 32` |

#### Variables IA (Selon provider choisi)

| Variable | Requis si |
|----------|-----------|
| `OPENAI_API_KEY` | `AI_PROVIDER=openai` |
| `OPENAI_MODEL` | `AI_PROVIDER=openai` (défaut: `gpt-4o`) |
| `ANTHROPIC_API_KEY` | `AI_PROVIDER=anthropic` |
| `ANTHROPIC_MODEL` | `AI_PROVIDER=anthropic` (défaut: `claude-3-5-sonnet-20241022`) |

#### Variables Email (Optionnel - pour invitations)

| Variable | Description |
|----------|-------------|
| `SMTP_HOST` | `smtp.resend.com` / `smtp.sendgrid.net` / `smtp.gmail.com` |
| `SMTP_PORT` | `587` (TLS) ou `465` (SSL) |
| `SMTP_USER` | Username SMTP |
| `SMTP_PASSWORD` | Password / API Key SMTP |
| `SMTP_FROM` | `"Social AI Manager <noreply@votre-domaine.com>"` |

#### Feature Flags

| Variable | Défaut | Description |
|----------|--------|-------------|
| `NEXT_PUBLIC_ALLOW_REGISTRATION` | `true` | Inscriptions publiques |
| `NEXT_PUBLIC_DEMO_MODE` | `false` | Mode démo (pas d'API réelles) |
| `NEXT_PUBLIC_MAX_FACEBOOK_ACCOUNTS` | `5` | Limite comptes FB/user |
| `NEXT_PUBLIC_MAX_INSTAGRAM_ACCOUNTS` | `5` | Limite comptes IG/user |
| `NEXT_PUBLIC_MAX_SCHEDULED_POSTS` | `100` | Limite posts programmés |
| `NEXT_PUBLIC_MAX_AI_REQUESTS_PER_DAY` | `500` | Quota IA quotidien |

### 2.2 Générer les Secrets Sécurisés

```bash
# JWT_SECRET (min 32 caractères)
openssl rand -base64 32

# ENCRYPTION_KEY (EXACTEMENT 32 bytes = 44 chars base64 pour AES-256)
openssl rand -base64 32

# CRON_SECRET
openssl rand -base64 32

# Vérifier longueur ENCRYPTION_KEY
echo -n "votre-cle-base64" | base64 -d | wc -c
# Doit retourner 32
```

> ⚠️ **ENCRYPTION_KEY** : Doit faire **exactement 32 bytes** (44 caractères base64). Si différent, le déchiffrement des tokens Meta échouera.

### 2.3 Variables par Environnement

| Variable | Production | Preview | Development |
|----------|------------|---------|-------------|
| `NEXT_PUBLIC_APP_URL` | `https://votre-domaine.com` | `https://preview-xxx.vercel.app` | `http://localhost:3000` |
| `NEXT_PUBLIC_DEMO_MODE` | `false` | `true` | `true` |
| `SMTP_*` | Réels | Test (Mailtrap) | Test (Mailtrap) |
| `AI_PROVIDER` | `openai`/`anthropic` | `demo` | `demo` |

---

## 🌐 Étape 3 : Domaine Personnalisé

### 3.1 Ajouter le Domaine

**Settings → Domains** → **Add** :
1. Entrer `votre-domaine.com`
2. **Add**

### 3.2 Configurer DNS

#### Option A : Apex Domain (votre-domaine.com)

| Type | Name | Value |
|------|------|-------|
| A | @ | `76.76.21.21` |
| AAAA | @ | `2606:4700:4700::1111` (optionnel IPv6) |

#### Option B : Sous-domaine (app.votre-domaine.com)

| Type | Name | Value |
|------|------|-------|
| CNAME | app | `cname.vercel-dns.com` |

### 3.3 www Redirect

Ajouter `www.votre-domaine.com` → Redirect automatique vers apex.

### 3.4 SSL

- **Automatique** : Let's Encrypt (gratuit)
- **Status** : Vérifier "Valid Certificate" dans Domains

### 3.5 Mettre à jour Variables

Après domaine configuré :
- `NEXT_PUBLIC_APP_URL` → `https://votre-domaine.com`
- Meta OAuth Redirect URIs → Ajouter `https://votre-domaine.com/auth/callback/facebook`
- Supabase Redirect URLs → Ajouter `https://votre-domaine.com/auth/callback`

---

## ⏰ Étape 4 : Vercel Cron Jobs

### 4.1 Limites par Plan

| Plan | Cron Jobs Max | Intervalle Min |
|------|---------------|----------------|
| Hobby (Gratuit) | 2 | 1 heure |
| Pro | 40 | 1 minute |
| Enterprise | Illimité | 1 minute |

### 4.2 Jobs Recommandés (Priorité)

**Settings → Cron Jobs** → **Create** :

| Schedule | Endpoint | Description | Priorité |
|----------|----------|-------------|----------|
| `0 * * * *` | `/api/cron?task=publish` | Publier posts programmés | 🔴 Haute |
| `*/5 * * * *` | `/api/cron?task=automations` | Exécuter automatisations | 🔴 Haute |
| `0 0 * * *` | `/api/cron?task=reset-quotas` | Reset quotas IA quotidiens | 🟡 Moyenne |
| `0 2 * * *` | `/api/cron?task=sync-stats` | Synchroniser stats Meta | 🟡 Moyenne |
| `0 3 * * *` | `/api/cron?task=cleanup` | Nettoyer données anciennes | 🟢 Basse |
| `0 4 * * 0` | `/api/cron?task=token-check` | Vérifier expiration tokens | 🟢 Basse |
| `0 6 * * 1` | `/api/cron?task=weekly-report` | Envoyer rapports hebdo | 🟢 Basse |

### 4.3 Configuration Headers

Pour chaque Cron Job, ajouter header :
```
Authorization: Bearer <CRON_SECRET>
```

### 4.4 Si Plan Hobby (Max 2 Jobs)

Utiliser **pg_cron sur Supabase** pour les autres (voir [SUPABASE_SETUP.md](SUPABASE_SETUP.md) §7) :

| Job Vercel | Job Supabase pg_cron |
|------------|----------------------|
| `publish` (hourly) | `reset-quotas` (daily) |
| `automations` (5min) | `sync-stats` (daily) |
| | `cleanup` (daily) |
| | `token-check` (weekly) |
| | `weekly-report` (weekly) |

---

## ⚡ Étape 5 : Edge Functions & Middleware

### 5.1 Middleware (Déjà configuré)

`src/middleware.ts` s'exécute en **Edge Runtime** pour :
- Protection routes authentifiées
- Redirection selon rôle (PENDING → /auth/pending, SUSPENDED → /auth/suspended)
- Vérification permissions par route

### 5.2 API Routes en Edge (Optionnel)

Pour latence ultra-faible, certaines routes peuvent passer en Edge :

```typescript
// src/app/api/health/route.ts
export const runtime = 'edge'

export async function GET() {
  return Response.json({ status: 'ok', timestamp: Date.now() })
}
```

**Routes candidates Edge** :
- `/api/health` — Health check
- `/api/webhooks/facebook` — Webhook Meta (réponse < 1s requise)
- `/api/webhooks/instagram` — Webhook Instagram

### 5.3 Limitations Edge

❌ **Pas disponible** en Edge :
- `crypto` (Node.js) → Utiliser Web Crypto API
- `fs`, `path` — Filesystem
- Connexions DB directes (Supabase JS client OK via HTTP)
- Modules natifs Node.js

---

## 📦 Étape 6 : Build & Optimisation

### 6.1 Configuration Next.js

`next.config.js` optimisé pour Vercel :

```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  
  // Optimisation images
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '*.supabase.co' },
      { protocol: 'https', hostname: '*.facebook.com' },
      { protocol: 'https', hostname: '*.cdninstagram.com' },
      { protocol: 'https', hostname: 'lh3.googleusercontent.com' },
      { protocol: 'https', hostname: 'platform-lookaside.fbsbx.com' },
    ],
    formats: ['image/avif', 'image/webp'],
  },
  
  // Headers sécurité
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-DNS-Prefetch-Control', value: 'on' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'origin-when-cross-origin' },
        ],
      },
    ]
  },
  
  // Rewrites pour API propre
  async rewrites() {
    return [
      { source: '/api/health', destination: '/api/health' },
    ]
  },
}

module.exports = nextConfig
```

### 6.2 Bundle Analysis

```bash
# Analyser taille bundle
npm run build
npx @next/bundle-analyzer
```

### 6.3 Optimisations Recommandées

| Optimisation | Status |
|--------------|--------|
| Dynamic imports (lazy load) | ✅ Pages lourdes (charts, editor) |
| Image optimization | ✅ Next/Image + remote patterns |
| Font optimization | ✅ `next/font` (Inter, Geist) |
| Script loading | ✅ `next/script` pour tiers |
| Compression | ✅ Vercel gzip/brotli auto |

---

## 🔄 Étape 7 : Déploiement Continu (CI/CD)

### 7.1 GitHub Actions (Optionnel)

`.github/workflows/deploy.yml` :
```yaml
name: Deploy to Vercel

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      
      - name: Install Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Type check
        run: npm run type-check
      
      - name: Lint
        run: npm run lint
      
      - name: Test
        run: npm run test:coverage
      
      - name: Build
        run: npm run build
      
      - name: Deploy to Vercel
        if: github.ref == 'refs/heads/main'
        uses: amondnet/vercel-action@v25
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
          vercel-args: '--prod'
```

### 7.2 Secrets GitHub

**Settings → Secrets → Actions** :
- `VERCEL_TOKEN` : `vercel login` → token
- `VERCEL_ORG_ID` : `vercel inspect <deployment>` → orgId
- `VERCEL_PROJECT_ID` : `vercel inspect <deployment>` → projectId

---

## 📊 Étape 8 : Monitoring & Observabilité

### 8.1 Vercel Analytics

**Project → Analytics** → **Enable** :
- **Web Vitals** : LCP, FID, CLS, TTFB
- **Real User Monitoring** : Performance réelle utilisateurs
- **Custom Events** : Tracker actions métier

### 8.2 Vercel Logs

**Project → Functions** → Logs par fonction :
- Filtrer par : `/api/cron`, `/api/webhooks`, `/api/auth`
- **Runtime Logs** : Temps réel
- **Build Logs** : Historique builds

### 8.3 Sentry (Recommandé Production)

```bash
npm install @sentry/nextjs
npx @sentry/wizard -i nextjs
```

Ajouter dans Vercel :
- `SENTRY_DSN` : `https://xxx@sentry.io/xxx`
- `SENTRY_AUTH_TOKEN` : Pour source maps upload

### 8.4 Alertes Vercel

**Settings → Notifications** :
- **Deployment Failed** → Email + Slack
- **Function Errors** → Email (seuil > 1%)
- **Cron Job Failed** → Email + Slack
- **Build Failed** → Email

---

## 🐛 Étape 9 : Dépannage Déploiement

### Build Failures

| Erreur | Solution |
|--------|----------|
| `Module not found` | Vérifier imports, `npm install`, cache |
| `TypeScript error` | `npm run type-check` localement |
| `ESLint error` | `npm run lint` + fix |
| `Out of memory` | `NODE_OPTIONS="--max-old-space-size=4096"` |
| `Timeout` | Optimiser build, réduire bundle |

### Runtime Errors

| Erreur | Solution |
|--------|----------|
| `Supabase connection failed` | Vérifier `NEXT_PUBLIC_SUPABASE_URL`, `ANON_KEY` |
| `Meta OAuth failed` | Vérifier `META_APP_ID`, `SECRET`, Redirect URIs |
| `Encryption failed` | `ENCRYPTION_KEY` = 32 bytes exact |
| `Cron 401 Unauthorized` | Header `Authorization: Bearer CRON_SECRET` |
| `Webhook timeout` | Répondre 200 OK < 1s, traiter async |

### Performance

| Problème | Solution |
|----------|----------|
| Cold starts lents | Edge middleware, réduire deps |
| TTFB élevé | Vercel Edge Network, caching |
| Function duration > 10s | Optimiser DB queries, pagination |
| Bundle size > 250KB | Dynamic imports, tree shaking |

---

## ✅ Checklist Déploiement Vercel

### Configuration Initiale
- [ ] Repo connecté à Vercel
- [ ] Build réussi (preview + production)
- [ ] Toutes variables d'env configurées (Prod/Preview/Dev)
- [ ] `ENCRYPTION_KEY` = 32 bytes exact
- [ ] `JWT_SECRET` généré sécurisé
- [ ] `CRON_SECRET` généré sécurisé

### Domaine & SSL
- [ ] Domaine personnalisé ajouté
- [ ] DNS configuré (A record ou CNAME)
- [ ] SSL valide (Let's Encrypt)
- [ ] `NEXT_PUBLIC_APP_URL` mis à jour
- [ ] Meta OAuth URIs mises à jour
- [ ] Supabase Redirect URLs mises à jour

### Cron Jobs
- [ ] `publish` (hourly) configuré + header auth
- [ ] `automations` (5min) configuré + header auth
- [ ] Autres jobs sur pg_cron Supabase (si Hobby)
- [ ] Test manuel chaque cron : `curl -H "Authorization: Bearer $CRON_SECRET" https://domaine.com/api/cron?task=publish`

### Monitoring
- [ ] Vercel Analytics activé
- [ ] Sentry configuré (production)
- [ ] Alertes : Deploy failed, Function errors, Cron failed
- [ ] Weekly reports email activés

### Tests Post-Deploy
- [ ] Auth : Inscription → Email confirm → Connexion → Dashboard (OWNER)
- [ ] Facebook : Connect → Pages listées → Publish post
- [ ] Instagram : Connect → Comptes listés → Publish Reel
- [ ] IA Chat : Message → Réponse (demo ou vraie)
- [ ] Posts : Créer → Programmer → Publier
- [ ] Automatisations : Créer → Activer → Vérifier logs
- [ ] Utilisateurs : Inviter ADMIN → Accepter → Vérifier rôle
- [ ] Webhooks : Commentaire FB → Apparaît dans conversations

---

## 🔗 Ressources Vercel

| Ressource | Lien |
|-----------|------|
| Vercel Docs | [vercel.com/docs](https://vercel.com/docs) |
| Next.js on Vercel | [vercel.com/docs/frameworks/nextjs](https://vercel.com/docs/frameworks/nextjs) |
| Environment Variables | [vercel.com/docs/projects/environment-variables](https://vercel.com/docs/projects/environment-variables) |
| Cron Jobs | [vercel.com/docs/cron-jobs](https://vercel.com/docs/cron-jobs) |
| Edge Functions | [vercel.com/docs/edge-functions](https://vercel.com/docs/edge-functions) |
| Custom Domains | [vercel.com/docs/projects/domains](https://vercel.com/docs/projects/domains) |
| Analytics | [vercel.com/docs/analytics](https://vercel.com/docs/analytics) |
| Vercel CLI | [vercel.com/docs/cli](https://vercel.com/docs/cli) |
| Vercel Discord | [vercel.com/discord](https://vercel.com/discord) |

---

**Vercel déployé !** ✅ Prochaine étape : [Sécurité & Bonnes Pratiques](SECURITY.md) | [Monitoring](MONITORING.md)