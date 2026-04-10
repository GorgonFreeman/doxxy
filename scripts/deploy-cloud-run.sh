#!/usr/bin/env bash
# Deploy Doxxy to Cloud Run: Artifact Registry + Cloud Build + Cloud Run.
# Prerequisites: gcloud CLI, billing enabled, APIs allowed.
#
# GCP project / region / service / Artifact Registry repo: repo-root `.env`
# (`GCP_PROJECT_ID`, optional `GCP_REGION`, `SERVICE_NAME`, `AR_REPOSITORY`).
# Cloud Run app env: generated from `.env` via sync (runs automatically).
#
#   npm run deploy:gcp
#
# Shell overrides (optional): GCP_PROJECT_ID, GCP_REGION, SERVICE_NAME, AR_REPOSITORY, TAG, ENV_VARS_FILE.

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
IMAGE="${REGION}-docker.pkg.dev/${PROJECT_ID}/${REPO}/${SERVICE}:${TAG}"
ENV_FILE="${ENV_VARS_FILE:-${ROOT_DIR}/deploy/cloud-run.env.yaml}"

if [[ ! -f "${ENV_FILE}" ]]; then
  echo "Missing ${ENV_FILE} — run: npm run env:sync-cloud"
  exit 1
fi

if [[ -z "${PROJECT_ID}" ]]; then
  echo "Set GCP_PROJECT_ID in .env (or export it before deploy)"
  exit 1
fi

gcloud config set project "${PROJECT_ID}"

gcloud services enable \
  run.googleapis.com \
  artifactregistry.googleapis.com \
  cloudbuild.googleapis.com \
  --project "${PROJECT_ID}"

if ! gcloud artifacts repositories describe "${REPO}" --location="${REGION}" --project "${PROJECT_ID}" &>/dev/null; then
  gcloud artifacts repositories create "${REPO}" \
    --repository-format=docker \
    --location="${REGION}" \
    --project "${PROJECT_ID}" \
    --description="Container images for ${SERVICE}"
fi

gcloud builds submit \
  --project "${PROJECT_ID}" \
  --config="${ROOT_DIR}/cloudbuild.yaml" \
  --substitutions="_IMAGE=${IMAGE}" \
  "${ROOT_DIR}"

gcloud run deploy "${SERVICE}" \
  --project "${PROJECT_ID}" \
  --image="${IMAGE}" \
  --region="${REGION}" \
  --platform=managed \
  --allow-unauthenticated \
  --port=3000 \
  --memory=1Gi \
  --env-vars-file="${ENV_FILE}"

echo "Deployed ${SERVICE} (${IMAGE})"
