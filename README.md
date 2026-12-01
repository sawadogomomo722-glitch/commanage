# Social AI Manager

> **Gérez Facebook et Instagram avec l'IA** — Une application SaaS complète pour la gestion centralisée de vos pages Facebook et comptes Instagram professionnels.

[![Next.js](https://img.shields.io/badge/Next.js-14-black?logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)](https://typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-38B2AC?logo=tailwind-css)](https://tailwindcss.com/)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3ECF8E?logo=supabase)](https://supabase.com/)
[![Vercel](https://img.shields.io/badge/Vercel-Deploy-000000?logo=vercel)](https://vercel.com/)

## 🎯 Fonctionnalités Principales

### 🤖 IA Intégrée
- Chat IA avec **OpenAI GPT-4o** / **Anthropic Claude 3.5 Sonnet**
- **Outils IA** : Création de posts, recherche de groupes, analyse prospects, statistiques
- Mode **Demo** pour tester sans clés API

### 📱 Gestion Multi-Comptes
- **Facebook Pages** : Connexion via OAuth, gestion multi-pages
- **Instagram Business** : Comptes professionnels, Reels, Carrousels, Stories
- Tokens chiffrés **AES-256-GCM** (côté serveur uniquement)

### 📅 Calendrier Unifié
- Vue mois / semaine / jour
- Glisser-déposer pour reprogrammer
- Publication immédiate ou programmée
- Filtrage par plateforme, compte, statut

### 👥 CRM & Prospects
- Pipeline complet : Nouveau → À contacter → Contacté → Intéressé → Client
- Import depuis groupes Facebook / commentaires / messages
- Tags, priorités, notes, rappels
- Interactions trackées (appels, emails, réunions)

### 🔍 Recherche Groupes Facebook
- **Sauvegarde manuelle** de groupes (conforme Meta - **pas de scraping**)
- Recherche IA par mots-clés (simulation)
- Analyse d'opportunités (engagement, pertinence)
- Score de recommandation

### 💬 Commentaires & Messagerie
- Boîte de réception unifiée (Facebook + Instagram)
- Réponses assistées par IA
- Modèles de réponses rapides
- Attribution aux membres de l'équipe

### ⚙️ Automatisations Visuelles
- **Déclencheurs** : Horaire, Webhook, Manuel, Suggestion IA
- **Actions** : Créer post, Programmer, Envoyer message, Ajouter prospect, Analyser groupe, Générer rapport, Notifier
- Conditions visuelles (ET/OU)
- Logs d'exécution détaillés

### 📊 Statistiques & Analytics
- **Vue d'ensemble** : Portée, impressions, engagement, abonnés
- **Analyse posts** : Top posts, par type, par plateforme
- **Audience** : Démographie, géographie, heures actives
- **Export CSV/JSON** pour rapports

### 👤 Gestion Utilisateurs (Hiérarchie Rôles)
| Rôle | Description | Permissions |
|------|-------------|-------------|
| **OWNER** | Propriétaire unique | Accès total + gestion propriétaires |
| **ADMIN** | Administrateur | Gestion utilisateurs, paramètres, tout contenu |
| **USER** | Utilisateur standard | Contenu assigné, IA, CRM, calendrier |
| **PENDING** | En attente validation | Accès lecture seule |
| **SUSPENDED** | Suspendu | Aucun accès |
| **REJECTED** | Rejeté | Aucun accès |

### 🔐 Sécurité & Conformité
- **RLS (Row Level Security)** sur toutes les tables Supabase
- Chiffrement tokens **AES-256-GCM** (clé dérivée PBKDF2)
- Validation **Zod** sur toutes les entrées
- Protection CSRF, headers de sécurité
- **Pas de scraping** - Conforme politiques Meta
- Audit logs complets

---

## 🚀 Démarrage Rapide

### Prérequis
- Node.js 18+
- Compte **Supabase** (gratuit)
- Compte **Vercel** (gratuit)
- App **Meta Developer** (Facebook/Instagram)

### 1. Cloner & Installer
```bash
git clone <votre-repo>
cd social-ai-manager
npm install
```

### 2. Configuration Environnement
```bash
cp .env.example .env.local
# Éditer .env.local avec vos clés
```

### 3. Base de Données Supabase
```bash
# Option A: Via Supabase CLI (recommandé)
npx supabase login
npx supabase link --project-ref <votre-project-ref>
npx supabase db push

# Option B: Via Dashboard Supabase
# Copier le contenu de supabase/migrations/*.sql dans l'éditeur SQL
```

### 4. Développement Local
```bash
npm run dev
# Ouvre http://localhost:3000
```

---

## 📖 Documentation Complète

| Guide | Description |
|-------|-------------|
| [📋 Déploiement Complet](DEPLOYMENT.md) | Guide étape par étape Vercel + Supabase |
| [🔧 Configuration Meta Developer](META_DEVELOPER_SETUP.md) | Création App Facebook/Instagram, permissions, review |
| [☁️ Supabase Setup](SUPABASE_SETUP.md) | Projet, migrations, Auth, Storage, Realtime, RLS |
| [▲ Vercel Deployment](VERCEL_DEPLOYMENT.md) | Variables d'env, Cron jobs, Edge Functions, domaines |
| [🔐 Sécurité & Bonnes Pratiques](SECURITY.md) | Chiffrement, RLS, Audit, RGPD, monitoring |

---

## 🏗️ Architecture Technique

```
social-ai-manager/
├── public/                 # Assets statiques, manifest PWA
├── src/
│   ├── app/               # Next.js 14 App Router
│   │   ├── (auth)/        # Pages auth (login, register, pending)
│   │   ├── (dashboard)/   # Pages protégées (dashboard, chat, etc.)
│   │   ├── api/           # 14 groupes de routes API
│   │   └── globals.css    # Design system Tailwind
│   ├── components/
│   │   ├── ui/            # 18 composants Radix UI stylés
│   │   ├── layout/        # Sidebar, Header, Navigation
│   │   ├── dashboard/     # Widgets, stats cards
│   │   ├── facebook/      # Composants Facebook
│   │   ├── instagram/     # Composants Instagram
│   │   ├── posts/         # Éditeur, calendrier, liste
│   │   ├── groups/        # Recherche, liste, opportunités
│   │   ├── prospects/     # CRM, pipeline, formulaires
│   │   ├── calendar/      # Vues mois/semaine/jour
│   │   ├── automations/   # Builder visuel, logs
│   │   ├── statistics/    # Graphiques Chart.js
│   │   └── users/         # Gestion utilisateurs
│   ├── lib/
│   │   ├── ai/            # Providers (OpenAI, Anthropic, Demo), Tools, Context
│   │   ├── meta/          # Config OAuth, Publication, Webhooks
│   │   ├── automations/   # Exécuteur, conditions, actions
│   │   ├── email/         # Multi-provider (Resend, SendGrid, SMTP)
│   │   ├── supabase/      # Clients (browser, server, admin)
│   │   ├── validators/    # Schémas Zod
│   │   ├── constants/     # Constantes, permissions, limites
│   │   ├── types/         # Types TypeScript (400+ lignes)
│   │   └── utils/         # Helpers (cn, format, crypto)
│   ├── hooks/             # Hooks React personnalisés
│   ├── context/           # Providers React (Auth, Theme, Query)
│   └── middleware.ts      # Protection routes, redirections rôle
├── supabase/
│   └── migrations/        # 4 fichiers SQL (schéma complet + RLS)
├── tests/                 # Tests unitaires, intégration, E2E
└── Configuration files
```

### Stack Technique

| Catégorie | Technologies |
|-----------|-------------|
| **Frontend** | Next.js 14 (App Router), React 18, TypeScript 5 |
| **Styling** | Tailwind CSS, CSS Variables, Radix UI Primitives |
| **State** | Zustand (client), TanStack Query (server), React Hook Form + Zod |
| **Backend** | Next.js API Routes, Supabase (PostgreSQL, Auth, Storage, Realtime) |
| **Database** | PostgreSQL avec RLS, triggers, fonctions, vues |
| **AI** | OpenAI SDK, Anthropic SDK, Provider abstraction, Tool Calling |
| **Meta API** | Graph API v19.0, Facebook Pages API, Instagram Business API |
| **Charts** | Chart.js / react-chartjs-2, Recharts |
| **Email** | Nodemailer, Resend, SendGrid (abstraction multi-provider) |
| **Security** | crypto-js (AES-256-GCM), jsonwebtoken, bcryptjs |
| **Deploy** | Vercel (Frontend + Cron), Supabase (DB + Auth + Storage) |

---

## 🔑 Variables d'Environnement Requises

| Variable | Description | Requis |
|----------|-------------|--------|
| `NEXT_PUBLIC_SUPABASE_URL` | URL projet Supabase | ✅ |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Clé anonyme Supabase | ✅ |
| `SUPABASE_SERVICE_ROLE_KEY` | Clé service (admin) | ✅ |
| `META_APP_ID` | ID App Meta Developer | ✅ |
| `META_APP_SECRET` | Secret App Meta | ✅ |
| `ENCRYPTION_KEY` | Clé 32 bytes base64 (AES-256) | ✅ |
| `JWT_SECRET` | Secret JWT (32+ chars) | ✅ |
| `OWNER_EMAIL` | Email du premier propriétaire | ✅ |
| `AI_PROVIDER` | `openai` \| `anthropic` \| `demo` | ✅ |
| `OPENAI_API_KEY` / `ANTHROPIC_API_KEY` | Clé IA choisie | Si provider ≠ demo |
| `CRON_SECRET` | Secret pour endpoints cron | ✅ |
| `SMTP_*` | Config email (optionnel) | ⭕ |

> Voir [.env.example](.env.example) pour la liste complète avec commentaires.

---

## 🗄️ Schéma Base de Données (25+ Tables)

### Tables Principales
- **profiles** — Profils utilisateurs + rôles + permissions JSON
- **user_invitations** — Invitations avec token, expiration, rôle cible
- **facebook_connections** — Apps Meta connectées (tokens chiffrés)
- **facebook_pages** — Pages gérées par connexion
- **instagram_connections** — Connexions Instagram Business
- **instagram_accounts** — Comptes pro Instagram
- **social_accounts** — Vue unifiée multi-plateformes

### Contenu & Planification
- **posts** — Posts (brouillon, programmé, publié, échec)
- **post_schedules** — Planifications récurrentes / uniques
- **post_media** — Médias attachés (Supabase Storage)

### IA & Chat
- **ai_conversations** — Conversations IA
- **chat_messages** — Messages avec tool_calls/tool_results

### Groupes & CRM
- **groups** — Groupes Facebook sauvegardés manuellement
- **group_searches** — Historique recherches IA
- **group_opportunities** — Analyses d'opportunités
- **prospects** — CRM complet (statut, priorité, source, tags)
- **prospect_interactions** — Journal interactions

### Messagerie & Automatisations
- **conversations** — Fils discussion (commentaires, DM, mentions)
- **messages** — Messages individuels
- **automation_rules** — Règles (trigger, conditions, actions JSON)
- **automation_logs** — Logs exécution

### Analytics & Système
- **social_statistics** — Métriques agrégées par compte/jour
- **activity_logs** — Audit trail complet
- **owner_settings** — Config propriétaire (JSON flexible)
- **ai_provider_settings** — Clés IA chiffrées par utilisateur

> Schéma complet dans `supabase/migrations/`

---

## 🧪 Tests

```bash
# Tests unitaires + intégration
npm test

# Mode watch
npm run test:watch

# Couverture
npm run test:coverage

# Type checking
npm run type-check

# Lint
npm run lint
```

---

## 📦 Déploiement Production

### Vercel (Recommandé)
1. Connecter repo GitHub/GitLab à Vercel
2. Configurer variables d'environnement (voir .env.example)
3. Déployer — Vercel détecte Next.js automatiquement
4. Configurer **Vercel Cron Jobs** pour automatisations :
   - `0 * * * *` — Publication posts programmés (`/api/cron?task=publish`)
   - `*/5 * * * *` — Exécution automatisations (`/api/cron?task=automations`)
   - `0 0 * * *` — Reset quotas IA (`/api/cron?task=reset-quotas`)
   - `0 2 * * *` — Sync statistiques (`/api/cron?task=sync-stats`)

### Supabase
1. Créer projet → Settings > API pour clés
2. Exécuter migrations (`supabase db push` ou SQL Editor)
3. Configurer **Auth** : Email confirm, providers, redirect URLs
4. Configurer **Storage** : Buckets avatars, post-media, documents
5. Activer **Realtime** sur tables : conversations, messages, notifications
6. Configurer **pg_cron** pour tâches lourdes (optionnel)

### Meta Developer App
1. Créer app sur [developers.facebook.com](https://developers.facebook.com/apps/)
2. Produits : **Facebook Login**, **Instagram Basic Display**, **Pages**, **Business Management**
3. Configurer **OAuth Redirect URIs** : `https://votre-domaine.com/auth/callback/facebook`
4. Demander **App Review** pour permissions avancées
5. Mode **Development** pour test (utilisateurs test uniquement)

> Guides détaillés : [DEPLOYMENT.md](DEPLOYMENT.md), [META_DEVELOPER_SETUP.md](META_DEVELOPER_SETUP.md)

---

## 🌐 Mode Démo

L'application inclut un **mode démo complet** (`AI_PROVIDER=demo`) :
- Chat IA simulé avec réponses contextuelles
- Données mock pour toutes les pages
- Aucune clé API requise
- Idéal pour : démo clients, développement, tests UI

```bash
# Activer mode démo
NEXT_PUBLIC_DEMO_MODE=true
AI_PROVIDER=demo
```

---

## 🤝 Contribution

1. Fork le projet
2. Créer branche (`git checkout -b feature/nouvelle-fonctionnalite`)
3. Commit (`git commit -m 'Ajout: nouvelle fonctionnalité'`)
4. Push (`git push origin feature/nouvelle-fonctionnalite`)
5. Ouvrir Pull Request

### Standards Code
- **TypeScript strict** : `noImplicitAny`, `strictNullChecks`
- **ESLint + Prettier** : Config inclus
- **Husky** : Pre-commit hooks (lint-staged)
- **Tests** : Jest + React Testing Library
- **Conventional Commits** : `feat:`, `fix:`, `docs:`, `refactor:`, etc.

---

## 📄 Licence

MIT License — Voir [LICENSE](LICENSE) pour détails.

---

## 🙏 Remerciements

- [Next.js](https://nextjs.org/) — Framework React full-stack
- [Supabase](https://supabase.com/) — Backend-as-a-Service PostgreSQL
- [Radix UI](https://www.radix-ui.com/) — Composants accessibles non-stylés
- [Tailwind CSS](https://tailwindcss.com/) — Framework CSS utility-first
- [Chart.js](https://www.chartjs.org/) — Graphiques canvas
- [Lucide](https://lucide.dev/) — Icônes SVG
- [Meta Graph API](https://developers.facebook.com/docs/graph-api) — Intégration Facebook/Instagram

---

## 📞 Support

- **Documentation** : [Wiki du projet](../../wiki)
- **Issues** : [GitHub Issues](../../issues)
- **Discussions** : [GitHub Discussions](../../discussions)
- **Email** : support@socialaimanager.com

---

**Social AI Manager** — *Propulsé par l'IA pour votre succès social* 🚀