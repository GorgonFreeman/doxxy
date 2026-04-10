import { cookies } from 'next/headers.js'
import { NextResponse } from 'next/server'

import { DOCS_SESSION_COOKIE, isDocsPasswordConfigured, verifyDocsSessionToken } from '@/lib/docs-auth/session'
import { getMeiliClient, MEILISEARCH_PAGES_INDEX } from '@/lib/search/meilisearchClient'

async function isSearchAllowed(): Promise<boolean> {
  if (!isDocsPasswordConfigured()) {
    return true
  }
  const jar = await cookies()
  const token = jar.get(DOCS_SESSION_COOKIE)?.value
  if (!token) {
    return false
  }
  return verifyDocsSessionToken(token)
}

export async function GET(req: Request) {
  if (!(await isSearchAllowed())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { searchParams } = new URL(req.url)
  const q = searchParams.get('q')?.trim()
  if (!q) {
    return NextResponse.json({ hits: [] })
  }

  const client = getMeiliClient()
  if (!client) {
    return NextResponse.json(
      { error: 'Search is not configured (set MEILISEARCH_HOST).' },
      { status: 503 },
    )
  }

  const result = await client.index(MEILISEARCH_PAGES_INDEX).search(q, {
    limit: 20,
    attributesToHighlight: ['title', 'content'],
  })

  return NextResponse.json({
    hits: result.hits.map((hit: Record<string, unknown>) => ({
      id: hit.id,
      title: hit.title,
      slugSegments: hit.slugSegments,
    })),
  })
}
