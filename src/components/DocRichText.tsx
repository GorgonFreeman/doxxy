import type { SerializedEditorState } from 'lexical'
import React from 'react'
import { RichText } from '@payloadcms/richtext-lexical/react'

function embedUrlToIframeSrc(url: string): string | null {
  try {
    const u = new URL(url)
    if (u.hostname.includes('youtube.com')) {
      const v = u.searchParams.get('v')
      return v ? `https://www.youtube.com/embed/${ v }` : null
    }
    if (u.hostname === 'youtu.be') {
      const id = u.pathname.split('/').filter(Boolean)[0]
      return id ? `https://www.youtube.com/embed/${ id }` : null
    }
    if (u.hostname.includes('vimeo.com')) {
      const id = u.pathname.split('/').filter(Boolean)[0]
      return id ? `https://player.vimeo.com/video/${ id }` : null
    }
  } catch {
    return null
  }
  return null
}

const docConverters = ({ defaultConverters }: { defaultConverters: Record<string, unknown> }) => ({
  ...defaultConverters,
  blocks: {
    Code: ({
      node,
    }: {
      node: { fields: { code?: string; language?: string } }
    }) => (
      <pre className="docPre">
        <code>{node.fields.code}</code>
      </pre>
    ),
    callout: ({
      node,
    }: {
      node: { fields: { tone?: string; body?: SerializedEditorState } }
    }) => (
      <aside className={ `docCallout docCallout_${ node.fields.tone ?? 'info' }` }>
        {node.fields.body ? <DocRichText data={ node.fields.body } /> : null}
      </aside>
    ),
    collapsible: ({
      node,
    }: {
      node: { fields: { label?: string; content?: SerializedEditorState } }
    }) => (
      <details className="docDetails">
        <summary>{node.fields.label}</summary>
        <div className="docDetailsBody">
          {node.fields.content ? <DocRichText data={ node.fields.content } /> : null}
        </div>
      </details>
    ),
    embed: ({
      node,
    }: {
      node: { fields: { url: string; title?: string | null } }
    }) => {
      const src = embedUrlToIframeSrc(node.fields.url)
      if (src) {
        return (
          <div className="docEmbed">
            <iframe
              src={ src }
              title={ node.fields.title || 'Embedded content' }
              allowFullScreen
            />
          </div>
        )
      }
      return (
        <a href={ node.fields.url } className="docEmbedLink" rel="noreferrer noopener">
          {node.fields.title || node.fields.url}
        </a>
      )
    },
  },
})

export function DocRichText({ data }: { data: SerializedEditorState }) {
  return <RichText converters={ docConverters } data={ data } />
}
