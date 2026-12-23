import Build3DPreviewDialog from '../components/Build3DPreviewDialog'
import BuildDialog from '../components/builds/BuildDialog'
import BuildForm from '../components/builds/BuildForm'
import BuildList from '../components/builds/BuildList'
import BuildSummary from '../components/builds/BuildSummary'
import { useAuth } from '../context/AuthContext'
import { API_BASE } from '../lib/api'
import { motion } from 'motion/react'
import { useCallback, useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'

const API_URL = `${API_BASE}/builds`
const SWITCHES_API = `${API_BASE}/switches`
const KEYCAPS_API = `${API_BASE}/keycaps`

export default function BuildsPage({ registerCta }) {
  const { authFetch } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [builds, setBuilds] = useState([])
  const [switchInventory, setSwitchInventory] = useState([])
  const [keycapInventory, setKeycapInventory] = useState([])
  const [editingBuild, setEditingBuild] = useState(null)
  const [previewBuild, setPreviewBuild] = useState(null)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [aiDraftNotice, setAiDraftNotice] = useState('')

  const fetchBuilds = useCallback(async () => {
    try {
      const response = await authFetch(API_URL)
      if (!response.ok) throw new Error('Failed to fetch builds')
      setBuilds(await response.json())
    } catch (error) {
      console.error('Error fetching builds:', error)
    }
  }, [authFetch])

  const fetchInventories = useCallback(async () => {
    try {
      const [swRes, kcRes] = await Promise.all([authFetch(SWITCHES_API), authFetch(KEYCAPS_API)])
      if (swRes.ok) setSwitchInventory(await swRes.json())
      if (kcRes.ok) setKeycapInventory(await kcRes.json())
    } catch (error) {
      console.error('Error fetching inventories:', error)
    }
  }, [authFetch])

  useEffect(() => {
    fetchBuilds()
  }, [fetchBuilds])

  const openForm = useCallback(() => {
    setEditingBuild(null)
    fetchInventories()
    setIsFormOpen(true)
  }, [fetchInventories])

  useEffect(() => {
    registerCta?.(openForm)
  }, [registerCta, openForm])

  const openEditForm = (build) => {
    setEditingBuild(build)
    setAiDraftNotice('')
    fetchInventories()
    setIsFormOpen(true)
  }

  const handleAiDraftReady = useCallback(
    (draft, fallbackUsed) => {
      setEditingBuild(draft)
      setAiDraftNotice(
        fallbackUsed
          ? 'AI draft ready (some invalid fields were normalized to safe defaults). Review and confirm to save.'
          : 'AI draft loaded. Review all fields and click Save to store this build.'
      )
      fetchInventories()
      setIsFormOpen(true)
    },
    [fetchInventories]
  )

  useEffect(() => {
    const incoming = location.state?.aiDraft
    if (incoming) {
      handleAiDraftReady(incoming, Boolean(location.state?.aiFallbackUsed))
      navigate(location.pathname, { replace: true, state: null })
    }
  }, [location.state, location.pathname, navigate, handleAiDraftReady])

  const closeForm = () => {
    setIsFormOpen(false)
    setEditingBuild(null)
    setAiDraftNotice('')
  }

  const handleAddBuild = async (newBuild) => {
    const { id: _id, ...payload } = newBuild
    const response = await authFetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    if (!response.ok) {
      const err = await response.json().catch(() => ({}))
      const message = Array.isArray(err.message) ? err.message.join(', ') : err.message
      throw new Error(message || 'Failed to create build')
    }
    const created = await response.json()
    setBuilds((prev) => [created, ...prev])
  }

  const handleUpdateBuild = async (id, updatedData) => {
    const { id: _id, ...payload } = updatedData
    const response = await authFetch(`${API_URL}/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    if (!response.ok) {
      const err = await response.json().catch(() => ({}))
      const message = Array.isArray(err.message) ? err.message.join(', ') : err.message
      throw new Error(message || 'Failed to update build')
    }
    const updated = await response.json()
    setBuilds((prev) => prev.map((b) => (b.id === id ? updated : b)))
  }

  const handleDeleteBuild = async (id) => {
    try {
      const response = await authFetch(`${API_URL}/${id}`, { method: 'DELETE' })
      if (!response.ok) throw new Error('Failed to delete build')
      setBuilds((prev) => prev.filter((b) => b.id !== id))
    } catch (error) {
      console.error('Error deleting build:', error)
    }
  }

  const handleToggleVisibility = async (build) => {
    try {
      await handleUpdateBuild(build.id, { isPublic: !build.isPublic })
    } catch (error) {
      console.error('Error toggling build visibility:', error)
    }
  }

  const handleSubmitFromDialog = async (buildData) => {
    if (editingBuild?.id) {
      await handleUpdateBuild(editingBuild.id, buildData)
    } else {
      await handleAddBuild(buildData)
    }
    closeForm()
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="grid border-b border-border lg:grid-cols-12">
        <div className="px-5 py-12 sm:px-8 sm:py-16 lg:col-span-7 lg:border-r lg:border-border lg:py-20">
          <p className="font-mono-tech mb-4 text-xs tracking-wider text-muted-foreground uppercase">
            Personal Builds
          </p>
          <h1 className="text-[2.4rem] leading-[1.06] font-semibold tracking-[-0.035em] text-balance text-foreground sm:text-5xl lg:text-[3.75rem]">
            Keyboards worth keeping, <span className="text-muted-foreground">and everything inside them.</span>
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground">
            Keebs is a collection of mechanical keyboard builds. Each one keeps its kit, switches, keycaps, sound and
            cost together, so every board is easy to revisit and compare.
          </p>
        </div>

        <div className="border-t border-border lg:col-span-5 lg:border-t-0 lg:self-stretch">
          <BuildSummary builds={builds} />
        </div>
      </div>

      <BuildList
        builds={builds}
        onOpenForm={openForm}
        onEditBuild={openEditForm}
        onDeleteBuild={handleDeleteBuild}
        onToggleVisibility={handleToggleVisibility}
        onPreview3D={setPreviewBuild}
      />

      <Build3DPreviewDialog
        open={Boolean(previewBuild)}
        build={previewBuild}
        onClose={() => setPreviewBuild(null)}
      />

      <BuildDialog open={isFormOpen} onClose={closeForm} labelledBy="build-form-title">
        {aiDraftNotice && (
          <div className="border-b border-border bg-accent/10 px-6 py-3 text-xs font-medium text-accent sm:px-8">
            {aiDraftNotice}
          </div>
        )}
        <BuildForm
          onAddBuild={handleSubmitFromDialog}
          initialData={editingBuild}
          switchInventory={switchInventory}
          keycapInventory={keycapInventory}
        />
      </BuildDialog>
    </motion.div>
  )
}
