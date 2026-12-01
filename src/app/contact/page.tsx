'use client'

import * as React from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui'
import { Input } from '@/components/ui'
import { Label } from '@/components/ui'
import { Textarea } from '@/components/ui'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import {
  MessageSquare,
  Mail,
  MapPin,
  Phone,
  Clock,
  Send,
  CheckCircle,
  AlertCircle,
  Loader2,
  MessageCircle,
  Heart,
} from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

const contactSchema = z.object({
  firstName: z.string().min(2, 'Le prénom doit contenir au moins 2 caractères'),
  lastName: z.string().min(2, 'Le nom doit contenir au moins 2 caractères'),
  email: z.string().email('Email invalide'),
  company: z.string().optional(),
  subject: z.enum(['support', 'sales', 'partnership', 'press', 'other'], {
    required_error: 'Veuillez sélectionner un sujet',
  }),
  message: z.string().min(20, 'Le message doit contenir au moins 20 caractères').max(5000),
  consent: z.boolean().refine(val => val === true, 'Vous devez accepter la politique de confidentialité'),
})

type ContactForm = z.infer<typeof contactSchema>

const contactInfo = [
  {
    icon: Mail,
    title: 'Email',
    items: [
      { label: 'Support technique', value: 'support@commanage.fr' },
      { label: 'Commercial & Partenariats', value: 'hello@commanage.fr' },
      { label: 'Presse & Médias', value: 'press@commanage.fr' },
      { label: 'RGPD / DPO', value: 'dpo@commanage.fr' },
    ],
  },
  {
    icon: MapPin,
    title: 'Adresse',
    items: [
      { label: 'Siège social', value: '12 Rue de la Paix, 75002 Paris, France' },
      { label: 'Bureaux', value: 'Station F, 5 Parvis Alan Turing, 75013 Paris' },
    ],
  },
  {
    icon: Clock,
    title: 'Horaires',
    items: [
      { label: 'Support email', value: 'Lun-Ven 9h-18h (réponse sous 24h ouvrées)' },
      { label: 'Chat intégré', value: 'Lun-Ven 9h-17h (dans l\'application)' },
      { label: 'Onboarding visio', value: 'Sur rendez-vous, gratuit pour nouveaux clients' },
    ],
  },
]

export default function ContactPage() {
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [submitStatus, setSubmitStatus] = React.useState<'idle' | 'success' | 'error'>('idle')

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactForm>({
    resolver: zodResolver(contactSchema),
  })

  const subjectLabels: Record<string, string> = {
    support: 'Support technique',
    sales: 'Commercial / Devis',
    partnership: 'Partenariat / Intégration',
    press: 'Presse / Médias',
    other: 'Autre',
  }

  const onSubmit = async (data: ContactForm) => {
    setIsSubmitting(true)
    setSubmitStatus('idle')

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      const result = await res.json()

      if (!result.success) {
        throw new Error(result.error || 'Erreur lors de l\'envoi')
      }

      setSubmitStatus('success')
      toast.success('Message envoyé avec succès ! Nous vous répondrons sous 24h ouvrées.')
      reset()
    } catch (error) {
      setSubmitStatus('error')
      toast.error(error instanceof Error ? error.message : 'Erreur lors de l\'envoi. Veuillez réessayer ou nous écrire à support@commanage.fr')
    } finally {
      setIsSubmitting(false)
    }
  }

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
              <Link href="/faq" className="hidden sm:block text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
                FAQ
              </Link>
              <Link href="/contact" className="hidden sm:block text-sm font-medium text-primary hover:text-primary transition-colors">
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
          <div className="grid lg:grid-cols-2 gap-12 items-start">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary mb-6">
                <Heart className="h-4 w-4" />
                <span>Nous adorons discuter avec vous</span>
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-foreground mb-6">
                Contactez <span className="bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent">notre équipe</span>
              </h1>
              <p className="text-lg text-muted-foreground mb-8 max-w-xl">
                Une question, un besoin spécifique, une suggestion ? Notre équipe vous répond personnellement.
                Pas de bot, pas de ticket automatique : un vrai humain vous aide.
              </p>

              <div className="space-y-4">
                <div className="flex items-center gap-3 p-4 rounded-xl bg-card border">
                  <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                    <CheckCircle className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-medium">Réponse garantie sous 24h ouvrées</p>
                    <p className="text-sm text-muted-foreground">Du lundi au vendredi, 9h-18h</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-4 rounded-xl bg-card border">
                  <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                    <MessageCircle className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-medium">Chat intégré dans l'application</p>
                    <p className="text-sm text-muted-foreground">Disponible une fois connecté</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-4 rounded-xl bg-card border">
                  <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                    <Heart className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-medium">Onboarding gratuit en visio</p>
                    <p className="text-sm text-muted-foreground">30 min pour bien démarrer</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Contact Form */}
            <div className="relative">
              <div className="bg-card border rounded-2xl p-6 sm:p-8 shadow-lg">
                {submitStatus === 'success' ? (
                  <div className="text-center py-12">
                    <div className="h-16 w-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
                      <CheckCircle className="h-8 w-8 text-green-600" />
                    </div>
                    <h3 className="text-2xl font-bold mb-2">Message envoyé !</h3>
                    <p className="text-muted-foreground mb-6">
                      Merci pour votre message. Notre équipe vous répondra sous 24h ouvrées à l'adresse <strong>{'votre@email.com'}</strong>.
                    </p>
                    <Button onClick={() => setSubmitStatus('idle')} variant="outline">
                      Envoyer un autre message
                    </Button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                    <h2 className="text-2xl font-bold text-center mb-2">Nous écrire</h2>
                    <p className="text-center text-muted-foreground mb-6">Réponse sous 24h ouvrées garantie</p>

                    <div className="grid sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <Label htmlFor="firstName">Prénom *</Label>
                        <Input
                          id="firstName"
                          placeholder="Votre prénom"
                          {...register('firstName')}
                          error={errors.firstName?.message}
                          disabled={isSubmitting}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="lastName">Nom *</Label>
                        <Input
                          id="lastName"
                          placeholder="Votre nom"
                          {...register('lastName')}
                          error={errors.lastName?.message}
                          disabled={isSubmitting}
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="email">Email professionnel *</Label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="email"
                          type="email"
                          placeholder="vous@entreprise.fr"
                          className="pl-10"
                          {...register('email')}
                          error={errors.email?.message}
                          disabled={isSubmitting}
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="company">Entreprise (optionnel)</Label>
                      <Input
                        id="company"
                        placeholder="Nom de votre entreprise"
                        {...register('company')}
                        disabled={isSubmitting}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="subject">Sujet *</Label>
                      <select
                        id="subject"
                        {...register('subject')}
                        className="w-full h-10 px-3 rounded-md border border-input bg-background outline-none focus:ring-2 focus:ring-ring"
                        disabled={isSubmitting}
                      >
                        <option value="">Sélectionnez un sujet</option>
                        <option value="support">Support technique</option>
                        <option value="sales">Commercial / Devis</option>
                        <option value="partnership">Partenariat / Intégration</option>
                        <option value="press">Presse / Médias</option>
                        <option value="other">Autre</option>
                      </select>
                      {errors.subject && (
                        <p className="text-sm text-destructive">{errors.subject.message}</p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="message">Message *</Label>
                      <Textarea
                        id="message"
                        placeholder="Décrivez votre besoin, votre question ou votre suggestion..."
                        className="min-h-[120px]"
                        {...register('message')}
                        error={errors.message?.message}
                        disabled={isSubmitting}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="flex items-start gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          {...register('consent')}
                          className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary mt-0.5"
                        />
                        <span className="text-sm text-muted-foreground">
                          J\'accepte la <Link href="/privacy" className="text-primary hover:underline">politique de confidentialité</Link> et que mes données soient utilisées pour me recontacter *
                        </span>
                      </label>
                      {errors.consent && (
                        <p className="text-sm text-destructive">{errors.consent.message}</p>
                      )}
                    </div>

                    <Button type="submit" className="w-full" size="lg" loading={isSubmitting}>
                      {isSubmitting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                      <Send className="h-4 w-4 mr-2" />
                      Envoyer le message
                    </Button>

                    <p className="text-center text-xs text-muted-foreground">
                      Vos données ne sont jamais vendues ni partagées. Protection totale selon les normes européennes.
                    </p>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Info */}
      <section className="py-24 bg-muted/50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">
              Autres <span className="bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent">moyens de contact</span>
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Choisissez le canal qui vous convient le mieux. Nous sommes disponibles sur tous les fronts.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {contactInfo.map((info) => (
              <div key={info.title} className="p-6 rounded-xl border bg-card hover:shadow-lg transition-shadow">
                <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary mb-4">
                  <info.icon className="h-6 w-6" />
                </div>
                <h3 className="text-xl font-semibold mb-4">{info.title}</h3>
                <ul className="space-y-3">
                  {info.items.map((item) => (
                    <li key={item.label} className="flex flex-col gap-1">
                      <span className="font-medium">{item.label}</span>
                      <span className="text-sm text-muted-foreground">{item.value}</span>
                    </li>
                  ))}
                </ul>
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
              Créez votre compte gratuitement et découvrez pourquoi nos utilisateurs nous font confiance.
            </p>
            <Link href="/auth/register">
              <Button size="xl" variant="secondary" className="gap-2">
                <MessageSquare className="h-5 w-5" />
                Créer mon compte gratuit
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