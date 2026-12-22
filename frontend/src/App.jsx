import AskAiWidget from './components/AskAiWidget'
import Footer from './components/Footer'
import Navbar from './components/Navbar'
import ProtectedRoute from './components/ProtectedRoute'
import { AuthProvider, useAuth } from './context/AuthContext'
import BuildsPage from './pages/BuildsPage'
import CommunityPage from './pages/CommunityPage'
import HomePage from './pages/HomePage'
import KeycapsPage from './pages/KeycapsPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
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

function AppShell() {
  const location = useLocation()
  const navigate = useNavigate()
  const { isAuthenticated } = useAuth()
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
    if (!isAuthenticated) {
      navigate('/login')
      return
    }
    if (location.pathname === '/') {
      navigate('/builds')
      return
    }
    pageCtaRef.current?.()
  }

  const isAuthPage = location.pathname === '/login' || location.pathname === '/register'

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-screen flex-col bg-background text-foreground">
        <Navbar
          ctaLabel={!isAuthPage && isAuthenticated ? (CTA_LABELS[location.pathname] ?? 'Add build') : null}
          onCtaClick={!isAuthPage && isAuthenticated ? handleNavbarCta : null}
          theme={theme}
          onToggleTheme={toggleTheme}
        />

        <main className="mx-auto w-full max-w-7xl flex-1 border-x border-border">
          <AnimatePresence mode="wait">
            <Routes location={location} key={location.pathname}>
              <Route path="/" element={<HomePage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route
                path="/builds"
                element={
                  <ProtectedRoute>
                    <BuildsPage registerCta={registerCta} />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/switches"
                element={
                  <ProtectedRoute>
                    <SwitchesPage registerCta={registerCta} />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/keycaps"
                element={
                  <ProtectedRoute>
                    <KeycapsPage registerCta={registerCta} />
                  </ProtectedRoute>
                }
              />
              <Route path="/community" element={<CommunityPage registerCta={registerCta} />} />
            </Routes>
          </AnimatePresence>
        </main>

        <Footer />
        <AskAiWidget />
      </div>
    </MotionConfig>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <AppShell />
    </AuthProvider>
  )
}
