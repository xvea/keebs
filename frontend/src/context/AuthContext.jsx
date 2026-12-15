import { createContext, useCallback, useContext, useMemo, useState } from 'react'

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001'
const TOKEN_KEY = 'keebs_access_token'
const USER_KEY = 'keebs_auth_user'

const AuthContext = createContext(null)

const readStoredUser = () => {
  try {
    const raw = localStorage.getItem(USER_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY) || '')
  const [user, setUser] = useState(readStoredUser)

  const persistSession = useCallback((nextToken, nextUser) => {
    setToken(nextToken)
    setUser(nextUser)
    localStorage.setItem(TOKEN_KEY, nextToken)
    localStorage.setItem(USER_KEY, JSON.stringify(nextUser))
  }, [])

  const logout = useCallback(() => {
    setToken('')
    setUser(null)
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
  }, [])

  const login = useCallback(
    async ({ email, password }) => {
      const response = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })

      if (!response.ok) {
        const err = await response.json().catch(() => ({}))
        const message = Array.isArray(err.message) ? err.message.join(', ') : err.message
        if (response.status === 429) {
          throw new Error('Too many login attempts. Please wait 60 seconds and try again.')
        }
        throw new Error(message || 'Invalid email or password.')
      }

      const data = await response.json()
      persistSession(data.accessToken, data.user)
      return data
    },
    [persistSession]
  )

  const register = useCallback(
    async ({ name, email, password }) => {
      const response = await fetch(`${API_BASE}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      })

      if (!response.ok) {
        const err = await response.json().catch(() => ({}))
        const message = Array.isArray(err.message) ? err.message.join(', ') : err.message
        throw new Error(message || 'Registration failed.')
      }

      const data = await response.json()
      persistSession(data.accessToken, data.user)
      return data
    },
    [persistSession]
  )

  const authFetch = useCallback(
    async (url, options = {}) => {
      const headers = new Headers(options.headers || {})
      if (token) {
        headers.set('Authorization', `Bearer ${token}`)
      }
      const response = await fetch(url, { ...options, headers })
      if (response.status === 401) {
        logout()
      }
      return response
    },
    [token, logout]
  )

  const value = useMemo(
    () => ({
      user,
      token,
      isAuthenticated: Boolean(token && user),
      login,
      register,
      logout,
      authFetch,
    }),
    [user, token, login, register, logout, authFetch]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return ctx
}
