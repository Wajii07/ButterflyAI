import { NavLink } from 'react-router-dom'
import ButterflyMark from './ButterflyMark'

const CURRENT_YEAR = new Date().getFullYear()

export default function Footer() {
  return (
    <footer className="bg-forest-950 text-ivory-100 border-t border-forest-800 mt-20">
      <div className="max-w-6xl mx-auto px-6 py-14">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 pb-10 border-b border-ivory-100/10">
          <div>
            <div className="flex items-center gap-2.5 mb-3">
              <ButterflyMark size={22} />
              <span className="font-serif text-2xl font-semibold text-ivory-100">
                Butterfly<span className="text-gold-400 font-normal italic">AI</span>
              </span>
            </div>
            <p className="text-ivory-200/75 text-sm leading-relaxed max-w-sm">
              A university deep learning research project combining a Binary CNN
              detector, EfficientNetB0 species classifier, and Grad-CAM visual
              explanations across 100 butterfly and moth classes.
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-400 mb-4">
              Field Guide Sections
            </p>
            <nav aria-label="Footer navigation">
              <ul className="flex flex-col gap-2">
                {[
                  { to: '/', label: 'Home' },
                  { to: '/identify', label: 'Identify a Species' },
                  { to: '/species', label: 'Species Explorer (100 Classes)' },
                  { to: '/model-lab', label: 'Model Lab & Metrics' },
                  { to: '/about', label: 'About & Methodology' },
                ].map(({ to, label }) => (
                  <li key={to}>
                    <NavLink
                      to={to}
                      className="text-ivory-200/75 text-sm hover:text-ivory-50 transition-colors"
                    >
                      {label}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-400 mb-4">
              Verified Benchmarks
            </p>
            <ul className="flex flex-col gap-2 text-sm text-ivory-200/75">
              <li>100 supported butterfly &amp; moth classes</li>
              <li>94.6% EfficientNetB0 validation accuracy</li>
              <li>97.06% accepted species test accuracy</li>
              <li>97.2% non-butterfly rejection rate (test)</li>
              <li>91.5% strict overall system test success</li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-ivory-200/55">
          <p>
            Educational &amp; research use only · Predictions are probabilistic and
            assisted by Grad-CAM explainability.
          </p>
          <p>ButterflyAI · Finals Upgrade · {CURRENT_YEAR}</p>
        </div>
      </div>
    </footer>
  )
}
