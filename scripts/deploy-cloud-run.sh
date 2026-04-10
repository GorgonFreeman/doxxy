#!/usr/bin/env bash
# Deploy Doxxy to Cloud Run: Artifact Registry + Cloud Build + Cloud Run.
# Prerequisites: gcloud CLI, billing enabled, APIs allowed.
#
# 1) Copy deploy/cloud-run.env.yaml.example → deploy/cloud-run.env.yaml and edit.
# 2) Run:
#    export GCP_PROJECT_ID=your-project-id
#    ./scripts/deploy-cloud-run.sh
#
# Optional: GCP_REGION (default us-central1), SERVICE_NAME (default doxxy),
# AR_REPOSITORY (default doxxy), TAG (default git short SHA or "latest").

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "${ROOT_DIR}"

PROJECT_ID="${GCP_PROJECT_ID:?Set GCP_PROJECT_ID to your Google Cloud project id}"
REGION="${GCP_REGION:-us-central1}"
SERVICE="${SERVICE_NAME:-doxxy}"
REPO="${AR_REPOSITORY:-doxxy}"
TAG="${TAG:-$(git rev-parse --short HEAD 2>/dev/null || echo latest)}"
IMAGE="${REGION}-docker.pkg.dev/${PROJECT_ID}/${REPO}/${SERVICE}:${TAG}"
ENV_FILE="${ENV_VARS_FILE:-${ROOT_DIR}/deploy/cloud-run.env.yaml}"

if [[ ! -f "${ENV_FILE}" ]]; then
  echo "Missing ${ENV_FILE}"
  echo "Copy deploy/cloud-run.env.yaml.example to deploy/cloud-run.env.yaml and fill in secrets."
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
