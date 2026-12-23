import SwitchDialog from '../components/switches/SwitchDialog'
import SwitchFilterBar from '../components/switches/SwitchFilterBar'
import SwitchList from '../components/switches/SwitchList'
import SwitchSummary from '../components/switches/SwitchSummary'
import { useAuth } from '../context/AuthContext'
import { API_BASE } from '../lib/api'
import { motion } from 'motion/react'
import { useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'

const API_URL = `${API_BASE}/switches`

const INITIAL_FORM = {
  name: '',
  manufacturer: '',
  type: 'Linear',
  springWeight: '62',
  quantity: '90',
  isLubed: false,
  price: '',
}

export default function SwitchesPage({ registerCta }) {
  const { authFetch } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [switches, setSwitches] = useState([])
  const [filterType, setFilterType] = useState('All')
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
        manufacturer: incoming.manufacturer ?? '',
        type: incoming.type ?? 'Linear',
        springWeight: String(incoming.springWeight ?? 62),
        quantity: String(incoming.quantity ?? 90),
        isLubed: Boolean(incoming.isLubed),
        price: String(incoming.price ?? ''),
      })
      setError('')
      setIsOpen(true)
      navigate(location.pathname, { replace: true, state: null })
    }
  }, [location.state, location.pathname, navigate])

  useEffect(() => {
    authFetch(API_URL)
      .then((res) => (res.ok ? res.json() : []))
      .then(setSwitches)
      .catch((err) => console.error('Error fetching switches:', err))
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
      manufacturer: item.manufacturer,
      type: item.type,
      springWeight: String(item.springWeight),
      quantity: String(item.quantity),
      isLubed: Boolean(item.isLubed),
      price: String(item.price),
    })
    setError('')
    setIsOpen(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name.trim() || !form.manufacturer.trim() || !form.price) {
      setError('Please complete all required fields.')
      return
    }

    const payload = {
      name: form.name.trim(),
      manufacturer: form.manufacturer.trim(),
      type: form.type,
      springWeight: Number(form.springWeight),
      quantity: Number(form.quantity),
      isLubed: Boolean(form.isLubed),
      price: Number(form.price),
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
        throw new Error(Array.isArray(err.message) ? err.message.join(', ') : err.message || 'Failed to save switch')
      }
      const saved = await res.json()
      setSwitches((prev) => (editing ? prev.map((s) => (s.id === editing.id ? saved : s)) : [saved, ...prev]))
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
      if (res.ok) setSwitches((prev) => prev.filter((s) => s.id !== id))
    } catch (err) {
      console.error('Error deleting switch:', err)
    }
  }

  const filtered = useMemo(
    () => (filterType === 'All' ? switches : switches.filter((s) => s.type === filterType)),
    [switches, filterType]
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
          <p className="font-mono-tech mb-3 text-xs tracking-wider text-muted-foreground uppercase">Switch Stash</p>
          <h1 className="text-3xl font-semibold tracking-[-0.03em] text-foreground sm:text-5xl">
            Tactile, linear &amp; clicky <span className="text-muted-foreground">inventory.</span>
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            Track every switch pack in your stash—spring weights, lube status, unit counts, and total pack valuation.
          </p>
        </div>
        <div className="lg:col-span-5">
          <SwitchSummary switches={switches} />
        </div>
      </div>

      <SwitchFilterBar filterType={filterType} onFilterChange={setFilterType} count={filtered.length} />
      <SwitchList items={filtered} onEdit={openEdit} onDelete={handleDelete} />
      <SwitchDialog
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
