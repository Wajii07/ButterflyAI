import { useCallback, useRef, useState } from 'react'
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Eye,
  HelpCircle,
  Loader2,
  RefreshCw,
  ShieldAlert,
  Upload,
  X,
} from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { predictSpecies } from '../api/butterflyApi'
import { SPECIES_METADATA } from '../data/speciesMetadata'
import { displayName } from '../utils/format'

const ACCEPTED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
const MAX_SIZE_BYTES = 5 * 1024 * 1024 // 5 MB

export default function IdentifyPage() {
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [dragging, setDragging] = useState(false)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)
  const fileInputRef = useRef(null)

  const reset = () => {
    if (preview) URL.revokeObjectURL(preview)
    setFile(null)
    setPreview(null)
    setResult(null)
    setError(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const validateAndSet = useCallback(
    (selectedFile) => {
      if (!selectedFile) return
      if (!ACCEPTED_TYPES.includes(selectedFile.type.toLowerCase())) {
        setError('Unsupported format. Please upload a JPG, JPEG, PNG, or WebP image.')
        return
      }
      if (selectedFile.size === 0) {
        setError('The selected file is empty.')
        return
      }
      if (selectedFile.size > MAX_SIZE_BYTES) {
        setError('Image exceeds the 5 MB file size limit.')
        return
      }
      if (preview) URL.revokeObjectURL(preview)
      setError(null)
      setResult(null)
      setFile(selectedFile)
      setPreview(URL.createObjectURL(selectedFile))
    },
    [preview]
  )

  const handleFileChange = (e) => validateAndSet(e.target.files?.[0])

  const handleDrop = useCallback(
    (e) => {
      e.preventDefault()
      setDragging(false)
      validateAndSet(e.dataTransfer.files?.[0])
    },
    [validateAndSet]
  )

  const handleSubmit = async () => {
    if (!file) return
    setLoading(true)
    setError(null)
    setResult(null)
    try {
      const data = await predictSpecies(file)
      setResult(data)
    } catch (err) {
      if (
        err.message.includes('Failed to fetch') ||
        err.message.includes('NetworkError')
      ) {
        setError(
          'Cannot reach the ButterflyAI backend. Ensure the FastAPI server is running on port 8000.'
        )
      } else {
        setError(err.message || 'An unexpected error occurred during identification.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-5xl mx-auto px-6 py-12 lg:py-16 fade-in">
      {/* Page Header */}
      <div className="max-w-2xl mb-10">
        <p className="eyebrow mb-2">Two-Stage Neural Identification</p>
        <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-forest-900 mb-3">
          Identify a Specimen
        </h1>
        <p className="text-charcoal-600 text-base leading-relaxed">
          Upload a clear photograph of a butterfly or moth. Stage 1 verifies
          that a Lepidoptera specimen is present (threshold ≥ 80%), and Stage 2
          classifies it across 100 species (threshold ≥ 75%) with Grad-CAM
          attention mapping.
        </p>
      </div>

      {/* Hidden file input always mounted so Replace works cleanly */}
      <input
        ref={fileInputRef}
        id="file-input"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={handleFileChange}
      />

      {/* Upload / Preview Surface */}
      {!preview ? (
        <div
          id="upload-drop-zone"
          role="button"
          tabIndex={0}
          className={`drop-zone py-16 px-8 text-center flex flex-col items-center justify-center gap-4 ${
            dragging ? 'dragging' : ''
          }`}
          onClick={() => fileInputRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              fileInputRef.current?.click()
            }
          }}
          onDrop={handleDrop}
          onDragOver={(e) => {
            e.preventDefault()
            setDragging(true)
          }}
          onDragLeave={() => setDragging(false)}
          aria-label="Upload butterfly or moth image"
        >
          <div className="w-14 h-14 rounded-full bg-sage-100 border border-forest-900/15 flex items-center justify-center text-forest-900">
            <Upload size={24} />
          </div>
          <div>
            <p className="font-serif text-2xl font-semibold text-forest-900 mb-1">
              Drop a specimen photograph here
            </p>
            <p className="text-sm text-charcoal-600">
              or click to browse your files · JPG, PNG, or WebP up to 5 MB
            </p>
          </div>
          <span className="btn-secondary text-xs py-2 px-4 mt-1">
            Browse Files
          </span>
        </div>
      ) : (
        <div className="museum-card overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-12">
            <div className="md:col-span-7 bg-ivory-200/60 flex items-center justify-center p-4 border-b md:border-b-0 md:border-r border-forest-900/10">
              <img
                src={preview}
                alt="Uploaded specimen preview"
                className="max-h-80 w-auto object-contain rounded-sm"
              />
            </div>

            <div className="md:col-span-5 p-6 flex flex-col justify-between gap-6">
              <div>
                <p className="eyebrow mb-2">Prepared Specimen</p>
                <p className="text-sm font-medium text-charcoal-900 break-all">
                  {file?.name}
                </p>
                <p className="text-xs text-charcoal-500 mt-1">
                  {(file?.size / 1024).toFixed(1)} KB ·{' '}
                  {file?.type.split('/')[1]?.toUpperCase()}
                </p>

                <div className="editorial-rule my-5" />

                <ul className="space-y-2 text-xs text-charcoal-600">
                  <li>Stage 1: Binary CNN detector (≥ 80.0% required)</li>
                  <li>Stage 2: EfficientNetB0 across 100 classes (≥ 75.0%)</li>
                  <li>Explainability: Grad-CAM on <code className="font-mono">top_conv</code></li>
                </ul>
              </div>

              <div className="flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={loading}
                  id="identify-submit-btn"
                  className="btn-primary w-full disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      Analysing Specimen…
                    </>
                  ) : (
                    <>
                      Identify Species
                      <ArrowRight size={16} />
                    </>
                  )}
                </button>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={loading}
                    className="btn-secondary text-xs py-2 px-3"
                  >
                    <RefreshCw size={13} />
                    Replace
                  </button>
                  <button
                    type="button"
                    onClick={reset}
                    disabled={loading}
                    id="remove-image-btn"
                    className="btn-secondary text-xs py-2 px-3"
                  >
                    <X size={13} />
                    Remove
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div
          role="alert"
          className="mt-6 border border-red-900/25 bg-red-50/80 rounded p-4 flex items-start gap-3 fade-in"
        >
          <AlertCircle size={18} className="text-red-800 mt-0.5 shrink-0" />
          <div>
            <p className="text-sm font-medium text-red-900">Unable to Complete Identification</p>
            <p className="text-xs text-red-800/90 mt-0.5">{error}</p>
          </div>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="mt-8 museum-card p-8 text-center fade-in" aria-live="polite">
          <Loader2 size={28} className="animate-spin text-forest-900 mx-auto mb-3" />
          <p className="font-serif text-2xl font-semibold text-forest-900">
            Running Two-Stage Inference…
          </p>
          <p className="text-xs text-charcoal-600 mt-1">
            Checking butterfly/moth presence, classifying across 100 species, and
            computing Grad-CAM attention.
          </p>
        </div>
      )}

      {/* Results */}
      {result && !loading && (
        <PredictionResultView result={result} originalPreview={preview} onReset={reset} />
      )}
    </div>
  )
}

function PredictionResultView({ result, originalPreview, onReset }) {
  const { status } = result

  if (status === 'rejected') {
    return <RejectedResult result={result} onReset={onReset} />
  }

  if (status === 'uncertain') {
    return <UncertainResult result={result} onReset={onReset} />
  }

  return <AcceptedResult result={result} originalPreview={originalPreview} />
}

function AcceptedResult({ result, originalPreview }) {
  const [showHeatmapOnly, setShowHeatmapOnly] = useState(false)
  const speciesKey = result.predicted_species
  const meta = speciesKey ? SPECIES_METADATA[speciesKey] : null
  const topPredictions = Array.isArray(result.top_predictions) ? result.top_predictions : []
  const gradcam = result.gradcam

  return (
    <div className="mt-10 space-y-6 fade-in" id="prediction-results" aria-live="polite">
      {/* Primary Identification Card */}
      <div className="museum-card p-6 sm:p-8 border-forest-900/25">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-forest-800 bg-sage-100 border border-forest-900/15 px-3 py-1 rounded mb-3">
              <CheckCircle2 size={14} />
              Accepted Identification
            </div>
            <h2 className="font-serif text-4xl sm:text-5xl font-semibold text-forest-900">
              {meta?.commonName || (speciesKey ? displayName(speciesKey) : 'Unknown')}
            </h2>
            {meta?.scientificName && (
              <p className="text-sm italic text-charcoal-600 mt-1">
                {meta.scientificName} · {meta.family}
              </p>
            )}
            <p className="text-sm text-charcoal-600 mt-3 max-w-xl">
              {result.message}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 shrink-0">
            <div className="border border-forest-900/15 bg-ivory-100 rounded px-4 py-3 text-center">
              <p className="text-[11px] uppercase tracking-wider text-charcoal-500">
                Species Confidence
              </p>
              <p className="font-serif text-2xl font-semibold text-forest-900 mt-0.5">
                {Number(result.species_confidence ?? result.confidence ?? 0).toFixed(2)}%
              </p>
            </div>
            <div className="border border-forest-900/15 bg-ivory-100 rounded px-4 py-3 text-center">
              <p className="text-[11px] uppercase tracking-wider text-charcoal-500">
                Binary Detector
              </p>
              <p className="font-serif text-2xl font-semibold text-forest-900 mt-0.5">
                {Number(result.binary_confidence ?? 0).toFixed(2)}%
              </p>
            </div>
          </div>
        </div>

        {speciesKey && (
          <div className="mt-6 pt-5 border-t border-forest-900/10 flex flex-wrap items-center justify-between gap-4">
            <p className="text-xs text-charcoal-500">
              Class label: <code className="font-mono text-charcoal-700">{speciesKey}</code>
            </p>
            <NavLink
              to={`/species?species=${encodeURIComponent(speciesKey)}`}
              className="btn-secondary text-xs py-2 px-4"
            >
              View Species Archive Entry
              <ArrowRight size={14} />
            </NavLink>
          </div>
        )}
      </div>

      {/* Top 3 Predictions */}
      <div className="museum-card p-6 sm:p-7">
        <h3 className="eyebrow mb-4">Top Three Class Probabilities</h3>
        <div className="space-y-4">
          {topPredictions.map((item, idx) => (
            <div key={item.species}>
              <div className="flex items-center justify-between text-sm mb-1.5">
                <div className="flex items-center gap-2.5">
                  <span className="text-xs font-mono text-charcoal-500 w-5">
                    0{idx + 1}
                  </span>
                  <span className="font-medium text-charcoal-900">
                    {displayName(item.species)}
                  </span>
                </div>
                <span className="font-medium text-forest-900">
                  {Number(item.confidence).toFixed(2)}%
                </span>
              </div>
              <div className="confidence-track">
                <div
                  className="confidence-fill"
                  style={{ width: `${Math.min(Number(item.confidence), 100)}%` }}
                  role="meter"
                  aria-valuenow={item.confidence}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`${item.species} confidence`}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Grad-CAM Explainability Comparison */}
      <div className="museum-card p-6 sm:p-7">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <div>
            <p className="eyebrow mb-1">Visual Explainability</p>
            <h3 className="font-serif text-2xl font-semibold text-forest-900">
              Grad-CAM Attention Comparison
            </h3>
          </div>
          {gradcam?.available && gradcam?.heatmap_base64 && (
            <button
              type="button"
              onClick={() => setShowHeatmapOnly((v) => !v)}
              className="btn-secondary text-xs py-1.5 px-3 self-start sm:self-auto"
            >
              <Eye size={14} />
              {showHeatmapOnly ? 'Show Blended Overlay' : 'Show Raw Heatmap'}
            </button>
          )}
        </div>

        {gradcam?.available && gradcam?.overlay_base64 ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <figure className="border border-forest-900/15 bg-ivory-100 p-3 rounded">
                <div className="aspect-[4/3] flex items-center justify-center overflow-hidden bg-ivory-200/50 rounded-sm">
                  <img
                    src={originalPreview}
                    alt="Original uploaded specimen"
                    className="max-h-full w-auto object-contain"
                  />
                </div>
                <figcaption className="pt-2.5 text-xs text-charcoal-600">
                  Original uploaded specimen image
                </figcaption>
              </figure>

              <figure className="border border-forest-900/15 bg-ivory-100 p-3 rounded">
                <div className="aspect-[4/3] flex items-center justify-center overflow-hidden bg-ivory-200/50 rounded-sm">
                  <img
                    src={
                      showHeatmapOnly && gradcam.heatmap_base64
                        ? gradcam.heatmap_base64
                        : gradcam.overlay_base64
                    }
                    alt="Grad-CAM visual explanation highlighting influential wing regions"
                    className="max-h-full w-auto object-contain"
                  />
                </div>
                <figcaption className="pt-2.5 text-xs text-charcoal-600">
                  Grad-CAM ({gradcam.target_layer}) — warmer regions indicate
                  stronger contribution to the{' '}
                  <strong className="font-medium text-forest-900">
                    {displayName(speciesKey || '')}
                  </strong>{' '}
                  score.
                </figcaption>
              </figure>
            </div>
          </>
        ) : (
          <div className="border border-forest-900/15 bg-ivory-100 rounded p-4 text-sm text-charcoal-600">
            {gradcam?.error ||
              'Grad-CAM explanation is unavailable for this prediction, though the species classification succeeded.'}
          </div>
        )}
      </div>
    </div>
  )
}

function UncertainResult({ result, onReset }) {
  const candidates = Array.isArray(result.top_predictions) ? result.top_predictions : []

  return (
    <div className="mt-10 space-y-6 fade-in" id="prediction-results" aria-live="polite">
      <div className="museum-card p-6 sm:p-8 border-amber-900/25 bg-amber-50/40">
        <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-900 bg-amber-100/80 border border-amber-900/20 px-3 py-1 rounded mb-3">
          <HelpCircle size={14} />
          Uncertain Species Match
        </div>
        <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-forest-900 mb-2">
          Specimen Detected, Species Unconfirmed
        </h2>
        <p className="text-sm text-charcoal-700 leading-relaxed max-w-2xl">
          The binary detector confirmed a likely butterfly or moth (
          <strong>{Number(result.binary_confidence ?? 0).toFixed(2)}%</strong>),
          but the highest species confidence (
          <strong>{Number(result.species_confidence ?? result.confidence ?? 0).toFixed(2)}%</strong>
          ) is below the 75.00% acceptance threshold. No species is confirmed.
        </p>
        <p className="text-xs text-charcoal-600 mt-3">
          Tip: Try uploading a sharper, closer photograph with unobstructed wings
          and even lighting.
        </p>
      </div>

      {candidates.length > 0 && (
        <div className="museum-card p-6 sm:p-7">
          <h3 className="eyebrow mb-4">Possible Candidate Species (Unconfirmed)</h3>
          <div className="space-y-4">
            {candidates.map((item, idx) => (
              <div key={item.species}>
                <div className="flex items-center justify-between text-sm mb-1.5">
                  <span className="font-medium text-charcoal-900">
                    #{idx + 1} · {displayName(item.species)}
                  </span>
                  <span className="text-charcoal-700 font-medium">
                    {Number(item.confidence).toFixed(2)}%
                  </span>
                </div>
                <div className="confidence-track">
                  <div
                    className="confidence-fill"
                    style={{
                      width: `${Math.min(Number(item.confidence), 100)}%`,
                      backgroundColor: '#947B47',
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-6 pt-4 border-t border-forest-900/10">
            <button type="button" onClick={onReset} className="btn-secondary text-xs py-2 px-4">
              Upload a Clearer Image
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function RejectedResult({ result, onReset }) {
  return (
    <div className="mt-10 fade-in" id="prediction-results" aria-live="polite">
      <div className="museum-card p-6 sm:p-8 border-red-900/25 bg-red-50/40">
        <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-red-900 bg-red-100/80 border border-red-900/20 px-3 py-1 rounded mb-3">
          <ShieldAlert size={14} />
          Rejected by Stage 1 Detector
        </div>
        <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-forest-900 mb-2">
          No Confident Butterfly or Moth Detected
        </h2>
        <p className="text-sm text-charcoal-700 leading-relaxed max-w-2xl mb-4">
          {result.message}
        </p>
        <div className="inline-flex items-center gap-2 text-xs text-charcoal-600 bg-ivory-50 border border-forest-900/15 px-3.5 py-2 rounded mb-6">
          <AlertTriangle size={14} className="text-gold-700" />
          <span>
            Binary detector probability:{' '}
            <strong>{Number(result.binary_confidence ?? 0).toFixed(2)}%</strong>{' '}
            (minimum required: 80.00%). Species classification was skipped.
          </span>
        </div>
        <div>
          <button type="button" onClick={onReset} className="btn-primary text-sm">
            Upload Another Image
          </button>
        </div>
      </div>
    </div>
  )
}
