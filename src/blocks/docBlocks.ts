import { CodeBlock } from '@payloadcms/richtext-lexical'
import type { Block } from 'payload'

import { miniLexicalEditor } from '@/lexical/miniEditor'

export const calloutBlock: Block = {
  slug: 'callout',
  interfaceName: 'CalloutBlock',
  labels: { singular: 'Callout', plural: 'Callouts' },
  fields: [
    {
      name: 'tone',
      type: 'select',
      defaultValue: 'info',
      options: [
        { label: 'Info', value: 'info' },
        { label: 'Warning', value: 'warning' },
        { label: 'Error', value: 'error' },
        { label: 'Success', value: 'success' },
      ],
    },
    {
      name: 'body',
      type: 'richText',
      editor: miniLexicalEditor,
      required: true,
    },
  ],
}

export const collapsibleBlock: Block = {
  slug: 'collapsible',
  interfaceName: 'CollapsibleBlock',
  labels: { singular: 'Toggle', plural: 'Toggles' },
  fields: [
    {
      name: 'label',
      type: 'text',
      required: true,
    },
    {
      name: 'content',
      type: 'richText',
      editor: miniLexicalEditor,
      required: true,
    },
  ],
}

export const embedBlock: Block = {
  slug: 'embed',
  interfaceName: 'EmbedBlock',
  labels: { singular: 'Embed', plural: 'Embeds' },
  fields: [
    {
      name: 'url',
      type: 'text',
      required: true,
    },
    {
      name: 'title',
      type: 'text',
    },
  ],
}

export const docContentBlocks: Block[] = [CodeBlock(), calloutBlock, collapsibleBlock, embedBlock]
