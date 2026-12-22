import { useState, useEffect } from 'react'
import { NavLink } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import ButterflyMark from './ButterflyMark'

const NAV_LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/identify', label: 'Identify', end: false },
  { to: '/species', label: 'Species Explorer', end: false },
  { to: '/model-lab', label: 'Model Lab', end: false },
  { to: '/about', label: 'About', end: false },
]

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-200 border-b ${
        scrolled
          ? 'bg-ivory-50/95 backdrop-blur-sm border-forest-900/15 shadow-sm'
          : 'bg-ivory-100/95 border-forest-900/10'
      }`}
    >
      <nav
        className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between"
        aria-label="Main navigation"
      >
        <NavLink
          to="/"
          className="flex items-center gap-2.5 group"
          aria-label="ButterflyAI home"
        >
          <ButterflyMark size={24} className="text-forest-900" />
          <span className="font-serif text-2xl font-semibold tracking-tight text-forest-900">
            Butterfly<span className="text-gold-700 font-normal italic">AI</span>
          </span>
        </NavLink>

        <ul className="hidden md:flex items-center gap-1" role="list">
          {NAV_LINKS.map(({ to, label, end }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={end}
                className={({ isActive }) =>
                  `px-3.5 py-2 text-sm font-medium rounded transition-colors ${
                    isActive
                      ? 'text-forest-900 bg-sage-200/75'
                      : 'text-charcoal-600 hover:text-forest-900 hover:bg-sage-100/70'
                  }`
                }
              >
                {label}
              </NavLink>
            </li>
          ))}
        </ul>

        <NavLink
          to="/identify"
          id="nav-cta-identify"
          className="hidden md:inline-flex btn-primary py-2 px-4 text-xs uppercase tracking-wider"
        >
          Identify a Species
        </NavLink>

        <button
          type="button"
          className="md:hidden text-forest-900 p-2 rounded hover:bg-sage-200/60 transition-colors"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          aria-label="Toggle navigation menu"
          id="mobile-menu-btn"
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </nav>

      {open && (
        <div className="md:hidden bg-ivory-50 border-t border-forest-900/10 px-6 py-4 flex flex-col gap-1">
          {NAV_LINKS.map(({ to, label, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `block px-3 py-2.5 rounded text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-sage-200 text-forest-900'
                    : 'text-charcoal-600 hover:text-forest-900 hover:bg-sage-100'
                }`
              }
            >
              {label}
            </NavLink>
          ))}
          <NavLink
            to="/identify"
            onClick={() => setOpen(false)}
            className="btn-primary mt-2 text-center"
          >
            Identify a Species
          </NavLink>
        </div>
      )}
    </header>
  )
}
