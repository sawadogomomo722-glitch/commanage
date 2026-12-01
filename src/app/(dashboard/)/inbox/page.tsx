'use client'

import * as React from 'react'
import { UnifiedInbox } from '@/components/dashboard/UnifiedInbox'
import { useAuth } from '@/hooks/use-auth'

export default function InboxPage() {
  const { user } = useAuth()

  return (
    <div className="h-[calc(100vh-4rem)]">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Boîte de réception unifiée</h1>
          <p className="text-muted-foreground">Tous vos messages Facebook, Instagram, TikTok et formulaires de contact en un seul endroit</p>
        </div>
      </div>
      <UnifiedInbox userId={user?.id || ''} className="h-[calc(100vh-6rem)]" />
    </div>
  )
}