import { createMiddlewareClient } from '@supabase/auth-helpers-nextjs'
import { NextResponse, type NextRequest } from 'next/server'
import { PUBLIC_ROUTES, PROTECTED_ROUTES, ADMIN_ROUTES, OWNER_ROUTES } from '@/lib/constants'
import { getOwnerId } from '@/lib/auth'

const DEMO_MODE = process.env.NEXT_PUBLIC_DEMO_MODE === 'true'

// Demo mode: simple session check via cookie
async function getDemoSession(request: NextRequest) {
  const sessionId = request.cookies.get('demo_session')?.value
  if (!sessionId) return null

  // In demo mode, we trust the session cookie (validated by API route)
  // We just need to verify it exists - the API will handle validation
  return { user: { id: 'demo-user', email: 'demo@example.com' } }
}

async function getDemoProfile(userId: string) {
  // In demo mode, return a default USER profile
  return {
    role: 'USER',
    status: 'USER',
    is_owner: false,
  }
}

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  })

  const { pathname } = request.nextUrl

  // Check if route is public
  const isPublicRoute = PUBLIC_ROUTES.some(route =>
    pathname === route || pathname.startsWith(route + '/')
  )

  // Check if route is protected
  const isProtectedRoute = PROTECTED_ROUTES.some(route =>
    pathname === route || pathname.startsWith(route + '/')
  )

  // Check if route is admin only
  const isAdminRoute = ADMIN_ROUTES.some(route =>
    pathname === route || pathname.startsWith(route + '/')
  )

  // Check if route is owner only
  const isOwnerRoute = OWNER_ROUTES.some(route =>
    pathname === route || pathname.startsWith(route + '/')
  )

  // Get session based on mode
  let session = null
  let profile = null

  if (DEMO_MODE) {
    // Demo mode: check demo session cookie
    const demoSession = await getDemoSession(request)
    if (demoSession) {
      session = demoSession
      profile = await getDemoProfile(demoSession.user.id)
    }
  } else {
    // Production mode: use Supabase
    const supabase = createMiddlewareClient({ req: request, res: response })
    const { data: { session: supabaseSession } } = await supabase.auth.getSession()
    session = supabaseSession

    if (session) {
      // Get profile for role checking
      const { data: profileData } = await supabase
        .from('profiles')
        .select('role, status, is_owner')
        .eq('user_id', session.user.id)
        .single()
      profile = profileData
    }
  }

  // Redirect to login if accessing protected route without session
  if (isProtectedRoute && !session) {
    const redirectUrl = new URL('/auth/login', request.url)
    redirectUrl.searchParams.set('redirect', pathname)
    return NextResponse.redirect(redirectUrl)
  }

  // If user has session, check role-based access
  if (session && profile) {
    // Check admin routes
    if (isAdminRoute) {
      if (profile.role !== 'ADMIN' && profile.role !== 'OWNER' && !profile.is_owner) {
        return NextResponse.redirect(new URL('/dashboard', request.url))
      }
    }

    // Check owner routes
    if (isOwnerRoute) {
      if (DEMO_MODE) {
        // In demo mode, allow access to owner routes for demo
        // In production, check against actual owner
      } else {
        const ownerId = await getOwnerId()
        if (session.user.id !== ownerId) {
          return NextResponse.redirect(new URL('/dashboard', request.url))
        }
      }
    }

    // Check if user is pending, suspended, or rejected
    // Allow access to pending page for pending users
    if (profile.status === 'PENDING' && pathname !== '/auth/pending') {
      return NextResponse.redirect(new URL('/auth/pending', request.url))
    }

    // Redirect suspended users
    if (profile.status === 'SUSPENDED' && pathname !== '/auth/suspended') {
      return NextResponse.redirect(new URL('/auth/suspended', request.url))
    }

    // Redirect rejected users
    if (profile.status === 'REJECTED' && pathname !== '/auth/rejected') {
      return NextResponse.redirect(new URL('/auth/rejected', request.url))
    }
  }

  // Redirect authenticated users away from auth pages (except pending/suspended/rejected)
  if (session && pathname.startsWith('/auth/')) {
    const isSpecialAuthPage = ['/auth/pending', '/auth/suspended', '/auth/rejected'].some(p => pathname.startsWith(p))

    if (!isSpecialAuthPage) {
      return NextResponse.redirect(new URL('/dashboard', request.url))
    }
  }

  return response
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     * - api routes (handled separately)
     */
    '/((?!_next/static|_next/image|favicon.ico|public|api).*)',
  ],
}