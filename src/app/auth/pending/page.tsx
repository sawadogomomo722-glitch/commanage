'use client'

import * as React from 'react'
import Link from 'next/link'
import { useAuth } from '@/hooks/use-auth'
import { Button } from '@/components/ui'
import { Card, CardContent } from '@/components/ui'
import { MessageSquare, Clock, Shield, Mail, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'

export default function PendingPage() {
  const { profile, signOut } = useAuth()

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/50 px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 mb-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
              <MessageSquare className="h-6 w-6 text-primary-foreground" />
            </div>
            <span className="font-bold text-2xl">Social AI Manager</span>
          </Link>
        </div>

        <Card className="text-center">
          <CardContent className="pt-8 pb-8 px-6">
            <div className="mx-auto mb-6 h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
              <Clock className="h-8 w-8 text-primary" />
            </div>

            <h1 className="text-2xl font-bold mb-2">Compte en attente de validation</h1>
            <p className="text-muted-foreground mb-6">
              Bonjour <strong>{profile?.full_name || 'utilisateur'}</strong>, votre inscription a bien été reçue.
            </p>

            <div className="space-y-4 text-left mb-6 p-4 bg-muted/50 rounded-lg">
              <div className="flex items-start gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 flex-shrink-0">
                  <Shield className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <p className="font-medium">Validation requise</p>
                  <p className="text-sm text-muted-foreground">
                    Le propriétaire de la plateforme doit approuver votre compte avant que vous puissiez accéder aux fonctionnalités.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 flex-shrink-0">
                  <Mail className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <p className="font-medium">Notification envoyée</p>
                  <p className="text-sm text-muted-foreground">
                    Le propriétaire a reçu une notification et examinera votre demande sous peu.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 flex-shrink-0">
                  <Clock className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <p className="font-medium">Délai habituel</p>
                  <p className="text-sm text-muted-foreground">
                    La validation prend généralement moins de 24h en jour ouvré.
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <p className="text-sm text-muted-foreground">
                Email associé : <strong>{profile?.email}</strong>
              </p>
              <Button variant="outline" onClick={() => signOut()} className="w-full">
                Se déconnecter
              </Button>
            </div>
          </CardContent>
        </Card>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          Besoin d'aide ? <Link href="/contact" className="text-primary hover:underline">Contactez le support</Link>
        </p>
      </div>
    </div>
  )
}