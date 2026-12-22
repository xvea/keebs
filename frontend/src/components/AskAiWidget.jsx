import { useAuth } from '../context/AuthContext'
import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router'

const API_URL = `${import.meta.env.VITE_API_URL || 'http://localhost:3001'}/ai/ask`

const QUICK_PROMPTS = [
  'Buatkan draf build 65% gasket mount pakai Gateron Oil King dan GMK WoB, budget 4,5 juta',
  'Apa beda suara switch Linear, Tactile, dan Clicky?',
  'Buatkan draf switch tactile 62g stok 90 pcs harga 590 ribu',
]

const ENTITY_ROUTES = {
  build: '/builds',
  switch: '/switches',
  keycap: '/keycaps',
}

export default function AskAiWidget() {
  const { authFetch, isAuthenticated } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  const [isOpen, setIsOpen] = useState(false)
  const [prompt, setPrompt] = useState('')
  const [messages, setMessages] = useState([])
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!isAuthenticated) {
      setIsOpen(false)
      navigate('/login', { state: { from: location } })
      return
    }

    const trimmed = prompt.trim()
    if (trimmed.length < 2) {
      setError('Tuliskan pertanyaan atau instruksi minimal 2 karakter.')
      return
    }

    setMessages((prev) => [...prev, { role: 'user', text: trimmed }])
    setPrompt('')
    setError('')
    setIsLoading(true)

    try {
      const response = await authFetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: trimmed, page: location.pathname }),
      })

      if (!response.ok) {
        const err = await response.json().catch(() => ({}))
        const message = Array.isArray(err.message) ? err.message.join(', ') : err.message
        throw new Error(message || `Gagal memproses permintaan AI (HTTP ${response.status}).`)
      }

      const data = await response.json()
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: data.reply,
          mode: data.mode,
          entity: data.entity,
          draft: data.draft,
          fallbackUsed: data.fallbackUsed,
        },
      ])

      if (data.mode === 'draft' && data.draft && ENTITY_ROUTES[data.entity]) {
        const targetRoute = ENTITY_ROUTES[data.entity]
        navigate(targetRoute, {
          state: {
            aiDraft: data.draft,
            aiFallbackUsed: Boolean(data.fallbackUsed),
            aiDraftNonce: Date.now(),
          },
        })
      }
    } catch (err) {
      setError(err.message || 'Terjadi kesalahan saat menghubungi layanan AI.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="fixed right-5 bottom-5 z-40 flex flex-col items-end gap-3 sm:right-6 sm:bottom-6">
      <AnimatePresence>
        {isOpen && (
          <motion.section
            role="dialog"
            aria-label="Ask AI assistant"
            initial={{ opacity: 0, y: 12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.97 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="flex w-[min(24rem,calc(100vw-2.5rem))] flex-col overflow-hidden rounded-xs border border-border bg-surface-raised shadow-[0_18px_48px_rgb(0_0_0/0.35)]"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-border bg-background px-4 py-3">
              <div>
                <p className="font-mono-tech text-[10px] font-medium tracking-wider text-accent uppercase">
                  Keebs Assistant
                </p>
                <h2 className="text-sm font-semibold tracking-tight text-foreground">Ask AI</h2>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close Ask AI"
                className="grid size-7 place-items-center rounded-xs border border-transparent text-muted-foreground transition-colors hover:border-border hover:bg-surface-hover hover:text-foreground"
              >
                <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
                </svg>
              </button>
            </div>

            {/* Messages / Quick Prompts */}
            <div className="max-h-72 space-y-3 overflow-y-auto px-4 py-3.5">
              {messages.length === 0 ? (
                <div className="space-y-2">
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    Tanya seputar build, switch, keycaps, dan komunitas—atau minta buatkan draf form untuk Anda tinjau
                    sebelum disimpan.
                  </p>
                  <div className="space-y-1.5 pt-1">
                    {QUICK_PROMPTS.map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => setPrompt(q)}
                        className="block w-full rounded-xs border border-border bg-background px-2.5 py-2 text-left text-[11px] leading-snug text-muted-foreground transition-colors hover:border-muted-foreground/50 hover:bg-surface-hover hover:text-foreground"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                messages.map((msg, idx) => (
                  <div
                    key={idx}
                    className={`rounded-xs border px-3 py-2 text-xs leading-relaxed ${
                      msg.role === 'user'
                        ? 'ml-6 border-accent/40 bg-accent/10 text-foreground'
                        : 'mr-4 border-border bg-background text-foreground'
                    }`}
                  >
                    <p className="font-mono-tech mb-1 text-[9px] tracking-wider text-muted-foreground uppercase">
                      {msg.role === 'user' ? 'You' : msg.mode === 'draft' ? `Draft · ${msg.entity}` : 'AI'}
                    </p>
                    <p className="whitespace-pre-wrap">{msg.text}</p>
                    {msg.mode === 'draft' && (
                      <p className="font-mono-tech mt-1.5 text-[10px] text-accent">
                        {msg.fallbackUsed
                          ? 'Draf dinormalisasi dengan nilai fallback aman. Silakan tinjau & simpan.'
                          : 'Draf dimuat ke form. Tekan Save untuk menyimpan.'}
                      </p>
                    )}
                  </div>
                ))
              )}

              {error && (
                <p
                  role="alert"
                  className="rounded-xs border border-destructive/40 bg-destructive/10 px-3 py-2 text-[11px] font-medium text-destructive"
                >
                  {error}
                </p>
              )}
            </div>

            {/* Composer */}
            <form onSubmit={handleSubmit} className="border-t border-border bg-background p-3">
              <div className="flex items-end gap-2">
                <textarea
                  rows={2}
                  value={prompt}
                  onChange={(e) => {
                    setPrompt(e.target.value)
                    if (error) setError('')
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault()
                      handleSubmit(e)
                    }
                  }}
                  placeholder={isAuthenticated ? 'Ask anything or draft a build...' : 'Sign in to use Ask AI'}
                  className="flex-1 resize-none rounded-xs border border-input bg-surface px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground/70 focus-visible:border-ring focus-visible:outline-none"
                />
                <button
                  type="submit"
                  disabled={isLoading}
                  className="h-9 shrink-0 rounded-xs bg-accent px-3.5 text-xs font-semibold text-accent-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
                >
                  {isLoading ? '...' : 'Send'}
                </button>
              </div>
            </form>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Bottom-right Text Trigger Button (No icon-only) */}
      <motion.button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        whileHover={{ y: -1 }}
        whileTap={{ scale: 0.97 }}
        className="inline-flex h-10 items-center rounded-xs border border-accent/60 bg-accent px-4 text-xs font-semibold tracking-tight text-accent-foreground shadow-[0_8px_24px_rgb(0_0_0/0.28)] transition-opacity hover:opacity-95"
      >
        {isOpen ? 'Close AI' : 'Ask AI'}
      </motion.button>
    </div>
  )
}
