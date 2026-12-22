import { useEffect } from 'react'
import { BrowserRouter, NavLink, Route, Routes, useLocation } from 'react-router-dom'
import Footer from './components/Footer'
import Navbar from './components/Navbar'
import AboutPage from './pages/AboutPage'
import HomePage from './pages/HomePage'
import IdentifyPage from './pages/IdentifyPage'
import ModelLabPage from './pages/InsightsPage'
import SpeciesPage from './pages/SpeciesPage'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <div className="min-h-screen flex flex-col bg-ivory-100 text-charcoal-900">
        <Navbar />
        <main className="flex-1 pt-16">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/identify" element={<IdentifyPage />} />
            <Route path="/species" element={<SpeciesPage />} />
            <Route path="/model-lab" element={<ModelLabPage />} />
            <Route path="/about" element={<AboutPage />} />
            {/* Legacy route alias */}
            <Route path="/insights" element={<ModelLabPage />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  )
}

function NotFound() {
  return (
    <div className="max-w-3xl mx-auto px-6 py-28 text-center">
      <p className="eyebrow mb-3">Error 404</p>
      <h1 className="font-serif text-5xl text-forest-900 font-semibold mb-4">
        Specimen Not Found
      </h1>
      <p className="text-charcoal-600 text-base mb-8">
        The requested archive page does not exist in this field guide.
      </p>
      <NavLink to="/" className="btn-primary">
        Return to Home
      </NavLink>
    </div>
  )
}
