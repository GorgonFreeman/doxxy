import type { Payload, PayloadRequest } from 'payload'

import { syncPageToSearch } from '@/lib/search/syncPage'

/** Full Meilisearch rebuild for all published pages (e.g. after deploy or Meili wipe). */
export async function reindexAllPublishedPages(payload: Payload): Promise<void> {
  const req = { payload } as PayloadRequest
  const res = await payload.find({
    collection: 'pages',
    where: { status: { equals: 'published' } },
    limit: 500,
    depth: 2,
    overrideAccess: true,
  })

  for (const doc of res.docs) {
    await syncPageToSearch({
      page: {
        id: doc.id,
        slug: doc.slug,
        title: doc.title,
        status: doc.status,
        parent: doc.parent,
        content: doc.content,
      },
      req,
    })
  }
}
