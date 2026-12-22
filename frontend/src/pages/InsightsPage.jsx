import { useEffect, useState } from 'react'
import { Info, Layers, ShieldCheck, Eye, BarChart3 } from 'lucide-react'
import { fetchMetrics, fetchModels } from '../api/butterflyApi'
import {
  FINAL_SYSTEM_TEST_RESULTS,
  MODEL_COMPARISON_VALIDATION,
  RESULTS_FINAL_CHARTS,
  SPECIES_TEST_RESULTS,
} from '../data/modelResults'

const CURVE_TABS = [
  {
    id: 'efficientnet',
    label: 'EfficientNetB0',
    src: RESULTS_FINAL_CHARTS.efficientNetCurves,
    caption:
      'EfficientNetB0 Transfer Learning — training and validation accuracy/loss curves (94.6% validation accuracy).',
  },
  {
    id: 'improved_cnn',
    label: 'Improved CNN',
    src: RESULTS_FINAL_CHARTS.improvedCnnCurves,
    caption:
      'Improved CNN — training and validation accuracy/loss curves (74.6% validation accuracy).',
  },
  {
    id: 'original_cnn',
    label: 'Original CNN',
    src: RESULTS_FINAL_CHARTS.originalCnnCurves,
    caption:
      'Original CNN — training and validation accuracy/loss curves (66.4% validation accuracy).',
  },
  {
    id: 'mlp',
    label: 'Multi-Layer ANN',
    src: RESULTS_FINAL_CHARTS.multiLayerCurves,
    caption:
      'Multi-Layer ANN (MLP) — training and validation curves (33.2% validation accuracy).',
  },
  {
    id: 'ann_v2',
    label: 'Improved Single-Layer ANN',
    src: RESULTS_FINAL_CHARTS.singleLayerV2Curves,
    caption:
      'Improved Single-Layer ANN — training and validation curves (44.0% validation accuracy).',
  },
  {
    id: 'ann_v1',
    label: 'Original Single-Layer ANN',
    src: RESULTS_FINAL_CHARTS.singleLayerCurves,
    caption:
      'Original Single-Layer ANN — training and validation curves (1.0% validation accuracy).',
  },
  {
    id: 'binary',
    label: 'Binary CNN',
    src: RESULTS_FINAL_CHARTS.binaryCnnCurves,
    caption:
      'Binary Butterfly/Moth CNN Detector — training and validation curves.',
  },
]

export default function InsightsPage() {
  const [metricsData, setMetricsData] = useState(null)
  const [modelsData, setModelsData] = useState(null)
  const [offlineFallback, setOfflineFallback] = useState(false)
  const [activeCurve, setActiveCurve] = useState(CURVE_TABS[0].id)

  useEffect(() => {
    let active = true
    async function load() {
      try {
        const [mRes, modRes] = await Promise.all([fetchMetrics(), fetchModels()])
        if (active) {
          setMetricsData(mRes)
          setModelsData(modRes)
          setOfflineFallback(false)
        }
      } catch {
        if (active) setOfflineFallback(true)
      }
    }
    load()
    return () => {
      active = false
    }
  }, [])

  const comparisonRows = metricsData?.validation_metrics?.model_comparison
    ? metricsData.validation_metrics.model_comparison.map((r) => ({
        model: r.Model,
        valAccuracy: Number(r['Validation Accuracy (%)']),
        valLoss: Number(r['Validation Loss']),
      }))
    : MODEL_COMPARISON_VALIDATION

  const binarySweep = metricsData?.validation_metrics?.binary_threshold_sweep || []
  const speciesSweep = metricsData?.validation_metrics?.species_threshold_sweep || []
  const systemTest = metricsData?.test_metrics?.two_stage_system || FINAL_SYSTEM_TEST_RESULTS
  const speciesTest = metricsData?.test_metrics?.species_classifier || SPECIES_TEST_RESULTS

  const currentCurve = CURVE_TABS.find((t) => t.id === activeCurve) || CURVE_TABS[0]

  return (
    <div className="max-w-6xl mx-auto px-6 py-12 lg:py-16 fade-in space-y-16">
      {/* Header */}
      <div className="max-w-3xl">
        <p className="eyebrow mb-2">Scientific Evaluation &amp; Benchmarks</p>
        <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-forest-900 mb-3">
          Model Lab
        </h1>
        <p className="text-charcoal-600 text-base leading-relaxed">
          Empirical comparison of all trained ButterflyAI architectures,
          validation threshold sweeps, and held-out test set evaluations loaded
          from <code className="font-mono text-xs bg-sage-100 px-1.5 py-0.5 rounded">results_final/</code>.
        </p>
      </div>

      {offlineFallback && (
        <div className="border border-forest-900/15 bg-sage-50 rounded px-4 py-3 flex items-center gap-2.5 text-xs text-charcoal-700">
          <Info size={15} className="text-forest-900 shrink-0" />
          <span>
            Backend API offline — displaying saved reference metrics from{' '}
            <code className="font-mono">results_final/</code>. Start FastAPI for
            live <code className="font-mono">GET /metrics</code> threshold tables.
          </span>
        </div>
      )}

      {/* 1. Validation Model Comparison */}
      <section aria-labelledby="val-comparison-heading">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
          <div>
            <p className="eyebrow mb-1">Validation Split · 100 Classes</p>
            <h2 id="val-comparison-heading" className="font-serif text-3xl font-semibold text-forest-900">
              Validation Accuracy &amp; Loss Comparison
            </h2>
          </div>
          <span className="text-xs font-medium text-gold-700 uppercase tracking-wider">
            Source: model_comparison.csv
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Validation Accuracy Bars */}
          <div className="museum-card p-6">
            <h3 className="text-sm font-semibold text-forest-900 mb-5 flex items-center gap-2">
              <BarChart3 size={16} />
              Validation Accuracy (%)
            </h3>
            <div className="space-y-4">
              {comparisonRows.map((row) => (
                <div key={row.model}>
                  <div className="flex items-center justify-between text-xs sm:text-sm mb-1.5">
                    <span className="font-medium text-charcoal-900">{row.model}</span>
                    <span className="font-semibold text-forest-900">
                      {row.valAccuracy.toFixed(1)}%
                    </span>
                  </div>
                  <div className="confidence-track">
                    <div
                      className="confidence-fill"
                      style={{
                        width: `${Math.min(row.valAccuracy, 100)}%`,
                        backgroundColor:
                          row.model === 'EfficientNetB0' ? '#183C32' : '#756034',
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Validation Loss Bars */}
          <div className="museum-card p-6">
            <h3 className="text-sm font-semibold text-forest-900 mb-5">
              Validation Loss (Lower is Better)
            </h3>
            <div className="space-y-4">
              {comparisonRows.map((row) => {
                const widthPct = Math.min((row.valLoss / 4.7) * 100, 100)
                return (
                  <div key={row.model}>
                    <div className="flex items-center justify-between text-xs sm:text-sm mb-1.5">
                      <span className="font-medium text-charcoal-900">{row.model}</span>
                      <span className="font-mono text-xs text-charcoal-700">
                        {row.valLoss.toFixed(4)}
                      </span>
                    </div>
                    <div className="confidence-track">
                      <div
                        className="confidence-fill"
                        style={{
                          width: `${widthPct}%`,
                          backgroundColor:
                            row.model === 'EfficientNetB0' ? '#183C32' : '#947B47',
                        }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        {/* Why CNNs outperform ANNs */}
        <div className="museum-card p-6 mt-6 bg-sage-50/70">
          <h3 className="font-serif text-2xl font-semibold text-forest-900 mb-2">
            Why CNNs Outperform Feedforward ANNs on Wing Imagery
          </h3>
          <p className="text-sm text-charcoal-700 leading-relaxed">
            Flattening a 128×128×3 image into a 49,152-element vector destroys
            2D spatial relationships—so Single-Layer (1.0%–44.0%) and Multi-Layer
            ANNs (33.2%) cannot generalize across wing scale, rotation, or
            background shifts. Convolutional Neural Networks preserve spatial
            locality using shared 2D filters, progressing from 66.4% to 74.6%
            with custom CNNs and reaching <strong>94.6% validation accuracy</strong>{' '}
            via EfficientNetB0 transfer learning.
          </p>
        </div>
      </section>

      {/* 2. Training & Validation Curves */}
      <section aria-labelledby="curves-heading">
        <p className="eyebrow mb-1">Training &amp; Validation Diagnostics</p>
        <h2 id="curves-heading" className="font-serif text-3xl font-semibold text-forest-900 mb-5">
          Training &amp; Validation Accuracy and Loss Curves
        </h2>

        <div className="flex flex-wrap gap-2 mb-5" role="tablist" aria-label="Model training curves">
          {CURVE_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeCurve === tab.id}
              onClick={() => setActiveCurve(tab.id)}
              className={`px-3.5 py-2 rounded text-xs font-medium border transition-colors ${
                activeCurve === tab.id
                  ? 'bg-forest-900 text-ivory-100 border-forest-900'
                  : 'bg-ivory-50 text-charcoal-700 border-forest-900/15 hover:border-forest-900/40'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <figure className="museum-card p-4">
          <img
            src={currentCurve.src}
            alt={currentCurve.caption}
            className="w-full max-h-[520px] object-contain mx-auto rounded-sm"
          />
          <figcaption className="pt-3 text-xs text-charcoal-600 text-center">
            {currentCurve.caption}
          </figcaption>
        </figure>
      </section>

      {/* 3. Threshold Optimization & Binary Confusion Matrix */}
      <section aria-labelledby="thresholds-heading">
        <p className="eyebrow mb-1">Validation Threshold Tuning</p>
        <h2 id="thresholds-heading" className="font-serif text-3xl font-semibold text-forest-900 mb-6">
          Binary Confusion Matrix &amp; Confidence Threshold Optimization
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start mb-8">
          <figure className="lg:col-span-6 museum-card p-4">
            <img
              src={RESULTS_FINAL_CHARTS.binaryConfusionMatrix}
              alt="Optimized Binary CNN Confusion Matrix"
              className="w-full rounded-sm"
            />
            <figcaption className="pt-2.5 text-xs text-charcoal-600">
              Binary CNN confusion matrix at the selected 0.80 acceptance threshold
              (<code className="font-mono">optimized_binary_confusion_matrix.png</code>).
            </figcaption>
          </figure>

          <figure className="lg:col-span-6 museum-card p-4">
            <img
              src={RESULTS_FINAL_CHARTS.finalSystemEvaluation}
              alt="Final two-stage system test evaluation chart"
              className="w-full rounded-sm"
            />
            <figcaption className="pt-2.5 text-xs text-charcoal-600">
              Held-out test set evaluation of the complete two-stage system
              (<code className="font-mono">final_system_evaluation.png</code>).
            </figcaption>
          </figure>
        </div>

        {/* Threshold tables from GET /metrics */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="museum-card p-6 overflow-x-auto">
            <h3 className="font-serif text-xl font-semibold text-forest-900 mb-1">
              Binary Detector Threshold Sweep (Validation)
            </h3>
            <p className="text-xs text-charcoal-500 mb-4">
              Selected threshold: <strong>0.80</strong> (balances 96.92% precision with 94.40% recall and 3.0% FPR).
            </p>
            {binarySweep.length > 0 ? (
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b border-forest-900/15 text-charcoal-600">
                    <th className="py-2 pr-3">Thresh</th>
                    <th className="py-2 pr-3">Acc (%)</th>
                    <th className="py-2 pr-3">Prec (%)</th>
                    <th className="py-2 pr-3">Recall (%)</th>
                    <th className="py-2">FPR (%)</th>
                  </tr>
                </thead>
                <tbody>
                  {binarySweep
                    .filter((r) => [0.5, 0.6, 0.7, 0.75, 0.8, 0.85, 0.9].includes(Number(r.Threshold)))
                    .map((r) => {
                      const active = Number(r.Threshold) === 0.8
                      return (
                        <tr
                          key={r.Threshold}
                          className={`border-b border-forest-900/10 ${
                            active ? 'bg-sage-100 font-semibold text-forest-900' : ''
                          }`}
                        >
                          <td className="py-2 pr-3">{Number(r.Threshold).toFixed(2)}</td>
                          <td className="py-2 pr-3">{Number(r['Accuracy (%)']).toFixed(2)}</td>
                          <td className="py-2 pr-3">{Number(r['Precision (%)']).toFixed(2)}</td>
                          <td className="py-2 pr-3">{Number(r['Recall (%)']).toFixed(2)}</td>
                          <td className="py-2">{Number(r['False Positive Rate (%)']).toFixed(2)}</td>
                        </tr>
                      )
                    })}
                </tbody>
              </table>
            ) : (
              <p className="text-xs text-charcoal-500">
                Start the FastAPI backend to view the full validation sweep table.
              </p>
            )}
          </div>

          <div className="museum-card p-6 overflow-x-auto">
            <h3 className="font-serif text-xl font-semibold text-forest-900 mb-1">
              Species Confidence Threshold Sweep (Validation)
            </h3>
            <p className="text-xs text-charcoal-500 mb-4">
              Selected threshold: <strong>0.75</strong> (97.62% accepted accuracy at 92.60% coverage).
            </p>
            {speciesSweep.length > 0 ? (
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b border-forest-900/15 text-charcoal-600">
                    <th className="py-2 pr-3">Thresh</th>
                    <th className="py-2 pr-3">Accepted</th>
                    <th className="py-2 pr-3">Uncertain</th>
                    <th className="py-2 pr-3">Coverage (%)</th>
                    <th className="py-2">Acc (%)</th>
                  </tr>
                </thead>
                <tbody>
                  {speciesSweep
                    .filter((r) => [0.5, 0.6, 0.7, 0.75, 0.8, 0.85, 0.9].includes(Number(r.Threshold)))
                    .map((r) => {
                      const active = Number(r.Threshold) === 0.75
                      return (
                        <tr
                          key={r.Threshold}
                          className={`border-b border-forest-900/10 ${
                            active ? 'bg-sage-100 font-semibold text-forest-900' : ''
                          }`}
                        >
                          <td className="py-2 pr-3">{Number(r.Threshold).toFixed(2)}</td>
                          <td className="py-2 pr-3">{r['Accepted Images']}</td>
                          <td className="py-2 pr-3">{r['Rejected Images']}</td>
                          <td className="py-2 pr-3">{Number(r['Coverage (%)']).toFixed(1)}</td>
                          <td className="py-2">{Number(r['Accepted Accuracy (%)']).toFixed(2)}</td>
                        </tr>
                      )
                    })}
                </tbody>
              </table>
            ) : (
              <p className="text-xs text-charcoal-500">
                Start the FastAPI backend to view the full species threshold table.
              </p>
            )}
          </div>
        </div>
      </section>

      {/* 4. Held-Out Test Set Evaluation */}
      <section aria-labelledby="test-eval-heading">
        <p className="eyebrow mb-1">Held-Out Test Split · 500 Positive + 500 Negative Images</p>
        <h2 id="test-eval-heading" className="font-serif text-3xl font-semibold text-forest-900 mb-6">
          Final Two-Stage System Test Evaluation
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="museum-card p-5">
            <p className="font-serif text-3xl font-semibold text-forest-900">
              {Number(systemTest.metrics['Accepted species accuracy (%)']).toFixed(2)}%
            </p>
            <p className="text-sm font-medium text-charcoal-900 mt-1">Accepted Species Accuracy</p>
            <p className="text-xs text-charcoal-500 mt-1">429 correct of 442 accepted</p>
          </div>
          <div className="museum-card p-5">
            <p className="font-serif text-3xl font-semibold text-forest-900">
              {Number(systemTest.metrics['Non-butterfly rejection rate (%)']).toFixed(1)}%
            </p>
            <p className="text-sm font-medium text-charcoal-900 mt-1">Non-Butterfly Rejection</p>
            <p className="text-xs text-charcoal-500 mt-1">486 of 500 non-butterflies rejected</p>
          </div>
          <div className="museum-card p-5">
            <p className="font-serif text-3xl font-semibold text-forest-900">
              {Number(systemTest.metrics['Strict overall system success (%)']).toFixed(1)}%
            </p>
            <p className="text-sm font-medium text-charcoal-900 mt-1">Strict System Success</p>
            <p className="text-xs text-charcoal-500 mt-1">(429 + 486) / 1,000 test images</p>
          </div>
          <div className="museum-card p-5">
            <p className="font-serif text-3xl font-semibold text-forest-900">
              {(Number(speciesTest.test_accuracy) <= 1
                ? Number(speciesTest.test_accuracy) * 100
                : Number(speciesTest.test_accuracy)
              ).toFixed(1)}%
            </p>
            <p className="text-sm font-medium text-charcoal-900 mt-1">EfficientNetB0 Test Accuracy</p>
            <p className="text-xs text-charcoal-500 mt-1">
              Macro F1:{' '}
              {(Number(speciesTest.macro_f1) <= 1
                ? Number(speciesTest.macro_f1) * 100
                : Number(speciesTest.macro_f1)
              ).toFixed(2)}%
            </p>
          </div>
        </div>
      </section>

      {/* 5. Architectures, Transfer Learning & Grad-CAM */}
      <section aria-labelledby="arch-heading" className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="museum-card p-6">
          <div className="w-9 h-9 rounded bg-sage-100 border border-forest-900/15 flex items-center justify-center text-forest-900 mb-4">
            <ShieldCheck size={18} />
          </div>
          <h3 className="font-serif text-2xl font-semibold text-forest-900 mb-2">
            Binary CNN Gatekeeper
          </h3>
          <p className="text-sm text-charcoal-600 leading-relaxed">
            Pre-resizes images to 32×32 (antialiased) then 128×128 before 3
            convolutional blocks and global average pooling (110,785 parameters),
            rejecting non-butterfly images at threshold 0.80.
          </p>
        </div>

        <div className="museum-card p-6">
          <div className="w-9 h-9 rounded bg-sage-100 border border-forest-900/15 flex items-center justify-center text-forest-900 mb-4">
            <Layers size={18} />
          </div>
          <h3 className="font-serif text-2xl font-semibold text-forest-900 mb-2">
            EfficientNetB0 Transfer Learning
          </h3>
          <p className="text-sm text-charcoal-600 leading-relaxed">
            Uses compound-scaled depthwise separable convolutions pretrained on
            ImageNet, resizing 128×128 inputs internally to 224×224 and feeding
            a 256-unit dense head to classify 100 species (4.41M parameters).
          </p>
        </div>

        <div className="museum-card p-6">
          <div className="w-9 h-9 rounded bg-sage-100 border border-forest-900/15 flex items-center justify-center text-forest-900 mb-4">
            <Eye size={18} />
          </div>
          <h3 className="font-serif text-2xl font-semibold text-forest-900 mb-2">
            Grad-CAM Explainability
          </h3>
          <p className="text-sm text-charcoal-600 leading-relaxed">
            Computes gradients of the predicted class score with respect to
            EfficientNetB0&apos;s <code className="font-mono text-xs">top_conv</code>{' '}
            feature maps (7×7×1280), producing spatial heatmaps overlaid on the
            original specimen image.
          </p>
        </div>
      </section>

      {modelsData?.models && (
        <section className="museum-card p-6 overflow-x-auto">
          <h3 className="eyebrow mb-4">Registered Backend Architectures (GET /models)</h3>
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="border-b border-forest-900/15 text-charcoal-600">
                <th className="py-2 pr-4">Model</th>
                <th className="py-2 pr-4">Family</th>
                <th className="py-2 pr-4">Input</th>
                <th className="py-2 pr-4">Parameters</th>
                <th className="py-2">Role</th>
              </tr>
            </thead>
            <tbody>
              {modelsData.models.map((m) => (
                <tr key={m.id} className="border-b border-forest-900/10">
                  <td className="py-2.5 pr-4 font-medium text-forest-900">{m.name}</td>
                  <td className="py-2.5 pr-4">{m.family}</td>
                  <td className="py-2.5 pr-4 font-mono">{m.input_shape.join('×')}</td>
                  <td className="py-2.5 pr-4 font-mono">
                    {m.parameters ? m.parameters.toLocaleString() : '—'}
                  </td>
                  <td className="py-2.5">
                    {m.deployed ? (
                      <span className="px-2 py-0.5 rounded bg-sage-100 text-forest-900 font-medium">
                        Active ({m.role})
                      </span>
                    ) : (
                      <span className="text-charcoal-500">{m.role}</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </div>
  )
}
