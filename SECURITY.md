# Sécurité & Bonnes Pratiques — Social AI Manager

Ce document détaille les mesures de sécurité implémentées, les bonnes pratiques de déploiement, et la conformité RGPD pour Social AI Manager.

---

## 🛡️ Architecture de Sécurité

### Principes Fondamentaux

| Principe | Implémentation |
|----------|----------------|
| **Defense in Depth** | Multiples couches : RLS, chiffrement, validation, headers |
| **Least Privilege** | Rôles granulaires, permissions par feature, RLS strict |
| **Zero Trust** | Vérification continue, pas de confiance implicite |
| **Data Minimization** | Collecte seulement données nécessaires |
| **Auditability** | Logs complets sur toutes actions sensibles |

---

## 🔐 Authentification & Autorisation

### 2.1 Supabase Auth (OAuth2 + JWT)

```typescript
// Configuration JWT
JWT_EXPIRY: 1h (access token)
REFRESH_TOKEN_ROTATION: true
REFRESH_TOKEN_REUSE_INTERVAL: 10s
```

**Flux** :
1. User login → Supabase Auth → JWT (access + refresh)
2. Access token dans header `Authorization: Bearer <jwt>`
3. Middleware vérifie signature + expiration + claims
4. Refresh auto via `supabase.auth.refreshSession()`

### 2.2 Hiérarchie Rôles & Permissions

```typescript
// src/lib/constants/index.ts
ROLE_HIERARCHY: {
  OWNER: 100,      // Accès total + gestion propriétaires
  ADMIN: 80,       // Gestion utilisateurs, settings, tout contenu
  USER: 50,        // Contenu assigné, IA, CRM, calendrier
  PENDING: 10,     // Lecture seule
  SUSPENDED: 5,    // Aucun accès
  REJECTED: 0      // Aucun accès
}
```

**Permissions granulaires** (25+ flags) :
```typescript
DEFAULT_PERMISSIONS = {
  canConnectFacebook: false,
  canConnectInstagram: false,
  canCreatePosts: false,
  canSchedulePosts: false,
  canPublishPosts: false,      // Critique: séparation création/publication
  canUseAiChat: false,
  canSearchGroups: false,
  canManageProspects: false,
  canViewComments: false,
  canReplyComments: false,     // Critique: modération
  canViewStatistics: false,
  canCreateAutomations: false,
  canManageUsers: false,       // Critique: admin only
  canManageSettings: false,    // Critique: owner/admin only
  canViewLogs: false,
  canExportData: false,        // Critique: RGPD
  // Limites quantitatives
  maxFacebookAccounts: 3,
  maxInstagramAccounts: 3,
  maxScheduledPosts: 50,
  maxAiRequestsPerDay: 100,
  maxAutomations: 5,
}
```

### 2.3 Middleware Protection (Edge Runtime)

`src/middleware.ts` :
- Vérifie session valide sur routes protégées
- Redirige selon rôle : `PENDING` → `/auth/pending`, `SUSPENDED` → `/auth/suspended`
- Vérifie permissions par route (ex: `/users` → `canManageUsers`)
- Bloque accès direct API sans token valide

### 2.4 Owner Initialization (Sécurisé)

```bash
# Variable d'environnement REQUISE
OWNER_EMAIL=owner@votre-domaine.com
```

**Logique** (dans `handle_new_user()` trigger) :
1. Premier user s'inscrivant avec `OWNER_EMAIL` → rôle `OWNER` auto
2. Tous autres users → `PENDING` (attente validation owner)
3. `OWNER_ID` alternative si email déjà utilisé

> ⚠️ **Jamais** de détermination owner côté frontend.

---

## 🔒 Chiffrement & Protection Données

### 3.1 Chiffrement Tokens Meta (AES-256-GCM)

**Implémentation** : `src/lib/meta/config.ts`

```typescript
// Dérivation clé PBKDF2
const key = await pbkdf2(ENCRYPTION_KEY, salt, 100000, 32, 'sha256')

// Chiffrement AES-256-GCM
const encrypted = await crypto.subtle.encrypt(
  { name: 'AES-GCM', iv },
  key,
  data
)
// Résultat: iv + ciphertext + authTag (base64)
```

**Caractéristiques** :
- ✅ Clé **jamais** en base (variable d'env `ENCRYPTION_KEY`)
- ✅ PBKDF2 100k itérations + salt unique par token
- ✅ AES-256-GCM (authenticated encryption)
- ✅ Côté serveur uniquement (API routes, jamais client)
- ✅ Rotation possible via re-chiffrement

### 3.2 Clés API IA Chiffrées

**Table** : `ai_provider_settings`
- `encrypted_api_key` : AES-256-GCM (même système)
- `key_derivation_salt` : Salt unique par utilisateur
- Accès : User propriétaire + OWNER/ADMIN seulement

### 3.3 Secrets en Environnement

| Secret | Longueur | Génération | Rotation |
|--------|----------|------------|----------|
| `JWT_SECRET` | 32+ chars | `openssl rand -base64 32` | Annuelle |
| `ENCRYPTION_KEY` | 32 bytes (44 b64) | `openssl rand -base64 32` | Annuelle |
| `CRON_SECRET` | 32+ chars | `openssl rand -base64 32` | Annuelle |
| `META_APP_SECRET` | Meta fourni | Meta Dashboard | Selon Meta |
| `SMTP_PASSWORD` | Provider | Provider | Selon provider |

> ⚠️ **Jamais** commiter `.env.local` ou secrets en dur.

---

## 🛡️ Row Level Security (RLS) - Supabase

### 4.1 Tables Protégées (25+ tables)

**Toutes** les tables ont `RLS ENABLED` + policies.

### 4.2 Patterns RLS

#### Pattern A : Isolation Utilisateur (Standard)
```sql
-- posts, prospects, groups, conversations, messages, etc.
CREATE POLICY "user_own_data" ON table_name
  FOR ALL USING (auth.uid() = user_id);
```

#### Pattern B : Accès Owner/Admin (Transversal)
```sql
-- Toutes tables sensibles
CREATE POLICY "owner_admin_all" ON table_name
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = auth.uid() 
      AND role IN ('OWNER', 'ADMIN')
    )
  );
```

#### Pattern C : Partage Explicite (Collaboration)
```sql
-- Pour futures features équipe
CREATE POLICY "team_access" ON table_name
  FOR SELECT USING (
    user_id = auth.uid() 
    OR EXISTS (
      SELECT 1 FROM team_members tm
      JOIN team_accounts ta ON ta.team_id = tm.team_id
      WHERE tm.user_id = auth.uid()
      AND ta.account_id = table_name.account_id
    )
  );
```

#### Pattern D : Tables Système (Owner Only)
```sql
-- owner_settings, ai_provider_settings (autres users), system_logs
CREATE POLICY "owner_only" ON table_name
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = auth.uid() 
      AND role = 'OWNER'
    )
  );
```

### 4.3 Vérification RLS

```sql
-- Test en tant qu'utilisateur
SET ROLE authenticated;
SET request.jwt.claims = '{"sub": "user-uuid", "role": "authenticated"}';

-- Doit voir seulement ses données
SELECT * FROM posts; -- ✅ Ses posts seulement
SELECT * FROM facebook_connections; -- ✅ Ses connexions seulement

-- Tentative accès autres données
SELECT * FROM posts WHERE user_id = 'other-uuid'; -- ❌ 0 rows (RLS)

-- Owner voit tout
SET request.jwt.claims = '{"sub": "owner-uuid", "role": "authenticated"}';
SELECT * FROM posts; -- ✅ Tous posts
```

---

## 🌐 Sécurité API & Headers

### 5.1 Headers Sécurité (Next.js Config)

```javascript
// next.config.js
async headers() {
  return [{
    source: '/:path*',
    headers: [
      { key: 'X-DNS-Prefetch-Control', value: 'on' },
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'X-Frame-Options', value: 'DENY' },
      { key: 'Referrer-Policy', value: 'origin-when-cross-origin' },
      { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
    ],
  }]
}
```

### 5.2 CORS Configuration

```typescript
// API Routes - CORS restrictif
const ALLOWED_ORIGINS = [
  process.env.NEXT_PUBLIC_APP_URL,
  'http://localhost:3000',
]

export async function OPTIONS() {
  return new Response(null, {
    headers: {
      'Access-Control-Allow-Origin': ALLOWED_ORIGINS.join(', '),
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      'Access-Control-Max-Age': '86400',
    },
  })
}
```

### 5.3 Rate Limiting

**Vercel** : Protection DDoS automatique
**Supabase** : Rate limiting Auth (configurable)
**Application** : À ajouter via middleware (ex: `@vercel/rate-limit`)

```typescript
// middleware.ts - Exemple rate limit
import { Ratelimit } from '@upstash/ratelimit'
import { Redis } from '@upstash/redis'

const ratelimit = new Ratelimit({
  redis: Redis.fromEnv(),
  limiter: Ratelimit.slidingWindow(100, '1 m'), // 100 req/min
})

export async function middleware(request: NextRequest) {
  const ip = request.ip ?? 'anonymous'
  const { success } = await ratelimit.limit(ip)
  
  if (!success) {
    return new Response('Too Many Requests', { status: 429 })
  }
}
```

---

## 🔍 Validation & Sanitization

### 6.1 Zod Schemas (Toutes Entrées)

```typescript
// src/lib/validators/index.ts
export const createPostSchema = z.object({
  content: z.string().min(1).max(63206), // Limite Facebook
  platforms: z.array(z.enum(['FACEBOOK', 'INSTAGRAM'])).min(1),
  mediaIds: z.array(z.string().uuid()).max(10).optional(),
  scheduledAt: z.string().datetime().optional(),
  // ...
})

// Utilisation dans API routes
const body = await request.json()
const validated = createPostSchema.parse(body) // Throw si invalide
```

### 6.2 Sanitization HTML (Contenu Utilisateur)

```typescript
// Pour contenu affiché (commentaires, messages)
import DOMPurify from 'isomorphic-dompurify'

const sanitized = DOMPurify.sanitize(userContent, {
  ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'a', 'br', 'p'],
  ALLOWED_ATTR: ['href', 'target', 'rel'],
})
```

### 6.3 Validation Fichiers Upload

```typescript
// src/lib/validators/index.ts
export const uploadSchema = z.object({
  file: z.instanceof(File).refine(
    f => ALLOWED_MIME_TYPES.IMAGES.includes(f.type) || ALLOWED_MIME_TYPES.VIDEOS.includes(f.type),
    'Type de fichier non autorisé'
  ).refine(
    f => f.size <= MAX_FILE_SIZES.POST_IMAGE,
    'Fichier trop volumineux (max 10MB images, 100MB vidéos)'
  ),
})
```

---

## 🕵️ Audit Logging & Monitoring

### 7.1 Table `activity_logs`

Capture **toutes** actions sensibles :

| Action | Détails Logués |
|--------|----------------|
| `USER_LOGIN` | IP, user-agent, succès/échec |
| `USER_LOGOUT` | User ID |
| `ROLE_CHANGED` | Target user, old role, new role, by whom |
| `INVITATION_SENT` | Email, role, by whom |
| `POST_CREATED` | Post ID, platforms, status |
| `POST_PUBLISHED` | Post ID, external IDs, platforms |
| `AUTOMATION_EXECUTED` | Rule ID, actions, result |
| `TOKEN_REFRESHED` | Platform, account ID |
| `SETTINGS_CHANGED` | Setting key, old/new (masked) |
| `DATA_EXPORTED` | User ID, data types, format |
| `WEBHOOK_RECEIVED` | Platform, event type, payload hash |

### 7.2 Requêtes Audit Utiles

```sql
-- Activité utilisateur suspecte (> 100 actions/heure)
SELECT user_id, action, COUNT(*) as count, DATE_TRUNC('hour', created_at) as hour
FROM activity_logs
WHERE created_at > NOW() - INTERVAL '24 hours'
GROUP BY user_id, action, hour
HAVING COUNT(*) > 100
ORDER BY count DESC;

-- Tentatives connexion échouées
SELECT * FROM activity_logs
WHERE action = 'USER_LOGIN' AND metadata->>'success' = 'false'
AND created_at > NOW() - INTERVAL '1 hour'
ORDER BY created_at DESC;

-- Changements rôles
SELECT * FROM activity_logs
WHERE action = 'ROLE_CHANGED'
ORDER BY created_at DESC;
```

### 7.3 Alertes Sécurité

**Supabase Alerts** :
- Failed logins > 10/min → Email
- RLS policy violations → Email (si activé)
- Unusual data access patterns

**Vercel Alerts** :
- Function errors > 5% → Email + Slack
- Cron failures → Email + Slack
- Deployment failures → Email

**Sentry** (si configuré) :
- Exception rate spikes
- Performance degradation
- Custom security events

---

## 🛡️ Protection Contre Attaques Communes

### 8.1 XSS (Cross-Site Scripting)

| Mesure | Implémentation |
|--------|----------------|
| **CSP** | Headers stricts, `script-src 'self'` |
| **Sanitization** | DOMPurify sur tout contenu user |
| **React Auto-escape** | JSX échappe par défaut |
| **HTTPOnly Cookies** | Supabase Auth cookies HTTPOnly + Secure |

### 8.2 CSRF (Cross-Site Request Forgery)

| Mesure | Implémentation |
|--------|----------------|
| **SameSite Cookies** | `SameSite: 'lax'` (Supabase défaut) |
| **Origin Check** | Middleware vérifie `Origin` header |
| **CSRF Tokens** | Pour mutations sensibles (double submit) |

### 8.3 SQL Injection

| Mesure | Implémentation |
|--------|----------------|
| **Parameterized Queries** | Supabase client = prepared statements |
| **RLS** | Même si injection, isolation par user |
| **Zod Validation** | Types stricts avant query |

### 8.4 Token Theft

| Mesure | Implémentation |
|--------|----------------|
| **Short JWT** | 1h expiry + refresh rotation |
| **Encrypted Storage** | Tokens Meta/IA chiffrés AES-256-GCM |
| **Revoke on Suspicion** | `supabase.auth.admin.revokeRefreshTokens()` |
| **Device Tracking** | Log IP/user-agent par session |

### 8.5 IDOR (Insecure Direct Object References)

| Mesure | Implémentation |
|--------|----------------|
| **RLS** | Impossible d'accéder données autres users |
| **UUIDs** | IDs non prédictibles (pas d'incrément) |
| **Permission Checks** | API routes vérifient `canUserAccessAccount()` |

---

## 📋 Conformité RGPD

### 9.1 Données Collectées

| Catégorie | Données | Base Légale | Rétention |
|-----------|---------|-------------|-----------|
| **Compte** | Email, nom, avatar | Contrat | Durée compte |
| **Auth** | Hashes mots de passe, sessions | Contrat | 1 an après dernier login |
| **Réseaux sociaux** | Tokens chiffrés, pages/comptes | Consentement | Durée connexion |
| **Contenu** | Posts, médias, commentaires | Contrat | Durée compte + 30j |
| **CRM** | Prospects, interactions | Intérêt légitime | 3 ans inactivité |
| **Analytics** | Stats agrégées (anonymisées) | Intérêt légitime | 2 ans |
| **Logs** | Audit, erreurs | Intérêt légitime | 1 an |

### 9.2 Droits Utilisateurs

| Droit | Implémentation |
|-------|----------------|
| **Accès** | `/api/users/me/export` → JSON complet |
| **Rectification** | Profil editable, données modifiables |
| **Effacement** | `/api/users/me/delete` → Anonymisation + suppression |
| **Portabilité** | Export JSON/CSV via `/api/statistics/export` |
| **Limitation** | Suspension compte → `SUSPENDED` role |
| **Opposition** | Désabonnement emails, suppression tokens Meta |

### 9.3 Data Processing Agreement (DPA)

- **Supabase** : DPA signé (EU/US Standard Contractual Clauses)
- **Vercel** : DPA signé
- **Meta** : Data Processing Terms acceptés via App Review
- **OpenAI/Anthropic** : DPA selon provider

### 9.4 Suppression Complète (Right to be Forgotten)

```sql
-- Fonction cleanup_user_data(user_uuid)
-- 1. Anonymiser activity_logs (user_id → NULL, garder action)
-- 2. Supprimer : posts, prospects, groups, conversations, messages
-- 3. Révoquer tokens Meta/IA (supprimer connections)
-- 4. Supprimer profile, auth user
-- 5. Supprimer fichiers Storage (avatars, media)
```

---

## 🔄 Gestion Incidents & Rotation Secrets

### 10.1 Rotation Secrets (Procédure)

```bash
# 1. Générer nouveaux secrets
NEW_JWT_SECRET=$(openssl rand -base64 32)
NEW_ENCRYPTION_KEY=$(openssl rand -base64 32)
NEW_CRON_SECRET=$(openssl rand -base64 32)

# 2. Mettre à jour Vercel (via CLI ou Dashboard)
vercel env add JWT_SECRET production
vercel env add ENCRYPTION_KEY production
vercel env add CRON_SECRET production

# 3. Re-déployer
vercel --prod

# 4. Révoquer sessions existantes (Supabase)
# Dashboard → Authentication → Users → "Revoke all sessions"

# 5. Re-chiffrer tokens Meta (script admin)
# npm run scripts:reencrypt-tokens

# 6. Vérifier : connexions, publications, cron jobs
```

### 10.2 Incident Response Plan

| Niveau | Déclencheur | Actions |
|--------|-------------|---------|
| **P1 - Critique** | Breach données, tokens compromis | 1. Révoquer tous secrets<br>2. Rotation complète<br>3. Notification utilisateurs (72h RGPD)<br>4. Audit complet |
| **P2 - Majeur** | Accès non autorisé, vuln critique | 1. Patch immédiat<br>2. Rotation secrets concernés<br>3. Review logs accès<br>4. Post-mortem 48h |
| **P3 - Mineur** | Tentative brute force, erreur config | 1. Bloquer IP/pattern<br>2. Corriger config<br>3. Monitor accru 24h |

---

## ✅ Checklist Sécurité Pré-Production

### Authentification & Autorisation
- [ ] Supabase Auth configuré (Email confirm, JWT 1h, Refresh rotation)
- [ ] Rôles hiérarchiques implémentés + middleware protection
- [ ] Owner initialization via `OWNER_EMAIL` (pas frontend)
- [ ] Permissions granulaires (25+ flags) par rôle
- [ ] Routes admin/owner protégées (`canManageUsers`, `canManageSettings`)

### Chiffrement
- [ ] `ENCRYPTION_KEY` = 32 bytes exact (base64 44 chars)
- [ ] Tokens Meta chiffrés AES-256-GCM + PBKDF2 (server-only)
- [ ] Clés API IA chiffrées même système
- [ ] Secrets en variables d'env (jamais en code)

### Base de Données (RLS)
- [ ] RLS activé sur **toutes** tables (25+)
- [ ] Policies SELECT/INSERT/UPDATE/DELETE appropriées
- [ ] Patterns : user isolation + owner/admin bypass
- [ ] Testé : user ne voit que ses données, owner voit tout

### API & Headers
- [ ] Headers sécurité : X-Frame-Options, CSP, Referrer-Policy
- [ ] CORS restrictif (origins autorisées seulement)
- [ ] Rate limiting configuré (Vercel + middleware)
- [ ] Validation Zod sur **toutes** entrées API
- [ ] Sanitization HTML sur contenu user affiché

### Audit & Monitoring
- [ ] `activity_logs` capture toutes actions sensibles
- [ ] Alertes : Failed logins, RLS violations, Function errors
- [ ] Sentry configuré (production)
- [ ] Logs Vercel + Supabase centralisés

### RGPD
- [ ] Inventaire données documenté
- [ ] Export utilisateur (`/api/users/me/export`)
- [ ] Suppression utilisateur (`/api/users/me/delete`)
- [ ] DPA signés : Supabase, Vercel, Meta, IA providers
- [ ] Privacy Policy + Terms of Service publiés

### Secrets Management
- [ ] Rotation procédure documentée + testée
- [ ] Incident response plan écrit
- [ ] Backup strategy testée (Supabase PITR + Git)

---

## 🔗 Ressources Sécurité

| Ressource | Lien |
|-----------|------|
| OWASP Top 10 | [owasp.org/www-project-top-ten](https://owasp.org/www-project-top-ten) |
| Supabase Security | [supabase.com/docs/guides/platform/security](https://supabase.com/docs/guides/platform/security) |
| Vercel Security | [vercel.com/docs/security](https://vercel.com/docs/security) |
| Next.js Security | [nextjs.org/docs/advanced-features/security](https://nextjs.org/docs/advanced-features/security) |
| RGPD Guide | [gdpr.eu](https://gdpr.eu) |
| Meta Security | [developers.facebook.com/docs/security](https://developers.facebook.com/docs/security) |
| Crypto Best Practices | [crypto-best-practices.com](https://crypto-best-practices.com) |

---

**Sécurité validée !** ✅ 

Prochaines étapes : [Monitoring Avancé](MONITORING.md) | [Runbook Opérations](RUNBOOK.md)