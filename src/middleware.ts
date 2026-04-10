import { jwtVerify } from 'jose'
import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'

import { DOCS_SESSION_COOKIE } from '@/lib/docs-auth/session'

function docsGateEnabled(): boolean {
  return Boolean(process.env.DOCS_PASSWORD_HASH?.trim())
}

function sessionKey(): Uint8Array {
  return new TextEncoder().encode(process.env.DOCS_SESSION_SECRET || process.env.PAYLOAD_SECRET || '')
}

async function hasValidDocsSession(req: NextRequest): Promise<boolean> {
  const token = req.cookies.get(DOCS_SESSION_COOKIE)?.value
  if (!token) {
    return false
  }
  try {
    await jwtVerify(token, sessionKey())
    return true
  } catch {
    return false
  }
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl

  if (!docsGateEnabled()) {
    if (pathname === '/login') {
      return NextResponse.redirect(new URL('/docs', req.url))
    }
    return NextResponse.next()
  }

  if (pathname === '/login') {
    if (await hasValidDocsSession(req)) {
      return NextResponse.redirect(new URL('/docs', req.url))
    }
    return NextResponse.next()
  }

  const needsAuth =
    pathname === '/' || pathname.startsWith('/docs') || pathname === '/api/search'

  if (needsAuth && !(await hasValidDocsSession(req))) {
    if (pathname.startsWith('/api/')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    const url = req.nextUrl.clone()
    url.pathname = '/login'
    url.searchParams.set('next', `${ pathname }${ req.nextUrl.search }`)
    return NextResponse.redirect(url)
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/', '/login', '/docs', '/docs/:path*', '/api/search'],
}
