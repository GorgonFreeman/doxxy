import type { PayloadRequest } from 'payload'

import type { Page } from '@/payload-types'

export type PagePathSource = {
  id: string | number
  slug: string
  parent?: number | { id: number | string } | null
}

export async function buildPathSegmentsForPage(args: {
  page: PagePathSource
  req: PayloadRequest
}): Promise<string[]> {
  const { req } = args
  const segments: string[] = []
  const seen = new Set<string | number>()

  let cur: PagePathSource | null = args.page

  while (cur) {
    if (seen.has(cur.id)) {
      break
    }
    seen.add(cur.id)
    segments.unshift(cur.slug)

    const parentRef: PagePathSource['parent'] = cur.parent
    if (!parentRef) {
      break
    }

    const parentId: string | number =
      typeof parentRef === 'object' ? parentRef.id : parentRef

    const parent = (await req.payload.findByID({
      collection: 'pages',
      id: parentId,
      depth: 0,
      req,
    })) as Page

    cur = {
      id: parent.id,
      slug: parent.slug,
      parent: parent.parent as PagePathSource['parent'],
    }
  }

  return segments
}

export function pathFromSegments(segments: string[]): string {
  if (!segments.length) {
    return '/docs'
  }
  return `/docs/${ segments.join('/') }`
}
