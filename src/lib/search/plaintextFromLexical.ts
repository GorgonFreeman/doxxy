import { convertLexicalToPlaintext } from '@payloadcms/richtext-lexical/plaintext'
import type { SerializedEditorState } from 'lexical'

type BlockFields = Record<string, unknown>

function blockPlaintext(blockType: string, fields: BlockFields): string {
  if (blockType === 'Code') {
    return String(fields.code ?? '')
  }
  if (blockType === 'callout') {
    const body = fields.body as SerializedEditorState | undefined
    return body ? lexicalToPlain(body) : ''
  }
  if (blockType === 'collapsible') {
    const label = String(fields.label ?? '')
    const content = fields.content as SerializedEditorState | undefined
    return [label, content ? lexicalToPlain(content) : ''].filter(Boolean).join('\n')
  }
  if (blockType === 'embed') {
    return [fields.title, fields.url].filter(Boolean).join(' ')
  }
  return ''
}

export function lexicalToPlain(data: SerializedEditorState | null | undefined): string {
  if (!data) {
    return ''
  }
  return convertLexicalToPlaintext({
    data,
    converters: {
      blocks: {
        Code: ({ node }) => blockPlaintext('Code', node.fields as BlockFields),
        callout: ({ node }) => blockPlaintext('callout', node.fields as BlockFields),
        collapsible: ({ node }) => blockPlaintext('collapsible', node.fields as BlockFields),
        embed: ({ node }) => blockPlaintext('embed', node.fields as BlockFields),
      },
    },
  })
}

export function pageSearchText(page: {
  title?: string | null
  content?: unknown
}): string {
  const title = page.title ?? ''
  const body = lexicalToPlain(page.content as SerializedEditorState | null)
  return `${ title }\n${ body }`.trim()
}
