'use client'

import { createPagesBrowserClient as createBrowserClient } from '@supabase/auth-helpers-nextjs'

export function createClient() {
  return createBrowserClient()
}