'use client'

import * as React from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui'
import {
  MessageSquare,
  ChevronDown,
  ChevronUp,
  Search,
  Facebook,
  Instagram,
  Calendar,
  Users,
  Shield,
  Lock,
  ArrowRight,
  Zap,
  Globe,
  CheckCircle,
  HelpCircle,
  Mail,
  Phone,
  MapPin,
} from 'lucide-react'
import { cn } from '@/lib/utils'

const faqs = [
  {
    category: 'Démarrage',
    questions: [
      {
        question: 'Comment créer mon compte ComManage ?',
        answer: 'Cliquez sur "Créer un compte gratuitement" en haut à droite, renseignez votre email, choisissez un mot de passe et validez. Vous accédez immédiatement à la plateforme en mode découverte, sans configuration Meta requise.',
      },
      {
        question: 'Ai-je besoin d\'un compte Meta pour tester la plateforme ?',
        answer: 'Non. Le mode découverte vous permet d\'explorer toutes les fonctionnalités (calendrier, messagerie, CRM, automatisations, statistiques) avec des données d\'exemple, sans connecter vos comptes Facebook ou Instagram.',
      },
      {
        question: 'Combien de temps dure le mode découverte ?',
        answer: 'Le mode découverte est illimité dans le temps. Vous pouvez tester la plateforme aussi longtemps que vous le souhaitez avant de connecter vos vrais comptes Meta.',
      },
      {
        question: 'Comment connecter mes comptes Facebook et Instagram ?',
        answer: 'Depuis votre tableau de bord, cliquez sur "Connecter Facebook" ou "Connecter Instagram". Vous serez redirigé vers l\'authentification officielle Meta (OAuth). Une fois autorisé, vos Pages et comptes apparaissent automatiquement dans ComManage.',
      },
    ],
  },
  {
    category: 'Fonctionnalités',
    questions: [
      {
        question: 'Puis-je programmer des publications à l\'avance ?',
        answer: 'Oui, le calendrier éditorial vous permet de programmer vos posts jours, semaines ou mois à l\'avance. Vous choisissez la date, l\'heure, le fuseau horaire, et pouvez définir des récurrences (quotidien, hebdomadaire, mensuel).',
      },
      {
        question: 'La publication sur Facebook et Instagram est-elle simultanée ?',
        answer: 'Absolument. Lors de la création d\'un post, sélectionnez "Facebook", "Instagram" ou "Les deux". ComManage adapte automatiquement le format (texte, hashtags, médias) aux spécificités de chaque plateforme.',
      },
      {
        question: 'Comment fonctionne la messagerie unifiée ?',
        answer: 'Tous vos commentaires publics et messages privés (Facebook Messenger, Instagram Direct) sont centralisés dans une seule boîte de réception. Vous pouvez filtrer par plateforme, compte, statut, et répondre sans quitter ComManage.',
      },
      {
        question: 'Le CRM prospects est-il inclus ?',
        answer: 'Oui. Capturez automatiquement des prospects depuis les groupes Facebook, commentaires et messages. Chaque fiche prospect contient : coordonnées, entreprise, historique d\'échanges, notes, tags, score et pipeline visuel.',
      },
      {
        question: 'Puis-je rechercher des groupes Facebook pertinents ?',
        answer: 'Oui, l\'outil de recherche de groupes permet de trouver des communautés par mots-clés, localisation, catégorie, taille et taux d\'engagement. Un score de pertinence vous aide à prioriser.',
      },
      {
        question: 'Les automatisations sont-elles flexibles ?',
        answer: 'Vous créez des règles "SI déclencheur ALORS action". Déclencheurs : horaire, nouveau commentaire, nouveau message, nouvelle mention, webhook. Actions : publier, programmer, répondre, créer prospect, notifier, générer rapport.',
      },
    ],
  },
  {
    category: 'Équipe & Permissions',
    questions: [
      {
        question: 'Combien de membres d\'équipe puis-je inviter ?',
        answer: 'Selon votre rôle : Propriétaire (jusqu\'à 20), Admin (jusqu\'à 10), Utilisateur (jusqu\'à 5). Chaque membre reçoit un rôle (Admin, Utilisateur) avec des permissions granulaires personnalisables par fonctionnalité.',
      },
      {
        question: 'Comment gérer les permissions de mon équipe ?',
        answer: 'Depuis Paramètres > Équipe, vous définissez pour chaque membre : connexions autorisées, publication, programmation, messagerie, CRM, groupes, statistiques, automatisations, et limites de comptes/posts.',
      },
      {
        question: 'Puis-je voir qui a fait quoi et quand ?',
        answer: 'Oui, les journaux d\'activité (Paramètres > Sécurité > Journaux) tracent toutes les actions : connexions, publications, modifications, suppressions, changements de permissions. Filtres par date, utilisateur, action.',
      },
    ],
  },
  {
    category: 'Sécurité & Données',
    questions: [
      {
        question: 'Mes accès et identifiants sont-ils sécurisés ?',
        answer: 'Tous vos accès sont protégés par une sécurité maximale avant stockage. Seuls les services autorisés peuvent les utiliser pour publier en votre nom. Aucune information sensible n\'est accessible en clair.',
      },
      {
        question: 'ComManage est-il conforme au RGPD ?',
        answer: 'Oui. Nous appliquons : minimisation des données, droit à l\'oubli (suppression complète sous 30 jours), export facile de vos données, consentement explicite, accord de traitement des données disponible sur simple demande.',
      },
      {
        question: 'Où sont hébergées mes données ?',
        answer: 'Nos serveurs sont hébergés en France et en Europe. Vos données ne quittent jamais l\'Espace Économique Européen. Infrastructure certifiée aux standards de sécurité les plus élevés.',
      },
      {
        question: 'Que se passe-t-il si je supprime mon compte ?',
        answer: 'Votre compte et toutes vos données (publications, prospects, messages, statistiques, tokens) sont définitivement supprimés sous 30 jours. Un email de confirmation vous est envoyé. Cette action est irréversible.',
      },
    ],
  },
  {
    category: 'Facturation & Abonnement',
    questions: [
      {
        question: 'Y a-t-il une version gratuite ?',
        answer: 'Oui, le mode découverte est gratuit et illimité dans le temps pour tester la plateforme. Pour connecter vos vrais comptes Meta et utiliser la plateforme en production, différents plans sont disponibles (nous contacter pour les détails).',
      },
      {
        question: 'Comment fonctionne la facturation ?',
        answer: 'Facturation mensuelle ou annuelle (2 mois offerts sur l\'annuel). Paiement par carte bancaire (Stripe) ou virement (entreprises). Factures disponibles dans Paramètres > Facturation. Annulation possible à tout moment.',
      },
      {
        question: 'Puis-je changer de plan en cours de mois ?',
        answer: 'Oui, upgrade immédiat avec facturation au prorata. Downgrade effectif à la prochaine date de facturation. Aucune perte de données lors du changement.',
      },
    ],
  },
  {
    category: 'Support & Aide',
    questions: [
      {
        question: 'Comment contacter le support ?',
        answer: 'Email : support@commanage.fr (réponse sous 24h ouvrées). Chat intégré dans la plateforme (icône bulle en bas à droite). Documentation complète sur /docs. Webinaires d\'onboarding hebdomadaires.',
      },
      {
        question: 'Proposez-vous de l\'onboarding ?',
        answer: 'Oui, session d\'onboarding gratuite de 30 min visio pour les nouveaux comptes (configuration comptes Meta, invitation équipe, premières automatisations). Réservation depuis votre tableau de bord.',
      },
      {
        question: 'Y a-t-il une API publique ?',
        answer: 'Une API REST est disponible sur les plans Entreprise. Documentation OpenAPI, webhooks, rate limiting généreux. Contactez-nous pour l\'accès et l\'accompagnement technique.',
      },
    ],
  },
]

export default function FAQPage() {
  const [searchQuery, setSearchQuery] = React.useState('')
  const [openIndex, setOpenIndex] = React.useState<number | null>(null)

  const filteredFAQs = React.useMemo(() => {
    if (!searchQuery) return faqs
    return faqs.map(cat => ({
      ...cat,
      questions: cat.questions.filter(q =>
        q.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
        q.answer.toLowerCase().includes(searchQuery.toLowerCase())
      )
    })).filter(cat => cat.questions.length > 0)
  }, [searchQuery])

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
              <Link href="/features" className="hidden sm:block text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
                Fonctionnalités
              </Link>
              <Link href="/about" className="hidden sm:block text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
                À propos
              </Link>
              <Link href="/faq" className="hidden sm:block text-sm font-medium text-primary hover:text-primary transition-colors">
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
            <HelpCircle className="h-4 w-4" />
            <span>Réponses à vos questions</span>
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-foreground mb-6">
            Questions <span className="bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent">fréquentes</span>
          </h1>
          <p className="text-lg text-muted-foreground mb-10 max-w-2xl mx-auto">
            Vous ne trouvez pas votre réponse ? Notre équipe est là pour vous aider.
          </p>

          {/* Search */}
          <div className="max-w-xl mx-auto">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
              <input
                type="search"
                placeholder="Rechercher une question..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-12 pl-12 pr-4 py-3 text-base rounded-xl border bg-background outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Categories */}
      <section className="pb-24">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          {filteredFAQs.map((category, catIndex) => (
            <div key={category.category} className="mb-12">
              <h2 className="text-xl font-bold text-foreground mb-6 flex items-center gap-2">
                <span className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                  <HelpCircle className="h-4 w-4" />
                </span>
                {category.category}
              </h2>
              <div className="space-y-3 border rounded-xl overflow-hidden bg-card">
                {category.questions.map((faq, qIndex) => (
                  <div key={`${catIndex}-${qIndex}`} className="border-t first:border-t-0">
                    <button
                      onClick={() => setOpenIndex(openIndex === qIndex + catIndex * 100 ? null : qIndex + catIndex * 100)}
                      className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 hover:bg-accent transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                      aria-expanded={openIndex === qIndex + catIndex * 100}
                    >
                      <span className="font-medium text-foreground pr-8">{faq.question}</span>
                      {openIndex === qIndex + catIndex * 100 ? (
                        <ChevronUp className="h-5 w-5 text-muted-foreground flex-shrink-0" />
                      ) : (
                        <ChevronDown className="h-5 w-5 text-muted-foreground flex-shrink-0" />
                      )}
                    </button>
                    {openIndex === qIndex + catIndex * 100 && (
                      <div className="px-6 pb-6 text-muted-foreground leading-relaxed animate-in fade-in-0 duration-200">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}

          {searchQuery && filteredFAQs.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              <HelpCircle className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>Aucune question ne correspond à votre recherche.</p>
              <p className="mt-2">Essayez avec d'autres mots-clés ou <Link href="/contact" className="text-primary hover:underline">contactez-nous</Link>.</p>
            </div>
          )}
        </div>
      </section>

      {/* CTA Support */}
      <section className="py-24 bg-primary text-primary-foreground">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-3 gap-8 items-center">
            <div className="md:col-span-2">
              <h2 className="text-3xl font-bold tracking-tight mb-4">
                Vous ne trouvez pas votre réponse ?
              </h2>
              <p className="text-lg text-primary-foreground/80">
                Notre équipe support vous répond personnellement sous 24h ouvrées.
                Pas de bot, pas de ticket automatique : un vrai humain vous aide.
              </p>
            </div>
            <div className="text-center md:text-right">
              <Link href="/contact">
                <Button size="xl" variant="secondary" className="gap-2">
                  <Mail className="h-5 w-5" />
                  Contacter le support
                </Button>
              </Link>
              <p className="mt-3 text-sm text-primary-foreground/70">
                Réponse garantie sous 24h ouvrées
              </p>
            </div>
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