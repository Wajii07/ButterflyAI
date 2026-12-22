import { ArrowDown, ArrowRight } from 'lucide-react'

/**
 * Architectural schematic of the two-stage ButterflyAI inference pipeline.
 */
export default function ArchitectureDiagram() {
  return (
    <div className="museum-card p-6 sm:p-8" aria-label="Two-stage prediction pipeline diagram">
      <div className="mb-6">
        <p className="eyebrow mb-1">System Schematic</p>
        <h3 className="font-serif text-2xl font-semibold text-forest-900">
          Two-Stage Detection, Classification &amp; Grad-CAM Pipeline
        </h3>
      </div>

      {/* Top: Upload & Validation */}
      <div className="border border-forest-900/15 bg-ivory-100 rounded px-4 py-3 text-center mb-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-gold-700">
          Input Specimen Image
        </p>
        <p className="text-sm font-medium text-charcoal-900 mt-0.5">
          JPG / PNG / WebP · Max 5 MB · RGB Conversion
        </p>
      </div>

      <div className="flex justify-center mb-4 text-forest-900/50">
        <ArrowDown size={18} />
      </div>

      {/* Stage 1 */}
      <div className="border border-forest-900/20 bg-sage-50 rounded p-5 mb-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-forest-800">
              Stage 1 · Binary Gatekeeper
            </p>
            <h4 className="font-serif text-xl font-semibold text-forest-900 mt-0.5">
              Binary CNN Detector (binary_detector_v2.keras)
            </h4>
            <p className="text-xs text-charcoal-600 mt-1">
              TF Resize 32×32 (antialias=True) → TF Resize 128×128 → Internal Rescaling → 3 Conv2D Blocks → Sigmoid
            </p>
          </div>
          <div className="shrink-0 border border-forest-900/20 bg-ivory-50 rounded px-3.5 py-2 text-center">
            <p className="text-[11px] uppercase tracking-wider text-charcoal-500">Threshold</p>
            <p className="font-serif text-lg font-semibold text-forest-900">p ≥ 0.80</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4 pt-4 border-t border-forest-900/10">
          <div className="border border-red-900/20 bg-red-50/70 rounded px-3.5 py-2.5">
            <p className="text-xs font-semibold text-red-900">If p &lt; 0.80 → Status: Rejected</p>
            <p className="text-xs text-red-800/80 mt-0.5">
              Species classifier is skipped. No butterfly or moth species is assigned.
            </p>
          </div>
          <div className="border border-forest-900/20 bg-ivory-50 rounded px-3.5 py-2.5 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-forest-900">If p ≥ 0.80 → Proceed to Stage 2</p>
              <p className="text-xs text-charcoal-600 mt-0.5">Original RGB image passed to classifier.</p>
            </div>
            <ArrowRight size={16} className="text-forest-900 shrink-0 ml-2" />
          </div>
        </div>
      </div>

      <div className="flex justify-center mb-4 text-forest-900/50">
        <ArrowDown size={18} />
      </div>

      {/* Stage 2 */}
      <div className="border border-forest-900/20 bg-ivory-50 rounded p-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-gold-700">
              Stage 2 · 100-Class Identification
            </p>
            <h4 className="font-serif text-xl font-semibold text-forest-900 mt-0.5">
              EfficientNetB0 Classifier (efficientnet_final.keras)
            </h4>
            <p className="text-xs text-charcoal-600 mt-1">
              Original RGB → TF Resize 128×128 → Internal Resize 224×224 → EfficientNetB0 Backbone → Dense(100, Softmax)
            </p>
          </div>
          <div className="shrink-0 border border-forest-900/20 bg-ivory-100 rounded px-3.5 py-2 text-center">
            <p className="text-[11px] uppercase tracking-wider text-charcoal-500">Threshold</p>
            <p className="font-serif text-lg font-semibold text-forest-900">conf ≥ 0.75</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4 pt-4 border-t border-forest-900/10">
          <div className="border border-amber-900/20 bg-amber-50/70 rounded px-3.5 py-2.5">
            <p className="text-xs font-semibold text-amber-900">If max(p) &lt; 0.75 → Status: Uncertain</p>
            <p className="text-xs text-amber-900/80 mt-0.5">
              Returns top 3 candidate species without confirming a definitive match.
            </p>
          </div>
          <div className="border border-forest-900/25 bg-sage-100/70 rounded px-3.5 py-2.5">
            <p className="text-xs font-semibold text-forest-900">If max(p) ≥ 0.75 → Status: Accepted + Grad-CAM</p>
            <p className="text-xs text-charcoal-700 mt-0.5">
              Returns confirmed species, top 3 predictions, and <code className="font-mono">top_conv</code> Grad-CAM overlay.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
