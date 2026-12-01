# Changelog — Social AI Manager

Toutes les versions notables de ce projet sont documentées dans ce fichier.

Le format suit [Keep a Changelog](https://keepachangelog.com/fr/1.0.0/),
et le projet adhère au [Versioning Sémantique](https://semver.org/lang/fr/).

---

## [1.0.0] - 2024-11-30

### 🎉 Version Initiale - Release Candidate

#### ✨ Fonctionnalités Principales

**🤖 IA Intégrée**
- Chat IA multi-providers (OpenAI GPT-4o, Anthropic Claude 3.5 Sonnet, Demo)
- 10 outils IA : création posts, recherche groupes, analyse prospects, statistiques, etc.
- Streaming simulé (demo) / réel (providers)
- Contexte auto-construit (comptes, posts, prospects, groupes récents)
- Mode Demo complet sans clés API

**📱 Gestion Multi-Comptes Facebook/Instagram**
- OAuth Facebook Login + Instagram Business
- Connexions multiples par utilisateur
- Tokens chiffrés AES-256-GCM (server-side only)
- Refresh automatique tokens long-lived (60j)
- Sélection pages/comptes par publication

**📅 Calendrier Unifié**
- Vues : Mois / Semaine / Jour
- Drag & drop pour reprogrammer
- Publication immédiate ou programmée
- Filtres : plateforme, compte, statut
- Codes couleur par plateforme

**👥 CRM & Prospects Complet**
- Pipeline : Nouveau → À contacter → Contacté → Intéressé → Client
- Import depuis groupes Facebook / commentaires / messages
- Tags, priorités (4 niveaux), notes, rappels
- Journal interactions (appels, emails, réunions, notes)
- Export CSV/JSON

**🔍 Recherche Groupes Facebook (Conforme Meta)**
- Sauvegarde manuelle groupes (pas de scraping)
- Recherche IA par mots-clés (simulation)
- Analyse opportunités : engagement, pertinence, score
- Catégorisation : Vente, Entrepreneurs, Local, Niche, etc.

**💬 Commentaires & Messagerie Unifiée**
- Boîte réception : commentaires FB/IG, messages, mentions
- Réponses assistées par IA
- Modèles réponses rapides
- Attribution aux membres équipe
- Statuts : Non lu, En cours, Résolu

**⚙️ Automatisations Visuelles**
- Builder visuel (noeuds/conditions/actions)
- Déclencheurs : Horaire, Webhook, Manuel, Suggestion IA
- 9 types d'actions : Créer post, Programmer, Message, Prospect, Analyse, Rapport, Notification
- Conditions ET/OU imbriquées
- Logs d'exécution détaillés

**📊 Statistiques & Analytics**
- Vue d'ensemble : Portée, impressions, engagement, abonnés
- Analyse posts : Top posts, par type, par plateforme
- Audience : Démographie, géographie, heures actives
- Graphiques Chart.js interactifs
- Export CSV/JSON programmables

**👤 Gestion Utilisateurs (Hiérarchie 6 Rôles)**
| Rôle | Permissions |
|------|-------------|
| OWNER | Accès total + gestion propriétaires |
| ADMIN | Gestion users, settings, tout contenu |
| USER | Contenu assigné, IA, CRM, calendrier |
| PENDING | Lecture seule (attente validation) |
| SUSPENDED | Aucun accès |
| REJECTED | Aucun accès |

- Invitations par email avec rôles/permissions
- Permissions granulaires (25+ flags)
- Limites quantitatives par rôle

**🔐 Sécurité & Conformité**
- RLS (Row Level Security) sur 25+ tables Supabase
- Chiffrement AES-256-GCM + PBKDF2 (tokens, clés API)
- Validation Zod sur toutes entrées
- Headers sécurité (CSP, X-Frame-Options, etc.)
- Audit logs complets (`activity_logs`)
- Conforme RGPD (export, suppression, portabilité)
- **Pas de scraping** - 100% conforme politiques Meta

#### 🛠️ Stack Technique

| Catégorie | Technologies |
|-----------|-------------|
| **Frontend** | Next.js 14 (App Router), React 18, TypeScript 5 |
| **Styling** | Tailwind CSS, CSS Variables, Radix UI (18 composants) |
| **State** | Zustand, TanStack Query, React Hook Form + Zod |
| **Backend** | Next.js API Routes (14 groupes), Supabase |
| **Database** | PostgreSQL + RLS, Triggers, Fonctions, Vues (4 migrations) |
| **AI** | OpenAI SDK, Anthropic SDK, Provider abstraction, Tool Calling |
| **Meta API** | Graph API v19.0, Pages API, Instagram Business API |
| **Charts** | Chart.js / react-chartjs-2, Recharts |
| **Email** | Nodemailer, Resend, SendGrid (abstraction multi-provider) |
| **Security** | crypto-js (AES-256-GCM), jsonwebtoken, bcryptjs |
| **Deploy** | Vercel (Frontend + Cron), Supabase (DB + Auth + Storage) |

#### 📁 Structure Projet
```
social-ai-manager/
├── public/                 # Assets, manifest PWA
├── src/
│   ├── app/               # Next.js 14 App Router
│   │   ├── (auth)/        # Login, Register, Pending
│   │   ├── (dashboard)/   # 11 pages protégées
│   │   ├── api/           # 14 groupes routes API
│   │   └── globals.css    # Design system
│   ├── components/
│   │   ├── ui/            # 18 composants Radix stylés
│   │   ├── layout/        # Sidebar, Header, Navigation
│   │   └── <feature>/     # Composants par fonctionnalité
│   ├── lib/
│   │   ├── ai/            # Providers, Tools, Context
│   │   ├── meta/          # Config, Publish, Webhooks
│   │   ├── automations/   # Executor, Conditions, Actions
│   │   ├── email/         # Multi-provider
│   │   ├── supabase/      # Clients (browser, server, admin)
│   │   ├── validators/    # Schémas Zod
│   │   ├── constants/     # Permissions, Limites, Labels
│   │   └── types/         # Types TypeScript (400+ lignes)
│   ├── hooks/             # Hooks React personnalisés
│   └── middleware.ts      # Protection routes, redirections
├── supabase/migrations/   # 4 fichiers SQL complets
├── tests/                 # Tests unitaires, intégration, E2E
└── Documentation/         # README, DEPLOYMENT, META, SUPABASE, VERCEL, SECURITY
```

#### 📚 Documentation Incluse
- `README.md` — Vue d'ensemble, démarrage rapide, architecture
- `DEPLOYMENT.md` — Guide déploiement complet Vercel + Supabase
- `META_DEVELOPER_SETUP.md` — Configuration Meta Developer App détaillée
- `SUPABASE_SETUP.md` — Configuration Supabase (DB, Auth, Storage, Realtime, RLS)
- `VERCEL_DEPLOYMENT.md` — Déploiement Vercel, Cron Jobs, Domains, Monitoring
- `SECURITY.md` — Sécurité, chiffrement, RLS, RGPD, incident response
- `CONTRIBUTING.md` — Guide contribution, standards, workflow
- `CHANGELOG.md` — Ce fichier
- `LICENSE` — MIT License

---

## [Unreleased] - Prochaines Versions

### v1.1.0 - Q1 2025 (Planifié)
- [ ] **Travail d'équipe** : Espaces de travail multi-utilisateurs, partage comptes
- [ ] **Templates posts** : Bibliothèque templates réutilisables
- [ ] **IA Avancée** : Génération images (DALL-E), analyse sentiment commentaires
- [ ] **Mobile App** : PWA installable + notifications push
- [ ] **Webhooks sortants** : Intégrations Zapier/Make/n8n
- [ ] **Audit avancé** : Dashboard sécurité, alertes anomalies

### v1.2.0 - Q2 2025 (Planifié)
- [ ] **Multi-langues** : i18n (FR, EN, ES, DE)
- [ ] **API Publique** : Clés API pour intégrations tierces
- [ ] **Marketplace** : Templates, automatisations, prompts IA partageables
- [ ] **Analytics IA** : Insights prédictifs, recommandations optimisation
- [ ] **White-label** : Personnalisation marque pour agences

### v2.0.0 - 2025+ (Vision)
- [ ] **Multi-plateformes** : LinkedIn, Twitter/X, TikTok, YouTube
- [ ] **IA Agents** : Agents autonomes pour gestion complète
- [ ] **Collaboration temps réel** : Édition collaborative posts
- [ ] **Marketplace plugins** : Écosystème extensions

---

## Types de Changements

- **✨ Added** — Nouvelles fonctionnalités
- **🔧 Changed** — Modifications fonctionnalités existantes
- **🐛 Fixed** — Corrections de bugs
- **🗑️ Removed** — Fonctionnalités supprimées
- **🔒 Security** — Corrections sécurité
- **📚 Docs** — Documentation
- **🧪 Tests** — Tests
- **🔨 Refactor** — Refactoring
- **⚡ Perf** — Performance
- **🏗️ Build** — Build/CI/CD
- **🎨 Style** — Style/UI

---

## Liens

- [GitHub Releases](../../releases)
- [Issues](../../issues)
- [Discussions](../../discussions)
- [Roadmap](../../projects)