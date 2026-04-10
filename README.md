# doxxy

Docs platform instead of Notion. Publicly available at a url but requires a password.

## Features

- Optional password gate. If password provided in .env, then when deployed, routes all traffic through a password page, not exposing any of the docs unless authenticated. Store authentication only for the session, compare it with a hash of the password, can be done locally on client.
- Uses Markdown or MDX.
- Allows using collapsibles, callouts, links, and other things that Notion offers. Basically Notion when it comes to features around syntax and modules.
- Deployable to Google Cloud.
- Allows even non-technical users to make pages in a CMS with a WYSIWYG editor. CMS should be open-source, headless (Payload?).
- Has nested pages structure, hierarchical navigation, etc. like Notion
- Has good search with typo tolerance

# Composed README

Docs platform (Notion-style editing via Payload + Lexical) with an optional 
password gate, nested pages, and typo-tolerant search (Meilisearch). Same Next.
js app serves the CMS admin and the docs site—content is not rendered on public 
routes until the reader session cookie is issued.

## MVP stack

- **Next.js 16** + **Payload 3** (PostgreSQL)
- **Lexical** rich text: tables, blockquote, lists, links, uploads, slash menu (Payload defaults) plus **callouts**, **toggles** (`details`), **embeds** (YouTube / Vimeo), and **code blocks**
- **Meilisearch** for search (optional; published pages only, same gate as docs)
- **Cloud Run**: `Dockerfile` + `next.config` `output: 'standalone'`; deploy pushes to **`gcr.io/$GCP_PROJECT_ID/$AR_REPOSITORY`** via Cloud Build

## Hybrid content

- **CMS**: primary authoring in `/admin` (create an admin user on first run).
- **Git / MDX**: add markdown or MDX under `content/` in a follow-up (folder reserved for that workflow).

## Local development

1. Copy env: `cp .env.example .env` and set `PAYLOAD_SECRET` / `DOCS_SESSION_SECRET` (≥ 32 characters).
2. Start Postgres + Meilisearch: `docker compose up -d`
3. Install & run: `npm install && npm run dev`
4. Open `http://localhost:3000/admin` and create your admin account.
5. Create **Pages** (published). Optional: top-level slug `home` becomes the body at `/docs`.

### Optional password gate

Set `DOCS_PASSWORD_HASH` to a **bcrypt** hash. Readers hit `/login` first; the app sets an **httpOnly** JWT cookie. Without the hash, docs are public.

### Search

With `MEILISEARCH_HOST` set, publishing a page updates the `pages` index. The sidebar search box calls `/api/search`, which returns 401 until the reader is past the gate (when the gate is enabled).

## Production notes (GCP / Cloud Run)

- **Postgres**: set **`CLOUD_DATABASE_URL`** in `.env` (synced as `DATABASE_URL` on Cloud Run). For **Cloud SQL** with the Auth Proxy connector, also set **`CLOUDSQL_INSTANCE`** to `PROJECT_ID:REGION:INSTANCE` so deploy passes `--add-cloudsql-instances`. Grant the Cloud Run service account **Cloud SQL Client** on the instance.
- **Meilisearch**: run it somewhere reachable from Cloud Run (separate service, VM, or Meilisearch Cloud) and set **`MEILISEARCH_HOST`** / **`MEILISEARCH_API_KEY`**. After a fresh Meili or bulk content change, run **`npm run search:reindex`** against a DB that has the same data (local with proxy or a one-off job).
- **Schema**: first deploy can use **`DATABASE_PUSH=true`** once if you accept auto-push; for ongoing changes prefer **`DATABASE_PUSH=false`** and run **`npm run db:migrate`** (Payload migrations in `src/migrations/`) before or as part of release.
- **Media (GCS)**: set **`GCS_BUCKET`** (and optional **`GCS_PROJECT_ID`**, **`GCS_MEDIA_PUBLIC`**) in `.env`; sync includes these keys. Grant the default Cloud Run runtime service account **Storage Object Admin** (or a custom role) on that bucket.
- Set **`DOCS_SESSION_SECRET`** and **`PAYLOAD_SECRET`** to strong values (≥ 32 characters); `npm run env:sync-cloud` enforces this.

### Deploy to Google Cloud Run

Set **`GCP_PROJECT_ID`** (and optionally **`GCP_REGION`**, **`SERVICE_NAME`**, **`AR_REPOSITORY`**) in repo-root **`.env`**. **`npm run env:sync-cloud`** transposes app secrets into gitignored **`deploy/cloud-run.env.yaml`** for `gcloud run deploy`.

1. Install and log in: [Google Cloud SDK](https://cloud.google.com/sdk/docs/install), then `gcloud auth login`.
2. In `.env`, set **`GCP_PROJECT_ID`**, **`CLOUD_DATABASE_URL`** for Cloud SQL / production Postgres, plus `PAYLOAD_SECRET`, `DOCS_SESSION_SECRET`, etc.
3. Deploy (sync + Artifact Registry + Cloud Build + Cloud Run):

```bash
npm run deploy:gcp
```

`deploy:gcp` runs `env:sync-cloud` first. Override `.env` values for one shot with shell exports: `GCP_PROJECT_ID`, `GCP_REGION`, `SERVICE_NAME`, `AR_REPOSITORY`, `TAG`, or `ENV_VARS_FILE`.

For **Cloud SQL**, set **`CLOUDSQL_INSTANCE`** in `.env`; `scripts/deploy-cloud-run.sh` adds **`--add-cloudsql-instances`**. Use a **`CLOUD_DATABASE_URL`** that matches the [Unix socket or private IP pattern](https://cloud.google.com/sql/docs/postgres/connect-run) for your setup.

## Scripts

| Script                 | Purpose                |
| ---------------------- | ---------------------- |
| `npm run dev`          | Next + Payload dev     |
| `npm run build`        | Production build       |
| `npm run start`        | `next start`           |
| `npm run db:migrate`   | Run Payload Postgres migrations |
| `npm run search:reindex` | Rebuild Meilisearch index for all published pages (needs DB + Meili env) |
| `npm run generate:types` | Regenerate `payload-types.ts` |
| `npm run generate:importmap` | Regenerate Payload import map |
| `npm run env:sync-cloud` | `.env` → `deploy/cloud-run.env.yaml` |
| `npm run deploy:gcp` | Cloud Build + Cloud Run deploy |
