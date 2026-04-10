/**
 * Run from repo root: `npm run search:reindex`
 * Requires MEILISEARCH_* in .env and DATABASE_URL (local or Cloud SQL via proxy).
 */
import 'dotenv/config'
import { getPayload } from 'payload'

import { reindexAllPublishedPages } from '../src/lib/search/reindexAll'
import config from '../src/payload.config'

async function main() {
  const payloadConfig = await config
  const payload = await getPayload({ config: payloadConfig })
  await reindexAllPublishedPages(payload)
  console.log('search:reindex finished')
  process.exit(0)
}

void main().catch((err) => {
  console.error('search:reindex failed', err)
  process.exit(1)
})
