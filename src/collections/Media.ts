import type { CollectionConfig } from 'payload'

/**
 * Uploads: use GCS when `GCS_BUCKET` is set (see payload.config).
 * `read`: public so doc pages can render images for readers who are not Payload users.
 * Keep the bucket non-listable; use long random filenames. Set `GCS_MEDIA_PUBLIC=false` for private
 * objects + signed URLs (requires additional frontend work for the docs site).
 */
export const Media: CollectionConfig = {
  slug: 'media',
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      required: true,
    },
  ],
  upload: true,
}
