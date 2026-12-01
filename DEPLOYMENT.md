# Guide de Déploiement Complet — Social AI Manager

Ce guide couvre le déploiement de bout en bout sur **Vercel** (frontend + API + Cron) et **Supabase** (base de données + auth + storage + realtime).

---

## 📋 Prérequis

| Service | Plan Minimum | Utilisation |
|---------|-------------|-------------|
| **Vercel** | Hobby (gratuit) | Frontend, API Routes, Cron Jobs |
| **Supabase** | Free (gratuit) | PostgreSQL, Auth, Storage, Realtime |
| **Meta Developer** | Gratuit | Facebook/Instagram OAuth, Graph API |
| **Email Provider** | Free tier | Invitations, notifications (Resend, SendGrid, SMTP) |
| **AI Provider** | Pay-as-you-go | OpenAI ou Anthropic (optionnel si mode demo) |

---

## 🗂️ Étape 1 : Configuration Supabase

### 1.1 Créer le projet Supabase

1. Aller sur [supabase.com](https://supabase.com) → **New Project**
2. Choisir organisation, nommer le projet (ex: `social-ai-manager`)
3. Générer un **mot de passe base de données fort** (sauvegarder !)
4. Région : choisir la plus proche de vos utilisateurs
5. Attendre la création (~2 min)

### 1.2 Récupérer les clés API

Dans **Settings → API** :
- `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
- `anon public` → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `service_role secret` → `SUPABASE_SERVICE_ROLE_KEY` ⚠️ **Jamais côté client**

### 1.3 Exécuter les migrations

#### Option A : Supabase CLI (Recommandé)
```bash
# Installer CLI
npm install -g @supabase/cli

# Se connecter
supabase login

# Lier le projet
supabase link --project-ref <votre-project-ref>
# Project ref visible dans l'URL: https://supabase.com/dashboard/project/<ref>

# Pousser les migrations
supabase db push
```

#### Option B : SQL Editor Dashboard
1. Aller dans **SQL Editor** → **New Query**
2. Copier-coller **chaque fichier** dans l'ordre :
   - `supabase/migrations/20240101000001_initial_schema.sql`
   - `supabase/migrations/20240101000002_chat_posts_groups.sql`
   - `supabase/migrations/20240101000003_conversations_automations_stats.sql`
   - `supabase/migrations/20240101000004_storage_functions_triggers.sql`
3. Exécuter chaque migration (bouton **Run**)

> ⚠️ **Ordre important** : Les migrations ont des dépendances (FK, functions, triggers)

### 1.4 Configurer l'Authentification

**Settings → Authentication → Providers** :
- ✅ **Email** : Activer "Confirm email" (recommandé)
- ⭕ **Phone** : Désactiver (sauf besoin)
- **Email Templates** : Personnaliser "Confirm signup", "Reset password"

**Settings → Authentication → URL Configuration** :
- **Site URL** : `https://votre-domaine.vercel.app` (ou localhost:3000)
- **Redirect URLs** :
  ```
  https://votre-domaine.vercel.app/auth/callback
  http://localhost:3000/auth/callback
  https://votre-domaine.vercel.app/auth/callback/facebook
  http://localhost:3000/auth/callback/facebook
  ```

### 1.5 Configurer Storage (Buckets)

**Storage → New Bucket** (créer 4 buckets) :

| Bucket | Public | Policy |
|--------|--------|--------|
| `avatars` | ✅ Oui | `public` read, `authenticated` write (own folder) |
| `post-media` | ❌ Non | `authenticated` read/write (own folder) |
| `group-images` | ✅ Oui | `public` read, `authenticated` write |
| `documents` | ❌ Non | `authenticated` read/write (own folder) |
| `backups` | ❌ Non | `service_role` only |

**Policies recommandées** (exécuter dans SQL Editor) :
```sql
-- Avatars: public read, user write own
CREATE POLICY "Avatars public read" ON storage.objects
  FOR SELECT USING (bucket_id = 'avatars');
CREATE POLICY "Users upload own avatar" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Post-media: authenticated only
CREATE POLICY "Post media authenticated read" ON storage.objects
  FOR SELECT USING (bucket_id = 'post-media' AND auth.role() = 'authenticated');
CREATE POLICY "Users upload own post media" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'post-media' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Group images: public read
CREATE POLICY "Group images public read" ON storage.objects
  FOR SELECT USING (bucket_id = 'group-images');
CREATE POLICY "Users upload group images" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'group-images' AND auth.role() = 'authenticated');

-- Documents: authenticated only
CREATE POLICY "Documents authenticated read" ON storage.objects
  FOR SELECT USING (bucket_id = 'documents' AND auth.role() = 'authenticated');
CREATE POLICY "Users upload own documents" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'documents' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Backups: service role only
CREATE POLICY "Backups service role only" ON storage.objects
  FOR ALL USING (bucket_id = 'backups' AND auth.role() = 'service_role');
```

### 1.6 Activer Realtime

**Database → Replication** → Activer pour tables :
- `conversations`
- `messages`
- `notifications` (si table créée)
- `activity_logs` (optionnel)

### 1.7 Configurer pg_cron (Optionnel - pour tâches lourdes)

**Database → Extensions** → Activer `pg_cron` et `pg_net`

Puis dans SQL Editor :
```sql
-- Publication posts programmés (toutes les heures)
SELECT cron.schedule('publish-scheduled-posts', '0 * * * *', $$
  SELECT net.http_post(
    url := 'https://votre-domaine.vercel.app/api/cron?task=publish',
    headers := '{"Content-Type": "application/json", "Authorization": "Bearer ' || current_setting('app.cron_secret') || '"}'::jsonb,
    body := '{}'::jsonb
  );
$$);

-- Exécution automatisations (toutes les 5 min)
SELECT cron.schedule('run-automations', '*/5 * * * *', $$
  SELECT net.http_post(
    url := 'https://votre-domaine.vercel.app/api/cron?task=automations',
    headers := '{"Content-Type": "application/json", "Authorization": "Bearer ' || current_setting('app.cron_secret') || '"}'::jsonb,
    body := '{}'::jsonb
  );
$$);

-- Reset quotas IA (minuit UTC)
SELECT cron.schedule('reset-ai-quotas', '0 0 * * *', $$
  SELECT net.http_post(
    url := 'https://votre-domaine.vercel.app/api/cron?task=reset-quotas',
    headers := '{"Content-Type": "application/json", "Authorization": "Bearer ' || current_setting('app.cron_secret') || '"}'::jsonb,
    body := '{}'::jsonb
  );
$$);

-- Sync statistiques (2h UTC)
SELECT cron.schedule('sync-statistics', '0 2 * * *', $$
  SELECT net.http_post(
    url := 'https://votre-domaine.vercel.app/api/cron?task=sync-stats',
    headers := '{"Content-Type": "application/json", "Authorization": "Bearer ' || current_setting('app.cron_secret') || '"}'::jsonb,
    body := '{}'::jsonb
  );
$$);

-- Nettoyage (3h UTC)
SELECT cron.schedule('cleanup-old-data', '0 3 * * *', $$
  SELECT net.http_post(
    url := 'https://votre-domaine.vercel.app/api/cron?task=cleanup',
    headers := '{"Content-Type": "application/json", "Authorization": "Bearer ' || current_setting('app.cron_secret') || '"}'::jsonb,
    body := '{}'::jsonb
  );
$$);
```

Définir le secret :
```sql
ALTER SYSTEM SET app.cron_secret = 'votre-cron-secret-de-.env';
SELECT pg_reload_conf();
```

---

## 🔧 Étape 2 : Configuration Meta Developer App

Voir guide détaillé : [META_DEVELOPER_SETUP.md](META_DEVELOPER_SETUP.md)

### Résumé rapide :

1. **Créer l'app** : [developers.facebook.com/apps](https://developers.facebook.com/apps/) → "Business" → "Create App"
2. **Produits à ajouter** :
   - Facebook Login
   - Instagram Basic Display
   - Pages (via Facebook Login)
   - Business Management (optionnel, pour leads)
3. **OAuth Redirect URIs** (Facebook Login → Settings) :
   ```
   https://votre-domaine.vercel.app/auth/callback/facebook
   http://localhost:3000/auth/callback/facebook
   ```
4. **Permissions requises** (App Review → Permissions and Features) :
   - `pages_show_list`
   - `pages_read_engagement`
   - `pages_manage_posts`
   - `pages_manage_metadata`
   - `pages_messaging`
   - `instagram_business_basic`
   - `instagram_business_content_publishing`
   - `instagram_business_manage_comments`
   - `instagram_business_manage_messages`
   - `instagram_business_manage_insights`
   - `leads_retrieval` (optionnel)
   - `business_management` (optionnel)
5. **Récupérer** : App ID → `META_APP_ID`, App Secret → `META_APP_SECRET`
6. **Mode** : "Development" pour test (ajouter test users), "Live" après review

---

## ▲ Étape 3 : Déploiement sur Vercel

### 3.1 Connecter le repository

1. Aller sur [vercel.com](https://vercel.com) → **Add New Project**
2. Importer depuis GitHub/GitLab/Bitbucket
3. Sélectionner le repo `social-ai-manager`
4. Vercel détecte **Next.js** automatiquement

### 3.2 Configurer les variables d'environnement

**Settings → Environment Variables** (ajouter pour **Production**, **Preview**, **Development**) :

| Variable | Valeur | Environnements |
|----------|--------|----------------|
| `NEXT_PUBLIC_APP_URL` | `https://votre-domaine.vercel.app` | All |
| `NEXT_PUBLIC_APP_NAME` | `Social AI Manager` | All |
| `NEXT_PUBLIC_SUPABASE_URL` | `https://xxx.supabase.co` | All |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `eyJ...` | All |
| `SUPABASE_SERVICE_ROLE_KEY` | `eyJ...` | All |
| `JWT_SECRET` | `openssl rand -base64 32` | All |
| `META_APP_ID` | `123456789` | All |
| `META_APP_SECRET` | `abcdef...` | All |
| `ENCRYPTION_KEY` | `openssl rand -base64 32` (44 chars) | All |
| `OWNER_EMAIL` | `votre@email.com` | All |
| `AI_PROVIDER` | `openai` \| `anthropic` \| `demo` | All |
| `OPENAI_API_KEY` | `sk-...` (si OpenAI) | All |
| `ANTHROPIC_API_KEY` | `sk-ant-...` (si Anthropic) | All |
| `CRON_SECRET` | `openssl rand -base64 32` | All |
| `SMTP_HOST` | `smtp.resend.com` (ex) | All |
| `SMTP_PORT` | `587` | All |
| `SMTP_USER` | `resend` | All |
| `SMTP_PASSWORD` | `re_...` | All |
| `SMTP_FROM` | `Social AI Manager <noreply@votre-domaine.com>` | All |
| `NEXT_PUBLIC_ALLOW_REGISTRATION` | `true` \| `false` | All |
| `NEXT_PUBLIC_DEMO_MODE` | `false` | All |

> 💡 **Générer clés sécurisées** :
> ```bash
> # JWT_SECRET (32+ chars)
> openssl rand -base64 32
> 
> # ENCRYPTION_KEY (exactement 32 bytes = 44 chars base64)
> openssl rand -base64 32
> 
> # CRON_SECRET
> openssl rand -base64 32
> ```

### 3.3 Configurer les domaines

**Settings → Domains** :
- Ajouter `votre-domaine.com` et `www.votre-domaine.com`
- Configurer DNS (A record → `76.76.21.21`, CNAME `www` → `cname.vercel-dns.com`)
- SSL automatique (Let's Encrypt)

### 3.4 Configurer Vercel Cron Jobs

**Settings → Cron Jobs** → **Create** :

| Schedule | Endpoint | Description |
|----------|----------|-------------|
| `0 * * * *` | `/api/cron?task=publish` | Publication posts programmés (toutes les heures) |
| `*/5 * * * *` | `/api/cron?task=automations` | Exécution automatisations (toutes les 5 min) |
| `0 0 * * *` | `/api/cron?task=reset-quotas` | Reset quotas IA (minuit UTC) |
| `0 2 * * *` | `/api/cron?task=sync-stats` | Sync stats Meta (2h UTC) |
| `0 3 * * *` | `/api/cron?task=cleanup` | Nettoyage données anciennes (3h UTC) |
| `0 4 * * 0` | `/api/cron?task=token-check` | Vérification expiration tokens (dimanche 4h) |
| `0 6 * * 1` | `/api/cron?task=weekly-report` | Rapports hebdo (lundi 6h) |

**Headers** : Ajouter `Authorization: Bearer <CRON_SECRET>` dans chaque cron job

> ⚠️ **Limite Vercel Hobby** : 2 cron jobs max. Pour plus, utiliser **pg_cron** sur Supabase (voir Étape 1.7) ou passer au plan Pro.

### 3.5 Déployer

```bash
# Push sur GitHub déclenche le déploiement auto
git add .
git commit -m "feat: initial deployment"
git push origin main
```

Ou via CLI :
```bash
vercel --prod
```

---

## ✅ Étape 4 : Vérification Post-Déploiement

### 4.1 Test Authentification
1. Aller sur `https://votre-domaine.vercel.app`
2. Cliquer "S'inscrire" → utiliser `OWNER_EMAIL`
3. Vérifier email → confirmer
4. Se connecter → doit atterrir sur `/dashboard` avec rôle **OWNER**

### 4.2 Test Connexion Facebook
1. Aller sur `/facebook` → "Connecter Facebook"
2. Autoriser l'app Meta
3. Callback → doit afficher vos pages
4. Sélectionner une page → doit apparaître dans la liste

### 4.3 Test Connexion Instagram
1. Aller sur `/instagram` → "Connecter Instagram"
2. Autoriser (doit être compte **Professionnel/Business**)
3. Callback → doit afficher vos comptes
4. Vérifier insights accessibles

### 4.4 Test IA Chat
1. Aller sur `/chat`
2. Envoyer un message → réponse (demo ou vraie IA)
3. Tester outils : "Créer un post", "Rechercher groupes", etc.

### 4.5 Test Publication
1. Aller sur `/posts/new`
2. Créer post avec image/texte
3. Choisir "Publier maintenant" ou "Programmer"
4. Vérifier sur Facebook/Instagram

### 4.6 Test Automatisations
1. Aller sur `/automations/new`
2. Créer règle simple (ex: toutes les heures → créer post)
3. Activer → vérifier logs dans `/automations`

### 4.7 Test Invitations Utilisateurs
1. Aller sur `/users` (en tant qu'OWNER)
2. "Inviter" → email, rôle ADMIN/USER
3. Destinataire reçoit email → clique lien → s'inscrit
4. Vérifier rôle assigné correctement

---

## 🔄 Étape 5 : Configuration Continue

### 5.1 Monitoring & Alertes

**Vercel** :
- **Observability** → Logs, Functions, Edge
- **Analytics** → Web Vitals, Real User Monitoring

**Supabase** :
- **Dashboard → Logs** : Database, Auth, Storage, Realtime, Edge Functions
- **Reports** : Weekly database report email
- **Alerts** : Configurer sur CPU, RAM, Connections, Storage

**Sentry** (optionnel) :
```bash
npm install @sentry/nextjs
npx @sentry/wizard -i nextjs
```
Ajouter `SENTRY_DSN` dans variables Vercel.

### 5.2 Sauvegardes

**Supabase** : Backups automatiques quotidiens (7 jours sur Free, 30 sur Pro)
- **Point-in-time recovery** : Disponible sur Pro+
- **Export manuel** : `pg_dump` via CLI ou Dashboard

**Code** : GitHub/GitLab = backup continu

### 5.3 Mises à jour

```bash
# Dépendances
npm update
npm audit fix

# Supabase CLI
supabase update

# Migrations nouvelles
supabase migration new <nom>
# Éditer fichier → supabase db push
```

### 5.4 Scaling

| Besoin | Solution |
|--------|----------|
| Plus de cron jobs | pg_cron Supabase ou Vercel Pro |
| Plus de DB | Supabase Pro (8GB→64GB RAM) |
| Plus de bandwidth | Vercel Pro (1TB→) |
| Realtime haut volume | Supabase Realtime + pg_bouncer |
| Email volume élevé | Resend/SendGrid dedicated IP |

---

## 🐛 Dépannage Courant

### Erreur "Invalid JWT" / "JWT expired"
- Vérifier `JWT_SECRET` identique partout
- Vérifier `JWT_EXPIRY` (défaut 7d)
- Clear cookies navigateur

### Erreur "Row Level Security policy violation"
- Vérifier que l'utilisateur est bien authentifié (`supabase.auth.getUser()`)
- Vérifier policies SQL : `auth.uid()` correspond au user_id
- Owner doit avoir `role = 'OWNER'` dans `profiles`

### Facebook OAuth "Invalid redirect URI"
- Vérifier URI exact dans Meta Developer → Facebook Login → Settings
- Doit matcher `NEXT_PUBLIC_APP_URL/auth/callback/facebook`
- Pas de slash final, HTTPS obligatoire en prod

### Instagram "Not a business account"
- Le compte Instagram doit être **Professionnel** (Business ou Creator)
- Linked à une **Page Facebook**
- Vérifier dans Instagram → Settings → Account Type

### Tokens expirés (Meta)
- Access tokens courts : 1h → refresh automatique via `refresh_long_lived_token`
- Long-lived : 60 jours → cron `token-check` hebdo
- Vérifier `ENCRYPTION_KEY` inchangée (sinon tokens illisibles)

### IA ne répond pas
- Mode demo : `AI_PROVIDER=demo` → pas de clé nécessaire
- OpenAI : Vérifier `OPENAI_API_KEY`, quota, modèle valide
- Anthropic : Vérifier `ANTHROPIC_API_KEY`, quota
- Logs : `/api/ai` dans Vercel Functions logs

### Cron jobs ne s'exécutent pas
- Vérifier `CRON_SECRET` dans headers Vercel Cron
- Vérifier logs Vercel → Functions → Cron
- Tester manuel : `curl -H "Authorization: Bearer $CRON_SECRET" https://votre-domaine.vercel.app/api/cron?task=publish`

---

## 📞 Support Déploiement

| Problème | Ressource |
|----------|-----------|
| Vercel | [Vercel Docs](https://vercel.com/docs) / [Discord](https://vercel.com/discord) |
| Supabase | [Supabase Docs](https://supabase.com/docs) / [Discord](https://discord.supabase.com) |
| Meta API | [Meta Developer Docs](https://developers.facebook.com/docs) / [StackOverflow](https://stackoverflow.com/questions/tagged/facebook-graph-api) |
| Next.js | [Next.js Docs](https://nextjs.org/docs) / [GitHub Discussions](https://github.com/vercel/next.js/discussions) |

---

## ✅ Checklist Finale Pré-Production

- [ ] Projet Supabase créé, migrations appliquées
- [ ] Auth configurée (email confirm, redirect URLs)
- [ ] Storage buckets créés + policies
- [ ] Realtime activé sur tables critiques
- [ ] pg_cron configuré (si plan Supabase Pro)
- [ ] Meta App créée, produits ajoutés, permissions demandées
- [ ] OAuth redirect URIs configurées (prod + dev)
- [ ] App Review soumise (pour permissions avancées)
- [ ] Repo connecté à Vercel
- [ ] Toutes variables d'env configurées (Prod + Preview + Dev)
- [ ] Domaine custom configuré + SSL
- [ ] Vercel Cron jobs créés (ou pg_cron)
- [ ] Owner email défini → premier user = OWNER
- [ ] Test complet : Auth → Facebook → Instagram → IA → Posts → Auto → Users
- [ ] Monitoring configuré (Sentry, Supabase alerts)
- [ ] Documentation équipe partagée

---

**Déploiement réussi !** 🎉 Votre Social AI Manager est en production.

Prochaines étapes : [Sécurité & Bonnes Pratiques](SECURITY.md) | [Monitoring Avancé](MONITORING.md)