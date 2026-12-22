import { useEffect, useMemo, useState } from 'react'
import { ArrowDownAZ, ArrowUpZA, BookOpen, ExternalLink, Info, Loader2, Search, X } from 'lucide-react'
import { NavLink, useSearchParams } from 'react-router-dom'
import { fetchSpecies } from '../api/butterflyApi'
import SpeciesPhoto from '../components/SpeciesPhoto'
import { ALL_SPECIES_FALLBACK } from '../data/speciesList'
import { SPECIES_METADATA } from '../data/speciesMetadata'
import { displayName } from '../utils/format'

const FILTERS = [
  { id: 'all', label: 'All Classes' },
  { id: 'curated', label: 'Catalogued Metadata' },
  { id: 'butterfly', label: 'Butterflies (Verified)' },
  { id: 'moth', label: 'Moths (Verified)' },
  { id: 'uncatalogued', label: 'Pending Metadata' },
]

export default function SpeciesPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [speciesList, setSpeciesList] = useState([])
  const [loading, setLoading] = useState(true)
  const [usingFallback, setUsingFallback] = useState(false)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all')
  const [sortAsc, setSortAsc] = useState(true)

  const selectedKey = searchParams.get('species')

  useEffect(() => {
    let active = true
    async function load() {
      try {
        const data = await fetchSpecies()
        if (active && Array.isArray(data.species)) {
          setSpeciesList(data.species)
          setUsingFallback(false)
        }
      } catch {
        if (active) {
          setSpeciesList(ALL_SPECIES_FALLBACK)
          setUsingFallback(true)
        }
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => {
      active = false
    }
  }, [])

  const filteredSpecies = useMemo(() => {
    const q = query.trim().toLowerCase()
    const items = speciesList.filter((cls) => {
      const meta = SPECIES_METADATA[cls]
      if (filter === 'curated' && !meta) return false
      if (filter === 'uncatalogued' && meta) return false
      if (filter === 'butterfly' && meta?.type !== 'butterfly') return false
      if (filter === 'moth' && meta?.type !== 'moth') return false

      if (!q) return true
      const haystack = [
        cls,
        displayName(cls),
        meta?.commonName,
        meta?.scientificName,
        meta?.family,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
      return haystack.includes(q)
    })

    items.sort((a, b) => {
      const cmp = a.localeCompare(b)
      return sortAsc ? cmp : -cmp
    })
    return items
  }, [speciesList, query, filter, sortAsc])

  const openDetail = (cls) => {
    setSearchParams({ species: cls })
  }

  const closeDetail = () => {
    setSearchParams({})
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-12 lg:py-16 fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
        <div className="max-w-2xl">
          <p className="eyebrow mb-2">Lepidoptera Archive</p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-forest-900 mb-3">
            Species Explorer
          </h1>
          <p className="text-charcoal-600 text-base leading-relaxed">
            Browse all {speciesList.length || 100} butterfly and moth classes
            supported by EfficientNetB0. Verified field-guide entries are shown
            for catalogued species; remaining classes display authentic specimen
            photographs without fabricated biological claims.
          </p>
        </div>

        <NavLink to="/identify" className="btn-primary self-start md:self-auto text-sm">
          Identify a Specimen
        </NavLink>
      </div>

      {usingFallback && (
        <div className="mb-6 border border-forest-900/15 bg-sage-50 rounded px-4 py-3 flex items-center gap-2.5 text-xs text-charcoal-700">
          <Info size={15} className="text-forest-900 shrink-0" />
          <span>
            Backend offline — displaying the local 100-class reference list from{' '}
            <code className="font-mono">class_names.json</code>.
          </span>
        </div>
      )}

      {/* Controls */}
      <div className="museum-card p-4 sm:p-5 mb-8 space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-charcoal-500"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by common name, scientific name, family, or class label…"
              aria-label="Search species"
              className="w-full pl-10 pr-4 py-2.5 bg-ivory-100 border border-forest-900/20 rounded text-sm text-charcoal-900 placeholder:text-charcoal-500 focus:border-forest-900 focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={() => setSortAsc((prev) => !prev)}
            className="btn-secondary text-xs py-2.5 px-4 shrink-0"
            aria-label={sortAsc ? 'Sort Z to A' : 'Sort A to Z'}
          >
            {sortAsc ? <ArrowDownAZ size={15} /> : <ArrowUpZA size={15} />}
            {sortAsc ? 'A → Z' : 'Z → A'}
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Species filters">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id)}
                className={`px-3 py-1.5 rounded text-xs font-medium transition-colors border ${
                  filter === f.id
                    ? 'bg-forest-900 text-ivory-100 border-forest-900'
                    : 'bg-ivory-100 text-charcoal-700 border-forest-900/15 hover:border-forest-900/35'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <p className="text-xs text-charcoal-500">
            Showing <strong className="text-charcoal-900">{filteredSpecies.length}</strong> of{' '}
            {speciesList.length} classes
          </p>
        </div>
      </div>

      {/* Loading / Empty / Grid */}
      {loading ? (
        <div className="py-20 text-center">
          <Loader2 size={28} className="animate-spin text-forest-900 mx-auto mb-3" />
          <p className="text-sm text-charcoal-600">Loading 100-species catalogue…</p>
        </div>
      ) : filteredSpecies.length === 0 ? (
        <div className="museum-card p-12 text-center">
          <p className="font-serif text-2xl text-forest-900 mb-2">No Matching Species</p>
          <p className="text-sm text-charcoal-600 mb-4">
            Try adjusting your search query or filter selection.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('')
              setFilter('all')
            }}
            className="btn-secondary text-xs py-2 px-4"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filteredSpecies.map((cls) => {
            const meta = SPECIES_METADATA[cls]
            return (
              <button
                key={cls}
                type="button"
                onClick={() => openDetail(cls)}
                className="museum-card-interactive text-left overflow-hidden flex flex-col"
              >
                <div className="aspect-[4/3] bg-sage-100 overflow-hidden w-full">
                  <SpeciesPhoto
                    className={cls}
                    alt={meta?.commonName || displayName(cls)}
                    classNameExtra="w-full h-full"
                  />
                </div>
                <div className="p-4 flex-1 flex flex-col w-full">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-gold-700">
                      {meta ? `${meta.family} · ${meta.type}` : 'Dataset Class'}
                    </span>
                    {meta && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-sage-100 text-forest-900 border border-forest-900/15">
                        Catalogued
                      </span>
                    )}
                  </div>
                  <h2 className="font-serif text-xl font-semibold text-forest-900 leading-snug">
                    {meta?.commonName || displayName(cls)}
                  </h2>
                  {meta?.scientificName ? (
                    <p className="text-xs italic text-charcoal-500 mt-0.5">
                      {meta.scientificName}
                    </p>
                  ) : (
                    <p className="text-xs text-charcoal-500 mt-0.5">
                      Field-guide notes pending
                    </p>
                  )}
                </div>
              </button>
            )
          })}
        </div>
      )}

      {/* Detail Modal */}
      {selectedKey && (
        <SpeciesDetailModal classNameKey={selectedKey} onClose={closeDetail} />
      )}
    </div>
  )
}

function SpeciesDetailModal({ classNameKey, onClose }) {
  const meta = SPECIES_METADATA[classNameKey]

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-50 bg-forest-950/60 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={meta?.commonName || displayName(classNameKey)}
      onClick={onClose}
    >
      <div
        className="museum-card bg-ivory-50 max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close species detail"
          className="absolute top-4 right-4 w-9 h-9 rounded border border-forest-900/15 bg-ivory-100 flex items-center justify-center text-forest-900 hover:bg-sage-100"
        >
          <X size={18} />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 mb-6">
          <div className="md:col-span-5">
            <div className="aspect-[4/3] rounded overflow-hidden border border-forest-900/15 bg-sage-100">
              <SpeciesPhoto
                className={classNameKey}
                alt={meta?.commonName || displayName(classNameKey)}
              />
            </div>
            {meta?.imageCredit && (
              <p className="text-[11px] text-charcoal-500 mt-2">
                {meta.imageHref ? (
                  <a
                    href={meta.imageHref}
                    target="_blank"
                    rel="noreferrer"
                    className="underline hover:text-forest-900"
                  >
                    {meta.imageCredit}
                  </a>
                ) : (
                  meta.imageCredit
                )}
              </p>
            )}
          </div>

          <div className="md:col-span-7 pr-6">
            <p className="eyebrow mb-1">
              {meta ? `${meta.family} · ${meta.type}` : 'Lepidoptera Specimen'}
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-forest-900">
              {meta?.commonName || displayName(classNameKey)}
            </h2>
            {meta?.scientificName && (
              <p className="text-base italic text-charcoal-600 mt-1">
                {meta.scientificName}
              </p>
            )}
            <p className="text-xs text-charcoal-500 mt-3">
              Model Class Label:{' '}
              <code className="font-mono bg-sage-100 px-1.5 py-0.5 rounded text-forest-900">
                {classNameKey}
              </code>
            </p>

            {meta?.distribution && (
              <div className="mt-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-gold-700">
                  Geographical Distribution
                </p>
                <p className="text-sm text-charcoal-700 mt-0.5 leading-relaxed">
                  {meta.distribution}
                </p>
              </div>
            )}

            {meta?.habitat && (
              <div className="mt-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-gold-700">
                  Habitat
                </p>
                <p className="text-sm text-charcoal-700 mt-0.5 leading-relaxed">
                  {meta.habitat}
                </p>
              </div>
            )}
          </div>
        </div>

        {meta ? (
          <div className="space-y-5 pt-5 border-t border-forest-900/10">
            {meta.identifyingFeatures?.length > 0 && (
              <div>
                <h3 className="eyebrow mb-2">Identification Characteristics</h3>
                <ul className="space-y-1.5 text-sm text-charcoal-700 list-disc pl-5">
                  {meta.identifyingFeatures.map((feat) => (
                    <li key={feat}>{feat}</li>
                  ))}
                </ul>
              </div>
            )}

            {meta.lookFor?.length > 0 && (
              <div>
                <h3 className="eyebrow mb-2">Wing Colours &amp; Field Marks</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {meta.lookFor.map((item) => (
                    <div
                      key={item.label}
                      className="border border-forest-900/15 bg-ivory-100 rounded p-3"
                    >
                      <p className="text-xs font-semibold text-forest-900">
                        {item.label}
                      </p>
                      <p className="text-xs text-charcoal-600 mt-1 leading-relaxed">
                        {item.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {meta.facts?.length > 0 && (
              <div>
                <h3 className="eyebrow mb-2">Interesting Facts</h3>
                <ul className="space-y-1.5 text-sm text-charcoal-700 list-disc pl-5">
                  {meta.facts.map((fact) => (
                    <li key={fact}>{fact}</li>
                  ))}
                </ul>
              </div>
            )}

            {meta.sources?.length > 0 && (
              <div className="pt-2 flex flex-wrap gap-4">
                {meta.sources.map((src) => (
                  <a
                    key={src.href}
                    href={src.href}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-forest-900 hover:text-gold-700 underline"
                  >
                    <BookOpen size={13} />
                    {src.label}
                    <ExternalLink size={11} />
                  </a>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="border-t border-forest-900/10 pt-5">
            <div className="border border-forest-900/15 bg-sage-50 rounded p-5">
              <p className="text-sm font-medium text-forest-900 mb-1">
                Verified Biological Metadata Unavailable
              </p>
              <p className="text-xs text-charcoal-600 leading-relaxed">
                This class is part of the 100-species EfficientNetB0 training
                catalogue and can be identified by the classifier, but curated
                natural-history notes (scientific name, habitat, distribution,
                and field marks) have not yet been verified for this archive
                entry.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
