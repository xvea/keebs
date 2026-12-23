import Build3DPreviewDialog from '../components/Build3DPreviewDialog'
import CommunityDialog from '../components/community/CommunityDialog'
import CommunityFilterBar from '../components/community/CommunityFilterBar'
import CommunityList from '../components/community/CommunityList'
import CommunitySummary from '../components/community/CommunitySummary'
import { useAuth } from '../context/AuthContext'
import { API_BASE } from '../lib/api'
import { motion } from 'motion/react'
import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router'

const API_URL = `${API_BASE}/community`
const BUILDS_API_URL = `${API_BASE}/builds`

const INITIAL_FORM = {
  buildName: '',
  author: '',
  baseKit: '',
  layoutSize: '65%',
  mounting: 'Gasket Mount',
  switchModel: '',
  keycapSet: '',
  soundProfile: 'Thocky',
  estimatedCost: '',
}

export default function CommunityPage({ registerCta }) {
  const { authFetch, isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const [builds, setBuilds] = useState([])
  const [soundFilter, setSoundFilter] = useState('All')
  const [isOpen, setIsOpen] = useState(false)
  const [form, setForm] = useState(INITIAL_FORM)
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [toast, setToast] = useState('')
  const [previewBuild, setPreviewBuild] = useState(null)

  useEffect(() => {
    fetch(API_URL)
      .then((res) => (res.ok ? res.json() : []))
      .then(setBuilds)
      .catch((err) => console.error('Error fetching community builds:', err))
  }, [])

  useEffect(() => {
    registerCta?.(() => {
      setForm(INITIAL_FORM)
      setError('')
      setIsOpen(true)
    })
  }, [registerCta])

  const showToast = (msg) => {
    setToast(msg)
    window.setTimeout(() => setToast(''), 3000)
  }

  const handleLike = async (id) => {
    if (!isAuthenticated) {
      navigate('/login')
      return
    }
    try {
      const res = await authFetch(`${API_URL}/${id}/like`, { method: 'PATCH' })
      if (res.ok) {
        const updated = await res.json()
        setBuilds((prev) => prev.map((b) => (b.id === id ? updated : b)))
      }
    } catch (err) {
      console.error('Error liking build:', err)
    }
  }

  const handleClone = async (item) => {
    if (!isAuthenticated) {
      navigate('/login')
      return
    }
    try {
      const payload = {
        buildName: `${item.buildName} (Clone)`,
        baseKit: item.baseKit,
        layoutSize: item.layoutSize === 'Full-size' ? '100%' : item.layoutSize,
        mountingStyle: item.mounting,
        switchModel: item.switchModel,
        switchType: 'Linear',
        keycapSet: item.keycapSet,
        soundProfile: item.soundProfile,
        estimatedCost: item.estimatedCost,
      }
      const res = await authFetch(BUILDS_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(Array.isArray(err.message) ? err.message.join(', ') : err.message || 'Clone failed')
      }
      showToast(`Cloned "${item.buildName}" to My Builds`)
    } catch (err) {
      showToast(err.message)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.buildName.trim() || !form.author.trim() || !form.baseKit.trim() || !form.estimatedCost) {
      setError('Please complete all required fields.')
      return
    }

    try {
      setIsSubmitting(true)
      const res = await authFetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          buildName: form.buildName.trim(),
          author: form.author.trim(),
          baseKit: form.baseKit.trim(),
          mounting: form.mounting.trim(),
          switchModel: form.switchModel.trim(),
          keycapSet: form.keycapSet.trim(),
          estimatedCost: Number(form.estimatedCost),
        }),
      })
      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(Array.isArray(err.message) ? err.message.join(', ') : err.message || 'Failed to share build')
      }
      const created = await res.json()
      setBuilds((prev) => [created, ...prev])
      setIsOpen(false)
      showToast(`Shared "${created.buildName}" with the community`)
    } catch (err) {
      setError(err.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const filtered = useMemo(
    () => (soundFilter === 'All' ? builds : builds.filter((b) => b.soundProfile === soundFilter)),
    [builds, soundFilter]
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
          <p className="font-mono-tech mb-3 text-xs tracking-wider text-muted-foreground uppercase">
            Community Showcase
          </p>
          <h1 className="text-3xl font-semibold tracking-[-0.03em] text-foreground sm:text-5xl">
            Shared boards &amp; <span className="text-muted-foreground">sound profiles.</span>
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            Explore builds from fellow enthusiasts, upvote your favorites, or clone any configuration into your own
            collection.
          </p>
        </div>
        <div className="lg:col-span-5">
          <CommunitySummary builds={builds} />
        </div>
      </div>

      <CommunityFilterBar soundFilter={soundFilter} onFilterChange={setSoundFilter} count={filtered.length} toast={toast} />
      <CommunityList items={filtered} onLike={handleLike} onClone={handleClone} onPreview3D={setPreviewBuild} />
      <Build3DPreviewDialog
        open={Boolean(previewBuild)}
        build={previewBuild}
        onClose={() => setPreviewBuild(null)}
      />
      <CommunityDialog
        open={isOpen}
        onClose={() => setIsOpen(false)}
        form={form}
        setForm={setForm}
        error={error}
        isSubmitting={isSubmitting}
        onSubmit={handleSubmit}
      />
    </motion.div>
  )
}
