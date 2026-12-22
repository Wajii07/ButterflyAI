import { ArrowRight, CheckCircle2, Eye, Layers, ShieldCheck } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import SpeciesPhoto from '../components/SpeciesPhoto'
import { PROJECT_HEADLINE_STATS, RESULTS_FINAL_CHARTS } from '../data/modelResults'
import { SPECIES_METADATA } from '../data/speciesMetadata'
import { displayName } from '../utils/format'

const FEATURED_SPECIES = [
  'MOURNING CLOAK',
  'BROOKES BIRDWING',
  'ATALA',
  'HERCULES MOTH',
]

const HEADLINE_METRICS = [
  {
    value: `${PROJECT_HEADLINE_STATS.supportedClasses}`,
    label: 'Supported Classes',
    context: 'Butterfly & moth species',
  },
  {
    value: `${PROJECT_HEADLINE_STATS.efficientNetValAccuracy}%`,
    label: 'EfficientNetB0 Accuracy',
    context: 'Validation split',
  },
  {
    value: `${PROJECT_HEADLINE_STATS.acceptedSpeciesTestAccuracy}%`,
    label: 'Accepted Species Accuracy',
    context: 'Final system test',
  },
  {
    value: `${PROJECT_HEADLINE_STATS.nonButterflyRejectionRate}%`,
    label: 'Non-Butterfly Rejection',
    context: 'Final system test',
  },
  {
    value: `${PROJECT_HEADLINE_STATS.strictSystemTestSuccess}%`,
    label: 'Strict System Success',
    context: 'Final system test',
  },
]

export default function HomePage() {
  return (
    <div className="fade-in">
      {/* Editorial Hero */}
      <section className="max-w-6xl mx-auto px-6 pt-12 pb-16 lg:pt-20 lg:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-7">
            <p className="eyebrow mb-4">Natural History &amp; Deep Learning Field Guide</p>
            <h1 className="font-serif text-5xl sm:text-6xl lg:text-[4rem] font-semibold text-forest-900 leading-[1.06] tracking-tight mb-6">
              Discover the extraordinary world of butterflies.
            </h1>
            <p className="text-charcoal-600 text-base sm:text-lg leading-relaxed max-w-xl mb-8">
              ButterflyAI pairs a two-stage convolutional vision pipeline with
              visual Grad-CAM explanations to verify Lepidoptera specimens and
              identify 100 butterfly and moth species with transparent confidence
              thresholds.
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <NavLink to="/identify" className="btn-primary">
                Identify a Species
                <ArrowRight size={16} />
              </NavLink>
              <NavLink to="/species" className="btn-secondary">
                Explore Species
              </NavLink>
            </div>
          </div>

          <div className="lg:col-span-5">
            <figure className="museum-card p-3 bg-ivory-50">
              <div className="aspect-[4/3] overflow-hidden rounded-sm bg-sage-100">
                <img
                  src="/images/hero-mourning-cloak.jpg"
                  alt="Mourning Cloak butterfly (Nymphalis antiopa) resting on foliage"
                  className="w-full h-full object-cover"
                />
              </div>
              <figcaption className="pt-3 px-1 flex items-baseline justify-between gap-4 text-xs text-charcoal-600">
                <span>
                  <strong className="font-medium text-forest-900">Mourning Cloak</strong>{' '}
                  <em className="italic">Nymphalis antiopa</em>
                </span>
                <span className="text-gold-700 font-medium uppercase tracking-wider text-[11px]">
                  Plate I
                </span>
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* Verified Metrics Strip */}
      <section className="bg-sage-100/70 border-y border-forest-900/10 py-12 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-8">
            <div>
              <p className="eyebrow mb-1">Empirical Benchmarks</p>
              <h2 className="font-serif text-3xl font-semibold text-forest-900">
                Measured Performance Across Validation &amp; Test Splits
              </h2>
            </div>
            <NavLink
              to="/model-lab"
              className="text-sm font-medium text-forest-900 hover:text-gold-700 inline-flex items-center gap-1.5 transition-colors"
            >
              Inspect full Model Lab <ArrowRight size={14} />
            </NavLink>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {HEADLINE_METRICS.map((item) => (
              <div key={item.label} className="museum-card p-5 bg-ivory-50">
                <p className="font-serif text-3xl sm:text-4xl font-semibold text-forest-900 mb-1">
                  {item.value}
                </p>
                <p className="text-sm font-medium text-charcoal-900 leading-snug">
                  {item.label}
                </p>
                <p className="text-xs text-gold-700 mt-1.5 uppercase tracking-wider font-medium">
                  {item.context}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How the Two-Stage System Works */}
      <section className="max-w-6xl mx-auto px-6 py-20">
        <div className="max-w-2xl mb-12">
          <p className="eyebrow mb-2">Methodology</p>
          <h2 className="font-serif text-4xl font-semibold text-forest-900 mb-3">
            How the Identification System Works
          </h2>
          <p className="text-charcoal-600 text-base leading-relaxed">
            Instead of forcing every uploaded photo into a species label,
            ButterflyAI separates specimen verification from species classification
            and explains accepted predictions visually.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="museum-card p-7">
            <div className="w-10 h-10 rounded bg-sage-100 border border-forest-900/15 flex items-center justify-center text-forest-900 mb-5">
              <ShieldCheck size={20} />
            </div>
            <p className="text-xs font-semibold uppercase tracking-wider text-gold-700 mb-1">
              Stage 01 · Gatekeeper
            </p>
            <h3 className="font-serif text-2xl font-semibold text-forest-900 mb-2.5">
              Binary Butterfly Detector
            </h3>
            <p className="text-sm text-charcoal-600 leading-relaxed">
              A dedicated Binary CNN evaluates whether a butterfly or moth is
              present. Images below the 80% confidence threshold are rejected
              before species classification runs.
            </p>
          </div>

          <div className="museum-card p-7">
            <div className="w-10 h-10 rounded bg-sage-100 border border-forest-900/15 flex items-center justify-center text-forest-900 mb-5">
              <Layers size={20} />
            </div>
            <p className="text-xs font-semibold uppercase tracking-wider text-gold-700 mb-1">
              Stage 02 · Classification
            </p>
            <h3 className="font-serif text-2xl font-semibold text-forest-900 mb-2.5">
              EfficientNetB0 Classifier
            </h3>
            <p className="text-sm text-charcoal-600 leading-relaxed">
              Verified images are classified across 100 Lepidoptera classes.
              Predictions below 75% confidence are marked uncertain with top-three
              candidates rather than over-claiming a match.
            </p>
          </div>

          <div className="museum-card p-7">
            <div className="w-10 h-10 rounded bg-sage-100 border border-forest-900/15 flex items-center justify-center text-forest-900 mb-5">
              <Eye size={20} />
            </div>
            <p className="text-xs font-semibold uppercase tracking-wider text-gold-700 mb-1">
              Stage 03 · Interpretability
            </p>
            <h3 className="font-serif text-2xl font-semibold text-forest-900 mb-2.5">
              Grad-CAM Explainability
            </h3>
            <p className="text-sm text-charcoal-600 leading-relaxed">
              For accepted identifications, gradients from EfficientNetB0&apos;s{' '}
              <code className="font-mono text-xs bg-sage-100 px-1 py-0.5 rounded">
                top_conv
              </code>{' '}
              layer highlight the wing markings and anatomical regions driving the
              decision.
            </p>
          </div>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-6">
        <div className="editorial-rule" />
      </div>

      {/* Featured Species */}
      <section className="max-w-6xl mx-auto px-6 py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="eyebrow mb-2">Curated Specimens</p>
            <h2 className="font-serif text-4xl font-semibold text-forest-900">
              Featured Species from the Archive
            </h2>
          </div>
          <NavLink to="/species" className="btn-secondary text-sm py-2 px-4">
            Browse All 100 Species
            <ArrowRight size={15} />
          </NavLink>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {FEATURED_SPECIES.map((key) => {
            const meta = SPECIES_METADATA[key]
            return (
              <NavLink
                key={key}
                to={`/species?species=${encodeURIComponent(key)}`}
                className="museum-card-interactive overflow-hidden flex flex-col"
              >
                <div className="aspect-[4/3] bg-sage-100 overflow-hidden">
                  <SpeciesPhoto
                    className={key}
                    alt={meta?.commonName || displayName(key)}
                    classNameExtra="w-full h-full"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-gold-700 mb-1">
                    {meta?.family || 'Lepidoptera'} · {meta?.type || 'specimen'}
                  </p>
                  <h3 className="font-serif text-2xl font-semibold text-forest-900 leading-tight">
                    {meta?.commonName || displayName(key)}
                  </h3>
                  {meta?.scientificName && (
                    <p className="text-xs italic text-charcoal-500 mt-0.5 mb-3">
                      {meta.scientificName}
                    </p>
                  )}
                  <p className="text-xs text-charcoal-600 line-clamp-2 mt-auto">
                    {meta?.identifyingFeatures?.[0] || meta?.distribution}
                  </p>
                </div>
              </NavLink>
            )
          })}
        </div>
      </section>

      {/* Explainable AI & Model Progression */}
      <section className="bg-forest-900 text-ivory-100 py-20 px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-400 mb-3">
              Explainable AI &amp; Model Evolution
            </p>
            <h2 className="font-serif text-4xl font-semibold text-ivory-50 mb-4 leading-tight">
              From 1.0% Feedforward Baseline to 94.6% Transfer Learning
            </h2>
            <p className="text-ivory-200/80 text-base leading-relaxed mb-6">
              Our comparative experiments demonstrate why spatial convolutions
              outperform flattened dense networks on fine-grained wing patterns—and
              how Grad-CAM makes EfficientNetB0&apos;s visual focus inspectable.
            </p>
            <ul className="space-y-2.5 text-sm text-ivory-200/85 mb-8">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 size={16} className="text-gold-400 mt-0.5 shrink-0" />
                <span>
                  Single-Layer ANN (1.0%) and Multi-Layer ANN (33.2%) lose 2D
                  spatial structure when flattening pixels.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 size={16} className="text-gold-400 mt-0.5 shrink-0" />
                <span>
                  Custom CNNs improve validation accuracy to 66.4% and 74.6% by
                  learning local edges and wing spots.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 size={16} className="text-gold-400 mt-0.5 shrink-0" />
                <span>
                  Fine-tuned EfficientNetB0 reaches 94.6% validation accuracy
                  (94.4% test accuracy) with real-time Grad-CAM overlays.
                </span>
              </li>
            </ul>
            <NavLink
              to="/model-lab"
              className="inline-flex items-center gap-2 px-6 py-3 rounded bg-ivory-100 text-forest-900 font-medium text-sm hover:bg-ivory-50 transition-colors"
            >
              Explore Model Lab &amp; Curves
              <ArrowRight size={15} />
            </NavLink>
          </div>

          <div className="lg:col-span-6">
            <figure className="bg-ivory-50 text-charcoal-900 p-3 rounded border border-ivory-100/20">
              <img
                src={RESULTS_FINAL_CHARTS.gradcamComparison}
                alt="Saved Grad-CAM comparison showing original specimen, heatmap, and overlay"
                className="w-full rounded-sm"
              />
              <figcaption className="pt-2.5 px-1 text-xs text-charcoal-600">
                Saved Grad-CAM diagnostic from <code className="font-mono">results_final/gradcam/</code>{' '}
                illustrating model attention on wing venation and colouration.
              </figcaption>
            </figure>
          </div>
        </div>
      </section>
    </div>
  )
}
