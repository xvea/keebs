import { useAuth } from '../../context/AuthContext'
import { motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'

const API_URL = `${import.meta.env.VITE_API_URL || 'http://localhost:3001'}/ai/parse-build`

const EXAMPLE_PROMPTS = [
  'Keyboard 65% gasket mount pakai Mode Envoy, switch Gateron Oil King linear, keycap GMK WoB, suara creamy, budget 4,5 juta',
  'TKL tactile build untuk mengetik kantor, Boba U4T, keycap PBTfans Beige, suara thocky, estimasi 3 juta',
]

export default function AskAiDialog({ open, onClose, onDraftReady }) {
  const { authFetch } = useAuth()
  const dialogRef = useRef(null)
  const [prompt, setPrompt] = useState('')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open) {
      setError('')
      if (!dialog.open) dialog.showModal()
    } else if (dialog.open) {
      dialog.close()
    }
  }, [open])

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (prompt.trim().length < 5) {
      setError('Tuliskan deskripsi build minimal 5 karakter.')
      return
    }

    try {
      setIsLoading(true)
      setError('')
      const response = await authFetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: prompt.trim() }),
      })

      if (!response.ok) {
        const err = await response.json().catch(() => ({}))
        const message = Array.isArray(err.message) ? err.message.join(', ') : err.message
        throw new Error(message || `Gagal memproses permintaan AI (HTTP ${response.status}).`)
      }

      const data = await response.json()
      onDraftReady?.(data.draft, data.fallbackUsed)
      setPrompt('')
      onClose()
    } catch (err) {
      setError(err.message || 'Terjadi kesalahan saat menghubungi layanan AI.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <dialog
      ref={dialogRef}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose()
      }}
      className="build-dialog m-auto max-h-none w-[min(36rem,calc(100%-1.5rem))] max-w-none overflow-visible bg-transparent p-0 text-foreground"
    >
      {open && (
        <motion.div
          initial={{ opacity: 0, y: 10, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="overflow-hidden rounded-xs border border-border bg-surface-raised"
        >
          {/* Header */}
          <div className="flex items-start justify-between gap-4 border-b border-border px-6 py-5">
            <div>
              <p className="font-mono-tech text-[11px] font-medium tracking-wider text-accent uppercase">
                Gemini Draft Assistant
              </p>
              <h2 className="mt-1 text-lg font-semibold tracking-tight text-foreground">Ask AI</h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Describe your keyboard build in plain text. AI will fill the form as a draft for you to review before
                saving.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Ask AI dialog"
              className="grid size-8 shrink-0 place-items-center rounded-xs border border-border text-muted-foreground transition-colors hover:bg-surface-hover hover:text-foreground"
            >
              <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.75">
                <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
              </svg>
            </button>
          </div>

          {/* Body */}
          <form onSubmit={handleSubmit} className="space-y-4 p-6">
            <div>
              <label
                htmlFor="ask-ai-prompt"
                className="font-mono-tech mb-1.5 block text-[11px] font-medium tracking-wider text-muted-foreground uppercase"
              >
                Build description
              </label>
              <textarea
                id="ask-ai-prompt"
                rows={4}
                value={prompt}
                onChange={(e) => {
                  setPrompt(e.target.value)
                  if (error) setError('')
                }}
                placeholder="e.g. Build 75% gasket mount with Gateron Oil King linear switches, GMK WoB keycaps, creamy sound, around 3.5 million IDR"
                className="w-full resize-none rounded-xs border border-input bg-background px-3.5 py-2.5 text-sm leading-relaxed text-foreground placeholder:text-muted-foreground/70 transition-colors hover:border-muted-foreground focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/25"
              />
            </div>

            <div className="space-y-1.5">
              <p className="font-mono-tech text-[10px] tracking-wider text-muted-foreground uppercase">
                Quick examples
              </p>
              <div className="flex flex-col gap-1.5">
                {EXAMPLE_PROMPTS.map((example) => (
                  <button
                    key={example}
                    type="button"
                    onClick={() => setPrompt(example)}
                    className="rounded-xs border border-border bg-background px-3 py-2 text-left text-xs text-muted-foreground transition-colors hover:border-muted-foreground/50 hover:bg-surface-hover hover:text-foreground"
                  >
                    {example}
                  </button>
                ))}
              </div>
            </div>

            {error && (
              <p role="alert" className="rounded-xs border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive">
                {error}
              </p>
            )}

            <div className="flex items-center justify-end gap-2.5 border-t border-border pt-4">
              <button
                type="button"
                onClick={onClose}
                className="h-9 rounded-xs border border-border bg-background px-4 text-xs font-medium text-muted-foreground transition-colors hover:bg-surface-hover hover:text-foreground"
              >
                Cancel
              </button>
              <motion.button
                type="submit"
                disabled={isLoading}
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.97 }}
                className="h-9 rounded-xs bg-accent px-5 text-xs font-semibold text-accent-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
              >
                {isLoading ? 'Generating draft...' : 'Generate Draft'}
              </motion.button>
            </div>
          </form>
        </motion.div>
      )}
    </dialog>
  )
}
