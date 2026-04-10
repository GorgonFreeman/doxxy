import { MeiliSearch } from 'meilisearch'

const INDEX = 'pages'

export function getMeiliClient(): MeiliSearch | null {
  const host = process.env.MEILISEARCH_HOST?.trim()
  if (!host) {
    return null
  }
  const apiKey = process.env.MEILISEARCH_API_KEY ?? ''
  return new MeiliSearch({ host, apiKey })
}

export async function ensurePagesIndex(): Promise<void> {
  const client = getMeiliClient()
  if (!client) {
    return
  }
  const index = client.index(INDEX)
  await index.updateSettings({
    searchableAttributes: ['title', 'path', 'content'],
    displayedAttributes: ['id', 'title', 'path', 'slugSegments'],
  })
}

export { INDEX as MEILISEARCH_PAGES_INDEX }
