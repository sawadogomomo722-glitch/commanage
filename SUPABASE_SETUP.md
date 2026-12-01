# Configuration Supabase — Guide Complet

Ce guide détaille la configuration complète de Supabase pour Social AI Manager : base de données, authentification, storage, realtime, et sécurité (RLS).

---

## 📋 Prérequis

- Projet Supabase créé (voir [DEPLOYMENT.md](DEPLOYMENT.md) Étape 1)
- Accès au **Dashboard Supabase** : https://supabase.com/dashboard/project/<votre-ref>

---

## 🗄️ Étape 1 : Exécuter les Migrations

### 1.1 Via Supabase CLI (Recommandé)

```bash
# Installation
npm install -g @supabase/cli

# Connexion
supabase login

# Lier le projet
supabase link --project-ref <votre-project-ref>

# Pousser toutes les migrations
supabase db push
```

### 1.2 Via SQL Editor (Alternative)

Exécuter **dans l'ordre** dans **SQL Editor → New Query** :

| Ordre | Fichier | Description |
|-------|---------|-------------|
| 1 | `supabase/migrations/20240101000001_initial_schema.sql` | Tables core, profiles, connexions FB/IG, RLS |
| 2 | `supabase/migrations/20240101000002_chat_posts_groups.sql` | Chat IA, posts, groupes, prospects, RLS |
| 3 | `supabase/migrations/20240101000003_conversations_automations_stats.sql` | Conversations, automatisations, stats, RLS |
| 4 | `supabase/migrations/20240101000004_storage_functions_triggers.sql` | Storage, triggers, fonctions, vues, grants |

> ⚠️ **Ne pas changer l'ordre** : Dépendances FK, functions, triggers.

### 1.3 Vérifier l'exécution

**Database → Tables** : Vérifier 25+ tables créées
**Database → Functions** : Vérifier fonctions (handle_new_user, check_token_expiry, etc.)
**Database → Triggers** : Vérifier triggers (on_auth_user_created, updated_at, etc.)
**Database → Policies** : Vérifier RLS activé + policies sur chaque table

---

## 🔐 Étape 2 : Configurer l'Authentification

### 2.1 Providers

**Authentication → Providers** :

| Provider | Config |
|----------|--------|
| **Email** | ✅ Enable Email Signup<br>✅ Enable Email Confirmations<br>⭕ Double Confirm Email Changes<br>⭕ Secure Email Change |
| **Phone** | ❌ Désactivé (sauf besoin SMS) |
| **OAuth** | Configurer si besoin (Google, GitHub, etc.) |

### 2.2 Email Templates

**Authentication → Email Templates** : Personnaliser

**Confirm Signup** :
```html
<h2>Bienvenue sur {{ .SiteName }} !</h2>
<p>Confirmez votre email : <a href="{{ .ConfirmationURL }}">Confirmer</a></p>
<p>Ce lien expire dans 24h.</p>
```

**Reset Password** :
```html
<h2>Réinitialisation de mot de passe</h2>
<p>Cliquez pour définir un nouveau mot de passe : <a href="{{ .ConfirmationURL }}">Réinitialiser</a></p>
<p>Si vous n'avez pas demandé cela, ignorez cet email.</p>
```

**Magic Link** (si activé) :
```html
<h2>Connexion sans mot de passe</h2>
<p>Cliquez pour vous connecter : <a href="{{ .ConfirmationURL }}">Se connecter</a></p>
```

### 2.3 URL Configuration

**Authentication → URL Configuration** :

| Setting | Valeur |
|---------|--------|
| **Site URL** | `https://votre-domaine.vercel.app` |
| **Redirect URLs** | `https://votre-domaine.vercel.app/auth/callback`<br>`http://localhost:3000/auth/callback`<br>`https://votre-domaine.vercel.app/auth/callback/facebook`<br>`http://localhost:3000/auth/callback/facebook` |

### 2.4 Paramètres Avancés

**Authentication → Settings** :

| Setting | Recommandation |
|---------|----------------|
| **JWT Expiry** | `3600` (1h) — Court pour sécurité, refresh auto |
| **Refresh Token Rotation** | ✅ Enabled |
| **Refresh Token Reuse Interval** | `10` (secondes) |
| **Enable Signups** | ✅ (si `NEXT_PUBLIC_ALLOW_REGISTRATION=true`) |
| **Enable Anonymous Sign-ins** | ❌ |
| **Minimum Password Length** | `8` |
| **Password Strength** | `medium` |

---

## 🗃️ Étape 3 : Configurer Storage (Buckets)

### 3.1 Créer les Buckets

**Storage → New Bucket** (5 buckets) :

| Bucket | Public | File Size Limit | Allowed MIME Types |
|--------|--------|-----------------|-------------------|
| `avatars` | ✅ Oui | 2 MB | image/jpeg, image/png, image/webp, image/gif |
| `post-media` | ❌ Non | 100 MB | image/*, video/mp4, video/quicktime |
| `group-images` | ✅ Oui | 5 MB | image/jpeg, image/png, image/webp |
| `documents` | ❌ Non | 20 MB | application/pdf, text/*, application/msword, application/vnd.openxmlformats-* |
| `backups` | ❌ Non | 500 MB | application/sql, application/gzip, application/zip |

### 3.2 Policies RLS pour Storage

Exécuter dans **SQL Editor** :

```sql
-- =============================================================================
-- AVATARS : Public read, User write own folder
-- =============================================================================
CREATE POLICY "Avatars public read" ON storage.objects
  FOR SELECT USING (bucket_id = 'avatars');

CREATE POLICY "Users upload own avatar" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'avatars' 
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users update own avatar" ON storage.objects
  FOR UPDATE USING (
    bucket_id = 'avatars' 
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users delete own avatar" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'avatars' 
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

-- =============================================================================
-- POST-MEDIA : Authenticated only, User own folder
-- =============================================================================
CREATE POLICY "Post media authenticated read" ON storage.objects
  FOR SELECT USING (
    bucket_id = 'post-media' 
    AND auth.role() = 'authenticated'
  );

CREATE POLICY "Users upload own post media" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'post-media' 
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users update own post media" ON storage.objects
  FOR UPDATE USING (
    bucket_id = 'post-media' 
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users delete own post media" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'post-media' 
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

-- =============================================================================
-- GROUP-IMAGES : Public read, Authenticated write
-- =============================================================================
CREATE POLICY "Group images public read" ON storage.objects
  FOR SELECT USING (bucket_id = 'group-images');

CREATE POLICY "Authenticated upload group images" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'group-images' 
    AND auth.role() = 'authenticated'
  );

-- =============================================================================
-- DOCUMENTS : Authenticated only, User own folder
-- =============================================================================
CREATE POLICY "Documents authenticated read" ON storage.objects
  FOR SELECT USING (
    bucket_id = 'documents' 
    AND auth.role() = 'authenticated'
  );

CREATE POLICY "Users upload own documents" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'documents' 
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users delete own documents" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'documents' 
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

-- =============================================================================
-- BACKUPS : Service role only
-- =============================================================================
CREATE POLICY "Backups service role only" ON storage.objects
  FOR ALL USING (
    bucket_id = 'backups' 
    AND auth.role() = 'service_role'
  );
```

---

## ⚡ Étape 4 : Activer Realtime

### 4.1 Activer sur Tables Critiques

**Database → Replication** → **Tables** → Activer :

| Table | Raison |
|-------|--------|
| `conversations` | Notifications nouveaux messages temps réel |
| `messages` | Affichage instantané messages (chat, commentaires, DM) |
| `notifications` | Notifications utilisateur (si table créée) |
| `activity_logs` | Audit trail temps réel (admin) |
| `automation_logs` | Monitoring automatisations |
| `posts` | Statuts publication temps réel (optionnel) |

### 4.2 Configurer Publication

Pour chaque table activée :
- **Insert** : ✅
- **Update** : ✅
- **Delete** : ✅ (sauf activity_logs)
- **Filter** : Laisser vide (RLS gère l'accès)

### 4.3 Côté Client (Next.js)

```typescript
// src/lib/supabase/browser.ts
import { createBrowserClient } from '@supabase/auth-helpers-nextjs'

export const createClient = () => createBrowserClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

// Utilisation Realtime
const supabase = createClient()

// Écouter nouveaux messages
const channel = supabase
  .channel('messages')
  .on('postgres_changes', {
    event: 'INSERT',
    schema: 'public',
    table: 'messages',
    filter: `conversation_id=eq.${conversationId}`
  }, (payload) => {
    // Mettre à jour UI
    setMessages(prev => [...prev, payload.new])
  })
  .subscribe()
```

---

## 🛡️ Étape 5 : Vérifier RLS (Row Level Security)

### 5.1 Tables avec RLS Activé (25+ tables)

Vérifier dans **Database → Policies** que chaque table a :
- ✅ `RLS Enabled`
- ✅ Au moins 1 policy `SELECT`
- ✅ Au moins 1 policy `INSERT`/`UPDATE`/`DELETE` selon besoin

### 5.2 Patterns RLS Utilisés

**Pattern 1 : Isolation par user_id (standard)**
```sql
-- SELECT
CREATE POLICY "Users view own data" ON table_name
  FOR SELECT USING (auth.uid() = user_id);

-- INSERT
CREATE POLICY "Users insert own data" ON table_name
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- UPDATE
CREATE POLICY "Users update own data" ON table_name
  FOR UPDATE USING (auth.uid() = user_id);
```

**Pattern 2 : Rôle OWNER/ADMIN (accès total)**
```sql
CREATE POLICY "Owner admin full access" ON table_name
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = auth.uid() 
      AND role IN ('OWNER', 'ADMIN')
    )
  );
```

**Pattern 3 : Partage explicite (collaboration)**
```sql
CREATE POLICY "Team members view" ON table_name
  FOR SELECT USING (
    user_id = auth.uid() 
    OR EXISTS (
      SELECT 1 FROM team_members 
      WHERE team_id = table_name.team_id 
      AND user_id = auth.uid()
    )
  );
```

### 5.3 Tester RLS

Dans **SQL Editor** avec utilisateur test :
```sql
-- Se connecter en tant qu'utilisateur test
SET ROLE authenticated;
SET request.jwt.claims = '{"sub": "user-uuid-here", "role": "authenticated"}';

-- Test SELECT (doit voir seulement ses données)
SELECT * FROM posts;

-- Test INSERT (doit fonctionner avec son user_id)
INSERT INTO posts (user_id, content, status) 
VALUES (auth.uid(), 'Test', 'DRAFT');
```

---

## 🔧 Étape 6 : Fonctions & Triggers Utiles

### 6.1 Fonctions Incluses (migration 0004)

| Fonction | Description | Utilisation |
|----------|-------------|-------------|
| `handle_new_user()` | Crée profile + settings par défaut | Trigger `on_auth_user_created` |
| `update_updated_at()` | Met à jour `updated_at` auto | Trigger sur toutes tables |
| `track_user_login()` | Log connexion + update last_login | Trigger `on_auth_user_login` |
| `reset_ai_quotas()` | Reset quotas IA quotidiens | Cron job |
| `check_token_expiry()` | Vérifie tokens Meta expirants | Cron job hebdo |
| `cleanup_old_data()` | Nettoie logs > 90j, stats > 1an | Cron job |
| `aggregate_daily_statistics()` | Agrège stats quotidiennes | Cron job |
| `get_user_permissions()` | Retourne permissions effectives | API `/api/users` |
| `can_user_access_account()` | Vérifie accès compte social | API `/api/facebook`, `/api/instagram` |

### 6.2 Vues Utiles

| Vue | Description |
|-----|-------------|
| `user_dashboard_stats` | Stats consolidées pour dashboard |
| `active_automations_with_logs` | Automatisations actives + dernier log |

---

## 📊 Étape 7 : Configuration pg_cron (Plan Pro+)

### 7.1 Activer Extensions

**Database → Extensions** → Activer :
- `pg_cron`
- `pg_net` (pour appels HTTP vers Vercel)

### 7.2 Configurer Jobs

Voir [DEPLOYMENT.md](DEPLOYMENT.md) §1.7 pour le SQL complet.

### 7.3 Alternative : Vercel Cron (Plan Hobby)

Si pas pg_cron, utiliser **Vercel Cron Jobs** (max 2 sur Hobby) :
- Priorité : `publish` + `automations`
- Autres : Exécuter manuellement ou via GitHub Actions

---

## 📈 Étape 8 : Monitoring & Maintenance

### 8.1 Métriques à Surveiller

**Database → Reports** → Activer **Weekly Report** email

| Métrique | Seuil Alerte |
|----------|--------------|
| **CPU Usage** | > 80% soutenu |
| **RAM Usage** | > 85% |
| **Connections** | > 80% du max (100 sur Free) |
| **Disk Usage** | > 70% (500MB sur Free) |
| **Realtime Messages** | Pic anormal |
| **Auth Errors** | > 5% taux d'échec |

### 8.2 Alertes Supabase

**Settings → Alerts** → Créer :
- `High CPU` → Email + Slack
- `High Connections` → Email
- `Disk Space Low` → Email

### 8.3 Maintenance Hebdomadaire

```sql
-- Vérifier taille tables
SELECT schemaname, tablename, pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) as size
FROM pg_tables WHERE schemaname = 'public'
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;

-- Vérifier index non utilisés
SELECT schemaname, tablename, indexname, idx_scan
FROM pg_stat_user_indexes 
WHERE idx_scan = 0 AND schemaname = 'public';

-- Vérifier locks
SELECT * FROM pg_locks WHERE NOT granted;
```

---

## 🔐 Étape 9 : Sécurité Avancée

### 9.1 RLS sur Tables Sensibles

Toutes les tables ont RLS. Vérifier particulièrement :

| Table | Données Sensibles | Protection |
|-------|-------------------|------------|
| `facebook_connections` | Access tokens chiffrés | RLS + chiffrement AES-256 |
| `instagram_connections` | Access tokens chiffrés | RLS + chiffrement AES-256 |
| `ai_provider_settings` | Clés API IA chiffrées | RLS + chiffrement AES-256 |
| `owner_settings` | Config sensible | Owner only |
| `profiles` | Email, permissions | User + Owner/Admin |

### 9.2 Chiffrement Côté Serveur

Clés stockées **chiffrées** via `src/lib/meta/config.ts` :
- `ENCRYPTION_KEY` (32 bytes base64) → PBKDF2 → AES-256-GCM
- Jamais de clés en clair en base
- Service role seulement pour déchiffrer (API routes)

### 9.3 Audit Logs

Table `activity_logs` capture :
- Connexions/Déconnexions
- CRUD sur toutes entités
- Actions admin (rôles, invitations)
- Publications, automatisations
- Erreurs API Meta/IA

---

## 🐛 Dépannage Courant

### "RLS Policy violation" sur INSERT
- Vérifier `user_id` = `auth.uid()` dans la requête
- Vérifier que l'utilisateur est authentifié (`supabase.auth.getUser()`)
- Vérifier policy `INSERT` existe

### "Function does not exist" après migration
- Vérifier ordre migrations (0004 après 0001-0003)
- Exécuter `supabase db reset` en local pour tester

### Storage "Permission denied"
- Vérifier bucket policies (section 3.2)
- Vérifier `auth.role() = 'authenticated'`
- Vérifier dossier = `user_id` (ex: `avatars/user-uuid/avatar.png`)

### Realtime ne reçoit pas d'événements
- Vérifier Replication activée sur table
- Vérifier RLS permet `SELECT` à l'utilisateur
- Vérifier channel subscription côté client

### "Too many connections" (Free tier = 100)
- Activer **PgBouncer** (Settings → Database → Connection Pooling)
- Mode `Transaction` recommandé
- Réduire `max` connexions par client

---

## 📋 Checklist Supabase

### Base de Données
- [ ] 4 migrations exécutées dans l'ordre
- [ ] 25+ tables créées
- [ ] RLS activé sur toutes tables
- [ ] Policies SELECT/INSERT/UPDATE/DELETE sur chaque table
- [ ] Fonctions créées (handle_new_user, etc.)
- [ ] Triggers créés (updated_at, on_auth_user_created)
- [ ] Vues créées (user_dashboard_stats, etc.)

### Authentification
- [ ] Email provider configuré + confirmations
- [ ] Email templates personnalisés
- [ ] Site URL + Redirect URLs configurées
- [ ] JWT Expiry = 3600, Refresh rotation enabled
- [ ] Signups enabled selon config

### Storage
- [ ] 5 buckets créés (avatars, post-media, group-images, documents, backups)
- [ ] Policies RLS sur chaque bucket
- [ ] Limites taille fichiers configurées

### Realtime
- [ ] Activé sur : conversations, messages, notifications, activity_logs, automation_logs
- [ ] Insert/Update/Delete publiés

### Sécurité
- [ ] ENCRYPTION_KEY définie (32 bytes base64)
- [ ] SUPABASE_SERVICE_ROLE_KEY seulement côté serveur
- [ ] Audit logs fonctionnels

### Monitoring
- [ ] Weekly reports activés
- [ ] Alertes CPU/Connections/Disk configurées
- [ ] PgBouncer activé (si Pro)

### Cron (optionnel)
- [ ] pg_cron + pg_net activés (Pro)
- [ ] Jobs configurés : publish, automations, reset-quotas, sync-stats, cleanup, token-check, weekly-report
- [ ] CRON_SECRET défini dans settings

---

## 🔗 Ressources

| Ressource | Lien |
|-----------|------|
| Supabase Docs | [supabase.com/docs](https://supabase.com/docs) |
| RLS Guide | [supabase.com/docs/guides/auth/row-level-security](https://supabase.com/docs/guides/auth/row-level-security) |
| Storage Guide | [supabase.com/docs/guides/storage](https://supabase.com/docs/guides/storage) |
| Realtime Guide | [supabase.com/docs/guides/realtime](https://supabase.com/docs/guides/realtime) |
| Auth Guide | [supabase.com/docs/guides/auth](https://supabase.com/docs/guides/auth) |
| Database Functions | [supabase.com/docs/guides/database/functions](https://supabase.com/docs/guides/database/functions) |
| pg_cron | [supabase.com/docs/guides/database/cron](https://supabase.com/docs/guides/database/cron) |
| Supabase Discord | [discord.supabase.com](https://discord.supabase.com) |

---

**Supabase configuré !** ✅ Prochaine étape : [Vercel Deployment](VERCEL_DEPLOYMENT.md) | [Sécurité](SECURITY.md)