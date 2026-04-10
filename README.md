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
- **Cloud Run**: `Dockerfile` + `next.config` `output: 'standalone'`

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

- Run against **Cloud SQL for PostgreSQL**; set `DATABASE_URL`.
- Run **Meilisearch** (Cloud Run service, Compute Engine VM, or Meilisearch Cloud) and set `MEILISEARCH_*`.
- Prefer `DATABASE_PUSH=false` after initial schema migration; use Payload migrations for long-lived environments.
- Set `DOCS_SESSION_SECRET` and `PAYLOAD_SECRET` to strong values.

### Deploy to Google Cloud Run

1. Install and log in: [Google Cloud SDK](https://cloud.google.com/sdk/docs/install), then `gcloud auth login` and `gcloud config set project YOUR_PROJECT_ID`.
2. Copy `deploy/cloud-run.env.yaml.example` to `deploy/cloud-run.env.yaml` (this file is gitignored) and set production `DATABASE_URL`, `PAYLOAD_SECRET`, `DOCS_SESSION_SECRET`, optional `DOCS_PASSWORD_HASH`, and optional Meilisearch variables.
3. Deploy (Artifact Registry + Cloud Build + Cloud Run):

```bash
export GCP_PROJECT_ID=your-gcp-project-id
npm run deploy:gcp
```

Optional environment overrides: `GCP_REGION` (default `us-central1`), `SERVICE_NAME` (default `doxxy`), `AR_REPOSITORY` (default `doxxy`), `TAG` (default short git SHA), `ENV_VARS_FILE` (path to your env YAML if not `deploy/cloud-run.env.yaml`).

For **Cloud SQL**, attach the instance to the service (for example `--add-cloudsql-instances=PROJECT:REGION:INSTANCE` on `gcloud run deploy`) and use a `DATABASE_URL` that matches Google’s Unix socket or private IP pattern. You can edit the final `gcloud run deploy` invocation in `scripts/deploy-cloud-run.sh` after the first successful deploy.

## Scripts

| Script                 | Purpose                |
| ---------------------- | ---------------------- |
| `npm run dev`          | Next + Payload dev     |
| `npm run build`        | Production build       |
| `npm run start`        | `next start`           |
| `npm run generate:types` | Regenerate `payload-types.ts` |
| `npm run generate:importmap` | Regenerate Payload import map |
