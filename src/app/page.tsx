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
  Music,
  Bot,
  Mail,
  Sparkles,
} from 'lucide-react'
import { cn } from '@/lib/utils'

const features = [
  {
    icon: Facebook,
    title: 'Gestion Facebook complète',
    description: 'Connectez vos Pages officielles, publiez, programmez et analysez vos performances depuis une interface unique et intuitive.',
    color: 'text-blue-600',
    bgColor: 'bg-blue-50 dark:bg-blue-900/20',
  },
  {
    icon: Instagram,
    title: 'Gestion Instagram Business',
    description: 'Gérez vos comptes Business et Creator, publiez Reels, carrousels, stories avec prévisualisation en temps réel.',
    color: 'text-pink-600',
    bgColor: 'bg-pink-50 dark:bg-pink-900/20',
  },
  {
    icon: Music,
    title: 'Gestion TikTok',
    description: 'Connectez vos comptes TikTok, publiez vidéos et carrousels, analysez vos statistiques et gérez vos contenus viraux.',
    color: 'text-red-600',
    bgColor: 'bg-red-50 dark:bg-red-900/20',
  },
  {
    icon: Calendar,
    title: 'Calendrier éditorial unifié',
    description: 'Visualisez toutes vos publications Facebook, Instagram et TikTok sur un calendrier commun avec glisser-déposer intuitif.',
    color: 'text-green-600',
    bgColor: 'bg-green-50 dark:bg-green-900/20',
  },
  {
    icon: Mail,
    title: 'Boîte de réception unifiée',
    description: 'Centralisez tous vos messages Facebook, Instagram, TikTok et formulaires de contact dans une seule interface.',
    color: 'text-cyan-600',
    bgColor: 'bg-cyan-50 dark:bg-cyan-900/20',
  },
  {
    icon: Bot,
    title: 'IA Auto-réponse & Assistant',
    description: 'Configurez des réponses automatiques intelligentes, analysez le sentiment, générez du contenu avec l\'IA.',
    color: 'text-violet-600',
    bgColor: 'bg-violet-50 dark:bg-violet-900/20',
  },
  {
    icon: Users,
    title: 'CRM & Gestion prospects',
    description: 'Centralisez vos prospects depuis les groupes, commentaires et messages. Qualifiez et suivez chaque opportunité.',
    color: 'text-orange-600',
    bgColor: 'bg-orange-50 dark:bg-orange-900/20',
  },
  {
    icon: BarChart3,
    title: 'Analytics & Rapports cross-plateformes',
    description: 'Tableau de bord unifié avec métriques Facebook, Instagram, TikTok, top publications, croissance et rapports automatisés.',
    color: 'text-indigo-600',
    bgColor: 'bg-indigo-50 dark:bg-indigo-900/20',
  },
  {
    icon: Zap,
    title: 'Automatisations intelligentes',
    description: 'Créez des règles pour publier, répondre, qualifier automatiquement. Gagnez du temps sur les tâches répétitives.',
    color: 'text-purple-600',
    bgColor: 'bg-purple-50 dark:bg-purple-900/20',
  },
]

const benefits = [
  { icon: CheckCircle, text: 'Connexion officielle Meta OAuth (Facebook & Instagram) + TikTok Login Kit' },
  { icon: CheckCircle, text: 'Tokens chiffrés côté serveur (AES-256-GCM)' },
  { icon: CheckCircle, text: 'Contrôle d\'accès granulaire par utilisateur (OWNER, ADMIN, USER)' },
  { icon: CheckCircle, text: 'Propriétaire unique avec administration complète' },
  { icon: CheckCircle, text: 'Mode découverte sans configuration requise' },
  { icon: CheckCircle, text: 'Hébergement sécurisé et conforme RGPD' },
  { icon: CheckCircle, text: 'IA intégrée : auto-réponse, génération contenu, analyse sentiment' },
  { icon: CheckCircle, text: 'Boîte de réception unifiée multi-plateformes' },
  { icon: CheckCircle, text: 'Calendrier éditorial partagé avec glisser-déposer' },
]

const testimonials = [
  {
    name: 'Marie Dubois',
    role: 'Fondatrice, Studio Créatif',
    avatar: 'MD',
    content: 'ComManage a transformé notre façon de gérer les réseaux sociaux de nos clients. Nous gagnons 15h par semaine sur la planification.',
    rating: 5,
  },
  {
    name: 'Thomas Martin',
    role: 'Directeur Marketing, E-commerce',
    avatar: 'TM',
    content: 'L\'interface est intuitive, l\'équipe support réactive. Nos publications sont maintenant cohérentes sur Facebook et Instagram.',
    rating: 5,
  },
  {
    name: 'Sophie Laurent',
    role: 'Community Manager Freelance',
    avatar: 'SL',
    content: 'Le calendrier unifié est un game-changer. Je gère 8 comptes clients sans me perdre. Le mode découverte m\'a convaincu immédiatement.',
    rating: 5,
  },
]

export default function HomePage() {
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
              <Link href="/blog" className="hidden sm:block text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
                Blog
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

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary mb-6">
              <Sparkles className="h-4 w-4" />
              <span>Nouveau : TikTok + IA Auto-réponse + Inbox unifiée + Calendrier unifié</span>
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-foreground mb-6">
              Gérez <span className="bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent">Facebook & Instagram</span> simplement
            </h1>
            <p className="text-lg sm:text-xl text-muted-foreground mb-10 max-w-2xl mx-auto">
              La plateforme professionnelle pour créer, programmer, analyser et développer votre présence sociale.
              Notre équipe vous accompagne à chaque étape.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/auth/register">
                <Button size="xl" className="gap-2">
                  <Zap className="h-5 w-5" />
                  Créer mon compte gratuit
                  <ArrowRight className="h-5 w-5" />
                </Button>
              </Link>
              <Link href="/features">
                <Button size="xl" variant="outline" className="gap-2">
                  <Globe className="h-5 w-5" />
                  Découvrir la plateforme
                </Button>
              </Link>
            </div>
            <p className="mt-6 text-sm text-muted-foreground">
              Aucune carte de crédit requise · Configuration en 2 minutes · Annulable à tout moment
            </p>
          </div>

          {/* Hero Visual */}
          <div className="mt-16 relative" id="demo">
            <div className="relative mx-auto max-w-5xl">
              <div className="aspect-video rounded-xl bg-gradient-to-br from-primary/10 to-purple-100 dark:from-primary/20 dark:to-purple-900/20 border border-border overflow-hidden relative">
                {/* Mock dashboard preview */}
                <div className="absolute inset-0 p-6">
                  <div className="flex h-full items-center justify-center">
                    <div className="text-center text-muted-foreground">
                      <MessageSquare className="h-16 w-16 mx-auto mb-4 opacity-50" />
                      <p className="text-lg">Aperçu du tableau de bord ComManage</p>
                      <p className="text-sm mt-2">Interface temps réel avec vos données Facebook & Instagram</p>
                    </div>
                  </div>
                </div>
                {/* Floating cards */}
                <div className="absolute top-4 right-4 w-64 bg-white/90 dark:bg-gray-800/90 backdrop-blur rounded-lg border shadow-lg p-4 animate-pulse">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="h-8 w-8 rounded-full bg-blue-100 dark:bg-blue-900/30" />
                    <div className="flex-1">
                      <div className="h-4 w-3/4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
                      <div className="h-3 w-1/2 bg-gray-200 dark:bg-gray-700 rounded animate-pulse mt-1" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="h-3 w-full bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
                    <div className="h-3 w-3/4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
                    <div className="h-3 w-1/2 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
                  </div>
                </div>
                <div className="absolute bottom-4 left-4 w-56 bg-white/90 dark:bg-gray-800/90 backdrop-blur rounded-lg border shadow-lg p-4" style={{ animationDelay: '0.5s' }}>
                  <div className="flex items-center gap-2 mb-3">
                    <div className="h-8 w-8 rounded-full bg-pink-100 dark:bg-pink-900/30" />
                    <div className="flex-1">
                      <div className="h-4 w-3/4 bg-gray-200 dark:bg-gray-700 rounded" />
                      <div className="h-3 w-1/2 bg-gray-200 dark:bg-gray-700 rounded mt-1" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="h-3 w-full bg-gray-200 dark:bg-gray-700 rounded" />
                    <div className="h-3 w-3/4 bg-gray-200 dark:bg-gray-700 rounded" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trust Indicators */}
      <section className="py-16 border-y">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-8 text-center">
            <div>
              <div className="text-3xl font-bold text-primary">100%</div>
              <div className="text-sm text-muted-foreground">API Meta officielles</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-primary">AES-256</div>
              <div className="text-sm text-muted-foreground">Chiffrement tokens</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-primary">RGPD</div>
              <div className="text-sm text-muted-foreground">Conforme</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-primary">99.9%</div>
              <div className="text-sm text-muted-foreground">Disponibilité</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-primary">Gratuit</div>
              <div className="text-sm text-muted-foreground">Pour commencer</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-primary">2 min</div>
              <div className="text-sm text-muted-foreground">Installation</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24" id="features">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">
              Tout ce dont vous avez besoin pour <span className="bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent">réussir sur les réseaux</span>
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Des fonctionnalités puissantes conçues pour les gestionnaires de communautés, entrepreneurs et agences.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature) => (
              <div
                key={feature.title}
                className={cn(
                  'group p-6 rounded-xl border bg-card transition-all duration-300 hover:shadow-lg hover:-translate-y-1',
                  feature.bgColor
                )}
              >
                <div className={cn('h-12 w-12 rounded-lg flex items-center justify-center mb-4', feature.color)}>
                  <feature.icon className="h-6 w-6" />
                </div>
                <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="py-24 bg-muted/50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">
              Pourquoi choisir <span className="bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent">ComManage</span> ?
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Construit avec les meilleures pratiques de sécurité et d\'expérience utilisateur par notre équipe.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {benefits.map((benefit, index) => (
              <div key={index} className="flex items-start gap-3 p-4 rounded-lg bg-card border">
                <div className={cn('h-10 w-10 rounded-lg flex items-center justify-center flex-shrink-0 text-green-600 bg-green-50 dark:bg-green-900/20')}>
                  <benefit.icon className="h-5 w-5" />
                </div>
                <p className="text-sm text-foreground">{benefit.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">
              Ils nous font <span className="bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent">confiance</span>
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Découvrez ce que nos utilisateurs disent de leur expérience avec ComManage.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((testimonial) => (
              <div key={testimonial.name} className="p-6 rounded-xl border bg-card hover:shadow-lg transition-shadow">
                <div className="flex gap-1 mb-4">
                  {Array.from({ length: testimonial.rating }).map((_, i) => (
                    <Star key={i} className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <p className="text-muted-foreground mb-6">"{testimonial.content}"</p>
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold">
                    {testimonial.avatar}
                  </div>
                  <div>
                    <p className="font-medium">{testimonial.name}</p>
                    <p className="text-sm text-muted-foreground">{testimonial.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 bg-primary text-primary-foreground">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">
              Prêt à simplifier votre gestion sociale ?
            </h2>
            <p className="text-lg text-primary-foreground/80 mb-8">
              Rejoignez des centaines de professionnels qui gagnent du temps chaque semaine avec ComManage.
            </p>
            <Link href="/auth/register">
              <Button size="xl" variant="secondary" className="gap-2">
                <Zap className="h-5 w-5" />
                Créer mon compte gratuit
                <ArrowRight className="h-5 w-5" />
              </Button>
            </Link>
            <p className="mt-4 text-sm text-primary-foreground/70">
              Inclut le mode découverte complet · Aucune configuration Meta requise pour tester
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
                Notre équipe vous accompagne au quotidien.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Produit</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link href="/features" className="hover:text-foreground transition-colors">Fonctionnalités</Link></li>
                <li><Link href="/faq" className="hover:text-foreground transition-colors">FAQ</Link></li>
                <li><Link href="/contact" className="hover:text-foreground transition-colors">Support</Link></li>
                <li><Link href="/changelog" className="hover:text-foreground transition-colors">Nouveautés</Link></li>
                <li><Link href="/tiktok" className="hover:text-foreground transition-colors">TikTok</Link></li>
                <li><Link href="/chat" className="hover:text-foreground transition-colors">Assistant IA</Link></li>
                <li><Link href="/automations" className="hover:text-foreground transition-colors">Automatisations</Link></li>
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
            <p>© 2024 ComManage. Tous droits réservés.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}