import type { Payload, Where } from 'payload'

export type PublishedPageSummary = {
  id: string | number
  title: string
  slug: string
  parent?: number | string | null
  navOrder?: number | null
  content?: unknown
}

export async function findPublishedPageBySegments(args: {
  payload: Payload
  segments: string[]
}): Promise<PublishedPageSummary | null> {
  const { payload, segments } = args

  if (segments.length === 0) {
    const home = await payload.find({
      collection: 'pages',
      where: {
        and: [
          { status: { equals: 'published' } },
          { slug: { equals: 'home' } },
          { parent: { exists: false } },
        ],
      },
      limit: 1,
      overrideAccess: true,
    })
    return (home.docs[0] as PublishedPageSummary | undefined) ?? null
  }

  let parentId: number | string | null = null
  let last: PublishedPageSummary | null = null

  for (const seg of segments) {
    const where: Where =
      parentId === null
        ? {
            and: [
              { status: { equals: 'published' } },
              { slug: { equals: seg } },
              { parent: { exists: false } },
            ],
          }
        : {
            and: [
              { status: { equals: 'published' } },
              { slug: { equals: seg } },
              { parent: { equals: parentId } },
            ],
          }

    const res = await payload.find({
      collection: 'pages',
      where,
      limit: 1,
      overrideAccess: true,
    })
    const doc = res.docs[0] as PublishedPageSummary | undefined
    if (!doc) {
      return null
    }
    last = doc
    parentId = doc.id
  }

  return last
}

export async function listPublishedRootPages(payload: Payload) {
  return payload.find({
    collection: 'pages',
    where: {
      and: [{ status: { equals: 'published' } }, { parent: { exists: false } }],
    },
    sort: 'navOrder',
    limit: 200,
    overrideAccess: true,
  })
}

export async function listAllPublishedPages(payload: Payload) {
  return payload.find({
    collection: 'pages',
    where: { status: { equals: 'published' } },
    sort: 'navOrder',
    limit: 500,
    depth: 0,
    overrideAccess: true,
  })
}
