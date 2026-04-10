/**
 * Prints one tab-separated line for bash `read` in deploy-cloud-run.sh:
 * project_id, region, service_name, ar_repository
 * Parsed from repo-root `.env` (no shell `source` — safe with bcrypt hashes).
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { parse } from 'dotenv'

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
const envPath = path.join(root, '.env')

if (!fs.existsSync(envPath)) {
  console.error('read-gcp-deploy-from-dotenv: missing .env')
  process.exit(1)
}

const all = parse(fs.readFileSync(envPath, 'utf8'))

const project = (all.GCP_PROJECT_ID || '').trim()
const region = (all.GCP_REGION || '').trim() || 'us-central1'
const service = (all.SERVICE_NAME || '').trim() || 'doxxy'
const repo = (all.AR_REPOSITORY || '').trim() || 'doxxy'

if (!project) {
  console.error('read-gcp-deploy-from-dotenv: set GCP_PROJECT_ID in .env')
  process.exit(1)
}

// Trailing newline required: bash `read` exits non‑zero on macOS otherwise.
process.stdout.write(`${ [project, region, service, repo].join('\t') }\n`)
