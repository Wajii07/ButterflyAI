import ArchitectureDiagram from '../components/ArchitectureDiagram'

const MODEL_EVOLUTION = [
  {
    title: 'Single-Layer ANN',
    detail:
      'Flattens 128×128×3 RGB pixels directly into a 100-unit Softmax Dense layer. Served as a baseline (1.0% initial / 44.0% improved validation accuracy), demonstrating that linear pixel mappings cannot capture spatial wing geometry.',
  },
  {
    title: 'Multi-Layer ANN (MLP)',
    detail:
      'Adds dense hidden layers with normalization and dropout (12.63M parameters, 33.2% validation accuracy). While deeper, flattening RGB inputs still discards 2D spatial locality.',
  },
  {
    title: 'Convolutional Neural Networks (CNN)',
    detail:
      'Introduces 2D convolutional filters, batch normalization, and pooling to learn edges, spots, and venation directly from images—lifting validation accuracy to 66.4% (Original CNN) and 74.6% (Improved CNN).',
  },
  {
    title: 'EfficientNetB0 Transfer Learning',
    detail:
      'Builds on ImageNet-pretrained EfficientNetB0 (internal 224×224 resizing, 4.41M parameters) with a custom classification head, achieving 94.6% validation accuracy and 94.4% test accuracy across 100 classes.',
  },
  {
    title: 'Binary CNN Detector',
    detail:
      'A lightweight 110,785-parameter convolutional gatekeeper trained to distinguish butterflies/moths from non-butterfly images, rejecting 97.2% of negative test images at the 0.80 threshold.',
  },
]

const TECHNOLOGIES = [
  'TensorFlow & Keras (CPU Inference)',
  'EfficientNetB0 Transfer Learning',
  'Grad-CAM (top_conv Spatial Attribution)',
  'FastAPI & Uvicorn',
  'Pillow & NumPy',
  'React 19, Vite & Tailwind CSS',
]

export default function AboutPage() {
  return (
    <div className="max-w-5xl mx-auto px-6 py-12 lg:py-16 fade-in space-y-14">
      {/* Header */}
      <header className="max-w-3xl">
        <p className="eyebrow mb-2">Research Methodology &amp; Documentation</p>
        <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-forest-900 mb-4">
          About ButterflyAI
        </h1>
        <p className="text-charcoal-600 text-base sm:text-lg leading-relaxed">
          ButterflyAI is a university neural networks research project upgraded
          from a 15-class midterm ANN prototype to a production-structured,
          two-stage Lepidoptera identification system covering 100 butterfly and
          moth species with Grad-CAM visual explainability.
        </p>
      </header>

      {/* Objectives */}
      <section className="museum-card p-7">
        <p className="eyebrow mb-2">Project Objectives</p>
        <h2 className="font-serif text-3xl font-semibold text-forest-900 mb-4">
          From Closed-Set Classification to Reliable Field-Guide Inference
        </h2>
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-charcoal-700 list-disc pl-5">
          <li>Scale species coverage from 15 midterm classes to all 100 butterfly and moth classes.</li>
          <li>Prevent non-butterfly images from receiving forced species predictions via a Stage 1 Binary CNN.</li>
          <li>Calibrate acceptance thresholds (0.80 binary, 0.75 species) to flag uncertain predictions honestly.</li>
          <li>Provide real-time Grad-CAM attention overlays on accepted predictions for scientific transparency.</li>
          <li>Compare feedforward ANNs, custom CNNs, and EfficientNetB0 transfer learning rigorously.</li>
        </ul>
      </section>

      {/* Datasets */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="museum-card p-6">
          <p className="eyebrow mb-1">Primary Dataset</p>
          <h2 className="font-serif text-2xl font-semibold text-forest-900 mb-2">
            Butterfly &amp; Moth 100-Species Dataset
          </h2>
          <p className="text-sm text-charcoal-600 leading-relaxed">
            Covers 100 distinct butterfly and moth classes with preserved
            training, validation, and held-out test splits (500 positive test
            images—5 per class—used in the final system evaluation).
          </p>
        </div>

        <div className="museum-card p-6">
          <p className="eyebrow mb-1">Negative Class Dataset</p>
          <h2 className="font-serif text-2xl font-semibold text-forest-900 mb-2">
            CIFAR-100 Negative Image Dataset
          </h2>
          <p className="text-sm text-charcoal-600 leading-relaxed">
            Non-butterfly natural and everyday images sourced from CIFAR-100 were
            used to train and evaluate the Binary CNN detector (500 negative test
            images), teaching Stage 1 to reject unrelated subjects.
          </p>
        </div>
      </section>

      {/* Two-Stage Architecture Diagram */}
      <section>
        <ArchitectureDiagram />
      </section>

      {/* Model Evolution */}
      <section>
        <p className="eyebrow mb-2">Neural Network Architectures</p>
        <h2 className="font-serif text-3xl font-semibold text-forest-900 mb-6">
          Model Progression &amp; Threshold Optimization
        </h2>
        <div className="space-y-4">
          {MODEL_EVOLUTION.map((item) => (
            <div key={item.title} className="museum-card p-6">
              <h3 className="font-serif text-2xl font-semibold text-forest-900 mb-1.5">
                {item.title}
              </h3>
              <p className="text-sm text-charcoal-600 leading-relaxed">{item.detail}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
          <div className="museum-card p-6 bg-sage-50/60">
            <h3 className="font-serif text-2xl font-semibold text-forest-900 mb-2">
              Confidence Threshold Optimization
            </h3>
            <p className="text-sm text-charcoal-700 leading-relaxed">
              Validation sweeps selected <strong>0.80</strong> for the Binary
              CNN (minimizing false positives to 3.0% on validation) and{' '}
              <strong>0.75</strong> for EfficientNetB0 (raising accepted
              validation accuracy from 94.6% to 97.62% while retaining 92.6%
              coverage).
            </p>
          </div>

          <div className="museum-card p-6 bg-sage-50/60">
            <h3 className="font-serif text-2xl font-semibold text-forest-900 mb-2">
              Explainable AI with Grad-CAM
            </h3>
            <p className="text-sm text-charcoal-700 leading-relaxed">
              Grad-CAM computes gradients from the winning class logit back to
              EfficientNetB0&apos;s <code className="font-mono text-xs">top_conv</code>{' '}
              layer, verifying whether predictions rely on wing markings rather
              than background artifacts.
            </p>
          </div>
        </div>
      </section>

      {/* Technologies, Limitations & Future */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="museum-card p-6">
          <p className="eyebrow mb-2">Stack</p>
          <h3 className="font-serif text-2xl font-semibold text-forest-900 mb-3">
            Technologies Used
          </h3>
          <ul className="space-y-2 text-sm text-charcoal-700">
            {TECHNOLOGIES.map((t) => (
              <li key={t} className="flex items-start gap-2">
                <span className="text-gold-700 font-bold">·</span>
                <span>{t}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="museum-card p-6">
          <p className="eyebrow mb-2">Constraints</p>
          <h3 className="font-serif text-2xl font-semibold text-forest-900 mb-3">
            Project Limitations
          </h3>
          <ul className="space-y-2 text-sm text-charcoal-700 list-disc pl-4">
            <li>Closed to 100 trained Lepidoptera species; unseen species may be marked uncertain or misclassified.</li>
            <li>Low-resolution or heavily occluded specimens may fall below the 0.80 or 0.75 thresholds.</li>
            <li>Curated field-guide prose currently covers 15 species; 85 classes await verified biological notes.</li>
          </ul>
        </div>

        <div className="museum-card p-6">
          <p className="eyebrow mb-2">Roadmap</p>
          <h3 className="font-serif text-2xl font-semibold text-forest-900 mb-3">
            Future Enhancements
          </h3>
          <ul className="space-y-2 text-sm text-charcoal-700 list-disc pl-4">
            <li>Expand verified taxonomic metadata across all 100 species entries.</li>
            <li>Incorporate out-of-distribution calibration for closely related mimics (e.g., Monarch vs. Viceroy).</li>
            <li>Support batch specimen auditing and exportable field-guide reports.</li>
          </ul>
        </div>
      </section>
    </div>
  )
}
