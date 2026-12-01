'use client'

import * as React from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui'
import {
  MessageSquare,
  Users,
  Target,
  Heart,
  Shield,
  Clock,
  Globe,
  CheckCircle,
  ArrowRight,
  Zap,
  Star,
  Award,
  Building2,
  Lightbulb,
  Handshake,
  Leaf,
} from 'lucide-react'
import { cn } from '@/lib/utils'

const team = [
  {
    name: 'Sophie Martin',
    role: 'Fondatrice & CEO',
    avatar: 'SM',
    bio: '15 ans d\'expérience dans le digital et les réseaux sociaux. Ancienne directrice marketing d\'une scale-up française.',
  },
  {
    name: 'Thomas Dubois',
    role: 'CTO & Co-fondateur',
    avatar: 'TD',
    bio: 'Ingénieur full-stack passionné d\'architecture logicielle. Expert en APIs Meta et systèmes distribués.',
  },
  {
    name: 'Marie Laurent',
    role: 'Directrice Produit',
    avatar: 'ML',
    bio: 'Spécialiste UX/UI et produit SaaS. A lancé 3 produits utilisés par des milliers d\'entreprises.',
  },
  {
    name: 'Pierre Moreau',
    role: 'Responsable Support & Succès Client',
    avatar: 'PM',
    bio: 'Expert en relation client et onboarding. Accompagne chaque utilisateur vers la réussite.',
  },
]

const values = [
  {
    icon: Heart,
    title: 'Humain d\'abord',
    description: 'Nous construisons des outils pour les personnes, pas pour les algorithmes. Chaque fonctionnalité naît d\'un vrai besoin utilisateur.',
  },
  {
    icon: Shield,
    title: 'Confiance & Sécurité',
    description: 'Vos données sont protégées par les standards les plus élevés. Chiffrement, conformité RGPD, transparence totale.',
  },
  {
    icon: Target,
    title: 'Simplicité efficace',
    description: 'Pas de complexité inutile. Nos outils font ce qu\'ils promettent, simplement. Vous vous concentrez sur votre cœur de métier.',
  },
  {
    icon: Lightbulb,
    title: 'Innovation continue',
    description: 'Nous écoutons notre communauté et faisons évoluer la plateforme chaque semaine. Vos retours guident notre roadmap.',
  },
  {
    icon: Handshake,
    title: 'Partenariat durable',
    description: 'Notre succès dépend du vôtre. Nous sommes là pour le long terme, avec un support réactif et une équipe à votre écoute.',
  },
  {
    icon: Leaf,
    title: 'Impact responsable',
    description: 'Hébergement vert, code optimisé, empreinte carbone maîtrisée. La technologie au service d\'un avenir durable.',
  },
]

const milestones = [
  { year: '2026', title: 'Lancement de ComManage', description: 'Lancement officiel de la plateforme avec mode découverte, calendrier unifié, messagerie centralisée et CRM prospects.' },
  { year: '2026', title: 'Fonctionnalités avancées', description: 'Automatisations intelligentes, analytics cross-plateformes, groupes & communautés, gestion d\'équipe complète.' },
  { year: '2026', title: 'Sécurité & Conformité', description: 'Protection avancée des données, conformité RGPD, hébergement européen, certifications sécurité.' },
  { year: '2026', title: 'Équipe & Support', description: 'Support humain réactif, onboarding gratuit, documentation complète, webinaires réguliers.' },
]

export default function AboutPage() {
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
              <Link href="/about" className="hidden sm:block text-sm font-medium text-primary hover:text-primary transition-colors">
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
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary mb-6">
                <Heart className="h-4 w-4" />
                <span>Une équipe passionnée à votre service</span>
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-foreground mb-6">
                Derrière ComManage, <span className="bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent">des humains</span>
              </h1>
              <p className="text-lg text-muted-foreground mb-8 max-w-xl">
                Nous sommes une équipe de passionnés qui avons nous-mêmes géré des dizaines de comptes sociaux.
                Nous connaissons vos défis quotidiens. C\'est pour cela que nous avons créé ComManage :
                une plateforme qui vous ressemble, simple, puissante et humaine.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link href="/auth/register">
                  <Button size="lg" className="gap-2">
                    <Zap className="h-5 w-5" />
                    Rejoindre l'aventure
                  </Button>
                </Link>
                <Link href="/contact">
                  <Button size="lg" variant="outline" className="gap-2">
                    <MessageSquare className="h-5 w-5" />
                    Nous contacter
                  </Button>
                </Link>
              </div>
            </div>
            <div className="relative">
              <div className="aspect-square rounded-2xl bg-gradient-to-br from-primary/10 to-purple-100 dark:from-primary/20 dark:to-purple-900/20 border border-border overflow-hidden relative flex items-center justify-center">
                <div className="text-center p-8">
                  <MessageSquare className="h-24 w-24 mx-auto mb-6 opacity-30" />
                  <p className="text-xl font-medium text-muted-foreground">Notre équipe au travail</p>
                  <p className="text-muted-foreground mt-2">Des passionnés qui comprennent vos enjeux</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mission */}
      <section className="py-24 bg-muted/50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">
              Notre <span className="bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent">mission</span>
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Vous aider à structurer, gérer et faciliter votre présence sur les réseaux sociaux,
              pour que vous puissiez vous concentrer sur ce qui compte vraiment : votre activité.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {values.map((value) => (
              <div key={value.title} className="p-6 rounded-xl border bg-card hover:shadow-lg transition-shadow">
                <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary mb-4">
                  <value.icon className="h-6 w-6" />
                </div>
                <h3 className="text-xl font-semibold mb-2">{value.title}</h3>
                <p className="text-muted-foreground">{value.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">
              L'<span className="bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent">équipe</span> ComManage
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Des experts complémentaires unis par une même vision : simplifier la vie des professionnels du social media.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {team.map((member) => (
              <div key={member.name} className="text-center p-6 rounded-xl border bg-card hover:shadow-lg transition-shadow">
                <div className="h-24 w-24 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-2xl mx-auto mb-4">
                  {member.avatar}
                </div>
                <h3 className="text-lg font-semibold">{member.name}</h3>
                <p className="text-sm text-primary font-medium mb-3">{member.role}</p>
                <p className="text-sm text-muted-foreground">{member.bio}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Journey */}
      <section className="py-24 bg-muted/50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">
              Notre <span className="bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent">parcours</span>
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              De l\'idée initiale à la plateforme que vous utilisez aujourd\'hui, chaque étape a été guidée par vos besoins.
            </p>
          </div>
          <div className="relative">
            <div className="absolute left-1/2 top-0 bottom-0 w-0.5 bg-primary/20" />
            <div className="space-y-12">
              {milestones.map((milestone, index) => (
                <div key={milestone.year} className="relative flex flex-col md:flex-row items-start md:items-center gap-8">
                  <div className={cn(
                    'absolute left-1/2 -translate-x-1/2 md:left-[calc(50%-12px)] z-10 w-24 h-24 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-bold text-xl flex-shrink-0',
                    index % 2 === 0 ? 'md:ml-auto' : ''
                  )}>
                    {milestone.year}
                  </div>
                  <div className={cn(
                    'w-full md:w-[calc(50%-48px)] p-6 rounded-xl border bg-card',
                    index % 2 === 0 ? 'md:ml-auto' : ''
                  )}>
                    <h3 className="text-xl font-semibold mb-2">{milestone.title}</h3>
                    <p className="text-muted-foreground">{milestone.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-24 border-y">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-4xl font-bold text-primary">500+</div>
              <div className="text-sm text-muted-foreground">Comptes gérés</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-primary">50+</div>
              <div className="text-sm text-muted-foreground">Fonctionnalités</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-primary">99.9%</div>
              <div className="text-sm text-muted-foreground">Disponibilité</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-primary">24h</div>
              <div className="text-sm text-muted-foreground">Support réponse</div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 bg-primary text-primary-foreground">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">
              Rejoignez des milliers de professionnels satisfaits
            </h2>
            <p className="text-lg text-primary-foreground/80 mb-8">
              Commencez gratuitement aujourd\'hui et découvrez pourquoi nos utilisateurs nous font confiance.
            </p>
            <Link href="/auth/register">
              <Button size="xl" variant="secondary" className="gap-2">
                <Zap className="h-5 w-5" />
                Créer mon compte gratuit
                <ArrowRight className="h-5 w-5" />
              </Button>
            </Link>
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