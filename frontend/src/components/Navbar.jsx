import { useAuth } from '../context/AuthContext'
import { motion } from 'motion/react'
import { NavLink, useNavigate } from 'react-router'

const PUBLIC_NAV_ITEMS = [
  { to: '/', label: 'Home' },
  { to: '/community', label: 'Community' },
]

const AUTH_NAV_ITEMS = [
  { to: '/', label: 'Home' },
  { to: '/builds', label: 'Builds' },
  { to: '/switches', label: 'Switches' },
  { to: '/keycaps', label: 'Keycaps' },
  { to: '/community', label: 'Community' },
]

export default function Navbar({ ctaLabel, onCtaClick, theme, onToggleTheme }) {
  const isDark = theme === 'dark'
  const { user, isAuthenticated, logout } = useAuth()
  const navigate = useNavigate()
  const navItems = isAuthenticated ? AUTH_NAV_ITEMS : PUBLIC_NAV_ITEMS

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur-xs">
      <div className="mx-auto flex max-w-7xl flex-wrap items-stretch justify-between border-x border-border sm:flex-nowrap">
        {/* Brand */}
        <NavLink
          to="/"
          className="flex items-center gap-3 border-r border-border px-5 py-3 transition-colors hover:bg-surface-hover sm:px-6"
        >
          <span
            aria-hidden="true"
            className="size-5 shrink-0 rounded-[2px] bg-accent shadow-[inset_0_-2px_0_rgb(0_0_0/0.2)]"
          />
          <div className="flex items-baseline gap-2.5">
            <span className="text-base font-semibold tracking-tight text-foreground">Keebs</span>
            <span className="font-mono-tech hidden text-[11px] text-muted-foreground md:inline">
              Archive
            </span>
          </div>
        </NavLink>

        {/* Navigation Links */}
        <nav
          aria-label="Primary navigation"
          className="order-3 flex w-full divide-x divide-border border-t border-border sm:order-2 sm:w-auto sm:flex-1 sm:border-t-0"
        >
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `relative flex flex-1 items-center justify-center px-3 py-2.5 text-xs transition-colors sm:flex-initial sm:px-5 sm:py-3 ${
                  isActive
                    ? 'bg-surface-hover font-medium text-foreground'
                    : 'text-muted-foreground hover:bg-surface-hover/60 hover:text-foreground'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span>{item.label}</span>
                  {isActive && (
                    <motion.span
                      layoutId="active-nav-indicator"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-x-0 bottom-0 h-[2px] bg-accent"
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Right Controls: Dedicated hairline grid cells */}
        <div className="order-2 flex items-stretch divide-x divide-border border-l border-border sm:order-3">
          {onToggleTheme && (
            <motion.button
              type="button"
              onClick={onToggleTheme}
              whileTap={{ scale: 0.95 }}
              aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
              title={isDark ? 'Light theme' : 'Dark theme'}
              className="grid w-11 place-items-center bg-background text-muted-foreground transition-colors hover:bg-surface-hover hover:text-foreground"
            >
              {isDark ? (
                <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" strokeLinecap="round" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                  <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" strokeLinejoin="round" />
                </svg>
              )}
            </motion.button>
          )}

          {isAuthenticated ? (
            <>
              <div className="hidden items-center px-3.5 text-xs text-muted-foreground lg:flex">
                <span className="font-mono-tech max-w-[120px] truncate text-[11px] text-foreground">
                  {user?.name}
                </span>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center px-3.5 text-xs text-muted-foreground transition-colors hover:bg-surface-hover hover:text-foreground"
              >
                Logout
              </button>
              {onCtaClick && ctaLabel && (
                <motion.button
                  type="button"
                  onClick={onCtaClick}
                  whileTap={{ scale: 0.98 }}
                  className="inline-flex items-center gap-1.5 bg-accent px-4 text-xs font-semibold text-accent-foreground transition-opacity hover:opacity-90 sm:px-5"
                >
                  <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                    <path d="M12 5v14M5 12h14" strokeLinecap="round" />
                  </svg>
                  <span>{ctaLabel}</span>
                </motion.button>
              )}
            </>
          ) : (
            <>
              <NavLink
                to="/login"
                className={({ isActive }) =>
                  `flex items-center px-4 text-xs transition-colors ${
                    isActive
                      ? 'bg-surface-hover font-medium text-foreground'
                      : 'text-muted-foreground hover:bg-surface-hover hover:text-foreground'
                  }`
                }
              >
                Login
              </NavLink>
              <NavLink
                to="/register"
                className="inline-flex items-center bg-accent px-4 text-xs font-semibold text-accent-foreground transition-opacity hover:opacity-90"
              >
                Register
              </NavLink>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
