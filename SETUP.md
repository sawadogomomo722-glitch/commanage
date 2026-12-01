# Setup Checklist — Social AI Manager

## ✅ Déjà fait (code prêt)
- [x] Build Next.js réussi (53 pages)
- [x] TypeScript clean
- [x] ESLint clean
- [x] Mode démo fonctionnel (`NEXT_PUBLIC_DEMO_MODE=true`)
- [x] Migration SQL prête (`supabase/migrations/20240101000005_contact_tiktok_ai_support.sql`)

---

## 🔧 À faire (configuration externe)

### 1. Base de données Supabase
```bash
# Option A: Supabase CLI (si projet lié)
supabase db push

# Option B: Dashboard SQL
# 1. Aller sur https://supabase.com/dashboard
# 2. Sélectionner ton projet > SQL Editor
# 3. Coller le contenu de supabase/migrations/20240101000005_contact_tiktok_ai_support.sql
# 4. Run
```

### 2. Variables d'environnement production
Copier `.env.example` → `.env.local` et remplacer **TOUTES** les valeurs `demo` / `your-*` :

| Variable | Source |
|----------|--------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase Dashboard > Settings > API |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase Dashboard > Settings > API |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase Dashboard > Settings > API (secret) |
| `META_APP_ID` / `META_APP_SECRET` | Meta Developers > ton App |
| `TIKTOK_CLIENT_KEY` / `TIKTOK_CLIENT_SECRET` | TikTok Developers > ton App |
| `OPENAI_API_KEY` ou `ANTHROPIC_API_KEY` | OpenAI / Anthropic Console |
| `AI_PROVIDER` | `openai` \| `anthropic` (plus `demo`) |
| `OWNER_EMAIL` | Ton email (premier user = OWNER) |
| `ENCRYPTION_KEY` | `openssl rand -base64 32` (44 chars) |
| `JWT_SECRET` | `openssl rand -base64 32` |
| `CRON_SECRET` | `openssl rand -base64 32` |
| `SMTP_*` | SendGrid / Resend / Mailgun (optionnel) |

Puis : `NEXT_PUBLIC_DEMO_MODE=false`

### 3. OAuth Redirect URIs à configurer

| Provider | Redirect URI |
|----------|--------------|
| Meta (Facebook/Instagram) | `https://ton-domaine.com/auth/callback/facebook` |
| TikTok | `https://ton-domaine.com/auth/callback/tiktok` |

### 4. Déploiement Vercel (recommandé)
```bash
vercel
# Ajouter toutes les variables d'env dans Vercel Dashboard > Settings > Environment Variables
# Activer Vercel Cron pour /api/cron
```

---

## 🧪 Test mode démo (maintenant)
```bash
npm run dev
# Ouvrir http://localhost:3000
# S'inscrire / se connecter (n'importe quel email/mot de passe)
# Tout fonctionne sans vraie DB
```

---

## 📝 Notes
- **Mode démo** : In-memory users, pas de persistance, reset au redémarrage
- **Premier user** avec `OWNER_EMAIL` devient OWNER automatiquement
- **RLS policies** : La migration les crée, vérifier dans Supabase > Authentication > Policies