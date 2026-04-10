#!/usr/bin/env bash
# Deploy Doxxy to Cloud Run: Cloud Build (Dockerfile) + push to gcr.io + deploy.
#
# Required in .env: GCP_PROJECT_ID, secrets (see .env.example).
# Optional in .env: CLOUDSQL_INSTANCE (e.g. my-project:us-central1:my-instance) for --add-cloudsql-instances.
#
# Optional shell exports (defaults in parentheses): CLOUD_RUN_MEMORY (2Gi), CLOUD_RUN_TIMEOUT (900s),
# CLOUD_RUN_MIN_INSTANCES (0), CLOUD_RUN_MAX_INSTANCES (10).
#
#   npm run deploy:gcp

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "${ROOT_DIR}"

node "${ROOT_DIR}/scripts/sync-cloud-env-from-dotenv.mjs"

IFS=$'\t' read -r _ENV_PROJECT _ENV_REGION _ENV_SERVICE _ENV_REPO < <(node "${ROOT_DIR}/scripts/read-gcp-deploy-from-dotenv.mjs")

PROJECT_ID="${GCP_PROJECT_ID:-${_ENV_PROJECT}}"
REGION="${GCP_REGION:-${_ENV_REGION}}"
SERVICE="${SERVICE_NAME:-${_ENV_SERVICE}}"
REPO="${AR_REPOSITORY:-${_ENV_REPO}}"
TAG="${TAG:-$(git rev-parse --short HEAD 2>/dev/null || echo latest)}"
IMAGE="gcr.io/${PROJECT_ID}/${REPO}:${TAG}"
ENV_FILE="${ENV_VARS_FILE:-${ROOT_DIR}/deploy/cloud-run.env.yaml}"

CLOUDSQL_INSTANCE="$(node "${ROOT_DIR}/scripts/dotenv-value.mjs" CLOUDSQL_INSTANCE 2>/dev/null || true)"

if [[ ! -f "${ENV_FILE}" ]]; then
  echo "Missing ${ENV_FILE} — run: npm run env:sync-cloud"
  exit 1
fi

if [[ -z "${PROJECT_ID}" ]]; then
  echo "Set GCP_PROJECT_ID in .env (or export it before deploy)"
  exit 1
fi

gcloud config set project "${PROJECT_ID}"

_SERVICES=(run.googleapis.com cloudbuild.googleapis.com containerregistry.googleapis.com)
if [[ -n "${CLOUDSQL_INSTANCE}" ]]; then
  _SERVICES+=(sqladmin.googleapis.com)
fi
gcloud services enable "${_SERVICES[@]}" --project "${PROJECT_ID}"

gcloud builds submit \
  --project "${PROJECT_ID}" \
  --tag="${IMAGE}" \
  "${ROOT_DIR}"

_RUN_OPTS=(
  --project "${PROJECT_ID}"
  --image="${IMAGE}"
  --region="${REGION}"
  --platform=managed
  --allow-unauthenticated
  --port=3000
  --memory="${CLOUD_RUN_MEMORY:-2Gi}"
  --timeout="${CLOUD_RUN_TIMEOUT:-900}"
  --min-instances="${CLOUD_RUN_MIN_INSTANCES:-0}"
  --max-instances="${CLOUD_RUN_MAX_INSTANCES:-10}"
  --env-vars-file="${ENV_FILE}"
)

if [[ -n "${CLOUDSQL_INSTANCE}" ]]; then
  _RUN_OPTS+=(--add-cloudsql-instances="${CLOUDSQL_INSTANCE}")
fi

gcloud run deploy "${SERVICE}" "${_RUN_OPTS[@]}"

echo "Deployed ${SERVICE} (${IMAGE})"
