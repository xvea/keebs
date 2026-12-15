import { useAuth } from '../context/AuthContext'
import { motion } from 'motion/react'
import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from?.pathname || '/builds'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!email.trim() || !password) {
      setError('Please enter your email and password.')
      return
    }

    try {
      setIsSubmitting(true)
      setError('')
      await login({ email: email.trim(), password })
      navigate(from, { replace: true })
    } catch (err) {
      setError(err.message || 'Sign in failed.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const inputClass =
    'w-full rounded-xs border border-input bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/70 transition-colors hover:border-muted-foreground focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/25'
  const labelClass = 'font-mono-tech mb-1.5 block text-[11px] font-medium tracking-wider text-muted-foreground uppercase'

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
      className="grid min-h-[calc(100dvh-10rem)] lg:grid-cols-12"
    >
      <div className="flex flex-col justify-center border-b border-border px-5 py-12 sm:px-8 sm:py-16 lg:col-span-6 lg:border-r lg:border-b-0 lg:py-20">
        <div>
          <p className="font-mono-tech mb-4 text-xs tracking-wider text-muted-foreground uppercase">
            Account Access
          </p>
          <h1 className="text-3xl font-semibold tracking-[-0.03em] text-foreground sm:text-5xl">
            Sign in to your <span className="text-muted-foreground">personal vault.</span>
          </h1>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
            Access your private keyboard builds, switch stash, and keycap vault, or publish selected boards to the
            Community showcase.
          </p>
        </div>
      </div>

      <div className="flex items-center justify-center px-5 py-12 sm:px-8 lg:col-span-6">
        <form onSubmit={handleSubmit} className="w-full max-w-md space-y-5">
          <div className="border-b border-border pb-4">
            <h2 className="text-xl font-semibold tracking-tight text-foreground">Login</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Enter your email and password to access your keyboard vault.
            </p>
          </div>

          <div>
            <label htmlFor="login-email" className={labelClass}>
              Email address
            </label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="login-password" className={labelClass}>
              Password
            </label>
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className={inputClass}
            />
          </div>

          {error && (
            <p role="alert" className="text-sm font-medium text-destructive">
              {error}
            </p>
          )}

          <motion.button
            type="submit"
            disabled={isSubmitting}
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.98 }}
            className="inline-flex h-10 w-full items-center justify-center rounded-xs bg-accent px-5 text-sm font-semibold text-accent-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
          >
            {isSubmitting ? 'Signing in...' : 'Sign in'}
          </motion.button>

          <p className="pt-2 text-center text-xs text-muted-foreground">
            Don&apos;t have an account?{' '}
            <Link to="/register" className="font-medium text-foreground underline underline-offset-4 hover:text-accent">
              Create one
            </Link>
          </p>
        </form>
      </div>
    </motion.div>
  )
}
