# Configuration Meta Developer App — Guide Complet

Ce guide détaille la création et la configuration de l'application Meta Developer pour l'intégration Facebook Pages et Instagram Business.

---

## 📋 Prérequis

- Compte **Facebook** (profil personnel)
- **Page Facebook** existante (pour tester)
- **Compte Instagram Professionnel** (Business ou Creator) lié à une Page Facebook
- Accès [developers.facebook.com](https://developers.facebook.com)

---

## 🏗️ Étape 1 : Créer l'Application Meta

### 1.1 Accéder à la console développeur

1. Aller sur [developers.facebook.com/apps](https://developers.facebook.com/apps/)
2. Cliquer **"Create App"** (créer une application)
3. Choisir **"Business"** (type d'app)
4. Remplir :
   - **App Name** : `Social AI Manager` (ou votre nom)
   - **App Contact Email** : votre email développeur
   - **Business Account** : Sélectionner ou créer un Business Manager
5. Cliquer **"Create App"**

### 1.2 Configuration de base

Dans **Settings → Basic** :
- **App ID** : Copier → `META_APP_ID`
- **App Secret** : Cliquer "Show" → Copier → `META_APP_SECRET`
- **Privacy Policy URL** : `https://votre-domaine.com/privacy`
- **Terms of Service URL** : `https://votre-domaine.com/terms`
- **App Domain** : `votre-domaine.com` (sans https://)
- **Category** : `Business`
- **Business Use** : Décrire : "Gestion multi-comptes Facebook/Instagram avec IA pour marketeurs"

---

## ⚙️ Étape 2 : Ajouter les Produits Requis

### 2.1 Facebook Login (Obligatoire)

1. Dans le menu gauche : **Products** → **"Facebook Login"** → **"Set Up"**
2. Choisir **"Web"**
3. **Site URL** : `https://votre-domaine.vercel.app` (ou `http://localhost:3000` pour dev)
4. **Save**

**Settings → Facebook Login → Settings** :
- **Client OAuth Login** : ✅ Yes
- **Web OAuth Login** : ✅ Yes
- **Valid OAuth Redirect URIs** (CRITIQUE) :
  ```
  https://votre-domaine.vercel.app/auth/callback/facebook
  http://localhost:3000/auth/callback/facebook
  ```
- **Deauthorize Callback** : `https://votre-domaine.vercel.app/api/webhooks/meta/deauthorize`
- **Data Deletion Request Callback** : `https://votre-domaine.vercel.app/api/webhooks/meta/data-deletion`
- **Save Changes**

### 2.2 Instagram Basic Display (Pour comptes personnels - optionnel)

> ⚠️ **Note** : Pour comptes **Business/Creator**, utilisez **Instagram Business** via Facebook Login + Pages API. Instagram Basic Display est pour comptes personnels uniquement.

1. **Products** → **"Instagram Basic Display"** → **"Set Up"**
2. **Valid OAuth Redirect URIs** :
   ```
   https://votre-domaine.vercel.app/auth/callback/instagram
   http://localhost:3000/auth/callback/instagram
   ```
3. **Deauthorize Callback** : `https://votre-domaine.vercel.app/api/webhooks/instagram/deauthorize`
4. **Data Deletion Request** : `https://votre-domaine.vercel.app/api/webhooks/instagram/data-deletion`

### 2.3 Pages API (Inclus dans Facebook Login)

Le produit **"Pages"** s'active automatiquement avec Facebook Login pour les permissions `pages_*`.

### 2.4 Business Management (Optionnel - pour Leads)

1. **Products** → **"Business Management"** → **"Set Up"**
2. Permet : `leads_retrieval`, `business_management`

---

## 🔐 Étape 3 : Configurer les Permissions

### 3.1 Permissions Facebook Login (Obligatoires)

**App Review → Permissions and Features** → **Login Permissions** :

| Permission | Description | Requis | Review |
|------------|-------------|--------|--------|
| `public_profile` | Nom, photo profil | ✅ Oui | Non (par défaut) |
| `email` | Email utilisateur | ✅ Oui | Non (par défaut) |
| `pages_show_list` | Lister les pages gérées | ✅ Oui | **Oui** |
| `pages_read_engagement` | Lire insights, posts, commentaires | ✅ Oui | **Oui** |
| `pages_manage_posts` | Créer/publier/supprimer posts | ✅ Oui | **Oui** |
| `pages_manage_metadata` | Gérer infos page | ✅ Oui | **Oui** |
| `pages_messaging` | Envoyer/recevoir messages | ✅ Oui | **Oui** |
| `pages_read_user_content` | Lire contenu utilisateur sur page | ⭕ Optionnel | **Oui** |
| `leads_retrieval` | Récupérer leads formulaires | ⭕ Optionnel | **Oui** |

> ⚠️ **Permissions marquées "Oui" en Review** : Nécessitent soumission App Review avec vidéo/démo.

### 3.2 Permissions Instagram Business (Via Facebook Login)

Ces permissions sont demandées **via Facebook Login** quand l'utilisateur a des comptes Instagram Business liés :

| Permission | Description | Requis | Review |
|------------|-------------|--------|--------|
| `instagram_basic` | Profil de base | ✅ Oui | Non |
| `instagram_business_basic` | Profil + médias business | ✅ Oui | **Oui** |
| `instagram_business_content_publishing` | Publier médias | ✅ Oui | **Oui** |
| `instagram_business_manage_comments` | Gérer commentaires | ✅ Oui | **Oui** |
| `instagram_business_manage_messages` | Gérer messages (DM) | ✅ Oui | **Oui** |
| `instagram_business_manage_insights` | Voir insights | ✅ Oui | **Oui** |

### 3.3 Demander les permissions (App Review)

1. **App Review → Permissions and Features**
2. Pour chaque permission "Review Required" : **"Request"** → **"Submit for Review"**
3. **Justification** requise pour chacune :

**Exemple `pages_show_list`** :
> "L'application permet aux gestionnaires de réseaux sociaux de connecter leurs pages Facebook pour publier du contenu, analyser les performances et gérer les commentaires depuis une interface unique. L'utilisateur sélectionne explicitement les pages à connecter via l'interface OAuth standard."

**Exemple `pages_manage_posts`** :
> "Fonctionnalité core : publication et programmation de posts (texte, images, vidéos, carrousels) sur les pages Facebook connectées. L'utilisateur compose le contenu dans l'app et choisit de publier immédiatement ou programmer."

**Exemple `instagram_business_content_publishing`** :
> "Publication sur Instagram Business : posts (images, carrousels), Reels (vidéos), Stories. Support multi-comptes. L'utilisateur prévisualise avant publication."

4. **Ajouter une vidéo démo** (screen recording) montrant :
   - Connexion OAuth Facebook
   - Sélection pages
   - Création post
   - Publication
   - Affichage insights

5. **Soumettre** → Attendre review (1-7 jours ouvrés)

> 💡 **Mode Development** : En attendant l'approbation, ajoutez des **Test Users** (Roles → Test Users) pour tester toutes les permissions sans review.

---

## 🔗 Étape 4 : Configurer Webhooks (Temps Réel)

### 4.1 Facebook Webhooks

**Products → Facebook Login → Settings → Webhooks** → **"Edit Subscription"**

**Callback URL** : `https://votre-domaine.vercel.app/api/webhooks/facebook`
**Verify Token** : Générer une chaîne aléatoire → `META_WEBHOOK_VERIFY_TOKEN` dans .env

**Fields to Subscribe** (cocher) :
- ✅ `feed` — Posts sur la page
- ✅ `comments` — Commentaires sur posts
- ✅ `messages` — Messages privés (Messenger)
- ✅ `leadgen` — Leads formulaires (si `leads_retrieval`)
- ✅ `page` — Changements page (nom, photo, etc.)

### 4.2 Instagram Webhooks

**Products → Instagram → Webhooks** → **"Edit Subscription"**

**Callback URL** : `https://votre-domaine.vercel.app/api/webhooks/instagram`
**Verify Token** : Même token ou différent → `INSTAGRAM_WEBHOOK_VERIFY_TOKEN`

**Fields** :
- ✅ `comments` — Commentaires posts/Reels
- ✅ `mentions` — Mentions @compte
- ✅ `story_insights` — Insights stories
- ✅ `messages` — DMs (si permission messages)

### 4.3 Test Webhooks

1. Dans l'interface Webhooks → **"Test"** pour chaque field
2. Vérifier logs Vercel : `Functions → api/webhooks/facebook → Logs`
3. Doit retourner `200 OK` avec `{"status": "ok"}`

---

## 👤 Étape 5 : Configurer Utilisateurs Test (Mode Development)

Tant que l'app n'est pas **Live** (App Review approuvée) :

1. **Settings → Basic → Roles** → **Test Users** → **"Add Test Users"**
2. Créer 2-3 utilisateurs test
3. Pour chaque : **"Edit"** → **"Log in as Test User"**
4. Connecter pages Facebook de test / comptes Instagram de test
5. Tester tout le flux OAuth dans votre app

> ⚠️ **Limitation** : Test users ne peuvent interagir qu'avec d'autres test users et pages de test.

---

## 🚀 Étape 6 : Passer en Production (Live Mode)

### 6.1 Checklist Pre-Live

- [ ] App Review approuvée pour toutes permissions requises
- [ ] Privacy Policy + Terms of Service URLs valides
- [ ] App Icon (1024x1024) uploadée
- [ ] Data Deletion Callback testé
- [ ] Deauthorize Callback testé
- [ ] Webhooks testés en production
- [ ] Au moins 1 utilisateur réel (vous) a testé le flux complet

### 6.2 Basculer en Live

**Settings → Basic** → **App Mode** : **"Live"** (bouton toggle en haut)

> ⚠️ **Irréversible** : Une fois Live, les test users ne fonctionnent plus. Assurez-vous que tout marche.

### 6.3 Vérifier en Live

1. Se déconnecter de l'app
2. Se reconnecter via OAuth réel (votre compte perso)
3. Vérifier : pages listées, publication, insights, commentaires
4. Tester webhooks avec de vrais commentaires/messages

---

## 🔧 Étape 7 : Configuration Avancée

### 7.1 Long-Lived Access Tokens

Par défaut, tokens Facebook expirent en **1 heure**. L'app gère le refresh automatique vers **long-lived (60 jours)**.

**Processus automatique** (dans `src/lib/meta/config.ts`) :
1. Short-lived token reçu via OAuth
2. Échange → Long-lived token (60 jours)
3. Stockage chiffré en base
4. Refresh automatique via cron (hebdo) avant expiration

### 7.2 Token Debugging

**Tools → Access Token Debugger** :
- Coller token → "Debug"
- Vérifier : `Expires`, `Scopes`, `App ID`, `Is Valid`

### 7.3 App Secret Proof (Sécurité)

Activé automatiquement dans les appels API server-side via `appsecret_proof` (HMAC-SHA256 du token avec app secret).

### 7.4 Rate Limits

| API | Limite |
|-----|--------|
| Graph API | 200 appels/heure/utilisateur |
| Pages API | 4800 appels/jour/page |
| Instagram Graph | 200 appels/heure/utilisateur |
| Webhooks | Pas de limite (push) |

**Gestion dans l'app** :
- Retry avec backoff exponentiel
- Queue pour publications
- Cache insights (5 min)

---

## 🐛 Dépannage Courant

### "Invalid OAuth Redirect URI"
- Vérifier **exactement** l'URI dans Facebook Login → Settings
- Doit matcher `NEXT_PUBLIC_APP_URL/auth/callback/facebook`
- Pas de trailing slash, HTTPS obligatoire en prod
- Vérifier encodage URL (pas d'espaces)

### "Permission not granted" / "Insufficient permission"
- Vérifier App Review : permission approuvée ?
- Vérifier scopes demandés dans OAuth URL (`src/lib/meta/config.ts` → `getFacebookOAuthUrl`)
- Utilisateur a-t-il accordé la permission ? (re-autoriser si non)

### "Instagram account not found" / "Not a business account"
- Compte Instagram doit être **Professionnel** (Business/Creator)
- Dans Instagram : Settings → Account Type → "Switch to Professional Account"
- Doit être **lié à une Page Facebook** (Settings → Linked Accounts)

### "Page access token invalid" / "Session expired"
- Token expiré (1h short, 60j long)
- Cron `token-check` doit tourner hebdo
- Utilisateur doit se reconnecter si > 60j inactif

### Webhooks ne reçoivent rien
- Vérifier Callback URL accessible (HTTPS, 200 OK sur GET challenge)
- Verify Token correct
- Fields bien cochés dans subscription
- Page/Instagram connectée à l'app (pas en mode test seulement)

### App Review rejetée
Raisons courantes :
- **Vidéo démo manquante** ou ne montrant pas la permission
- **Justification trop vague** — soyez spécifique : "L'utilisateur clique sur X, puis Y, puis voit Z"
- **Privacy Policy/Terms** inaccessibles ou incomplets
- **App non fonctionnelle** — tester avec test users avant soumission
- **Usage non conforme** — ex: scraping, spam, auto-like, etc.

---

## 📋 Checklist Configuration Meta

### Setup Initial
- [ ] App créée (Type Business)
- [ ] App ID / Secret notés
- [ ] Privacy Policy + Terms URLs
- [ ] App Domain configuré

### Produits
- [ ] Facebook Login ajouté + configuré
- [ ] Valid OAuth Redirect URIs (prod + dev)
- [ ] Deauthorize + Data Deletion callbacks
- [ ] Instagram Basic Display (si comptes persos)
- [ ] Business Management (si leads)

### Permissions
- [ ] `pages_show_list` demandée + review
- [ ] `pages_read_engagement` demandée + review
- [ ] `pages_manage_posts` demandée + review
- [ ] `pages_manage_metadata` demandée + review
- [ ] `pages_messaging` demandée + review
- [ ] `instagram_business_basic` demandée + review
- [ ] `instagram_business_content_publishing` demandée + review
- [ ] `instagram_business_manage_comments` demandée + review
- [ ] `instagram_business_manage_messages` demandée + review
- [ ] `instagram_business_manage_insights` demandée + review

### Webhooks
- [ ] Facebook Webhook configuré + verify token
- [ ] Instagram Webhook configuré + verify token
- [ ] Fields souscrits (feed, comments, messages, etc.)
- [ ] Test webhook réussi (200 OK)

### Test & Live
- [ ] Test users créés
- [ ] Flux OAuth testé (connect → pages → publish)
- [ ] Insights accessibles
- [ ] Commentaires/Messages reçus via webhook
- [ ] App Review soumise + approuvée
- [ ] Basculé en **Live Mode**
- [ ] Test utilisateur réel en production

---

## 🔗 Ressources Utiles

| Ressource | Lien |
|-----------|------|
| Meta Developer Docs | [developers.facebook.com/docs](https://developers.facebook.com/docs) |
| Graph API Explorer | [developers.facebook.com/tools/explorer](https://developers.facebook.com/tools/explorer) |
| Access Token Debugger | [developers.facebook.com/tools/debug/accesstoken](https://developers.facebook.com/tools/debug/accesstoken) |
| App Review Guidelines | [developers.facebook.com/docs/app-review](https://developers.facebook.com/docs/app-review) |
| Permissions Reference | [developers.facebook.com/docs/permissions/reference](https://developers.facebook.com/docs/permissions/reference) |
| Instagram Graph API | [developers.facebook.com/docs/instagram-api](https://developers.facebook.com/docs/instagram-api) |
| Webhooks Guide | [developers.facebook.com/docs/graph-api/webhooks](https://developers.facebook.com/docs/graph-api/webhooks) |
| Rate Limits | [developers.facebook.com/docs/graph-api/overview/rate-limiting](https://developers.facebook.com/docs/graph-api/overview/rate-limiting) |
| Meta Developer Community | [developers.facebook.com/community](https://developers.facebook.com/community) |

---

## 📞 Support Meta

- **Developer Support** : [developers.facebook.com/support](https://developers.facebook.com/support) (pour apps Business Verified)
- **Stack Overflow** : Tag `facebook-graph-api`
- **Meta Developer Discord** : [discord.gg/facebookdevelopers](https://discord.gg/facebookdevelopers)
- **Bug Report** : [developers.facebook.com/bugs](https://developers.facebook.com/bugs)

---

**Configuration Meta terminée !** ✅ Prochaine étape : [Déploiement Vercel](VERCEL_DEPLOYMENT.md) | [Supabase Setup](SUPABASE_SETUP.md)