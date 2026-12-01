# Makefile — Social AI Manager
# Commandes communes pour développement, test, déploiement

.PHONY: help install dev build test lint type-check clean db-push db-migrate db-reset deploy-preview deploy-prod

# Variables
NPM := npm
SUPABASE := npx supabase
VERCEL := npx vercel

# Couleurs pour output
GREEN  := \033[0;32m
YELLOW := \033[0;33m
RED    := \033[0;31m
NC     := \033[0m # No Color

help: ## Afficher cette aide
	@echo "$(GREEN)Social AI Manager - Commandes disponibles$(NC)"
	@echo ""
	@awk 'BEGIN {FS = ":.*##"} /^[a-zA-Z_-]+:.*##/ {printf "  $(YELLOW)%-20s$(NC) %s\n", $$1, $$2}' $(MAKEFILE_LIST)

# =============================================================================
# INSTALLATION & SETUP
# =============================================================================

install: ## Installer toutes les dépendances
	@echo "$(GREEN)Installation des dépendances...$(NC)"
	$(NPM) install
	@echo "$(GREEN)Configuration Husky...$(NC)"
	$(NPM) run postinstall

setup: install ## Setup complet (install + env + db)
	@echo "$(GREEN)Configuration environnement...$(NC)"
	@if [ ! -f .env.local ]; then cp .env.example .env.local; echo "Créé .env.local - À éditer !"; fi
	@echo "$(GREEN)Setup terminé ! Éditez .env.local puis lancez 'make dev'$(NC)"

# =============================================================================
# DÉVELOPPEMENT
# =============================================================================

dev: ## Lancer en mode développement
	@echo "$(GREEN)Démarrage serveur dev...$(NC)"
	$(NPM) run dev

dev:clean: clean dev ## Nettoyer et redémarrer dev

# =============================================================================
# QUALITÉ CODE
# =============================================================================

lint: ## Linter le code (ESLint)
	@echo "$(GREEN)Linting...$(NC)"
	$(NPM) run lint

lint:fix: ## Linter et corriger automatiquement
	@echo "$(GREEN)Linting + fix...$(NC)"
	$(NPM) run lint -- --fix

type-check: ## Vérifier les types TypeScript
	@echo "$(GREEN)Vérification types...$(NC)"
	$(NPM) run type-check

format: ## Formater avec Prettier
	@echo "$(GREEN)Formatage...$(NC)"
	$(NPM) exec prettier --write .

check: lint type-check ## Vérifications complètes (lint + types)

# =============================================================================
# TESTS
# =============================================================================

test: ## Lancer tous les tests
	@echo "$(GREEN)Exécution tests...$(NC)"
	$(NPM) test

test:watch: ## Tests en mode watch
	$(NPM) run test:watch

test:coverage: ## Tests avec couverture
	@echo "$(GREEN)Tests avec couverture...$(NC)"
	$(NPM) run test:coverage

test:ci: ## Tests pour CI (sans watch, avec couverture)
	$(NPM) test -- --ci --coverage --maxWorkers=2

# =============================================================================
# BUILD
# =============================================================================

build: ## Build production
	@echo "$(GREEN)Build production...$(NC)"
	$(NPM) run build

build:analyze: ## Build avec analyse bundle
	@echo "$(GREEN)Build + analyse bundle...$(NC)"
	ANALYZE=true $(NPM) run build

# =============================================================================
# BASE DE DONNÉES (SUPABASE)
# =============================================================================

db:start: ## Démarrer Supabase local
	@echo "$(GREEN)Démarrage Supabase local...$(NC)"
	$(SUPABASE) start

db:stop: ## Arrêter Supabase local
	$(SUPABASE) stop

db:status: ## Statut Supabase local
	$(SUPABASE) status

db:push: ## Pousser migrations vers projet lié
	@echo "$(GREEN)Poussée migrations...$(NC)"
	$(SUPABASE) db push

db:migrate: ## Créer nouvelle migration
	@read -p "Nom migration: " name; \
	$(SUPABASE) migration new $$name

db:reset: ## Reset DB locale (attention: perte données)
	@echo "$(RED)Reset base de données locale...$(NC)"
	$(SUPABASE) db reset

db:types: ## Générer types TypeScript depuis DB
	@echo "$(GREEN)Génération types...$(NC)"
	$(SUPABASE) gen types typescript --local > src/lib/types/supabase.ts

db:diff: ## Diff schéma local vs remote
	$(SUPABASE) db diff --schema public

# =============================================================================
# DÉPLOIEMENT
# =============================================================================

deploy:preview: ## Déployer preview sur Vercel
	@echo "$(GREEN)Déploiement preview...$(NC)"
	$(VERCEL)

deploy:prod: ## Déployer production sur Vercel
	@echo "$(GREEN)Déploiement PRODUCTION...$(NC)"
	$(VERCEL) --prod

deploy:check: ## Vérifier config déploiement
	@echo "$(GREEN)Vérification config...$(NC)"
	@echo "Variables d'env requises:"
	@grep -v '^#' .env.example | grep -v '^$$' | cut -d'=' -f1 | sort

# =============================================================================
# UTILITAIRES
# =============================================================================

clean: ## Nettoyer artefacts build
	@echo "$(GREEN)Nettoyage...$(NC)"
	rm -rf .next
	rm -rf node_modules/.cache
	rm -rf coverage
	rm -rf .turbo

clean:all: clean ## Nettoyage complet (inclut node_modules)
	rm -rf node_modules

reset: clean:all install ## Reset complet (clean + reinstall)

# Génération secrets
gen:jwt: ## Générer JWT_SECRET
	@openssl rand -base64 32

gen:encryption: ## Générer ENCRYPTION_KEY (32 bytes)
	@openssl rand -base64 32

gen:cron: ## Générer CRON_SECRET
	@openssl rand -base64 32

gen:all: ## Générer tous les secrets
	@echo "$(GREEN)Secrets générés:$(NC)"
	@echo "JWT_SECRET=$(shell openssl rand -base64 32)"
	@echo "ENCRYPTION_KEY=$(shell openssl rand -base64 32)"
	@echo "CRON_SECRET=$(shell openssl rand -base64 32)"

# Vérification environnement
env:check: ## Vérifier variables d'env critiques
	@echo "$(GREEN)Vérification variables critiques...$(NC)"
	@for var in NEXT_PUBLIC_SUPABASE_URL NEXT_PUBLIC_SUPABASE_ANON_KEY SUPABASE_SERVICE_ROLE_KEY META_APP_ID META_APP_SECRET ENCRYPTION_KEY JWT_SECRET OWNER_EMAIL CRON_SECRET; do \
		if [ -z "$$(grep ^$$var= .env.local 2>/dev/null | cut -d'=' -f2)" ]; then \
			echo "$(RED)❌ $$var manquant dans .env.local$(NC)"; \
		else \
			echo "$(GREEN)✅ $$var configuré$(NC)"; \
		fi; \
	done

# Logs
logs:vercel: ## Voir logs Vercel (dernier déploiement)
	$(VERCEL) logs --follow

logs:supabase: ## Voir logs Supabase (nécessite CLI connecté)
	$(SUPABASE) logs -f

# =============================================================================
# CI/CD LOCAL (simulation)
# =============================================================================

ci: check test build ## Pipeline CI complète locale
	@echo "$(GREEN)✅ Pipeline CI réussie !$(NC)"

pre-commit: lint type-check test ## Pré-commit checks
	@echo "$(GREEN)✅ Pré-commit checks passés !$(NC)"