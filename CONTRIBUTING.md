# Guide de Contribution — Social AI Manager

Merci de votre intérêt pour contribuer à Social AI Manager ! Ce document vous guide pour participer efficacement.

---

## 🚀 Démarrage Rapide

### Prérequis
- Node.js 18+
- npm 9+
- Git
- Compte Supabase (pour tests locaux)
- Compte Meta Developer (pour tests OAuth)

### Installation
```bash
# Fork + Clone
git clone https://github.com/VOTRE-USERNAME/social-ai-manager.git
cd social-ai-manager

# Installer dépendances
npm install

# Configuration environnement
cp .env.example .env.local
# Éditer .env.local avec vos clés de test

# Base de données locale (optionnel - Supabase CLI)
npx supabase start

# Lancer en développement
npm run dev
```

---

## 📋 Standards de Code

### TypeScript
- **Strict mode** : Activé (`tsconfig.json`)
- **Types explicites** : Pour les props de composants, retours de fonctions publiques
- **Pas de `any`** : Utiliser `unknown` ou types génériques
- **Interfaces > Types** : Pour objets/props réutilisables

```typescript
// ✅ Bon
interface UserProfile {
  id: string
  email: string
  role: UserRole
  permissions: UserPermissions
}

function getUserProfile(userId: string): Promise<UserProfile | null> { ... }

// ❌ Mauvais
function getUserProfile(userId: any): any { ... }
```

### React / Next.js
- **Server Components** par défaut (App Router)
- **Client Components** seulement si nécessaire (`'use client'`)
- **Props destructuring** avec types
- **Hooks personnalisés** pour logique réutilisable

```typescript
// ✅ Bon - Server Component
export default async function Dashboard() {
  const stats = await getDashboardStats()
  return <StatsCards stats={stats} />
}

// ✅ Bon - Client Component explicite
'use client'
export function InteractiveChart({ data }: { data: ChartData }) {
  const [view, setView] = useState<'month' | 'week'>('month')
  return <Chart data={data} view={view} onViewChange={setView} />
}
```

### Styling (Tailwind CSS)
- **Classes utilitaires** préférées
- **Composants UI** via `src/components/ui/` (Radix + Tailwind)
- **Design tokens** : CSS variables dans `globals.css`
- **Responsive** : Mobile-first (`sm:`, `md:`, `lg:`, `xl:`)

### Validation (Zod)
- **Schémas** dans `src/lib/validators/`
- **Parse** côté serveur (API routes)
- **SafeParse** côté client si nécessaire

```typescript
// API Route
const body = await request.json()
const validated = createPostSchema.parse(body) // Throw 400 si invalide
```

### Tests
- **Jest + React Testing Library**
- **Coverage minimum** : 80% (lignes, branches, fonctions)
- **Nommage** : `*.test.ts` / `*.test.tsx` à côté du code
- **Types de tests** :
  - Unitaires : Utils, validators, hooks
  - Intégration : API routes, lib functions
  - E2E : Flux critiques (auth, publication)

```bash
# Lancer tests
npm test              # Tous
npm run test:watch    # Watch mode
npm run test:coverage # Avec couverture
```

---

## 🔄 Workflow Git

### Branches
```
main          # Production (protégée)
develop       # Intégration (optionnel)
feature/*     # Nouvelles fonctionnalités
fix/*         # Corrections bugs
hotfix/*      # Urgences production
docs/*        # Documentation seulement
refactor/*    # Refactoring sans changement fonctionnel
```

### Commits (Conventional Commits)

```
<type>(<scope>): <description>

[body optionnel]

[footer optionnel]
```

**Types** :
- `feat` : Nouvelle fonctionnalité
- `fix` : Correction bug
- `docs` : Documentation
- `style` : Formatage (prettier, etc.)
- `refactor` : Refactoring
- `perf` : Performance
- `test` : Tests
- `chore` : Maintenance (deps, config, etc.)
- `ci` : CI/CD

**Exemples** :
```
feat(posts): add carousel support for Instagram
fix(auth): handle expired refresh token correctly
docs(deployment): update Vercel cron configuration
refactor(ai): extract provider interface
test(prospects): add integration tests for CRM pipeline
```

### Pull Requests

1. **Cibler** `main` (ou `develop` si existe)
2. **Titre** : Format conventional commit
3. **Description** :
   - Quoi : Résumé des changements
   - Pourquoi : Contexte / Issue liée
   - Comment : Points clés implémentation
   - Tests : Comment tester
4. **Checks requis** :
   - ✅ TypeScript compile (`npm run type-check`)
   - ✅ Lint passe (`npm run lint`)
   - ✅ Tests passent (`npm test`)
   - ✅ Build réussit (`npm run build`)
5. **Review** : Minimum 1 approbation
6. **Merge** : Squash & merge (historique propre)

---

## 🏗️ Architecture - Points d'Attention

### Ajouter une Nouvelle Fonctionnalité

1. **Types** : `src/lib/types/index.ts`
2. **Validators** : `src/lib/validators/index.ts`
3. **Constants** : `src/lib/constants/index.ts` (permissions, limites)
4. **Database** : Migration SQL dans `supabase/migrations/`
5. **API** : Route dans `src/app/api/<feature>/route.ts`
6. **Lib** : Logique métier dans `src/lib/<feature>/`
7. **UI** : Composants dans `src/components/<feature>/`
8. **Pages** : Dans `src/app/(dashboard)/<feature>/`
9. **Tests** : À côté du code ou `tests/`

### Permissions & RLS

- **Toute nouvelle table** → RLS + policies
- **Nouvelle permission** → Ajouter dans `DEFAULT_PERMISSIONS` + roles
- **Nouvelle API** → Vérifier permissions dans handler
- **Nouvelle page** → Protéger via middleware ou check composant

### Chiffrement

- **Données sensibles** (tokens, clés API) → Toujours chiffrer côté serveur
- **Utiliser** `src/lib/meta/config.ts` : `encryptToken()` / `decryptToken()`
- **Jamais** de secrets en base en clair

---

## 🐛 Signaler un Bug

### Template Issue
```markdown
## Description
Brève description du bug

## Étapes pour Reproduire
1. Aller sur '...'
2. Cliquer sur '...'
3. Voir l'erreur

## Comportement Attendu
Ce qui devrait se passer

## Captures d'écran
Si applicable

## Environnement
- OS: [ex: Windows 11, macOS 14]
- Navigateur: [ex: Chrome 120, Firefox 121]
- Version: [ex: v1.2.3]
- Mode: [Development / Production / Demo]

## Logs / Erreurs
```
Coller les logs pertinents
```

## Checklist
- [ ] Bug reproductible sur dernière version
- [ ] Pas un doublon d'issue existante
- [ ] Informations suffisantes pour reproduire
```

---

## 💡 Proposer une Fonctionnalité

### Template Feature Request
```markdown
## Problème
Quel problème cette fonctionnalité résout-elle ?

## Solution Proposée
Description de l'approche

## Alternatives Considérées
Autres approches évaluées

## Impact
- Utilisateurs concernés
- Complexité estimée
- Dépendances (Meta API, IA, etc.)

## Maquettes / Exemples
Si applicable
```

---

## 🔒 Sécurité

### Vulnérabilités
**NE PAS** ouvrir d'issue publique pour les failles de sécurité.

**Signaler** : security@socialaimanager.com (ou via GitHub Security Advisories)

### Bonnes Pratiques
- Valider **toutes** entrées (Zod)
- Chiffrer données sensibles
- Respecter RLS
- Pas de logs de secrets
- Headers sécurité

---

## 📚 Ressources

| Sujet | Lien |
|-------|------|
| Next.js 14 Docs | [nextjs.org/docs](https://nextjs.org/docs) |
| Supabase Docs | [supabase.com/docs](https://supabase.com/docs) |
| Tailwind CSS | [tailwindcss.com/docs](https://tailwindcss.com/docs) |
| Radix UI | [radix-ui.com/docs](https://radix-ui.com/docs) |
| Zod | [zod.dev](https://zod.dev) |
| Meta Graph API | [developers.facebook.com/docs/graph-api](https://developers.facebook.com/docs/graph-api) |
| OpenAI API | [platform.openai.com/docs](https://platform.openai.com/docs) |
| Anthropic API | [docs.anthropic.com](https://docs.anthropic.com) |

---

## 🤝 Code de Conduite

Ce projet suit le [Contributor Covenant](https://www.contributor-covenant.org/version/2/1/code_of_conduct/).

**En résumé** :
- Soyez respectueux et inclusif
- Acceptez les critiques constructives
- Concentrez-vous sur le code, pas la personne
- Aidez les nouveaux contributeurs

---

## 📞 Contact

- **Issues** : [GitHub Issues](../../issues)
- **Discussions** : [GitHub Discussions](../../discussions)
- **Email** : contributors@socialaimanager.com

---

Merci de contribuer à Social AI Manager ! 🚀