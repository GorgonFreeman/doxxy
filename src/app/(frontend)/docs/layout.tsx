import config from '@payload-config'
import { getPayload } from 'payload'
import React from 'react'

import { DocsChrome } from '@/components/DocsChrome'
import { isDocsPasswordConfigured } from '@/lib/docs-auth/session'
import { buildNavPathLookup } from '@/lib/pages/navPaths'
import type { PublishedPageSummary } from '@/lib/pages/queries'
import { listAllPublishedPages } from '@/lib/pages/queries'

export const dynamic = 'force-dynamic'

export default async function DocsLayout({ children }: { children: React.ReactNode }) {
  const payloadConfig = await config
  const payload = await getPayload({ config: payloadConfig })
  const { docs } = await listAllPublishedPages(payload)
  const pages = docs as PublishedPageSummary[]
  const { hrefForPage } = buildNavPathLookup(pages)

  return (
    <DocsChrome
      hrefForPage={ hrefForPage }
      pages={ pages }
      showLogout={ isDocsPasswordConfigured() }
    >
      {children}
    </DocsChrome>
  )
}
