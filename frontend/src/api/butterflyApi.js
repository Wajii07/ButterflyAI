/**
 * ButterflyAI API client (v2.0)
 * Base URL is read from VITE_API_URL env var; falls back to http://127.0.0.1:8000.
 */
const BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

async function getJson(path, label) {
  const res = await fetch(`${BASE_URL}${path}`)
  if (!res.ok) {
    let detail = `${label} failed (HTTP ${res.status})`
    try {
      const body = await res.json()
      if (body.detail) detail = body.detail
    } catch {
      /* ignore parse errors */
    }
    throw new Error(detail)
  }
  return res.json()
}

/** Basic backend status and supported species count (GET /). */
export function fetchStatus() {
  return getJson('/', 'Status check')
}

/** Detailed model readiness, thresholds, and runtime device (GET /health). */
export function fetchHealth() {
  return getJson('/health', 'Health check')
}

/** Fetch all 100 supported butterfly and moth classes (GET /species). */
export function fetchSpecies() {
  return getJson('/species', 'Fetch species')
}

/** Fetch architecture metadata for all trained models (GET /models). */
export function fetchModels() {
  return getJson('/models', 'Fetch models')
}

/** Fetch saved validation and test metrics from results_final (GET /metrics). */
export function fetchMetrics() {
  return getJson('/metrics', 'Fetch metrics')
}

/**
 * Submit an image for two-stage detection, species classification, and Grad-CAM (POST /predict).
 * Uses FormData with field name 'file' — browser sets Content-Type boundary automatically.
 *
 * Returns one of:
 * - status === 'accepted': predicted_species, confidence, species_confidence, binary_confidence, top_predictions, gradcam
 * - status === 'uncertain': predicted_species = null, confidence, species_confidence, binary_confidence, top_predictions, gradcam (available: false)
 * - status === 'rejected': predicted_species = null, confidence = null, binary_confidence, top_predictions = [], gradcam (available: false)
 */
export async function predictSpecies(file) {
  const formData = new FormData()
  formData.append('file', file)

  const res = await fetch(`${BASE_URL}/predict`, {
    method: 'POST',
    body: formData,
  })

  if (!res.ok) {
    let detail = `Prediction failed (HTTP ${res.status})`
    try {
      const body = await res.json()
      if (body.detail) detail = body.detail
    } catch {
      /* ignore parse errors */
    }
    throw new Error(detail)
  }

  return res.json()
}
