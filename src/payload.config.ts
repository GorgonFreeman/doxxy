import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { gcsStorage } from '@payloadcms/storage-gcs'
import path from 'path'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'
import sharp from 'sharp'

import { Media } from './collections/Media'
import { Pages } from './collections/Pages'
import { Users } from './collections/Users'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

const isProd = process.env.NODE_ENV === 'production'

/** Dev: push schema unless DATABASE_PUSH=false. Prod: push only if DATABASE_PUSH=true (bootstrap); else use migrations. */
const dbPush =
  process.env.DATABASE_PUSH === 'true' ||
  (!isProd && process.env.DATABASE_PUSH !== 'false')

const gcsBucket = process.env.GCS_BUCKET?.trim()

const storagePlugins = gcsBucket
  ? [
      gcsStorage({
        collections: {
          media: true,
        },
        bucket: gcsBucket,
        options: {
          projectId:
            process.env.GCS_PROJECT_ID?.trim() ||
            process.env.GCP_PROJECT_ID?.trim() ||
            undefined,
        },
        acl: process.env.GCS_MEDIA_PUBLIC === 'false' ? 'Private' : 'Public',
      }),
    ]
  : []

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
  },
  collections: [Users, Media, Pages],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URL || '',
    },
    migrationDir: path.resolve(dirname, 'migrations'),
    push: dbPush,
  }),
  sharp,
  plugins: [...storagePlugins],
})
