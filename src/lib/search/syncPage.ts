import type { PayloadRequest } from 'payload'

import type { PagePathSource } from '@/lib/pages/path'
import { buildPathSegmentsForPage } from '@/lib/pages/path'
import { ensurePagesIndex, getMeiliClient, MEILISEARCH_PAGES_INDEX } from '@/lib/search/meilisearchClient'
import { pageSearchText } from '@/lib/search/plaintextFromLexical'

export async function syncPageToSearch(args: {
  page: PagePathSource & { title: string; status: string; content?: unknown }
  req: PayloadRequest
}): Promise<void> {
  try {
    const client = getMeiliClient()
    if (!client) {
      return
    }

    const { page, req } = args
    if (page.status !== 'published') {
      await client.index(MEILISEARCH_PAGES_INDEX).deleteDocument(String(page.id))
      return
    }

    await ensurePagesIndex()

    let pathSegments = await buildPathSegmentsForPage({ page, req })
    if (pathSegments.length === 1 && pathSegments[0] === 'home') {
      pathSegments = []
    }
    const path = pathSegments.length ? `/${ pathSegments.join('/') }` : '/'

    await client.index(MEILISEARCH_PAGES_INDEX).updateDocuments([
      {
        id: String(page.id),
        title: page.title,
        path,
        slugSegments: pathSegments,
        content: pageSearchText(page),
      },
    ])
  } catch (err) {
    console.error('doxxy: Meilisearch sync failed', err)
  }
}

export async function removePageFromSearch(args: { id: string; req: PayloadRequest }): Promise<void> {
  try {
    const client = getMeiliClient()
    if (!client) {
      return
    }
    await client.index(MEILISEARCH_PAGES_INDEX).deleteDocument(args.id)
  } catch (err) {
    console.error('doxxy: Meilisearch delete failed', err)
  }
}
