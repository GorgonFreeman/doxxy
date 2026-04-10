/**
 * Print a single raw value from repo-root .env for a given key (no trailing newline).
 * Usage: CLOUDSQL_INSTANCE=$(node scripts/dotenv-value.mjs CLOUDSQL_INSTANCE)
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { parse } from 'dotenv'

const key = process.argv[2]
if (!key) {
  process.exit(1)
}

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
const envPath = path.join(root, '.env')
if (!fs.existsSync(envPath)) {
  process.exit(1)
}

const all = parse(fs.readFileSync(envPath, 'utf8'))
const v = all[key]
if (v == null || String(v).trim() === '') {
  process.exit(1)
}
process.stdout.write(String(v))
