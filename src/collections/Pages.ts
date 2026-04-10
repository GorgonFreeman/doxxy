import type { CollectionConfig } from 'payload'

import { pagesLexicalEditor } from '@/lexical/pagesEditor'
import { syncPageToSearch, removePageFromSearch } from '@/lib/search/syncPage'

export const Pages: CollectionConfig = {
  slug: 'pages',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', 'status', 'updatedAt'],
  },
  access: {
    read: ({ req }) => Boolean(req.user),
  },
  hooks: {
    beforeValidate: [
      async ({ data, originalDoc, operation, req }) => {
        if (!data?.slug || typeof data.slug !== 'string') {
          return data
        }
        const parentId =
          data.parent !== undefined && data.parent !== null
            ? typeof data.parent === 'object'
              ? data.parent.id
              : data.parent
            : null

        const idToExclude = operation === 'update' && originalDoc?.id ? originalDoc.id : undefined

        const siblingClause =
          parentId === null ? { parent: { exists: false } } : { parent: { equals: parentId } }

        const dup = await req.payload.find({
          collection: 'pages',
          where: {
            and: [
              siblingClause,
              { slug: { equals: data.slug } },
              ...(idToExclude ? [{ id: { not_equals: idToExclude } }] : []),
            ],
          },
          limit: 1,
          req,
        })

        if (dup.totalDocs > 0) {
          throw new Error(`Slug "${ data.slug }" is already used at this level in the tree.`)
        }

        return data
      },
    ],
    afterChange: [
      async ({ doc, req }) => {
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
      },
    ],
    afterDelete: [
      async ({ doc, req }) => {
        await removePageFromSearch({ id: String(doc.id), req })
      },
    ],
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      admin: {
        description:
          'URL segment for this page (unique among siblings). Use slug "home" for content shown at /docs when present.',
      },
    },
    {
      name: 'parent',
      type: 'relationship',
      relationTo: 'pages',
      maxDepth: 0,
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'navOrder',
      type: 'number',
      defaultValue: 0,
      admin: {
        position: 'sidebar',
        description: 'Lower sorts first among siblings.',
      },
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'draft',
      options: [
        { label: 'Draft', value: 'draft' },
        { label: 'Published', value: 'published' },
      ],
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'content',
      type: 'richText',
      required: true,
      editor: pagesLexicalEditor,
    },
  ],
}
