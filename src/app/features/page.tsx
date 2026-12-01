'use client'

import * as React from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui'
import {
  MessageSquare,
  Facebook,
  Instagram,
  Calendar,
  BarChart3,
  Users,
  Shield,
  CheckCircle,
  ArrowRight,
  Zap,
  Globe,
  Target,
  Clock,
  Layers,
  Lock,
  Star,
  Heart,
  FileText,
  UserPlus,
  Settings,
  Search,
  Bell,
  Send,
  Edit3,
  Filter,
  Download,
  Share2,
  Layers as LayersIcon,
  Grid,
  List,
  MapPin,
  Tag,
  MessageCircle,
  Repeat,
  ArrowUpRight,
  RefreshCw,
  Zap as ZapIcon,
} from 'lucide-react'
import { cn } from '@/lib/utils'

const featureCategories = [
  {
    category: 'Gestion des comptes',
    icon: LayersIcon,
    features: [
      {
        name: 'Connexion Meta OAuth',
        description: 'Connexion sécurisée et officielle via Facebook Login et Instagram Basic Display API.',
        icon: Lock,
        badge: 'Sécurisé',
      },
      {
        name: 'Multi-comptes Facebook',
        description: 'Gérez jusqu\'à 20 Pages Facebook depuis un seul tableau de bord.',
        icon: Facebook,
        badge: 'Illimité',
      },
      {
        name: 'Multi-comptes Instagram',
        description: 'Connectez vos comptes Business et Creator Instagram simultanément.',
        icon: Instagram,
        badge: 'Business/Creator',
      },
      {
        name: 'Sélection de compte par défaut',
        description: 'Définissez vos comptes principaux pour une publication plus rapide.',
        icon: Target,
        badge: 'Productivité',
      },
    ],
  },
  {
    category: 'Publication & Planification',
    icon: Calendar,
    features: [
      {
        name: 'Calendrier éditorial unifié',
        description: 'Vue mensuelle, hebdomadaire et quotidienne avec glisser-déposer pour réorganiser vos posts.',
        icon: Calendar,
        badge: 'Visuel',
      },
      {
        name: 'Programmation avancée',
        description: 'Programmez vos publications à l\'avance avec fuseau horaire, récurrence et file d\'attente.',
        icon: Clock,
        badge: 'Automatisé',
      },
      {
        name: 'Publication multi-plateformes',
        description: 'Publiez simultanément sur Facebook et Instagram avec adaptation automatique du format.',
        icon: Share2,
        badge: 'Cross-posting',
      },
      {
        name: 'Gestion des médias',
        description: 'Bibliothèque centrale avec redimensionnement automatique, filigrane et optimisation.',
        icon: FileText,
        badge: 'Optimisé',
      },
      {
        name: 'Brouillons collaboratifs',
        description: 'Créez, partagez et validez vos brouillons en équipe avant publication.',
        icon: Edit3,
        badge: 'Équipe',
      },
      {
        name: 'Hashtags & Mentions',
        description: 'Bibliothèque de hashtags prédéfinis, suggestions contextuelles et mentions automatiques.',
        icon: Tag,
        badge: 'Intelligent',
      },
    ],
  },
  {
    category: 'Messagerie & Engagement',
    icon: MessageCircle,
    features: [
      {
        name: 'Boîte de réception unifiée',
        description: 'Centralisez tous vos commentaires et messages privés Facebook & Instagram en un seul endroit.',
        icon: MessageSquare,
        badge: 'Unifié',
      },
      {
        name: 'Réponses rapides',
        description: 'Créez des modèles de réponse pour les questions fréquentes et gagnez du temps.',
        icon: Send,
        badge: 'Productivité',
      },
      {
        name: 'Filtrage intelligent',
        description: 'Filtrez par plateforme, compte, statut (lu/non lu), priorité et date.',
        icon: Filter,
        badge: 'Organisé',
      },
      {
        name: 'Attribution d\'équipe',
        description: 'Assignez les conversations à vos collaborateurs avec notifications.',
        icon: Users,
        badge: 'Collaboratif',
      },
    ],
  },
  {
    category: 'CRM & Prospection',
    icon: UserPlus,
    features: [
      {
        name: 'Capture de prospects',
        description: 'Importez automatiquement les profils depuis groupes, commentaires et messages.',
        icon: Search,
        badge: 'Automatisé',
      },
      {
        name: 'Fiches prospects détaillées',
        description: 'Informations complètes : coordonnées, entreprise, historique, notes, tags, score.',
        icon: FileText,
        badge: 'Complet',
      },
      {
        name: 'Pipeline commercial',
        description: 'Suivez vos prospects dans un pipeline visuel : Nouveau → À contacter → Client.',
        icon: Target,
        badge: 'Visuel',
      },
      {
        name: 'Rappels & Suivis',
        description: 'Programmez des rappels automatiques pour ne jamais rater une relance.',
        icon: Bell,
        badge: 'Proactif',
      },
      {
        name: 'Export CRM',
        description: 'Exportez vos données prospects en CSV/Excel pour votre outil commercial.',
        icon: Download,
        badge: 'Portable',
      },
    ],
  },
  {
    category: 'Groupes & Communauté',
    icon: Users,
    features: [
      {
        name: 'Recherche de groupes',
        description: 'Trouvez les groupes pertinents par mots-clés, localisation, catégorie et taille.',
        icon: Search,
        badge: 'Ciblé',
      },
      {
        name: 'Analyse de pertinence',
        description: 'Score de pertinence automatique basé sur l\'activité et la démographie.',
        icon: BarChart3,
        badge: 'Data-driven',
      },
      {
        name: 'Surveillance d\'opportunités',
        description: 'Détectez les posts à fort engagement, questions, demandes de recommandation.',
        icon: ZapIcon,
        badge: 'Temps réel',
      },
      {
        name: 'Gestion des adhésions',
        description: 'Suivez vos demandes d\'adhésion, statuts et interactions dans les groupes.',
        icon: UserPlus,
        badge: 'Organisé',
      },
    ],
  },
  {
    category: 'Analytics & Rapports',
    icon: BarChart3,
    features: [
      {
        name: 'Tableau de bord unifié',
        description: 'Vue d\'ensemble cross-plateformes : portée, engagement, abonnés, clics.',
        icon: LayersIcon,
        badge: 'Global',
      },
      {
        name: 'Top publications',
        description: 'Identifiez vos meilleurs contenus par plateforme, période et type de média.',
        icon: Star,
        badge: 'Insights',
      },
      {
        name: 'Croissance audience',
        description: 'Suivez l\'évolution de vos abonnés : gains, pertes, taux de croissance net.',
        icon: ArrowUpRight,
        badge: 'Tendance',
      },
      {
        name: 'Rapports automatisés',
        description: 'Générez et recevez des rapports hebdomadaires/mensuels par email.',
        icon: RefreshCw,
        badge: 'Automatisé',
      },
      {
        name: 'Export données',
        description: 'Téléchargez vos statistiques brutes en CSV pour analyse approfondie.',
        icon: Download,
        badge: 'Flexible',
      },
    ],
  },
  {
    category: 'Automatisations',
    icon: ZapIcon,
    features: [
      {
        name: 'Règles conditionnelles',
        description: 'Créez des workflows : SI déclencheur ALORS action (publication, message, tag, etc.).',
        icon: ZapIcon,
        badge: 'Puissant',
      },
      {
        name: 'Déclencheurs multiples',
        description: 'Horaire, webhook, nouvel abonné, commentaire, mention, message entrant.',
        icon: Bell,
        badge: 'Flexible',
      },
      {
        name: 'Actions variées',
        description: 'Publier, programmer, répondre, créer prospect, notifier, générer rapport.',
        icon: Send,
        badge: 'Complet',
      },
      {
        name: 'Historique & Logs',
        description: 'Suivez l\'exécution de chaque automatisation avec détails et gestion d\'erreurs.',
        icon: FileText,
        badge: 'Transparent',
      },
    ],
  },
  {
    category: 'Équipe & Sécurité',
    icon: Shield,
    features: [
      {
        name: 'Rôles granulaires',
        description: 'Propriétaire, Admin, Utilisateur avec permissions personnalisables par fonctionnalité.',
        icon: Shield,
        badge: 'RBAC',
      },
      {
        name: 'Invitation d\'équipe',
        description: 'Invitez vos collaborateurs par email avec rôle et permissions prédéfinis.',
        icon: UserPlus,
        badge: 'Simple',
      },
      {
        name: 'Journaux d\'activité',
        description: 'Traçabilité complète : connexions, publications, modifications, suppressions.',
        icon: FileText,
        badge: 'Audit',
      },
      {
        name: 'Protection avancée de vos données',
        description: 'Tous vos accès et identifiants sont protégés par une sécurité maximale avant stockage.',
        icon: Lock,
        badge: 'Sécurisé',
      },
      {
        name: 'Conformité RGPD',
        description: 'Droit à l\'oubli, portabilité de vos données, consentement explicite, accord de traitement disponible.',
        icon: Shield,
        badge: 'Conforme',
      },
    ],
  },
]

export default function FeaturesPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-background/95 backdrop-blur border-b">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center gap-2">
              <Link href="/" className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
                  <MessageSquare className="h-5 w-5 text-primary-foreground" />
                </div>
                <span className="font-bold text-xl">ComManage</span>
              </Link>
            </div>
            <div className="flex items-center gap-4">
              <Link href="/features" className="hidden sm:block text-sm font-medium text-primary hover:text-primary transition-colors">
                Fonctionnalités
              </Link>
              <Link href="/about" className="hidden sm:block text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
                À propos
              </Link>
              <Link href="/faq" className="hidden sm:block text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
                FAQ
              </Link>
              <Link href="/contact" className="hidden sm:block text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
                Contact
              </Link>
              <Link href="/auth/login" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
                Connexion
              </Link>
              <Link href="/auth/register">
                <Button>Créer un compte gratuitement</Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-32 pb-16 lg:pt-48 lg:pb-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary mb-6">
            <Zap className="h-4 w-4" />
            <span>Plus de 50 fonctionnalités pour votre succès social</span>
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-foreground mb-6">
            Toutes les <span className="bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent">fonctionnalités</span> pour gérer vos réseaux
          </h1>
          <p className="text-lg sm:text-xl text-muted-foreground max-w-3xl mx-auto">
            Une plateforme complète conçue par l'équipe ComManage pour répondre aux besoins réels des gestionnaires de communautés,
            entrepreneurs et agences. Chaque outil a été pensé pour vous faire gagner du temps.
          </p>
        </div>
      </section>

      {/* Feature Categories */}
      <section className="pb-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {featureCategories.map((category, catIndex) => (
            <div key={category.category} className="mb-24">
              <div className="flex items-center gap-3 mb-12">
                <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                  <category.icon className="h-6 w-6" />
                </div>
                <div>
                  <h2 className="text-3xl font-bold tracking-tight">{category.category}</h2>
                  <p className="text-muted-foreground">{category.features.length} fonctionnalités disponibles</p>
                </div>
              </div>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {category.features.map((feature, featIndex) => (
                  <div
                    key={`${catIndex}-${featIndex}`}
                    className="group p-6 rounded-xl border bg-card transition-all duration-300 hover:shadow-lg hover:-translate-y-1"
                  >
                    <div className="flex items-start gap-3">
                      <div className="h-12 w-12 rounded-lg flex items-center justify-center flex-shrink-0 bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                        <feature.icon className="h-5 w-5" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="text-lg font-semibold">{feature.name}</h3>
                          <span className="px-2 py-0.5 text-xs font-medium bg-primary/10 text-primary rounded-full">
                            {feature.badge}
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground">{feature.description}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 bg-primary text-primary-foreground">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">
              Prêt à découvrir toutes ces fonctionnalités ?
            </h2>
            <p className="text-lg text-primary-foreground/80 mb-8">
              Créez votre compte gratuitement et accédez immédiatement à la plateforme complète.
            </p>
            <Link href="/auth/register">
              <Button size="xl" variant="secondary" className="gap-2">
                <Zap className="h-5 w-5" />
                Créer mon compte gratuit
                <ArrowRight className="h-5 w-5" />
              </Button>
            </Link>
            <p className="mt-4 text-sm text-primary-foreground/70">
              Aucune carte de crédit · Accès immédiat · Mode découverte inclus
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-12 bg-muted/30">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Link href="/" className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
                    <MessageSquare className="h-5 w-5 text-primary-foreground" />
                  </div>
                  <span className="font-bold text-xl">ComManage</span>
                </Link>
              </div>
              <p className="text-sm text-muted-foreground">
                La plateforme professionnelle pour gérer vos Pages Facebook et comptes Instagram simplement.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Produit</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link href="/features" className="hover:text-foreground transition-colors">Fonctionnalités</Link></li>
                <li><Link href="/faq" className="hover:text-foreground transition-colors">FAQ</Link></li>
                <li><Link href="/contact" className="hover:text-foreground transition-colors">Support</Link></li>
                <li><Link href="/changelog" className="hover:text-foreground transition-colors">Nouveautés</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Entreprise</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link href="/about" className="hover:text-foreground transition-colors">À propos de nous</Link></li>
                <li><Link href="/blog" className="hover:text-foreground transition-colors">Blog & conseils</Link></li>
                <li><Link href="/careers" className="hover:text-foreground transition-colors">Rejoindre l'équipe</Link></li>
                <li><Link href="/contact" className="hover:text-foreground transition-colors">Nous contacter</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Légal</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link href="/privacy" className="hover:text-foreground transition-colors">Politique de confidentialité</Link></li>
                <li><Link href="/terms" className="hover:text-foreground transition-colors">Conditions d'utilisation</Link></li>
                <li><Link href="/legal" className="hover:text-foreground transition-colors">Mentions légales</Link></li>
                <li><Link href="/cookies" className="hover:text-foreground transition-colors">Gestion des cookies</Link></li>
              </ul>
            </div>
          </div>
          <div className="mt-8 pt-8 border-t text-center text-sm text-muted-foreground">
            <p>© 2026 ComManage. Tous droits réservés.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}