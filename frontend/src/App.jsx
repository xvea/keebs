import Footer from './components/Footer'
import Navbar from './components/Navbar'
import BuildsPage from './pages/BuildsPage'
import CommunityPage from './pages/CommunityPage'
import HomePage from './pages/HomePage'
import KeycapsPage from './pages/KeycapsPage'
import SwitchesPage from './pages/SwitchesPage'
import { AnimatePresence, MotionConfig } from 'motion/react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Route, Routes, useLocation, useNavigate } from 'react-router'

const getInitialTheme = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'

const CTA_LABELS = {
  '/': 'Add build',
  '/builds': 'Add build',
  '/switches': 'Add switch',
  '/keycaps': 'Add keycap',
  '/community': 'Share build',
}

export default function App() {
  const location = useLocation()
  const navigate = useNavigate()
  const [theme, setTheme] = useState(getInitialTheme)
  const pageCtaRef = useRef(null)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
  }, [theme])

  const toggleTheme = () => setTheme((current) => (current === 'dark' ? 'light' : 'dark'))

  const registerCta = useCallback((fn) => {
    pageCtaRef.current = fn
  }, [])

  const handleNavbarCta = () => {
    if (location.pathname === '/') {
      navigate('/builds')
      return
    }
    pageCtaRef.current?.()
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-screen flex-col bg-background text-foreground">
        <Navbar
          ctaLabel={CTA_LABELS[location.pathname] ?? 'Add build'}
          onCtaClick={handleNavbarCta}
          theme={theme}
          onToggleTheme={toggleTheme}
        />

        <main className="mx-auto w-full max-w-7xl flex-1 border-x border-border">
          <AnimatePresence mode="wait">
            <Routes location={location} key={location.pathname}>
              <Route path="/" element={<HomePage />} />
              <Route path="/builds" element={<BuildsPage registerCta={registerCta} />} />
              <Route path="/switches" element={<SwitchesPage registerCta={registerCta} />} />
              <Route path="/keycaps" element={<KeycapsPage registerCta={registerCta} />} />
              <Route path="/community" element={<CommunityPage registerCta={registerCta} />} />
            </Routes>
          </AnimatePresence>
        </main>

        <Footer />
      </div>
    </MotionConfig>
  )
}
