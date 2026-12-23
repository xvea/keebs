import KeycapDialog from '../components/keycaps/KeycapDialog'
import KeycapFilterBar from '../components/keycaps/KeycapFilterBar'
import KeycapList from '../components/keycaps/KeycapList'
import KeycapSummary from '../components/keycaps/KeycapSummary'
import { useAuth } from '../context/AuthContext'
import { API_BASE } from '../lib/api'
import { motion } from 'motion/react'
import { useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'

const API_URL = `${API_BASE}/keycaps`

const INITIAL_FORM = {
  name: '',
  profile: 'Cherry',
  material: 'PBT Double-Shot',
  kitting: '',
  isMounted: false,
  price: '',
  notes: '',
}

export default function KeycapsPage({ registerCta }) {
  const { authFetch } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [keycaps, setKeycaps] = useState([])
  const [filterProfile, setFilterProfile] = useState('All')
  const [isOpen, setIsOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(INITIAL_FORM)
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    const incoming = location.state?.aiDraft
    if (incoming) {
      setEditing(null)
      setForm({
        name: incoming.name ?? '',
        profile: incoming.profile ?? 'Cherry',
        material: incoming.material ?? 'PBT Double-Shot',
        kitting: incoming.kitting ?? 'Base Kit',
        isMounted: Boolean(incoming.isMounted),
        price: String(incoming.price ?? ''),
        notes: incoming.notes ?? '',
      })
      setError('')
      setIsOpen(true)
      navigate(location.pathname, { replace: true, state: null })
    }
  }, [location.state, location.pathname, navigate])

  useEffect(() => {
    authFetch(API_URL)
      .then((res) => (res.ok ? res.json() : []))
      .then(setKeycaps)
      .catch((err) => console.error('Error fetching keycaps:', err))
  }, [authFetch])

  useEffect(() => {
    registerCta?.(() => {
      setEditing(null)
      setForm(INITIAL_FORM)
      setError('')
      setIsOpen(true)
    })
  }, [registerCta])

  const openEdit = (item) => {
    setEditing(item)
    setForm({
      name: item.name,
      profile: item.profile,
      material: item.material,
      kitting: item.kitting,
      isMounted: Boolean(item.isMounted),
      price: String(item.price),
      notes: item.notes ?? '',
    })
    setError('')
    setIsOpen(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name.trim() || !form.kitting.trim() || !form.price) {
      setError('Please complete all required fields.')
      return
    }

    const payload = {
      name: form.name.trim(),
      profile: form.profile,
      material: form.material,
      kitting: form.kitting.trim(),
      isMounted: Boolean(form.isMounted),
      price: Number(form.price),
      ...(form.notes.trim() ? { notes: form.notes.trim() } : {}),
    }

    try {
      setIsSubmitting(true)
      const res = await authFetch(editing ? `${API_URL}/${editing.id}` : API_URL, {
        method: editing ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(Array.isArray(err.message) ? err.message.join(', ') : err.message || 'Failed to save keycap')
      }
      const saved = await res.json()
      setKeycaps((prev) => (editing ? prev.map((k) => (k.id === editing.id ? saved : k)) : [saved, ...prev]))
      setIsOpen(false)
    } catch (err) {
      setError(err.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDelete = async (id) => {
    try {
      const res = await authFetch(`${API_URL}/${id}`, { method: 'DELETE' })
      if (res.ok) setKeycaps((prev) => prev.filter((k) => k.id !== id))
    } catch (err) {
      console.error('Error deleting keycap:', err)
    }
  }

  const filtered = useMemo(
    () => (filterProfile === 'All' ? keycaps : keycaps.filter((k) => k.profile === filterProfile)),
    [keycaps, filterProfile]
  )

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="grid border-b border-border lg:grid-cols-12">
        <div className="px-5 py-10 sm:px-8 sm:py-14 lg:col-span-7 lg:border-r lg:border-border">
          <p className="font-mono-tech mb-3 text-xs tracking-wider text-muted-foreground uppercase">Keycap Vault</p>
          <h1 className="text-3xl font-semibold tracking-[-0.03em] text-foreground sm:text-5xl">
            Profiles, legends &amp; <span className="text-muted-foreground">kitting archive.</span>
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            Catalog every keycap set—whether mounted on a daily driver or stored in its original tray.
          </p>
        </div>
        <div className="lg:col-span-5">
          <KeycapSummary keycaps={keycaps} />
        </div>
      </div>

      <KeycapFilterBar filterProfile={filterProfile} onFilterChange={setFilterProfile} count={filtered.length} />
      <KeycapList items={filtered} onEdit={openEdit} onDelete={handleDelete} />
      <KeycapDialog
        open={isOpen}
        onClose={() => setIsOpen(false)}
        editing={editing}
        form={form}
        setForm={setForm}
        error={error}
        isSubmitting={isSubmitting}
        onSubmit={handleSubmit}
      />
    </motion.div>
  )
}
