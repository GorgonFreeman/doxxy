import type { SerializedEditorState } from 'lexical'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import config from '@payload-config'
import { getPayload } from 'payload'
import React from 'react'

import { DocRichText } from '@/components/DocRichText'
import {
  findPublishedPageBySegments,
  listPublishedRootPages,
  type PublishedPageSummary,
} from '@/lib/pages/queries'

export const dynamic = 'force-dynamic'

export default async function DocsPage({ params }: { params: Promise<{ slug?: string[] }> }) {
  const { slug: slugParts } = await params
  const segments = slugParts ?? []

  const payloadConfig = await config
  const payload = await getPayload({ config: payloadConfig })

  if (segments.length === 0) {
    const home = await findPublishedPageBySegments({ payload, segments: [] })
    if (home) {
      return (
        <article className="docArticle">
          <h1>{home.title}</h1>
          <DocRichText data={ home.content as SerializedEditorState } />
        </article>
      )
    }

    const roots = await listPublishedRootPages(payload)
    const list = roots.docs as PublishedPageSummary[]

    return (
      <div className="docArticle">
        <h1>Documentation</h1>
        <p className="docLead">
          Add a published top-level page with slug <code>home</code> to show content here, or open a page
          below.
        </p>
        {list.length === 0 ? (
          <p className="docMuted">No published pages yet. Sign in to the admin to create one.</p>
        ) : (
          <ul className="docIndex">
            {list.map((p) => (
              <li key={ String(p.id) }>
                <Link href={ `/docs/${ p.slug }` }>{p.title}</Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    )
  }

  const page = await findPublishedPageBySegments({ payload, segments })
  if (!page) {
    notFound()
  }

  return (
    <article className="docArticle">
      <h1>{page.title}</h1>
      <DocRichText data={ page.content as SerializedEditorState } />
    </article>
  )
}
