import { pathFromSegments } from '@/lib/pages/path'

import type { PublishedPageSummary } from '@/lib/pages/queries'

export function buildNavPathLookup(pages: PublishedPageSummary[]) {
  const byId = new Map<string, PublishedPageSummary>()
  for (const p of pages) {
    byId.set(String(p.id), p)
  }

  function hrefForPage(page: PublishedPageSummary): string {
    const segments: string[] = []
    let cur: PublishedPageSummary | undefined = page
    let guard = 0
    while (cur && guard++ < 64) {
      segments.unshift(cur.slug)
      if (cur.parent == null) {
        break
      }
      cur = byId.get(String(cur.parent))
    }
    if (segments.length === 1 && segments[0] === 'home') {
      return '/docs'
    }
    return pathFromSegments(segments)
  }

  return { byId, hrefForPage }
}
